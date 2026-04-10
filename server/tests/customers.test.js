// FoodRush — tests/customers.test.js
const request = require('supertest');
const app     = require('../index');

let token = '';
let customerId = '';

// ??$$$ Register a customer to use for testing
beforeAll(async () => {
  const uniqueId = Date.now();
  const res = await request(app)
    .post('/api/auth/register/customer')
    .send({
      full_name: 'Customer Test User',
      email: `custtest${uniqueId}@foodrush.com`,
      phone: `8${uniqueId.toString().slice(-9)}`,
      password: 'testpass123',
      address: 'Test Address, Koramangala, Bangalore',
      latitude: 12.9352,
      longitude: 77.6245
    });

  token = res.body.data.token;
  customerId = res.body.data.customer_id;
});

describe('GET /api/customers/:id', () => {
  // ??$$$ Test: should return customer data when authenticated
  it('should return customer data when authenticated', async () => {
    const res = await request(app)
      .get(`/api/customers/${customerId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.customer_id).toBe(customerId);
    expect(res.body.data.full_name).toBe('Customer Test User');
  });

  // ??$$$ Test: should return 401 when no token provided
  it('should return 401 when no token provided', async () => {
    const res = await request(app)
      .get(`/api/customers/${customerId}`);

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  // ??$$$ Test: should return 404 for non-existent customer
  it('should return 404 for non-existent customer', async () => {
    const res = await request(app)
      .get('/api/customers/non-existent-id-12345')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
