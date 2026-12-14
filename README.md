# Campus Coffee Queue (DTI 201)

ระบบสั่งเครื่องดื่มและจัดการคิวหน้าร้านกาแฟในมหาวิทยาลัย (**UNI BREW Coffee — ใต้ตึกคณะวิศวะฯ**) พัฒนาตามเกณฑ์รายวิชา **DTI 201 (Labs 01–16)** ครบทั้งฝั่งลูกค้า (Customer Ordering, Live Queue Tracking, Order History, Digital Loyalty Card) และฝั่งพนักงานบาริสต้า (Barista KDS 3-Column Board, Real-time Ingredient & Bakery Stock Management, Monthly Sales History)

---

## โครงสร้างโปรเจกต์ (Project Structure)

```text
campus-coffee-queue/
├── .github/workflows/ci.yml      # GitHub Actions CI (Backend Tests + Frontend Build)
├── backend/
│   ├── db/
│   │   ├── schema.sql            # โครงสร้างตาราง SQLite + Foreign Keys + CHECK
│   │   └── seed.sql              # ข้อมูลตั้งต้น (บัญชีทดสอบ 3 ราย + เมนู 10 รายการ + คิวตัวอย่าง)
│   ├── src/
│   │   ├── db.js                 # ตัวเชื่อมต่อ SQLite (PRAGMA foreign_keys = ON)
│   │   ├── middleware.js         # X-Request-Id, X-User-Id Auth และ requireStaff
│   │   ├── app.js                # REST API + Server-side Pricing + BOLA + กฎ 409/422
│   │   └── server.js             # จุดเริ่มต้นเปิดพอร์ต HTTP 3000
│   ├── test/
│   │   └── api.test.js           # ชุดทดสอบอัตโนมัติ 9 กรณี (node:test)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api.js                # Service Layer จัดการ fetch และ HTTP Error
│   │   ├── App.jsx               # หน้าจอหลัก (ลูกค้า + บาริสต้า KDS + Modals ครบทุกฟีเจอร์)
│   │   ├── index.css             # Responsive Styles & Animations (320px - 1280px)
│   │   └── main.jsx              # จุดเริ่มต้น React DOM
│   ├── index.html
│   ├── vite.config.js            # ตั้งค่า Vite + Proxy /api ไปยังพอร์ต 3000
│   └── package.json
├── dataset/
│   └── learning-traces.jsonl     # บันทึกการแก้ปัญหาทางเทคนิคสำหรับ RAG (Lab 14)
├── docs/
│   └── evidence-logs.txt         # หลักฐานผลรันคำสั่ง curl และ npm test
├── compose.yaml                  # รันทั้งระบบด้วย Docker Compose + Volume coffee_data
├── .env.example
├── .gitignore
├── README.md
└── REPORT.md
```

---

## วิธีติดตั้งและรันระบบ (Quick Start)

### วิธีที่ 1: รันด้วย Docker Compose (คำสั่งเดียวครบทั้งระบบ — Lab 13)

```bash
docker compose up --build
```

- **Frontend (React + Vite):** http://localhost:5173
- **Backend API:** http://localhost:3000/health
- **Persistent Volume:** ข้อมูล SQLite ถูกเก็บถาวรใน `coffee_data`

### วิธีที่ 2: รันแยก Backend และ Frontend บนเครื่อง (Local Development)

1. **เปิด Terminal ที่ 1 (Backend):**

```bash
cd backend
npm install
npm test      # รันชุดทดสอบอัตโนมัติ 9 กรณี
npm start     # เปิดเซิร์ฟเวอร์ที่ http://localhost:3000
```

2. **เปิด Terminal ที่ 2 (Frontend):**

```bash
cd frontend
npm install
npm run dev   # เปิดหน้าเว็บที่ http://localhost:5173
```

---

## ตารางเชื่อมข้อกล่าวอ้างกับหลักฐาน (Claim-to-Evidence Matrix — Labs 15–16)

| ข้อกล่าวอ้างของระบบ (Claim)                                                                                       | ไฟล์โค้ดที่รับผิดชอบ        | คำสั่งตรวจสอบซ้ำ (Verification Command)                       | ผลลัพธ์ที่คาดหวัง                                                          |
| :----------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- | :---------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| **1. ป้องกันช่องโหว่ BOLA** ลูกค้าดูหรือยกเลิกคิวของคนอื่นไม่ได้            | `backend/src/middleware.jsbackend/src/app.js` | `curl -i -H "X-User-Id: 1" http://localhost:3000/api/orders/U003`           | `HTTP/1.1 403 Forbidden`                                                                  |
| **2. ป้องกันการยกเลิกคิวที่กำลังชง** ตามกฎทางธุรกิจ                                 | `backend/src/app.js`                          | `curl -i -X DELETE -H "X-User-Id: 1" http://localhost:3000/api/orders/U001` | `HTTP/1.1 409 Conflict`                                                                   |
| **3. ตรวจสอบความถูกต้องของข้อมูลนำเข้า** (ความหวาน 0–100 และชื่อผู้รับ) | `backend/src/app.jsbackend/db/schema.sql`     | `cd backend && npm test` (Test Cases 5 & 6)                                 | `HTTP/1.1 422 Unprocessable Entity`                                                       |
| **4. คำนวณราคาฝั่งเซิร์ฟเวอร์** ป้องกันการแก้ราคาจากหน้าเว็บ               | `backend/src/app.js`                          | `cd backend && npm test` (Test Case 7)                                      | คืนค่า `201 Created` พร้อมยอดเงินที่คำนวณใหม่ถูกต้อง |
| **5. สิทธิ์เฉพาะบาริสต้า (RBAC)** ในการอัปเดตสถานะคิวและสต็อก                    | `backend/src/middleware.js`                   | `cd backend && npm test` (Test Case 9)                                      | ลูกค้าได้ `403`, บาริสต้าได้ `200 OK`                               |
| **6. ความคงอยู่ของข้อมูลใน Docker Volume** แม้รีสตาร์ต Container                               | `compose.yaml`                                | `docker compose down && docker compose up -d`                               | ออเดอร์และสต็อกที่แก้ไขยังคงอยู่ครบถ้วน              |
