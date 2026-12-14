# รายงานสรุปการออกแบบสถาปัตยกรรมและความปลอดภัย (Architecture & Threat Model)
**รายวิชา:** DTI 201 | **โปรเจกต์:** UNI BREW Coffee — Campus Coffee Queue

---

## 1. สถาปัตยกรรมระบบ (System Architecture)

ระบบออกแบบเป็นสถาปัตยกรรมแบบ **3-Tier Client-Server Architecture**:
1. **Presentation Tier (`frontend/`):** พัฒนาด้วย React + Vite + Tailwind CSS รองรับการใช้งานทั้งหน้าจอมือถือของนักศึกษา (320px+) และหน้าจอแท็บเล็ต/คอมพิวเตอร์ของบาริสต้า (1280px) โดยแยกการเรียก HTTP ออกจาก UI ผ่าน Service Layer (`frontend/src/api.js`) และใช้ Vite Proxy (`/api`) เพื่อหลีกเลี่ยงปัญหา CORS
2. **Application Tier (`backend/`):** พัฒนาด้วย Node.js + Express แยกส่วนประกาศเส้นทาง API (`app.js`) ออกจากส่วนเปิดพอร์ต (`server.js`) เพื่อให้ชุดทดสอบอัตโนมัติ (`api.test.js`) สามารถจำลองเซิร์ฟเวอร์ด้วยฐานข้อมูลในหน่วยความจำ (`:memory:`) ได้อย่างรวดเร็ว
3. **Data Tier (`backend/db/` & SQLite):** ใช้ฐานข้อมูล SQLite พร้อมเปิดใช้งาน `PRAGMA foreign_keys = ON;` และกำหนดข้อจำกัดระดับตาราง (`CHECK` constraints) เพื่อรับประกันความถูกต้องของข้อมูล

---

## 2. การออกแบบความปลอดภัยและแบบจำลองภัยคุกคาม (Threat Model)

| ภัยคุกคาม (Threat) | ความเสี่ยงหากไม่ป้องกัน | มาตรการป้องกันในระบบ (Mitigation) |
| :--- | :--- | :--- |
| **Broken Object Level Authorization (BOLA)** | นักศึกษา A เปลี่ยนเลขคิวใน URL/API เพื่อแอบดูหรือกดยกเลิกออเดอร์ของนักศึกษา B | ตรวจสอบ `req.user.id` จากส่วนหัว `X-User-Id` เทียบกับ `order.user_id` ทุกครั้งก่อนส่งข้อมูลหรือลบออเดอร์ หากไม่ตรงกันจะปฏิเสธด้วย `403 Forbidden` |
| **Privilege Escalation (ยกระดับสิทธิ์)** | ลูกค้าส่งคำขอ `PATCH /api/orders/:id/status` หรือปิดวัตถุดิบหน้าร้านเอง | ใช้ Middleware `requireStaff` ตรวจสอบ `req.user.role === 'staff'` ในทุกเส้นทางจัดการร้านและ KDS |
| **Price Tampering (แก้ไขราคาฝั่ง Client)** | ผู้ไม่หวังดีแก้ไข JSON payload ส่ง `unitPrice: 1` บาทเข้ามาสร้างออเดอร์ | ฝั่ง Backend (`app.js`) ละทิ้งราคาที่ส่งมาจาก Client และดึงราคาฐานจากตาราง `drinks` มาคำนวณบวกค่าปั่น/เมล็ดคั่ว/ท็อปปิ้งใหม่ทั้งหมด |
| **Invalid State Transition (ยกเลิกคิวที่ชงแล้ว)** | ลูกค้ากดยกเลิกออเดอร์ขณะที่บาริสต้าชงเสร็จแล้ว ทำให้ร้านสูญเสียวัตถุดิบ | บังคับกฎทางธุรกิจใน `DELETE /api/orders/:id` หากสถานะเป็น `preparing` หรือ `ready` จะคืนค่า `409 Conflict` ทันที |
| **Malformed Input / Injection** | ส่งระดับความหวานนอกช่วง (เช่น 101%) หรือชื่อผู้รับที่มีอักขระแปลกปลอม | ตรวจสอบข้อมูลนำเข้าทั้งฝั่ง Frontend และ Backend (คืนค่า `422 Unprocessable Entity`) และใช้ Parameterized Queries (`?`) ทุกคำสั่ง SQL |

---

## 3. การทดสอบอัตโนมัติและ Continuous Integration (CI)

- **Automated Testing (`backend/test/api.test.js`):** ครอบคลุม 9 กรณีทดสอบสำคัญ ทั้ง Health Check, BOLA Isolation, Direct Object Access (403), Sweetness & Name Validation (422), Server-side Pricing (201), Business Rule Conflict (409) และ Staff RBAC (200)
- **GitHub Actions (`.github/workflows/ci.yml`):** ทำงานอัตโนมัติทุกครั้งที่มีการ Push หรือ Pull Request โดยรันทั้ง `npm test` ฝั่ง Backend และ `npm run build` ฝั่ง Frontend เพื่อเป็น Quality Gate ก่อนนำขึ้นใช้งานจริง
