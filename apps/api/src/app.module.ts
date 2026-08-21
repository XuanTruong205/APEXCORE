import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AddressesModule } from './addresses/addresses.module';
import { CategoriesModule } from './categories/categories.module';
import { BrandsModule } from './brands/brands.module';
import { ProductsModule } from './products/products.module';
import { CartsModule } from './carts/carts.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { CouponsModule } from './coupons/coupons.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { ReviewsModule } from './reviews/reviews.module';
import { ReturnsModule } from './returns/returns.module';
import { InventoryModule } from './inventory/inventory.module';
import { AdminModule } from './admin/admin.module';
import { HealthModule } from './health/health.module';
import { NotificationsModule } from './notifications/notifications.module';
import { NewsletterModule } from './newsletter/newsletter.module';
import { CatalogImportModule } from './catalog-import/catalog-import.module';

type Environment = Record<string, unknown>;

function requiredString(environment: Environment, key: string) {
  const value = String(environment[key] ?? '').trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

function positiveInteger(environment: Environment, key: string, fallback: number) {
  const rawValue = environment[key] ?? fallback;
  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${key} must be a positive integer`);
  }

  return value;
}

function booleanValue(environment: Environment, key: string, fallback: boolean) {
  const rawValue = environment[key];

  if (rawValue === undefined || rawValue === '') {
    return fallback;
  }

  if (rawValue === true || rawValue === 'true') return true;
  if (rawValue === false || rawValue === 'false') return false;

  throw new Error(`${key} must be either true or false`);
}

function optionalHttpUrl(environment: Environment, key: string) {
  const value = String(environment[key] ?? '').trim();
  if (!value) return '';

  try {
    const parsed = new URL(value);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
    return parsed.toString().replace(/\/$/, '');
  } catch {
    throw new Error(`${key} must be an http or https URL`);
  }
}

export function validateEnvironment(environment: Environment) {
  const nodeEnvironment = String(environment.NODE_ENV ?? 'development').trim();
  const validEnvironments = new Set(['development', 'test', 'production']);

  if (!validEnvironments.has(nodeEnvironment)) {
    throw new Error('NODE_ENV must be development, test, or production');
  }

  const databaseUrl = requiredString(environment, 'DATABASE_URL');
  if (!/^postgres(?:ql)?:\/\//.test(databaseUrl)) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection string');
  }

  const accessSecret = requiredString(environment, 'JWT_ACCESS_SECRET');
  const refreshSecret = requiredString(environment, 'JWT_REFRESH_SECRET');
  for (const [key, secret] of [
    ['JWT_ACCESS_SECRET', accessSecret],
    ['JWT_REFRESH_SECRET', refreshSecret],
  ] as const) {
    if (secret.length < 32) {
      throw new Error(`${key} must contain at least 32 characters`);
    }

    if (
      nodeEnvironment === 'production' &&
      /apexcore_super_secret|change[-_ ]?me|replace[-_ ]?with/i.test(secret)
    ) {
      throw new Error(`${key} still contains an example value`);
    }
  }

  if (accessSecret === refreshSecret) {
    throw new Error('JWT access and refresh secrets must be different');
  }
  const accessExpiration = requiredString(environment, 'JWT_ACCESS_EXPIRATION');
  const refreshExpiration = requiredString(environment, 'JWT_REFRESH_EXPIRATION');

  const configuredOrigins = requiredString(environment, 'CORS_ORIGIN')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configuredOrigins.includes('*')) {
    throw new Error('CORS_ORIGIN cannot use a wildcard when credentials are enabled');
  }

  const corsOrigins = Array.from(
    new Set(
      configuredOrigins.map((origin) => {
        try {
          const parsed = new URL(origin);
          if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
          return parsed.origin;
        } catch {
          throw new Error(`CORS_ORIGIN contains an invalid origin: ${origin}`);
        }
      }),
    ),
  );

  const port = positiveInteger(environment, 'PORT', 4000);
  if (port > 65535) throw new Error('PORT must be between 1 and 65535');

  const apiPrefix = String(environment.API_PREFIX ?? 'api/v1')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  if (!apiPrefix || !/^[a-zA-Z0-9/_-]+$/.test(apiPrefix)) {
    throw new Error('API_PREFIX contains invalid characters');
  }

  const appUrl = optionalHttpUrl(environment, 'APP_URL');
  if (!appUrl) throw new Error('Missing required environment variable: APP_URL');
  const paymentCheckoutUrl = optionalHttpUrl(environment, 'PAYMENT_CHECKOUT_URL');
  const paymentWebhookSecret = String(environment.PAYMENT_WEBHOOK_SECRET ?? '').trim();
  if (Boolean(paymentCheckoutUrl) !== Boolean(paymentWebhookSecret)) {
    throw new Error(
      'PAYMENT_CHECKOUT_URL and PAYMENT_WEBHOOK_SECRET must be configured together',
    );
  }
  if (paymentWebhookSecret && paymentWebhookSecret.length < 32) {
    throw new Error('PAYMENT_WEBHOOK_SECRET must contain at least 32 characters');
  }

  return {
    ...environment,
    NODE_ENV: nodeEnvironment,
    DATABASE_URL: databaseUrl,
    JWT_ACCESS_SECRET: accessSecret,
    JWT_REFRESH_SECRET: refreshSecret,
    JWT_ACCESS_EXPIRATION: accessExpiration,
    JWT_REFRESH_EXPIRATION: refreshExpiration,
    CORS_ORIGIN: corsOrigins.join(','),
    APP_URL: appUrl,
    PAYMENT_CHECKOUT_URL: paymentCheckoutUrl,
    PAYMENT_WEBHOOK_SECRET: paymentWebhookSecret,
    PORT: port,
    API_PREFIX: apiPrefix,
    ENABLE_SWAGGER: booleanValue(
      environment,
      'ENABLE_SWAGGER',
      nodeEnvironment !== 'production',
    ),
    TRUST_PROXY: booleanValue(environment, 'TRUST_PROXY', false),
    RATE_LIMIT_TTL_MS: positiveInteger(environment, 'RATE_LIMIT_TTL_MS', 60_000),
    RATE_LIMIT_LIMIT: positiveInteger(environment, 'RATE_LIMIT_LIMIT', 120),
  };
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env', '../../.env'],
      validate: validateEnvironment,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.getOrThrow<number>('RATE_LIMIT_TTL_MS'),
          limit: config.getOrThrow<number>('RATE_LIMIT_LIMIT'),
        },
      ],
    }),
    PrismaModule,
    HealthModule,
    NotificationsModule,
    NewsletterModule,
    CatalogImportModule,
    AuthModule,
    UsersModule,
    AddressesModule,
    CategoriesModule,
    BrandsModule,
    ProductsModule,
    CartsModule,
    WishlistModule,
    CouponsModule,
    OrdersModule,
    PaymentsModule,
    ReviewsModule,
    ReturnsModule,
    InventoryModule,
    AdminModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
