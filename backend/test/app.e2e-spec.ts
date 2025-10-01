import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { VehiclesModule } from '../src/vehicles/vehicles.module';
import { createTypeOrmInMemoryModule } from './utils/typeorm-inmemory.module';

describe('VehiclesModule (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [createTypeOrmInMemoryModule(), VehiclesModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const httpServer = () => app.getHttpServer();
  const newVehiclePayload = () => ({
    placa: 'ABC1D23',
    chassi: '9BWZZZ377VT004251',
    renavam: '12345678901',
    modelo: 'Corolla',
    marca: 'Toyota',
    ano: 2024,
  });

  it('creates a vehicle', async () => {
    const response = await request(httpServer())
      .post('/vehicles')
      .send(newVehiclePayload())
      .expect(201);

    expect(response.body).toMatchObject({
      placa: 'ABC1D23',
      modelo: 'Corolla',
    });
    expect(response.body.id).toBeDefined();
  });

  it('lists vehicles', async () => {
    await request(httpServer())
      .post('/vehicles')
      .send(newVehiclePayload())
      .expect(201);

    const response = await request(httpServer())
      .get('/vehicles')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({ placa: 'ABC1D23' });
  });

  it('fetches a vehicle by id', async () => {
    const createResponse = await request(httpServer())
      .post('/vehicles')
      .send(newVehiclePayload())
      .expect(201);

    const response = await request(httpServer())
      .get(`/vehicles/${createResponse.body.id}`)
      .expect(200);

    expect(response.body).toMatchObject({
      id: createResponse.body.id,
      placa: 'ABC1D23',
    });
  });

  it('updates a vehicle', async () => {
    const createResponse = await request(httpServer())
      .post('/vehicles')
      .send(newVehiclePayload())
      .expect(201);

    const response = await request(httpServer())
      .patch(`/vehicles/${createResponse.body.id}`)
      .send({ modelo: 'Corolla Altis', ano: 2025 })
      .expect(200);

    expect(response.body).toMatchObject({
      id: createResponse.body.id,
      modelo: 'Corolla Altis',
      ano: 2025,
    });
  });

  it('removes a vehicle', async () => {
    const createResponse = await request(httpServer())
      .post('/vehicles')
      .send(newVehiclePayload())
      .expect(201);

    await request(httpServer())
      .delete(`/vehicles/${createResponse.body.id}`)
      .expect(204);

    await request(httpServer())
      .get(`/vehicles/${createResponse.body.id}`)
      .expect(404);
  });
});
