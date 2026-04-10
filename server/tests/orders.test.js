// FoodRush — tests/orders.test.js
const request = require('supertest');
const app     = require('../index');
const pool    = require('../config/db');

let token = '';
let customerId = '';
let restaurantId = '';
let menuItemIds = [];

// ??$$$ Setup: register customer and pick a restaurant with menu items
beforeAll(async () => {
  const uniqueId = Date.now();

  // Register customer
  const regRes = await request(app)
    .post('/api/auth/register/customer')
    .send({
      full_name: 'Order Test User',
      email: `ordertest${uniqueId}@foodrush.com`,
      phone: `7${uniqueId.toString().slice(-9)}`,
      password: 'testpass123',
      address: 'Order Test Address, HSR Layout, Bangalore',
      latitude: 12.9116,
      longitude: 77.6389
    });

  token = regRes.body.data.token;
  customerId = regRes.body.data.customer_id;

  // Get a restaurant and its menu items
  const [restaurants] = await pool.query('SELECT restaurant_id FROM restaurants LIMIT 1');
  if (restaurants.length > 0) {
    restaurantId = restaurants[0].restaurant_id;
    const [items] = await pool.query(
      'SELECT menu_item_id FROM menu_items WHERE restaurant_id = ? LIMIT 3',
      [restaurantId]
    );
    menuItemIds = items.map(i => i.menu_item_id);
  }
});

describe('POST /api/orders', () => {
  // ??$$$ Test: should place a new order and return order with items
  it('should place a new order and return order with items', async () => {
    if (!restaurantId || menuItemIds.length === 0) {
      console.warn('Skipping test: No restaurants/menu items in database. Run seed first.');
      return;
    }

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customer_id: customerId,
        restaurant_id: restaurantId,
        items: menuItemIds.map(id => ({
          menu_item_id: id,
          quantity: 1
        })),
        delivery_address: 'Test Delivery, HSR Layout, Bangalore',
        delivery_latitude: 12.9116,
        delivery_longitude: 77.6389
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.order_id).toBeDefined();
    expect(res.body.data.items).toBeDefined();
    expect(res.body.data.items.length).toBe(menuItemIds.length);
    expect(res.body.data.total_amount).toBeGreaterThan(0);
    expect(res.body.data.payment_id).toBeDefined();
  });

  // ??$$$ Test: should calculate correct total with surge pricing
  it('should calculate correct total with surge pricing', async () => {
    if (!restaurantId || menuItemIds.length === 0) {
      console.warn('Skipping test: No restaurants/menu items in database. Run seed first.');
      return;
    }

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customer_id: customerId,
        restaurant_id: restaurantId,
        items: [{ menu_item_id: menuItemIds[0], quantity: 2 }],
        delivery_address: 'Surge Test, Koramangala, Bangalore',
        delivery_latitude: 12.9352,
        delivery_longitude: 77.6245
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    const data = res.body.data;
    // Verify total = (subtotal + delivery_fee) * surge_multiplier
    const expectedTotal = (data.subtotal + data.delivery_fee) * data.surge_multiplier;
    expect(data.total_amount).toBeCloseTo(expectedTotal, 1);
  });

  // ??$$$ Test: should return 400 if menu items don't belong to restaurant
  it('should return 400 if menu items dont belong to restaurant', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customer_id: customerId,
        restaurant_id: restaurantId,
        items: [{ menu_item_id: 'fake-menu-item-id-12345', quantity: 1 }],
        delivery_address: 'Bad Item Test, Indiranagar, Bangalore',
        delivery_latitude: 12.9716,
        delivery_longitude: 77.6412
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
