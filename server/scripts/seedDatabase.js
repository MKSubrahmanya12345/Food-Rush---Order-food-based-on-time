// FoodRush — scripts/seedDatabase.js
// Seeds all tables with realistic fake data
// Run with: node scripts/seedDatabase.js

const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// ??$$$ Realistic Indian restaurant data for Bangalore
const restaurantData = [
  { name: 'Meghana Foods', cuisine_type: 'Biryani', description: 'Famous Andhra-style biryani and spicy curries', city: 'Bangalore', lat: 12.9716, lng: 77.5946, avg_prep_time: 25, rating: 4.5, delivery_radius: 8 },
  { name: 'MTR - Mavalli Tiffin Room', cuisine_type: 'South Indian', description: 'Legendary South Indian breakfast and meals since 1924', city: 'Bangalore', lat: 12.9553, lng: 77.5732, avg_prep_time: 20, rating: 4.7, delivery_radius: 6 },
  { name: 'Truffles', cuisine_type: 'Continental', description: 'Best burgers and steaks in Bangalore', city: 'Bangalore', lat: 12.9352, lng: 77.6245, avg_prep_time: 30, rating: 4.4, delivery_radius: 10 },
  { name: 'Empire Restaurant', cuisine_type: 'North Indian', description: 'Iconic late-night kebabs and biryanis', city: 'Bangalore', lat: 12.9784, lng: 77.6408, avg_prep_time: 20, rating: 4.2, delivery_radius: 12 },
  { name: 'Vidyarthi Bhavan', cuisine_type: 'South Indian', description: 'Crispy masala dosas and filter coffee', city: 'Bangalore', lat: 12.9518, lng: 77.5710, avg_prep_time: 15, rating: 4.6, delivery_radius: 5 },
  { name: 'Nagarjuna', cuisine_type: 'Andhra', description: 'Fiery Andhra meals served on banana leaf', city: 'Bangalore', lat: 12.9699, lng: 77.6073, avg_prep_time: 20, rating: 4.3, delivery_radius: 7 },
  { name: 'Toit Brewpub', cuisine_type: 'Multi-Cuisine', description: 'Craft beers with wood-fired pizzas and global cuisine', city: 'Bangalore', lat: 12.9783, lng: 77.6408, avg_prep_time: 35, rating: 4.5, delivery_radius: 8 },
  { name: 'Brahmin\'s Coffee Bar', cuisine_type: 'South Indian', description: 'Legendary idli-vada and butter dosa', city: 'Bangalore', lat: 12.9588, lng: 77.5736, avg_prep_time: 10, rating: 4.8, delivery_radius: 4 },
  { name: 'Koshy\'s', cuisine_type: 'Continental', description: 'Heritage restaurant serving Continental and Indian fare', city: 'Bangalore', lat: 12.9736, lng: 77.6033, avg_prep_time: 25, rating: 4.1, delivery_radius: 6 },
  { name: 'Fanoos', cuisine_type: 'Mughlai', description: 'Royal Mughlai kebabs, biryanis and rich gravies', city: 'Bangalore', lat: 12.9856, lng: 77.5964, avg_prep_time: 30, rating: 4.4, delivery_radius: 9 }
];

