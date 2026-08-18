import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto, ChangePasswordDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { Role, AuthTokens } from '@apexcore/types';

interface RefreshTokenPayload {
  sub: string;
  jti: string;
  tokenType: 'refresh';
}

interface StoredSession {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokens> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        fullName: dto.fullName,
        phone: dto.phone,
        role: Role.CUSTOMER,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return this.generateTokens(user);
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account has been disabled');
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      role: user.role as Role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return this.generateTokens(safeUser);
  }

  async refreshToken(token: string): Promise<AuthTokens> {
    let payload: RefreshTokenPayload;
    try {
      payload = this.jwtService.verify<RefreshTokenPayload>(token, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (!payload.sub || !payload.jti || payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { id: payload.jti },
    });
    const tokenMatches = storedToken
      ? await bcrypt.compare(token, storedToken.tokenHash)
      : false;

    if (
      !storedToken ||
      !tokenMatches ||
      storedToken.userId !== payload.sub ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (storedToken.isRevoked) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: storedToken.userId, isRevoked: false },
        data: { isRevoked: true },
      });
      throw new UnauthorizedException('Refresh token replay detected');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User account no longer active');
    }

    const replacement = await this.buildSession(user);

    await this.prisma.$transaction(async (tx) => {
      const rotation = await tx.refreshToken.updateMany({
        where: {
          id: storedToken.id,
          userId: user.id,
          isRevoked: false,
          expiresAt: { gt: new Date() },
        },
        data: { isRevoked: true },
      });

      if (rotation.count !== 1) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      await tx.refreshToken.create({ data: replacement.session });
    });

    return replacement.tokens;
  }

  async logout(userId: string, sessionId?: string): Promise<{ success: boolean }> {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        isRevoked: false,
        ...(sessionId ? { id: sessionId } : {}),
      },
      data: { isRevoked: true },
    });
    return { success: true };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ success: boolean }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestException('Current password is incorrect');
    }

    const newHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    // Invalidate refresh tokens on password change
    await this.prisma.refreshToken.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });

    return { success: true };
  }

  private async generateTokens(user: any): Promise<AuthTokens> {
    const session = await this.buildSession(user);

    await this.prisma.refreshToken.create({
      data: session.session,
    });

    return session.tokens;
  }

  private async buildSession(
    user: any,
  ): Promise<{ tokens: AuthTokens; session: StoredSession }> {
    const sessionId = randomUUID();
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessSecret = this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
    const refreshSecret = this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');
    const accessExpiration = this.configService.getOrThrow<string>(
      'JWT_ACCESS_EXPIRATION',
    );
    const refreshExpiration = this.configService.getOrThrow<string>(
      'JWT_REFRESH_EXPIRATION',
    );

    const accessToken = this.jwtService.sign(
      { ...payload, sid: sessionId, tokenType: 'access' },
      {
        secret: accessSecret,
        expiresIn: accessExpiration as any,
        algorithm: 'HS256',
      },
    );
    const refreshToken = this.jwtService.sign(
      { ...payload, jti: sessionId, tokenType: 'refresh' },
      {
        secret: refreshSecret,
        expiresIn: refreshExpiration as any,
        algorithm: 'HS256',
      },
    );
    const decodedRefreshToken = this.jwtService.decode(refreshToken);

    if (
      !decodedRefreshToken ||
      typeof decodedRefreshToken === 'string' ||
      typeof decodedRefreshToken.exp !== 'number'
    ) {
      throw new Error('Could not determine refresh token expiration');
    }

    return {
      tokens: { accessToken, refreshToken, user },
      session: {
        id: sessionId,
        userId: user.id,
        tokenHash: await bcrypt.hash(refreshToken, 8),
        expiresAt: new Date(decodedRefreshToken.exp * 1000),
      },
    };
  }
}
