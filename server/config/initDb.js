
import pool from "./db.js";

export default async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role VARCHAR(30) DEFAULT 'admin',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT DEFAULT '',
      category VARCHAR(150) DEFAULT '',
      price NUMERIC(12,2) NOT NULL DEFAULT 0,
      discount_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      image TEXT DEFAULT '',
      images JSONB DEFAULT '[]'::jsonb,
      status VARCHAR(30) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE products
      ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb;

    ALTER TABLE products
      ADD COLUMN IF NOT EXISTS discount_percentage
      NUMERIC(5,2) NOT NULL DEFAULT 0;

    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      customer_name VARCHAR(255) DEFAULT '',
      customer_email VARCHAR(255) DEFAULT '',
      customer_phone VARCHAR(50) DEFAULT '',
      shipping_address TEXT DEFAULT '',
      total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      payment_method VARCHAR(100) DEFAULT '',
      payment_status VARCHAR(50) DEFAULT 'pending',
      status VARCHAR(50) DEFAULT 'pending',
      courier_name VARCHAR(150) DEFAULT '',
      tracking_number VARCHAR(150) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER
        REFERENCES products(id) ON DELETE SET NULL,
      product_name VARCHAR(255) DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 1,
      price NUMERIC(12,2) NOT NULL DEFAULT 0
    );

    UPDATE products
    SET images = jsonb_build_array(image)
    WHERE image IS NOT NULL
      AND image <> ''
      AND (
        images IS NULL
        OR images = '[]'::jsonb
      );
  `);

  console.log("Database tables initialized successfully.");
}
