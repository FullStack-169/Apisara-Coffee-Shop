import crypto from 'node:crypto';

/**
 * Attaches a unique X-Request-Id header to every incoming HTTP request
 * for traceability and audit logging.
 */
export function requestIdMiddleware(req, res, next) {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}

/**
 * Authenticates the caller via the `X-User-Id` HTTP header against the users table.
 * Defaults to User ID 1 (นักศึกษา A) if omitted for read-only convenience,
 * or returns 401 Unauthorized when an invalid user ID is supplied.
 */
export function authMiddleware(db) {
  return (req, res, next) => {
    const rawHeader = req.headers['x-user-id'];
    const userId = rawHeader ? Number(rawHeader) : 1;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'ส่วนหัว X-User-Id ไม่ถูกต้อง'
      });
    }

    const user = db.prepare('SELECT id, name, role, loyalty FROM users WHERE id = ?').get(userId);
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: `ไม่พบบัญชีผู้ใช้รหัส ${userId}`
      });
    }

    req.user = user;
    next();
  };
}

/**
 * Role-Based Access Control (RBAC) guard ensuring only Barista Staff (`role === 'staff'`)
 * can perform administrative and KDS operations.
 */
export function requireStaff(req, res, next) {
  if (!req.user || req.user.role !== 'staff') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'สิทธิ์เฉพาะพนักงานบาริสต้า (Staff) เท่านั้น'
    });
  }
  next();
}
