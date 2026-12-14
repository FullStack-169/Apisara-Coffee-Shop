-- ============================================================================
-- Campus Coffee Queue (UNI BREW Coffee) — Initial Seed Data
-- Pre-populates 3 Test Accounts, 8 Ingredients, 10 Menu Items, and 6 Sample Orders
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Test Accounts (Matches Demo.html ACCOUNTS)
INSERT INTO users (id, name, role, loyalty) VALUES
(1, 'นักศึกษา A', 'customer', 7),
(2, 'นักศึกษา B', 'customer', 4),
(3, 'พี่บาริสต้า', 'staff', 0);

-- 2. Default Store Settings
INSERT INTO store_settings (id, shop_open, wait_time) VALUES
(1, 1, '10-15 นาที');

-- 3. Ingredients Inventory
INSERT INTO ingredients (id, name, emoji, in_stock) VALUES
('ing_coffee', 'เมล็ดกาแฟ (คั่วกลาง/คั่วเข้ม)', '🫘', 1),
('ing_milk', 'นมสดพาสเจอร์ไรส์', '🥛', 1),
('ing_matcha', 'ผงมัทฉะเกียวโต', '🍵', 1),
('ing_thaitea', 'ใบชาไทยคัดพิเศษ', '🍂', 1),
('ing_yuzu', 'ส้มยูซุ & โซดา', '🍋', 1),
('ing_brownsugar', 'ซอสบราวน์ชูการ์', '🍯', 1),
('ing_oatmilk', 'นมโอ๊ต (Oat Milk)', '🌾', 1),
('ing_whip', 'วิปครีม (Whipped Cream)', '🍦', 1);

-- 4. Menu Items (10 Items: 8 Drinks + 2 Bakery Items)
INSERT INTO drinks (id, name, category, price, emoji, description, popular, ingredients_json, stock_qty, is_custom) VALUES
('m1', 'อเมริกาโน่ (Americano)', 'กาแฟ', 55, '☕', 'เอสเพรสโซ่เข้มข้นผสมน้ำแร่เย็นสดชื่น เลือกเมล็ดคั่วได้', 1, '["ing_coffee"]', NULL, 0),
('m2', 'ลาเต้เย็น (Iced Cafe Latte)', 'กาแฟ', 65, '🥛', 'ช็อตเอสเพรสโซ่หอมกรุ่นผสานนมสดแท้ นุ่มละมุน', 1, '["ing_coffee","ing_milk"]', NULL, 0),
('m3', 'เอสเพรสโซ่เย็นสไตล์ไทย', 'กาแฟ', 65, '🧊', 'สูตรเข้มข้น หวานมัน ถึงใจชาวมหาลัยก่อนเข้าเรียน', 0, '["ing_coffee","ing_milk"]', NULL, 0),
('m4', 'คาราเมลมัคคิอาโต้', 'กาแฟ', 75, '🍯', 'กาแฟนมสดราดซอสคาราเมลโฮมเมดหอมหวาน', 0, '["ing_coffee","ing_milk"]', NULL, 0),
('m5', 'อุจิมัทฉะลาเต้ (Uji Matcha)', 'ชาและมัทฉะ', 75, '🍵', 'ผงมัทฉะแท้จากเกียวโต ตีสดแก้วต่อแก้วกับนมสด', 1, '["ing_matcha","ing_milk"]', NULL, 0),
('m6', 'ชาไทยเย็น (Thai Milk Tea)', 'ชาและมัทฉะ', 55, '🧡', 'ใบชาใต้คัดพิเศษ กลิ่นหอมเอกลักษณ์ หวานกำลังดี', 0, '["ing_thaitea","ing_milk"]', NULL, 0),
('m7', 'ยูซุเลมอนโซดา (Yuzu Soda)', 'นมและโซดา', 65, '🍋', 'ส้มยูซุแท้ผสมโซดาซ่า เปรี้ยวหวานสดชื่นแก้ง่วงบ่าย', 1, '["ing_yuzu"]', NULL, 0),
('m8', 'นมสดบราวน์ชูการ์', 'นมและโซดา', 60, '🧋', 'นมสดพาสเจอร์ไรส์เคี่ยวกับน้ำตาลทรายแดงหอมไหม้', 0, '["ing_milk","ing_brownsugar"]', NULL, 0),
('m9', 'ครัวซองต์เนยสดฝรั่งเศส', 'เบเกอรี่', 65, '🥐', 'อบใหม่ร้อนๆ กรอบนอกนุ่มใน หอมเนยแท้ 100%', 1, '[]', 6, 0),
('m10', 'บราวนี่ดาร์กช็อกโกแลต', 'เบเกอรี่', 55, '🍫', 'เนื้อหนึบเข้มข้น ทานคู่กับอเมริกาโน่เข้ากันสุดๆ', 0, '[]', 0, 0);