// ??$$$ Menu items per restaurant (cuisine-matched)
const menuTemplates = {
  'Biryani': [
    { name: 'Chicken Dum Biryani', category: 'Main Course', price: 280, description: 'Slow-cooked aromatic chicken biryani' },
    { name: 'Mutton Biryani', category: 'Main Course', price: 350, description: 'Tender mutton pieces in fragrant rice' },
    { name: 'Apollo Fish', category: 'Starters', price: 320, description: 'Crispy fried fish with spicy masala' },
    { name: 'Gulab Jamun', category: 'Desserts', price: 80, description: 'Soft milk dumplings in rose syrup' },
    { name: 'Buttermilk', category: 'Beverages', price: 50, description: 'Spiced yogurt drink' }
  ],
  'South Indian': [
    { name: 'Masala Dosa', category: 'Main Course', price: 120, description: 'Crispy crepe with spiced potato filling' },
    { name: 'Idli Sambar', category: 'Main Course', price: 90, description: 'Steamed rice cakes with lentil soup' },
    { name: 'Medu Vada', category: 'Starters', price: 80, description: 'Crispy urad dal fritters' },
    { name: 'Kesari Bath', category: 'Desserts', price: 70, description: 'Sweet semolina pudding with nuts' },
    { name: 'Filter Coffee', category: 'Beverages', price: 40, description: 'Traditional South Indian decoction coffee' }
  ],
  'Continental': [
    { name: 'Classic Smash Burger', category: 'Main Course', price: 350, description: 'Double-patty smash burger with cheese' },
    { name: 'Truffle Fries', category: 'Starters', price: 220, description: 'Crispy fries with truffle oil and parmesan' },
    { name: 'Grilled Chicken Steak', category: 'Main Course', price: 420, description: 'Herb-marinated grilled chicken breast' },
    { name: 'Chocolate Lava Cake', category: 'Desserts', price: 180, description: 'Warm chocolate cake with molten center' },
    { name: 'Iced Mocha', category: 'Beverages', price: 150, description: 'Chilled coffee with chocolate' }
  ],
  'North Indian': [
    { name: 'Butter Chicken', category: 'Main Course', price: 300, description: 'Creamy tomato-based chicken curry' },
    { name: 'Seekh Kebab', category: 'Starters', price: 250, description: 'Minced lamb kebabs from the tandoor' },
    { name: 'Butter Naan', category: 'Breads', price: 60, description: 'Soft tandoori bread with butter' },
    { name: 'Dal Makhani', category: 'Main Course', price: 220, description: 'Slow-cooked black lentils in cream' },
    { name: 'Mango Lassi', category: 'Beverages', price: 90, description: 'Creamy mango yogurt shake' }
  ],
  'Andhra': [
    { name: 'Andhra Meals (Veg)', category: 'Main Course', price: 200, description: 'Full Andhra thali on banana leaf' },
    { name: 'Guntur Chicken', category: 'Main Course', price: 320, description: 'Fiery red chilli chicken from Guntur' },
    { name: 'Gongura Mutton', category: 'Main Course', price: 380, description: 'Mutton cooked with sorrel leaves' },
    { name: 'Pesarattu', category: 'Starters', price: 100, description: 'Green moong dal dosa' },
    { name: 'Rose Milk', category: 'Beverages', price: 60, description: 'Chilled rose-flavored milk' }
  ],
  'Multi-Cuisine': [
    { name: 'Wood-Fired Margherita', category: 'Main Course', price: 380, description: 'Classic pizza with mozzarella and basil' },
    { name: 'Fish Tacos', category: 'Starters', price: 320, description: 'Beer-battered fish with chipotle mayo' },
    { name: 'Thai Green Curry', category: 'Main Course', price: 350, description: 'Coconut-based curry with vegetables' },
    { name: 'Tiramisu', category: 'Desserts', price: 250, description: 'Classic Italian coffee-flavored dessert' },
    { name: 'Craft IPA Pint', category: 'Beverages', price: 400, description: 'House-brewed India Pale Ale' }
  ],
  'Mughlai': [
    { name: 'Lucknowi Biryani', category: 'Main Course', price: 340, description: 'Awadhi-style dum biryani with saffron' },
    { name: 'Galouti Kebab', category: 'Starters', price: 290, description: 'Melt-in-mouth minced mutton kebabs' },
    { name: 'Shahi Paneer', category: 'Main Course', price: 260, description: 'Cottage cheese in rich cashew gravy' },
    { name: 'Roomali Roti', category: 'Breads', price: 50, description: 'Paper-thin handkerchief bread' },
    { name: 'Phirni', category: 'Desserts', price: 100, description: 'Rice pudding served in clay pot' }
  ]
};

