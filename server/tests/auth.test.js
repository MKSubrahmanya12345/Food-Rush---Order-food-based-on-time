// FoodRush — tests/auth.test.js
const request = require('supertest');
const app     = require('../index');

// ??$$$ Unique email/phone for each test run to avoid duplicates
const uniqueId   = Date.now();
const testEmail  = `testuser${uniqueId}@foodrush.com`;
const testPhone  = `9${uniqueId.toString().slice(-9)}`;

let customerToken = '';

describe('POST /api/auth/register/customer', () => {
  // ??$$$ Test: should create a new customer and return a JWT token
  it('should create a new customer and return a JWT token', async () => {
    const res = await request(app)
      .post('/api/auth/register/customer')
      .send({
        full_name: 'Test Customer',
        email: testEmail,
        phone: testPhone,
        password: 'testpassword123',
        address: '123 Test Street, Bangalore',
        latitude: 12.9716,
        longitude: 77.5946
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.role).toBe('customer');
    expect(res.body.data.customer_id).toBeDefined();
    customerToken = res.body.data.token;
  });

  // ??$$$ Test: should return 409 if email already exists
  it('should return 409 if email already exists', async () => {
    const res = await request(app)
      .post('/api/auth/register/customer')
      .send({
        full_name: 'Duplicate Customer',
        email: testEmail,
        phone: '9000000001',
        password: 'testpassword123',
        address: '456 Dup Street, Bangalore'
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/login/customer', () => {
  // ??$$$ Test: should login and return JWT with correct role
  it('should login and return JWT with correct role', async () => {
    const res = await request(app)
      .post('/api/auth/login/customer')
      .send({
        email: testEmail,
        password: 'testpassword123'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.role).toBe('customer');
    expect(res.body.data.full_name).toBe('Test Customer');
  });

  // ??$$$ Test: should return 401 for wrong password
  it('should return 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login/customer')
      .send({
        email: testEmail,
        password: 'wrongpassword'
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