-- 5. Initial Sample Orders (#U001 - #U006)
INSERT INTO orders (id, user_id, pickup_name, customer_name, pickup_time, created_at, order_month, total_paid, status, sweetness_level, loyalty_awarded, items_json) VALUES
('U001', 1, 'มินท์', 'มินท์ (นักศึกษา A)', 'รับทันที (ASAP)', '14 ธ.ค. 2569 • 11:40', '2026-12', 70, 'preparing', 0, 0,
 '[{"menuId":"m1","category":"กาแฟ","name":"อเมริกาโน่ (Americano)","emoji":"☕","qty":1,"unitPrice":70,"type":"เย็น","bean":"คั่วเข้ม (Dark Roast)","sweet":"หวาน 0% (ไม่หวาน)","toppings":["เพิ่มช็อตกาแฟ (+1 Shot)"],"note":"ไม่รับหลอด"}]'),

('U002', 1, 'มินท์', 'มินท์ (นักศึกษา A)', 'นัดรับ 12:00 น.', '14 ธ.ค. 2569 • 11:44', '2026-12', 65, 'new', 100, 0,
 '[{"menuId":"m9","category":"เบเกอรี่","name":"ครัวซองต์เนยสดฝรั่งเศส","emoji":"🥐","qty":1,"unitPrice":65,"type":"","bean":"","sweet":"","toppings":[],"note":"อุ่นร้อนให้ด้วยครับ"}]'),

('U003', 2, 'พลอย', 'พลอย (นักศึกษา B)', 'รับทันที (ASAP)', '14 ธ.ค. 2569 • 11:38', '2026-12', 90, 'ready', 25, 0,
 '[{"menuId":"m5","category":"ชาและมัทฉะ","name":"อุจิมัทฉะลาเต้ (Uji Matcha)","emoji":"🍵","qty":1,"unitPrice":90,"type":"เย็น","bean":"","sweet":"หวาน 25% (หวานน้อยมาก)","toppings":["เปลี่ยนเป็นนมโอ๊ต (Oat Milk)"],"note":""}]'),

('U004', 1, 'มินท์', 'มินท์ (นักศึกษา A)', 'รับทันที (ASAP)', '13 ธ.ค. 2569 • 09:15', '2026-12', 65, 'completed', 100, 1,
 '[{"menuId":"m2","category":"กาแฟ","name":"ลาเต้เย็น (Iced Cafe Latte)","emoji":"🥛","qty":1,"unitPrice":65,"type":"เย็น","bean":"คั่วกลาง (House Blend)","sweet":"หวาน 100% (ปกติ)","toppings":[],"note":""}]'),

('U005', 2, 'พลอย', 'พลอย (นักศึกษา B)', 'นัดรับ 14:30 น.', '22 พ.ย. 2569 • 14:10', '2026-11', 65, 'completed', 100, 1,
 '[{"menuId":"m7","category":"นมและโซดา","name":"ยูซุเลมอนโซดา (Yuzu Soda)","emoji":"🍋","qty":1,"unitPrice":65,"type":"เย็น","bean":"","sweet":"หวาน 100% (ปกติ)","toppings":[],"note":""}]'),

('U006', 1, 'มินท์', 'มินท์ (นักศึกษา A)', 'รับทันที (ASAP)', '18 ต.ค. 2569 • 10:05', '2026-10', 55, 'completed', 50, 1,
 '[{"menuId":"m6","category":"ชาและมัทฉะ","name":"ชาไทยเย็น (Thai Milk Tea)","emoji":"🧡","qty":1,"unitPrice":55,"type":"เย็น","bean":"","sweet":"หวาน 50% (หวานกำลังดี)","toppings":[],"note":""}]');