// ??$$$ Indian names for customers and drivers
const indianFirstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan',
  'Krishna', 'Ishaan', 'Shaurya', 'Atharva', 'Advik', 'Pranav', 'Advaith',
  'Priya', 'Ananya', 'Diya', 'Isha', 'Saanvi', 'Aanya', 'Kavya', 'Riya',
  'Meera', 'Tanvi', 'Nisha', 'Sneha', 'Pooja', 'Divya', 'Shreya',
  'Rahul', 'Amit', 'Suresh', 'Vikram', 'Rajesh', 'Deepak', 'Manoj',
  'Karthik', 'Ramesh', 'Ganesh', 'Sunil', 'Arun', 'Harish', 'Venkat',
  'Lakshmi', 'Geetha', 'Padma', 'Radha', 'Savitha', 'Uma'
];

const indianLastNames = [
  'Sharma', 'Patel', 'Reddy', 'Kumar', 'Singh', 'Rao', 'Gupta', 'Nair',
  'Iyer', 'Shetty', 'Gowda', 'Hegde', 'Joshi', 'Menon', 'Pillai',
  'Desai', 'Kulkarni', 'Bhat', 'Kamath', 'Sethi'
];

const bangaloreAreas = [
  'Indiranagar', 'Koramangala', 'HSR Layout', 'Jayanagar', 'JP Nagar',
  'Whitefield', 'Electronic City', 'BTM Layout', 'Marathahalli', 'Bellandur',
  'Hebbal', 'Yelahanka', 'Malleshwaram', 'Rajajinagar', 'Basavanagudi',
  'MG Road', 'Brigade Road', 'Bannerghatta Road', 'Sarjapur Road', 'Outer Ring Road'
];

const vehicleTypes = ['bike', 'scooter', 'car'];
const driverStatuses = ['available', 'busy', 'offline'];
// ??$$$ Removed 'ready' — not in DB enum('placed','confirmed','preparing','picked_up','delivered','cancelled')
const orderStatuses = ['placed', 'confirmed', 'preparing', 'picked_up', 'delivered', 'cancelled'];

