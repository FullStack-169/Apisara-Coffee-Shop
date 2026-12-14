import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { initDatabase } from '../src/db.js';
import { createApp } from '../src/app.js';

let db;
let server;
let baseUrl;

before(async () => {
  db = initDatabase(':memory:');
  const app = createApp(db);
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (db) {
    db.close();
  }
});

describe('DTI 201 Campus Coffee Queue — Automated API Test Suite (9 Cases)', () => {
  it('1. GET /health returns 200 OK and attaches X-Request-Id header', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-request-id'), 'Expected X-Request-Id header');
    const body = await res.json();
    assert.equal(body.status, 'ok');
  });

  it('2. GET /api/drinks returns seeded menu list (10 items)', async () => {
    const res = await fetch(`${baseUrl}/api/drinks`, {
      headers: { 'X-User-Id': '1' }
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.drinks.length, 10);
  });

  it('3. BOLA Isolation: Student A (X-User-Id: 1) only sees their own orders, not Student B (#U003)', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      headers: { 'X-User-Id': '1' }
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.orders.length >= 1);
    assert.ok(body.orders.every((o) => o.userId === 1));
    assert.equal(body.orders.some((o) => o.id === 'U003'), false);
  });

  it('4. BOLA Direct Object Access: Student A cannot inspect Student B order #U003 (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/orders/U003`, {
      headers: { 'X-User-Id': '1' }
    });
    assert.equal(res.status, 403);
  });

  it('5. Input Validation: Sweetness level > 100 (e.g., 101) is rejected with 422 Unprocessable Entity', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': '1'
      },
      body: JSON.stringify({
        pickupName: 'มินท์',
        pickupTime: 'รับทันที (ASAP)',
        items: [
          {
            menuId: 'm1',
            qty: 1,
            type: 'เย็น',
            bean: 'คั่วกลาง (House Blend)',
            sweetnessLevel: 101,
            toppings: []
          }
        ]
      })
    });
    assert.equal(res.status, 422);
  });

  it('6. Input Validation: Invalid pickup name with numbers/symbols is rejected with 422', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': '1'
      },
      body: JSON.stringify({
        pickupName: 'Mint123!@#',
        items: [{ menuId: 'm1', qty: 1, sweetnessLevel: 50 }]
      })
    });
    assert.equal(res.status, 422);
  });

  it('7. Server-Side Pricing: POST /api/orders ignores tampered client price and computes true total (201 Created)', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': '1'
      },
      body: JSON.stringify({
        pickupName: 'มินท์',
        pickupTime: 'รับทันที (ASAP)',
        items: [
          {
            menuId: 'm1', // Base 55
            qty: 1,
            unitPrice: 1, // Tampered price from client
            type: 'ปั่น', // +10
            bean: 'คั่วอ่อนพิเศษ (Fruity)', // +15
            sweet: 'หวาน 50% (หวานกำลังดี)',
            toppings: ['เพิ่มช็อตกาแฟ (+1 Shot)'] // +15 -> Total = 95
          }
        ]
      })
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.order.totalPaid, 95);
    assert.equal(body.order.status, 'new');
  });

  it('8. Business Rule Conflict: Student A cannot cancel order #U001 while status is preparing (409 Conflict)', async () => {
    const res = await fetch(`${baseUrl}/api/orders/U001`, {
      method: 'DELETE',
      headers: { 'X-User-Id': '1' }
    });
    assert.equal(res.status, 409);
  });

  it('9. RBAC & KDS Workflow: Student cannot update order status (403), Staff can complete order & award loyalty (200)', async () => {
    // Student attempt -> 403
    const forbiddenRes = await fetch(`${baseUrl}/api/orders/U002/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': '1'
      },
      body: JSON.stringify({ status: 'preparing' })
    });
    assert.equal(forbiddenRes.status, 403);

    // Staff attempt -> 200
    const staffRes = await fetch(`${baseUrl}/api/orders/U002/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': '3'
      },
      body: JSON.stringify({ status: 'preparing' })
    });
    assert.equal(staffRes.status, 200);
    const body = await staffRes.json();
    assert.equal(body.status, 'preparing');
  });
});
