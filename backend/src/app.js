import express from 'express';
import cors from 'cors';
import { requestIdMiddleware, authMiddleware, requireStaff } from './middleware.js';

const TOPPING_PRICES = {
  'เปลี่ยนเป็นนมโอ๊ต (Oat Milk)': { price: 15, ingredientId: 'ing_oatmilk' },
  'เพิ่มช็อตกาแฟ (+1 Shot)': { price: 15, ingredientId: 'ing_coffee' },
  'วิปครีม (Whipped Cream)': { price: 10, ingredientId: 'ing_whip' }
};

const VALID_TYPES = ['', 'ร้อน', 'เย็น', 'ปั่น'];
const VALID_BEANS = ['', 'คั่วกลาง (House Blend)', 'คั่วเข้ม (Dark Roast)', 'คั่วอ่อนพิเศษ (Fruity)'];
const VALID_STATUSES = ['new', 'preparing', 'ready', 'completed'];
const PICKUP_NAME_REGEX = /^[A-Za-z฀-๿\s]+$/;

function parseSweetnessNumber(sweetLabel) {
  if (!sweetLabel) return 100;
  if (typeof sweetLabel === 'number') return sweetLabel;
  const match = String(sweetLabel).match(/(\d+)/);
  return match ? Number(match[1]) : 100;
}

/**
 * Creates the Express application bound to the provided SQLite database instance.
 * Separated from server.js so automated tests can run against in-memory databases cleanly.
 */
