import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger, RequestMethod } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const logger = new Logger('APEXCORE-Bootstrap');
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const port = config.getOrThrow<number>('PORT');
  const prefix = config.getOrThrow<string>('API_PREFIX');
  const corsOrigins = config
    .getOrThrow<string>('CORS_ORIGIN')
    .split(',')
    .filter(Boolean);

  app.setGlobalPrefix(prefix, {
    exclude: [
      { path: 'health/live', method: RequestMethod.GET },
      { path: 'health/ready', method: RequestMethod.GET },
    ],
  });

  if (config.getOrThrow<boolean>('TRUST_PROXY')) {
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  app.use(
    helmet({
      // This API returns JSON. Swagger is optional and injects inline assets.
      contentSecurityPolicy: false,
    }),
  );
  app.enableCors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin is not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Accept',
      'Authorization',
      'Idempotency-Key',
      'X-Requested-With',
    ],
    exposedHeaders: ['Retry-After'],
    maxAge: 86_400,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  if (config.getOrThrow<boolean>('ENABLE_SWAGGER')) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('APEXCORE REST API')
      .setDescription('REST API documentation for the APEXCORE commerce platform.')
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT Authorization',
          description: 'Enter your JWT access token',
          in: 'header',
        },
        'bearer',
      )
      .addTag('Authentication', 'Customer & admin authentication endpoints')
      .addTag('Users', 'User account & profile management')
      .addTag('Addresses', 'Customer shipping address book')
      .addTag('Products', 'Sports product catalog, facets & multi-filtering')
      .addTag('Categories', 'Sports & gear category hierarchy')
      .addTag('Brands', 'Partner athletic brands')
      .addTag('Cart', 'Shopping cart & stock reservation')
      .addTag('Wishlist', 'Customer wishlist storage')
      .addTag('Coupons', 'Promotion engine & discount code validator')
      .addTag('Orders', 'Transactional checkout, state machine & order tracking')
      .addTag('Payments', 'Payment processing')
      .addTag('Reviews', 'Product reviews & verified buyer ratings')
      .addTag('Returns', 'Order return & exchange processing')
      .addTag('Inventory', 'Warehouse stock management & transaction audit log')
      .addTag('Admin', 'Executive dashboard metrics & user administration')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: false,
        docExpansion: 'none',
        filter: true,
      },
    });
    logger.log(`Swagger documentation enabled at /api/docs`);
  }

  await app.listen(port, '0.0.0.0');
  logger.log(`APEXCORE API is listening on port ${port} with prefix /${prefix}`);
}

bootstrap();