function randomFloat(min, max) { return Math.round((Math.random() * (max - min) + min) * 10000) / 10000; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomName() { return `${randomPick(indianFirstNames)} ${randomPick(indianLastNames)}`; }
function randomEmail(name) { return `${name.toLowerCase().replace(/\s/g, '.')}${randomInt(1, 999)}@gmail.com`; }
function randomPhone() { return `9${randomInt(100000000, 999999999)}`; }
function blrLat() { return randomFloat(12.85, 13.08); }
function blrLng() { return randomFloat(77.45, 77.75); }

async function seed() {
  console.log('🌱 FoodRush Database Seeder\n');

  const passwordHash = await bcrypt.hash('password123', 10);

  // ========================
  // 1. SEED RESTAURANTS (10)
  // ========================
  console.log('📍 Inserting 10 restaurants...');
  const restaurantIds = [];
  const restaurantMenuMap = {}; // restaurant_id -> [menu_item_ids]

  for (const r of restaurantData) {
    const id = uuidv4();
    restaurantIds.push(id);
    restaurantMenuMap[id] = [];
    await pool.query(
      `INSERT INTO restaurants
        (restaurant_id, name, cuisine_type, description, logo_url, address,
         city, latitude, longitude, is_open, avg_prep_time, rating, delivery_radius)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, true, ?, ?, ?)`,
      [id, r.name, r.cuisine_type, r.description, null,
       `${randomPick(bangaloreAreas)}, Bangalore`, r.city,
       r.lat, r.lng, r.avg_prep_time, r.rating, r.delivery_radius]
    );
  }
  console.log('  ✅ 10 restaurants inserted\n');

  // ========================
  // 2. SEED MENU ITEMS (50)
  // ========================
  console.log('🍽️  Inserting 50 menu items (5 per restaurant)...');
  const allMenuItemIds = [];

  for (let i = 0; i < restaurantData.length; i++) {
    const restId = restaurantIds[i];
    const cuisine = restaurantData[i].cuisine_type;
    const items = menuTemplates[cuisine] || menuTemplates['Multi-Cuisine'];

    for (const item of items) {
      const menuId = uuidv4();
      allMenuItemIds.push(menuId);
      restaurantMenuMap[restId].push(menuId);
      await pool.query(
        `INSERT INTO menu_items
          (menu_item_id, restaurant_id, name, description, price, category,
           image_url, is_available, popularity_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, true, ?)`,
        [menuId, restId, item.name, item.description, item.price,
         item.category, null, randomFloat(0.5, 1.0)]
      );
    }
  }
  console.log('  ✅ 50 menu items inserted\n');

  // ========================
  // 3. SEED DRIVERS (20)
  // ========================
  console.log('🚗 Inserting 20 drivers...');
  const driverIds = [];

  for (let i = 0; i < 20; i++) {
    const id = uuidv4();
    driverIds.push(id);
    const name = randomName();
    await pool.query(
      `INSERT INTO drivers
        (driver_id, full_name, phone, password_hash, vehicle_type, license_plate,
         latitude, longitude, status, rating, total_deliveries, avg_delivery_time, acceptance_rate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, randomPhone(), passwordHash, randomPick(vehicleTypes),
       `KA${randomInt(1, 99)}${String.fromCharCode(65 + randomInt(0, 25))}${String.fromCharCode(65 + randomInt(0, 25))}${randomInt(1000, 9999)}`,
       blrLat(), blrLng(), randomPick(driverStatuses),
       randomFloat(3.8, 5.0), randomInt(50, 500),
       randomFloat(20, 45), randomFloat(0.7, 1.0)]
    );
  }
  console.log('  ✅ 20 drivers inserted\n');

  // ========================
  // 4. SEED CUSTOMERS (100)
  // ========================
  console.log('👤 Inserting 100 customers...');
  const customerIds = [];

  for (let i = 0; i < 100; i++) {
    const id = uuidv4();
    customerIds.push(id);
    const name = randomName();
    await pool.query(
      `INSERT INTO customers
        (customer_id, full_name, email, phone, password_hash, address,
         latitude, longitude, avg_order_value, total_orders, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, true)`,
      [id, name, randomEmail(name), randomPhone(), passwordHash,
       `${randomInt(1, 500)}, ${randomPick(bangaloreAreas)}, Bangalore 560${randomInt(10, 99)}`,
       blrLat(), blrLng(), randomFloat(150, 600), randomInt(1, 50)]
    );
  }
  console.log('  ✅ 100 customers inserted\n');

  // ========================
  // 5. SEED ORDERS (200)
  // ========================
  console.log('📦 Inserting 200 orders with items, deliveries, and payments...');
  let deliveredCount = 0;
  let cancelledCount = 0;

  for (let i = 0; i < 200; i++) {
    const orderId = uuidv4();
    const customerId = randomPick(customerIds);
    const restIndex = randomInt(0, restaurantIds.length - 1);
    const restaurantId = restaurantIds[restIndex];
    const menuItemIds = restaurantMenuMap[restaurantId];

    // Pick 2-4 random items from this restaurant
    const numItems = randomInt(2, 4);
    const selectedItems = [];
    const usedIndexes = new Set();
    for (let j = 0; j < Math.min(numItems, menuItemIds.length); j++) {
      let idx;
      do { idx = randomInt(0, menuItemIds.length - 1); } while (usedIndexes.has(idx));
      usedIndexes.add(idx);
      selectedItems.push(menuItemIds[idx]);
    }

    // Calculate amounts
    let subtotal = 0;
    const orderItemRows = [];
    for (const menuItemId of selectedItems) {
      const [menuRows] = await pool.query('SELECT price FROM menu_items WHERE menu_item_id = ?', [menuItemId]);
      const price = parseFloat(menuRows[0].price);
      const qty = randomInt(1, 3);
      const itemSub = price * qty;
      subtotal += itemSub;
      orderItemRows.push({ menu_item_id: menuItemId, quantity: qty, unit_price: price, item_subtotal: itemSub });
    }

    const deliveryFee = Math.round(randomFloat(15, 80) * 100) / 100;
    const surge = Math.random() > 0.7 ? 1.3 : 1.0;
    const totalAmount = Math.round((subtotal + deliveryFee) * surge * 100) / 100;

    // Decide status: ~60% delivered, ~15% cancelled, ~25% active
    let status;
    const rand = Math.random();
    if (rand < 0.60) { status = 'delivered'; deliveredCount++; }
    else if (rand < 0.75) { status = 'cancelled'; cancelledCount++; }
    else { status = randomPick(['placed', 'confirmed', 'preparing', 'picked_up']); }

    const deliveryLat = blrLat();
    const deliveryLng = blrLng();

    await pool.query(
      `INSERT INTO orders
        (order_id, customer_id, restaurant_id, status, delivery_address,
         delivery_latitude, delivery_longitude, subtotal, delivery_fee,
         surge_multiplier, total_amount, special_notes, placed_at,
         confirmed_at, cancelled_at, cancel_reason)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?)`,
      [orderId, customerId, restaurantId, status,
       `${randomInt(1, 500)}, ${randomPick(bangaloreAreas)}, Bangalore`,
       deliveryLat, deliveryLng, subtotal, deliveryFee,
       surge, totalAmount, null,
       status !== 'placed' ? new Date() : null,
       status === 'cancelled' ? new Date() : null,
       status === 'cancelled' ? randomPick(['Changed mind', 'Too long wait', 'Wrong order', 'Restaurant closed']) : null]
    );

    // Insert order items
    for (const oi of orderItemRows) {
      await pool.query(
        `INSERT INTO order_items
          (item_id, order_id, menu_item_id, quantity, unit_price, customizations, item_subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), orderId, oi.menu_item_id, oi.quantity, oi.unit_price, null, oi.item_subtotal]
      );
    }

    // For delivered orders: insert delivery + payment
    if (status === 'delivered') {
      const driverId = randomPick(driverIds);
      const distKm = randomFloat(1, 12);
      const actualDuration = randomInt(15, 60);
      const predictedEta = actualDuration + randomInt(-8, 8);

      await pool.query(
        `INSERT INTO deliveries
          (delivery_id, order_id, driver_id, status, assigned_at, picked_up_at,
           delivered_at, predicted_eta_min, actual_duration_min, distance_km,
           traffic_score, eta_confidence, eta_lower_bound, eta_upper_bound)
         VALUES (?, ?, ?, 'delivered', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), orderId, driverId,
         new Date(Date.now() - actualDuration * 60000 - 600000),
         new Date(Date.now() - actualDuration * 60000),
         new Date(),
         predictedEta, actualDuration, distKm,
         randomFloat(0.1, 1.0), 0.87,
         Math.round(predictedEta * 0.85), Math.round(predictedEta * 1.15)]
      );

      await pool.query(
        `INSERT INTO payments
          (payment_id, order_id, customer_id, amount, method, status, gateway_txn_id, paid_at)
         VALUES (?, ?, ?, ?, ?, 'success', ?, NOW())`,
        [uuidv4(), orderId, customerId, totalAmount,
         randomPick(['upi', 'card', 'cod', 'wallet']),
         `TXN${randomInt(100000, 999999)}`]
      );
    } else if (status === 'cancelled') {
      // Cancelled orders get a failed payment
      await pool.query(
        `INSERT INTO payments
          (payment_id, order_id, customer_id, amount, method, status)
         VALUES (?, ?, ?, ?, ?, 'failed')`,
        [uuidv4(), orderId, customerId, totalAmount, randomPick(['upi', 'card', 'cod', 'wallet'])]
      );
    } else {
      // Active orders get a pending payment
      await pool.query(
        `INSERT INTO payments
          (payment_id, order_id, customer_id, amount, method, status)
         VALUES (?, ?, ?, ?, ?, 'pending')`,
        [uuidv4(), orderId, customerId, totalAmount, randomPick(['upi', 'card', 'cod', 'wallet'])]
      );
    }

    if ((i + 1) % 25 === 0) {
      console.log(`  📦 Inserted ${i + 1}/200 orders...`);
    }
  }

  console.log(`  ✅ 200 orders inserted (${deliveredCount} delivered, ${cancelledCount} cancelled)\n`);

  console.log('🎉 Database seeding complete!');
  console.log('   • 10 restaurants');
  console.log('   • 50 menu items');
  console.log('   • 20 drivers');
  console.log('   • 100 customers');
  console.log('   • 200 orders with items, deliveries & payments');

  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err.message);
  process.exit(1);
});
