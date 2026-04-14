CREATE DATABASE foodrush_db;
USE foodrush_db;

CREATE TABLE restaurants (
  restaurant_id CHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  cuisine_type VARCHAR(100),
  description TEXT,
  logo_url TEXT,
  address TEXT,
  city VARCHAR(100),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  is_open BOOLEAN DEFAULT TRUE,
  avg_prep_time INT,
  rating DECIMAL(2,1),
  delivery_radius INT
);

CREATE TABLE menu_items (
  menu_item_id CHAR(36) PRIMARY KEY,
  restaurant_id CHAR(36),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100),
  image_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  popularity_score DECIMAL(3,2),

  FOREIGN KEY (restaurant_id) REFERENCES restaurants(restaurant_id)
    ON DELETE CASCADE
);

CREATE TABLE drivers (
  driver_id CHAR(36) PRIMARY KEY,
  full_name VARCHAR(255),
  phone VARCHAR(15),
  password_hash TEXT,
  vehicle_type ENUM('bike', 'scooter', 'car'),
  license_plate VARCHAR(20),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  status ENUM('available', 'busy', 'offline'),
  rating DECIMAL(2,1),
  total_deliveries INT,
  avg_delivery_time DECIMAL(5,2),
  acceptance_rate DECIMAL(3,2)
);

CREATE TABLE customers (
  customer_id CHAR(36) PRIMARY KEY,
  full_name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(15),
  password_hash TEXT,
  address TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  avg_order_value DECIMAL(10,2),
  total_orders INT,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE orders (
  order_id CHAR(36) PRIMARY KEY,
  customer_id CHAR(36),
  restaurant_id CHAR(36),

  status ENUM('placed','confirmed','preparing','picked_up','delivered','cancelled'),

  delivery_address TEXT,
  delivery_latitude DECIMAL(10,7),
  delivery_longitude DECIMAL(10,7),

  subtotal DECIMAL(10,2),
  delivery_fee DECIMAL(10,2),
  surge_multiplier DECIMAL(3,2),
  total_amount DECIMAL(10,2),

  special_notes TEXT,

  placed_at DATETIME,
  confirmed_at DATETIME,
  cancelled_at DATETIME,
  cancel_reason TEXT,

  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(restaurant_id)
);

CREATE TABLE order_items (
  item_id CHAR(36) PRIMARY KEY,
  order_id CHAR(36),
  menu_item_id CHAR(36),

  quantity INT,
  unit_price DECIMAL(10,2),
  customizations TEXT,
  item_subtotal DECIMAL(10,2),

  FOREIGN KEY (order_id) REFERENCES orders(order_id)
    ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(menu_item_id)
);

CREATE TABLE deliveries (
  delivery_id CHAR(36) PRIMARY KEY,
  order_id CHAR(36),
  driver_id CHAR(36),

  status ENUM('assigned','picked_up','delivered'),

  assigned_at DATETIME,
  picked_up_at DATETIME,
  delivered_at DATETIME,

  predicted_eta_min INT,
  actual_duration_min INT,
  distance_km DECIMAL(5,2),

  traffic_score DECIMAL(3,2),
  eta_confidence DECIMAL(3,2),
  eta_lower_bound INT,
  eta_upper_bound INT,

  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (driver_id) REFERENCES drivers(driver_id)
);

CREATE TABLE payments (
  payment_id CHAR(36) PRIMARY KEY,
  order_id CHAR(36),
  customer_id CHAR(36),

  amount DECIMAL(10,2),

  method ENUM('upi','card','cod','wallet'),
  status ENUM('pending','success','failed'),

  gateway_txn_id VARCHAR(100),
  paid_at DATETIME,

  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

SHOW TABLES;
select * from restaurants
SELECT DATABASE();
SHOW VARIABLES LIKE 'port';