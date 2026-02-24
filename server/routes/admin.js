const router = require('express').Router();
const { requireAdmin } = require('../middleware/auth');
const { db } = require('../db');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// All admin routes require admin role
router.use(requireAdmin);

// Dashboard stats
router.get('/stats', (req, res) => {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  const txCount = db.prepare('SELECT COUNT(*) as c FROM transactions').get().c;
  const revenue = db.prepare(
    "SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='purchase'"
  ).get().total;
  const licenseCount = db.prepare('SELECT COUNT(*) as c FROM licenses').get().c;
  res.json({ userCount, txCount, revenue, licenseCount });
});

// List all users
router.get('/users', (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const offset = (page - 1) * limit;
  const users = db.prepare('SELECT id,email,name,avatar,role,created_at,last_login FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
  const total = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  res.json({ users, total, page, limit });
});

// Update user role
router.patch('/users/:id/role', (req, res) => {
  const { role } = req.body;
  if (!['user','admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
  // audit
  db.prepare('INSERT INTO audit_log (id,actor_id,action,target,ip) VALUES (?,?,?,?,?)').run(
    uuidv4(), req.user.id, 'update_role', req.params.id, req.ip
  );
  res.json({ success: true });
});

// Create license for a user
router.post('/licenses', (req, res) => {
  const { user_id, product_id, product_name, expires_at } = req.body;
  if (!user_id || !product_id || !product_name) return res.status(400).json({ error: 'Missing fields' });
  const key = 'ELITE-' + crypto.randomBytes(12).toString('hex').toUpperCase();
  const id = uuidv4();
  db.prepare('INSERT INTO licenses (id,user_id,product_id,product_name,key,expires_at) VALUES (?,?,?,?,?,?)').run(
    id, user_id, product_id, product_name, key, expires_at || null
  );
  db.prepare('INSERT INTO audit_log (id,actor_id,action,target,ip) VALUES (?,?,?,?,?)').run(
    uuidv4(), req.user.id, 'create_license', id, req.ip
  );
  res.json({ success: true, license: { id, key, product_name } });
});

// Create a manual transaction
router.post('/transactions', (req, res) => {
  const { user_id, type, amount, description } = req.body;
  if (!user_id || !type || amount == null) return res.status(400).json({ error: 'Missing fields' });
  if (!['credit','debit','purchase','refund'].includes(type)) return res.status(400).json({ error: 'Invalid type' });
  const id = uuidv4();
  db.prepare('INSERT INTO transactions (id,user_id,type,amount,description) VALUES (?,?,?,?,?)').run(
    id, user_id, type, parseFloat(amount), description || ''
  );
  db.prepare('INSERT INTO audit_log (id,actor_id,action,target,ip) VALUES (?,?,?,?,?)').run(
    uuidv4(), req.user.id, 'create_transaction', id, req.ip
  );
  res.json({ success: true, id });
});

// Audit log
router.get('/audit', (req, res) => {
  const logs = db.prepare('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 100').all();
  res.json({ logs });
});

module.exports = router;
