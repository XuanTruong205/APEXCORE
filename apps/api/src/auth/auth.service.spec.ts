import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@apexcore/types';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService session security', () => {
  const accessSecret = 'test-access-secret-that-is-long-enough';
  const refreshSecret = 'test-refresh-secret-that-is-long-enough';
  const jwtService = new JwtService();

  const user = {
    id: 'user-1',
    email: 'customer@example.com',
    fullName: 'Customer',
    phone: null,
    avatarUrl: null,
    role: Role.CUSTOMER,
    isActive: true,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    refreshToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const readConfig = (key: string) => {
      const values: Record<string, string> = {
        JWT_ACCESS_SECRET: accessSecret,
        JWT_REFRESH_SECRET: refreshSecret,
        JWT_ACCESS_EXPIRATION: '15m',
        JWT_REFRESH_EXPIRATION: '7d',
      };
      return values[key];
  };
  const config = {
    get: jest.fn(readConfig),
    getOrThrow: jest.fn((key: string) => {
      const value = readConfig(key);
      if (!value) throw new Error(`Missing ${key}`);
      return value;
    }),
  };

  let service: AuthService;

  beforeEach(() => {
    jest.resetAllMocks();
    config.get.mockImplementation(readConfig);
    config.getOrThrow.mockImplementation((key: string) => {
      const value = readConfig(key);
      if (!value) throw new Error(`Missing ${key}`);
      return value;
    });
    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService,
      config as unknown as ConfigService,
    );
  });

  it('rejects a signed refresh token that does not match the active session hash', async () => {
    const token = jwtService.sign(
      { sub: user.id, jti: 'session-1', tokenType: 'refresh' },
      { secret: refreshSecret, expiresIn: '7d' },
    );

    prisma.user.findUnique.mockResolvedValue(user);
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'session-1',
      userId: user.id,
      tokenHash: await bcrypt.hash('a-different-token', 4),
      isRevoked: false,
      expiresAt: new Date(Date.now() + 60_000),
    });

    await expect(service.refreshToken(token)).rejects.toThrow(UnauthorizedException);
  });

  it('rotates an active session so the replacement works and the original cannot be reused', async () => {
    const originalToken = jwtService.sign(
      { sub: user.id, jti: 'session-1', tokenType: 'refresh' },
      { secret: refreshSecret, expiresIn: '7d' },
    );
    const sessions = new Map<string, any>([
      [
        'session-1',
        {
          id: 'session-1',
          userId: user.id,
          tokenHash: await bcrypt.hash(originalToken, 4),
          isRevoked: false,
          expiresAt: new Date(Date.now() + 60_000),
        },
      ],
    ]);

    prisma.user.findUnique.mockResolvedValue(user);
    prisma.refreshToken.findUnique.mockImplementation(({ where }) =>
      Promise.resolve(sessions.get(where.id) ?? null),
    );
    prisma.$transaction.mockImplementation(async (callback) =>
      callback({
        refreshToken: {
          updateMany: async ({ where }: any) => {
            const session = sessions.get(where.id);
            if (!session || session.isRevoked) return { count: 0 };
            session.isRevoked = true;
            return { count: 1 };
          },
          create: async ({ data }: any) => {
            sessions.set(data.id, { ...data, isRevoked: false });
            return data;
          },
        },
      }),
    );

    const replacement = await service.refreshToken(originalToken);

    await expect(service.refreshToken(originalToken)).rejects.toThrow(UnauthorizedException);
    await expect(service.refreshToken(replacement.refreshToken)).resolves.toMatchObject({
      user: { id: user.id },
    });
  });

  it('revokes active sessions when a previously rotated refresh token is replayed', async () => {
    const replayedToken = jwtService.sign(
      { sub: user.id, jti: 'revoked-session', tokenType: 'refresh' },
      { secret: refreshSecret, expiresIn: '7d' },
    );
    const activeToken = jwtService.sign(
      { sub: user.id, jti: 'active-session', tokenType: 'refresh' },
      { secret: refreshSecret, expiresIn: '7d' },
    );
    const sessions = new Map<string, any>([
      [
        'revoked-session',
        {
          id: 'revoked-session',
          userId: user.id,
          tokenHash: await bcrypt.hash(replayedToken, 4),
          isRevoked: true,
          expiresAt: new Date(Date.now() + 60_000),
        },
      ],
      [
        'active-session',
        {
          id: 'active-session',
          userId: user.id,
          tokenHash: await bcrypt.hash(activeToken, 4),
          isRevoked: false,
          expiresAt: new Date(Date.now() + 60_000),
        },
      ],
    ]);

    prisma.user.findUnique.mockResolvedValue(user);
    prisma.refreshToken.findUnique.mockImplementation(({ where }) =>
      Promise.resolve(sessions.get(where.id) ?? null),
    );
    prisma.refreshToken.updateMany.mockImplementation(({ where }) => {
      for (const session of sessions.values()) {
        if (session.userId === where.userId && !session.isRevoked) {
          session.isRevoked = true;
        }
      }
      return Promise.resolve({ count: 1 });
    });

    await expect(service.refreshToken(replayedToken)).rejects.toThrow(UnauthorizedException);
    await expect(service.refreshToken(activeToken)).rejects.toThrow(UnauthorizedException);
  });
});
