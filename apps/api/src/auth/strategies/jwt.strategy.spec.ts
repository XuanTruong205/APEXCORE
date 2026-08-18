import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy configuration', () => {
  it('fails closed when the access-token secret is not configured', () => {
    const config = {
      get: jest.fn().mockReturnValue(undefined),
      getOrThrow: jest.fn(() => {
        throw new Error('Missing JWT_ACCESS_SECRET');
      }),
    };

    expect(
      () =>
        new JwtStrategy(
          config as unknown as ConfigService,
          {} as PrismaService,
        ),
    ).toThrow('Missing JWT_ACCESS_SECRET');
  });

  it('rejects a refresh token payload at the access-token boundary', async () => {
    const strategy = new JwtStrategy(
      {
        getOrThrow: jest.fn().mockReturnValue('configured-access-secret'),
      } as unknown as ConfigService,
      {
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'user-1',
            email: 'customer@example.com',
            role: 'CUSTOMER',
            isActive: true,
          }),
        },
      } as unknown as PrismaService,
    );

    await expect(
      strategy.validate({
        sub: 'user-1',
        email: 'customer@example.com',
        role: 'CUSTOMER',
        jti: 'session-1',
        tokenType: 'refresh',
      } as any),
    ).rejects.toThrow(UnauthorizedException);
  });
});