export function createApp(db) {
  const app = express();

  app.use(cors({
    origin: process.env.CORS_ORIGIN || true,
    exposedHeaders: ['X-Request-Id']
  }));
  app.use(express.json());
  app.use(requestIdMiddleware);

  // =========================================================================
  // 1. HEALTH CHECK ENDPOINT
  // =========================================================================
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'campus-coffee-queue-api',
      timestamp: new Date().toISOString()
    });
  });

  // =========================================================================
  // 2. AUTH & BOOTSTRAP STATE (Accounts, Store Settings, Ingredients)
  // =========================================================================
  app.get('/api/bootstrap', authMiddleware(db), (req, res) => {
    const accounts = db.prepare('SELECT id, name, role, loyalty FROM users ORDER BY id ASC').all();
    const store = db.prepare('SELECT shop_open, wait_time FROM store_settings WHERE id = 1').get();
    const ingredients = db.prepare('SELECT id, name, emoji, in_stock FROM ingredients').all().map(i => ({
      id: i.id,
      name: i.name,
      emoji: i.emoji,
      inStock: Boolean(i.in_stock)
    }));

    res.json({
      currentUser: req.user,
      accounts,
      store: {
        shopOpen: Boolean(store?.shop_open ?? 1),
        waitTime: store?.wait_time || '10-15 นาที'
      },
      ingredients
    });
  });

  // =========================================================================
  // 3. DRINKS & BAKERY MENU ENDPOINTS
  // =========================================================================
  app.get('/api/drinks', authMiddleware(db), (req, res) => {
    const rows = db.prepare('SELECT * FROM drinks').all();
    const drinks = rows.map(row => ({
      id: row.id,
      name: row.name,
      category: row.category,
      price: row.price,
      emoji: row.emoji,
      desc: row.description,
      popular: Boolean(row.popular),
      ingredients: JSON.parse(row.ingredients_json || '[]'),
      stockQty: row.stock_qty,
      isCustom: Boolean(row.is_custom)
    }));
    res.json({ drinks });
  });

  // Staff: Create a new menu item
  app.post('/api/drinks', authMiddleware(db), requireStaff, (req, res) => {
    const { name, category, price, emoji, desc, popular, ingredients, stockQty } = req.body || {};

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(422).json({ error: 'Validation Error', message: 'กรุณาระบุชื่อเมนู' });
    }
    const validCategories = ['กาแฟ', 'ชาและมัทฉะ', 'นมและโซดา', 'เบเกอรี่'];
    if (!validCategories.includes(category)) {
      return res.status(422).json({ error: 'Validation Error', message: 'หมวดหมู่สินค้าไม่ถูกต้อง' });
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(422).json({ error: 'Validation Error', message: 'ราคาสินค้าต้องมากกว่า 0 บาท' });
    }

    const id = `m_${Date.now()}`;
    const isBakery = category === 'เบเกอรี่';
    const cleanStockQty = isBakery ? Math.max(0, Number(stockQty ?? 10)) : null;
    const cleanIngredients = !isBakery && Array.isArray(ingredients) ? JSON.stringify(ingredients) : '[]';

    db.prepare(`
      INSERT INTO drinks (id, name, category, price, emoji, description, popular, ingredients_json, stock_qty, is_custom)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      name.trim(),
      category,
      numericPrice,
      emoji || '☕',
      (desc || `เมนูพิเศษสูตรของร้าน UNI BREW (${category})`).trim(),
      popular ? 1 : 0,
      cleanIngredients,
      cleanStockQty
    );

    res.status(201).json({
      message: 'เพิ่มเมนูใหม่สำเร็จ',
      drink: {
        id,
        name: name.trim(),
        category,
        price: numericPrice,
        emoji: emoji || '☕',
        desc: (desc || `เมนูพิเศษสูตรของร้าน UNI BREW (${category})`).trim(),
        popular: Boolean(popular),
        ingredients: isBakery ? [] : (ingredients || []),
        stockQty: cleanStockQty,
        isCustom: true
      }
    });
  });

  // Staff: Delete custom menu item
  app.delete('/api/drinks/:id', authMiddleware(db), requireStaff, (req, res) => {
    const existing = db.prepare('SELECT id, name FROM drinks WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Not Found', message: 'ไม่พบเมนูที่ต้องการลบ' });
    }
    db.prepare('DELETE FROM drinks WHERE id = ?').run(req.params.id);
    res.json({ message: `ลบเมนู "${existing.name}" สำเร็จ` });
  });

  // Staff: Adjust bakery stock quantity
  app.patch('/api/drinks/:id/stock', authMiddleware(db), requireStaff, (req, res) => {
    const drink = db.prepare('SELECT * FROM drinks WHERE id = ?').get(req.params.id);
    if (!drink || drink.category !== 'เบเกอรี่') {
      return res.status(404).json({ error: 'Not Found', message: 'ไม่พบรายการเบเกอรี่' });
    }
    const delta = Number(req.body?.delta || 0);
    const nextQty = Math.max(0, (drink.stock_qty ?? 0) + delta);
    db.prepare('UPDATE drinks SET stock_qty = ? WHERE id = ?').run(nextQty, drink.id);
    res.json({ id: drink.id, stockQty: nextQty });
  });

  // Staff: Toggle ingredient availability
  app.patch('/api/ingredients/:id', authMiddleware(db), requireStaff, (req, res) => {
    const ing = db.prepare('SELECT * FROM ingredients WHERE id = ?').get(req.params.id);
    if (!ing) {
      return res.status(404).json({ error: 'Not Found', message: 'ไม่พบวัตถุดิบ' });
    }
    const nextState = ing.in_stock ? 0 : 1;
    db.prepare('UPDATE ingredients SET in_stock = ? WHERE id = ?').run(nextState, ing.id);
    res.json({ id: ing.id, name: ing.name, inStock: Boolean(nextState) });
  });

  // Staff: Toggle shop open/close or update wait time
  app.patch('/api/store', authMiddleware(db), requireStaff, (req, res) => {
    const current = db.prepare('SELECT shop_open, wait_time FROM store_settings WHERE id = 1').get();
    const nextShopOpen = typeof req.body?.shopOpen === 'boolean'
      ? (req.body.shopOpen ? 1 : 0)
      : current.shop_open;
    const nextWaitTime = typeof req.body?.waitTime === 'string' && req.body.waitTime.trim()
      ? req.body.waitTime.trim()
      : current.wait_time;

    db.prepare('UPDATE store_settings SET shop_open = ?, wait_time = ? WHERE id = 1').run(nextShopOpen, nextWaitTime);
    res.json({
      shopOpen: Boolean(nextShopOpen),
      waitTime: nextWaitTime
    });
  });

  // =========================================================================
  // 4. ORDERS ENDPOINTS (BOLA PROTECTED + SERVER-SIDE PRICING & VALIDATION)
  // =========================================================================
  app.get('/api/orders', authMiddleware(db), (req, res) => {
    let rows;
    if (req.user.role === 'staff') {
      // Barista staff can view all customer orders across the shop
      rows = db.prepare('SELECT * FROM orders ORDER BY rowid DESC').all();
    } else {
      // BOLA Enforcement: Customer can ONLY view their own orders
      rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY rowid DESC').all(req.user.id);
    }

    const orders = rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      pickupName: row.pickup_name,
      customerName: row.customer_name,
      pickupTime: row.pickup_time,
      createdAt: row.created_at,
      orderMonth: row.order_month,
      totalPaid: row.total_paid,
      status: row.status,
      sweetnessLevel: row.sweetness_level,
      loyaltyAwarded: Boolean(row.loyalty_awarded),
      items: JSON.parse(row.items_json || '[]')
    }));

    res.json({ orders });
  });

  // View single order with strict BOLA check
  app.get('/api/orders/:id', authMiddleware(db), (req, res) => {
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'Not Found', message: 'ไม่พบคำสั่งซื้อ' });
    }
    if (req.user.role !== 'staff' && row.user_id !== req.user.id) {
      return res.status(403).json({
        error: 'Forbidden (BOLA)',
        message: 'คุณไม่มีสิทธิ์เข้าถึงข้อมูลออเดอร์ของลูกค้ารายอื่น'
      });
    }
    res.json({
      order: {
        id: row.id,
        userId: row.user_id,
        pickupName: row.pickup_name,
        customerName: row.customer_name,
        pickupTime: row.pickup_time,
        createdAt: row.created_at,
        orderMonth: row.order_month,
        totalPaid: row.total_paid,
        status: row.status,
        items: JSON.parse(row.items_json || '[]')
      }
    });
  });

  // Create new order (Server-side validation + server-side price calculation)
  app.post('/api/orders', authMiddleware(db), (req, res) => {
    const store = db.prepare('SELECT shop_open, wait_time FROM store_settings WHERE id = 1').get();
    if (!store || !store.shop_open) {
      return res.status(409).json({
        error: 'Shop Closed',
        message: 'ขณะนี้ร้านพักรับออเดอร์ชั่วคราว'
      });
    }

   const { pickupName, pickupTime, pickupMode, rawPickupTime, items } = req.body || {};

    // ตรวจสอบเวลาเปิดร้าน 08:30 - 16:30 และเวลานัดรับขั้นต่ำ/สูงสุดตามความเร็วบาริสต้า
    if (process.env.NODE_ENV !== 'test') {
      const match = String(store.wait_time || '15').match(/(\d+)(?!.*\d)/);
      const prepMins = match ? Number(match[1]) : 15;
      const nowCheck = new Date();
      const nowMins = nowCheck.getHours() * 60 + nowCheck.getMinutes();
      const OPEN_MIN = 8 * 60 + 30;   // 08:30
      const CLOSE_MIN = 23 * 60 + 59; // 16:30 ตอนนี้ทดสอบจึงใช้เวลาถึง 23.59

      if (nowMins < OPEN_MIN || nowMins > CLOSE_MIN) {
        return res.status(409).json({
          error: 'Outside Operating Hours',
          message: 'ขณะนี้ร้านปิดอยู่ ให้สั่งในเวลา 08:30 – 16:30 น.'
        });
      }

      if (pickupMode === 'scheduled') {
        const [h, m] = String(rawPickupTime || '').split(':').map(Number);
        const chosenMins = Number.isInteger(h) && Number.isInteger(m) ? h * 60 + m : null;
        const minAllowed = nowMins + prepMins;
        const maxAllowed = CLOSE_MIN + prepMins;

        if (chosenMins === null || chosenMins < minAllowed || chosenMins > maxAllowed) {
          return res.status(422).json({
            error: 'Validation Error',
            message: 'เวลานัดรับไม่อยู่ในช่วงที่กำหนด (ต้องบวกเวลาเตรียมของบาริสต้าและไม่เกินเวลาปิดร้าน)'
          });
        }
      }
    }

    // Validate pickupName (Thai or English letters, 1-25 chars)
    const cleanPickupName = typeof pickupName === 'string' ? pickupName.trim() : '';
    if (!cleanPickupName || cleanPickupName.length > 25 || !PICKUP_NAME_REGEX.test(cleanPickupName)) {
      return res.status(422).json({
        error: 'Validation Error',
        message: 'กรุณากรอกชื่อผู้มารับ (เฉพาะภาษาไทยหรืออังกฤษ 1–25 ตัวอักษร ห้ามมีตัวเลขหรืออักขระพิเศษ)'
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(422).json({
        error: 'Validation Error',
        message: 'กรุณาเลือกสินค้าอย่างน้อย 1 รายการ'
      });
    }

    const verifiedItems = [];
    let grandTotal = 0;
    let primarySweetness = 100;

    for (const item of items) {
      const drink = db.prepare('SELECT * FROM drinks WHERE id = ?').get(item.menuId);
      if (!drink) {
        return res.status(422).json({
          error: 'Validation Error',
          message: `ไม่พบเมนูรหัส ${item.menuId}`
        });
      }

      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty <= 0 || qty > 50) {
        return res.status(422).json({
          error: 'Validation Error',
          message: 'จำนวนสินค้าไม่ถูกต้อง (ต้องอยู่ระหว่าง 1–50)'
        });
      }

      // Check stock / ingredient availability
      if (drink.category === 'เบเกอรี่') {
        const availableQty = drink.stock_qty ?? 0;
        if (qty > availableQty) {
          return res.status(422).json({
            error: 'Out of Stock',
            message: `สินค้า "${drink.name}" คงเหลือ ${availableQty} ชิ้น ไม่เพียงพอ`
          });
        }
      } else {
        const reqIngs = JSON.parse(drink.ingredients_json || '[]');
        for (const ingId of reqIngs) {
          const ing = db.prepare('SELECT name, in_stock FROM ingredients WHERE id = ?').get(ingId);
          if (ing && !ing.in_stock) {
            return res.status(422).json({
              error: 'Ingredient Out of Stock',
              message: `วัตถุดิบ "${ing.name}" สำหรับเมนู "${drink.name}" หมดชั่วคราว`
            });
          }
        }
      }

      // Validate sweetness level (0 - 100)
      const sweetNum = item.sweetnessLevel !== undefined
        ? Number(item.sweetnessLevel)
        : parseSweetnessNumber(item.sweet);

      if (!Number.isFinite(sweetNum) || sweetNum < 0 || sweetNum > 100) {
        return res.status(422).json({
          error: 'Validation Error',
          message: 'ระดับความหวานต้องอยู่ระหว่าง 0 ถึง 100 เท่านั้น'
        });
      }
      primarySweetness = sweetNum;

      // Validate drink type & bean
      const type = drink.category === 'เบเกอรี่' ? '' : (item.type || 'เย็น');
      if (!VALID_TYPES.includes(type)) {
        return res.status(422).json({ error: 'Validation Error', message: 'รูปแบบเครื่องดื่มไม่ถูกต้อง' });
      }

      const bean = drink.category === 'กาแฟ' ? (item.bean || 'คั่วกลาง (House Blend)') : '';
      if (!VALID_BEANS.includes(bean)) {
        return res.status(422).json({ error: 'Validation Error', message: 'ประเภทเมล็ดกาแฟไม่ถูกต้อง' });
      }

      // Server-side price calculation (Never trust client-submitted unitPrice)
      let calculatedUnitPrice = drink.price;
      if (type === 'ปั่น') calculatedUnitPrice += 10;
      if (bean === 'คั่วอ่อนพิเศษ (Fruity)') calculatedUnitPrice += 15;

      const selectedToppings = Array.isArray(item.toppings) ? item.toppings : [];
      for (const topLabel of selectedToppings) {
        const topInfo = TOPPING_PRICES[topLabel];
        if (!topInfo) {
          return res.status(422).json({ error: 'Validation Error', message: `ท็อปปิ้งไม่ถูกต้อง: ${topLabel}` });
        }
        const ing = db.prepare('SELECT in_stock FROM ingredients WHERE id = ?').get(topInfo.ingredientId);
        if (ing && !ing.in_stock) {
          return res.status(422).json({ error: 'Out of Stock', message: `ท็อปปิ้ง "${topLabel}" หมดชั่วคราว` });
        }
        calculatedUnitPrice += topInfo.price;
      }

      grandTotal += calculatedUnitPrice * qty;

      verifiedItems.push({
        menuId: drink.id,
        category: drink.category,
        name: drink.name,
        emoji: drink.emoji,
        qty,
        unitPrice: calculatedUnitPrice,
        type,
        bean,
        sweet: drink.category === 'เบเกอรี่' ? '' : (item.sweet || `หวาน ${sweetNum}%`),
        toppings: selectedToppings,
        note: typeof item.note === 'string' ? item.note.trim() : ''
      });
    }

    // Generate next Queue ID (e.g., U007)
    const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM orders').get();
    let nextNum = (countRow?.cnt || 0) + 1;
    let orderId = `U${String(nextNum).padStart(3, '0')}`;
    while (db.prepare('SELECT id FROM orders WHERE id = ?').get(orderId)) {
      nextNum += 1;
      orderId = `U${String(nextNum).padStart(3, '0')}`;
    }

    const now = new Date();
    const thaiMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const createdAt = `${now.getDate()} ${thaiMonthsShort[now.getMonth()]} ${now.getFullYear() + 543} • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const orderMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const customerName = `${cleanPickupName} (${req.user.name})`;
    const cleanPickupTime = typeof pickupTime === 'string' && pickupTime.trim() ? pickupTime.trim() : 'รับทันที';

    db.prepare(`
      INSERT INTO orders (id, user_id, pickup_name, customer_name, pickup_time, created_at, order_month, total_paid, status, sweetness_level, loyalty_awarded, items_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, 0, ?)
    `).run(
      orderId,
      req.user.id,
      cleanPickupName,
      customerName,
      cleanPickupTime,
      createdAt,
      orderMonth,
      grandTotal,
      primarySweetness,
      JSON.stringify(verifiedItems)
    );

    // Deduct bakery piece stock
    for (const vItem of verifiedItems) {
      if (vItem.category === 'เบเกอรี่') {
        db.prepare('UPDATE drinks SET stock_qty = MAX(0, stock_qty - ?) WHERE id = ?').run(vItem.qty, vItem.menuId);
      }
    }

    res.status(201).json({
      message: 'สร้างคำสั่งซื้อสำเร็จ',
      order: {
        id: orderId,
        userId: req.user.id,
        pickupName: cleanPickupName,
        customerName,
        pickupTime: cleanPickupTime,
        createdAt,
        orderMonth,
        totalPaid: grandTotal,
        status: 'new',
        sweetnessLevel: primarySweetness,
        loyaltyAwarded: false,
        items: verifiedItems
      }
    });
  });

  // Update order status (Staff KDS progression: new -> preparing -> ready -> completed)
  app.patch('/api/orders/:id/status', authMiddleware(db), requireStaff, (req, res) => {
    const { status } = req.body || {};
    if (!VALID_STATUSES.includes(status)) {
      return res.status(422).json({
        error: 'Validation Error',
        message: 'สถานะออเดอร์ไม่ถูกต้อง'
      });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Not Found', message: 'ไม่พบคำสั่งซื้อ' });
    }

    let loyaltyAwarded = order.loyalty_awarded;

    // Award loyalty stamps upon order completion (1 stamp per drink cup, capped at 10)
    if (status === 'completed' && !order.loyalty_awarded) {
      loyaltyAwarded = 1;
      const owner = db.prepare('SELECT id, role, loyalty FROM users WHERE id = ?').get(order.user_id);
      if (owner && owner.role === 'customer') {
        const items = JSON.parse(order.items_json || '[]');
        const drinkCups = items
          .filter(i => i.category !== 'เบเกอรี่')
          .reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
        if (drinkCups > 0) {
          const nextLoyalty = Math.min(10, (owner.loyalty || 0) + drinkCups);
          db.prepare('UPDATE users SET loyalty = ? WHERE id = ?').run(nextLoyalty, owner.id);
        }
      }
    }

    db.prepare('UPDATE orders SET status = ?, loyalty_awarded = ? WHERE id = ?').run(status, loyaltyAwarded, order.id);

    res.json({
      id: order.id,
      status,
      loyaltyAwarded: Boolean(loyaltyAwarded)
    });
  });

  // Cancel / Delete an order (BOLA + Business Rule: 409 Conflict if preparing/ready)
  app.delete('/api/orders/:id', authMiddleware(db), (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Not Found', message: 'ไม่พบคำสั่งซื้อ' });
    }

    // 1. BOLA Ownership Verification
    if (order.user_id !== req.user.id && req.user.role !== 'staff') {
      return res.status(403).json({
        error: 'Forbidden (BOLA)',
        message: 'คุณไม่มีสิทธิ์ยกเลิกออเดอร์ของลูกค้ารายอื่น'
      });
    }

    // 2. Business Rule: Cannot cancel an order once barista started brewing or finished
    if (order.status === 'preparing' || order.status === 'ready') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'ไม่สามารถยกเลิกออเดอร์ที่บาริสต้ากำลังชงหรือเสร็จแล้วได้'
      });
    }

    // Restore bakery stock if cancelled
    const items = JSON.parse(order.items_json || '[]');
    for (const item of items) {
      if (item.category === 'เบเกอรี่') {
        db.prepare('UPDATE drinks SET stock_qty = stock_qty + ? WHERE id = ?').run(item.qty, item.menuId);
      }
    }

    db.prepare('DELETE FROM orders WHERE id = ?').run(order.id);
    res.json({ message: `ยกเลิกคิว #${order.id} สำเร็จ` });
  });

  return app;
}
