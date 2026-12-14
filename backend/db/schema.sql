-- ============================================================================
-- Campus Coffee Queue (UNI BREW Coffee) — Database Schema
-- DTI 201 (Labs 09-10) | SQLite with Foreign Keys & CHECK Constraints
-- ============================================================================

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS drinks;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS store_settings;
DROP TABLE IF EXISTS users;

-- 1. Users Table (Customers & Barista Staff)
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('customer', 'staff')),
    loyalty INTEGER NOT NULL DEFAULT 0 CHECK (loyalty >= 0 AND loyalty <= 10)
);

-- 2. Store Settings Table (Open/Close status & Estimated Wait Time)
CREATE TABLE store_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    shop_open INTEGER NOT NULL DEFAULT 1 CHECK (shop_open IN (0, 1)),
    wait_time TEXT NOT NULL DEFAULT '10-15 นาที'
);

-- 3. Ingredients Inventory Table (Drink & Topping Ingredients)
CREATE TABLE ingredients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    emoji TEXT NOT NULL,
    in_stock INTEGER NOT NULL DEFAULT 1 CHECK (in_stock IN (0, 1))
);

-- 4. Drinks & Bakery Menu Table
CREATE TABLE drinks (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('กาแฟ', 'ชาและมัทฉะ', 'นมและโซดา', 'เบเกอรี่')),
    price INTEGER NOT NULL CHECK (price > 0),
    emoji TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    popular INTEGER NOT NULL DEFAULT 0 CHECK (popular IN (0, 1)),
    ingredients_json TEXT NOT NULL DEFAULT '[]',
    stock_qty INTEGER DEFAULT NULL CHECK (stock_qty IS NULL OR stock_qty >= 0),
    is_custom INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1))
);

-- 5. Orders & Queue Status Table
CREATE TABLE orders (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    pickup_name TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    pickup_time TEXT NOT NULL,
    created_at TEXT NOT NULL,
    order_month TEXT NOT NULL,
    total_paid INTEGER NOT NULL CHECK (total_paid >= 0),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'preparing', 'ready', 'completed')),
    sweetness_level INTEGER NOT NULL DEFAULT 100 CHECK (sweetness_level >= 0 AND sweetness_level <= 100),
    loyalty_awarded INTEGER NOT NULL DEFAULT 0 CHECK (loyalty_awarded IN (0, 1)),
    items_json TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
