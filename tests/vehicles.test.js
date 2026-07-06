// tests/vehicles.test.js
// API tests with Jest + Supertest: each test spins up a fresh app
// instance (no port, no server process) and asserts on real HTTP
// responses — status codes, headers and JSON bodies.

const request = require('supertest');
const { createApp } = require('../src/app');

const API_KEY = 'workshop-secret';
let app;

beforeEach(() => {
  app = createApp(); // fresh in-memory state → tests never depend on each other
});

describe('GET /api/vehicles', () => {
  test('returns 200 with the vehicle list and count', async () => {
    const res = await request(app).get('/api/vehicles');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.count).toBe(2);
    expect(res.body.data).toHaveLength(2);
  });

  test('filters by status with a query parameter', async () => {
    const res = await request(app).get('/api/vehicles').query({ status: 'ready' });

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0]).toMatchObject({ plate: 'XYZ-789', status: 'ready' });
  });
});

describe('GET /api/vehicles/:plate', () => {
  test('returns 200 and the full vehicle object when it exists', async () => {
    const res = await request(app).get('/api/vehicles/ABC-123');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      plate: 'ABC-123',
      owner: 'Maria Lopez',
      model: 'Toyota Hilux',
      status: 'in_service',
    });
  });

  test('returns 404 with an error message for an unknown plate', async () => {
    const res = await request(app).get('/api/vehicles/ZZZ-999');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/);
  });
});

describe('POST /api/vehicles', () => {
  const newVehicle = { plate: 'DEF-456', owner: 'Ana Torres', model: 'Hyundai Accent' };

  test('returns 401 when the API key is missing', async () => {
    const res = await request(app).post('/api/vehicles').send(newVehicle);

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/API key/);
  });

  test('creates the vehicle: 201, Location header and persisted state', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('x-api-key', API_KEY)
      .send(newVehicle);

    expect(res.status).toBe(201);
    expect(res.headers.location).toBe('/api/vehicles/DEF-456');
    expect(res.body).toMatchObject({ ...newVehicle, status: 'received' });

    // Follow-up request proves the state actually changed
    const check = await request(app).get('/api/vehicles/DEF-456');
    expect(check.status).toBe(200);
  });

  test('returns 400 listing every validation error', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('x-api-key', API_KEY)
      .send({ plate: 'bad-plate' }); // wrong format, no owner, no model

    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveLength(3);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([expect.stringMatching(/ABC-123 format/)])
    );
  });

  test('returns 409 when the plate is already registered', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('x-api-key', API_KEY)
      .send({ plate: 'ABC-123', owner: 'Someone', model: 'Any' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/);
  });
});
