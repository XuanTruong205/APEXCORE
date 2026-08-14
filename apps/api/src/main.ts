import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const logger = new Logger('APEXCORE-Bootstrap');
  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT || 4000;
  const prefix = process.env.API_PREFIX || 'api/v1';

  // 1. Global API Prefix
  app.setGlobalPrefix(prefix);

  // 2. CORS
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.CORS_ORIGIN || 'http://localhost:3000',
    ],
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],
  });

  // 3. Global Pipes, Interceptors, Filters
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  // 4. Swagger OpenAPI Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('APEXCORE REST API')
    .setDescription(
      'Production-grade RESTful API documentation for APEXCORE Premium Sports E-Commerce Platform.',
    )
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
    .addTag('Payments', 'Payment processing and webhook simulations')
    .addTag('Reviews', 'Product reviews & verified buyer ratings')
    .addTag('Returns', 'Order return & exchange processing')
    .addTag('Inventory', 'Warehouse stock management & transaction audit log')
    .addTag('Admin', 'Executive dashboard metrics & user administration')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
    },
  });

  await app.listen(port);
  logger.log(`🚀 APEXCORE API is live on: http://localhost:${port}/${prefix}`);
  logger.log(`📚 Swagger Documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
