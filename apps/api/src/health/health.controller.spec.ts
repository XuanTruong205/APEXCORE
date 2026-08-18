import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { PrismaService } from '../prisma/prisma.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('Health endpoints', () => {
  let app: INestApplication;
  const queryDatabase = jest.fn();

  beforeEach(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: { $queryRaw: queryDatabase },
        },
      ],
    }).compile();

    app = testingModule.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await app.close();
  });

  it('reports a live process without touching external dependencies', async () => {
    const response = await request(app.getHttpServer()).get('/health/live').expect(200);

    expect(response.body).toEqual({ status: 'ok' });
    expect(queryDatabase).not.toHaveBeenCalled();
  });

  it('reports ready when the database accepts a query', async () => {
    queryDatabase.mockResolvedValue([{ ready: 1 }]);

    const response = await request(app.getHttpServer()).get('/health/ready').expect(200);

    expect(response.body).toEqual({ status: 'ok', checks: { database: 'up' } });
  });

  it('reports unavailable when the database cannot be reached', async () => {
    queryDatabase.mockRejectedValue(new Error('connection refused'));

    const response = await request(app.getHttpServer()).get('/health/ready').expect(503);

    expect(response.body).toMatchObject({
      statusCode: 503,
      message: 'Service is not ready',
    });
  });
});
