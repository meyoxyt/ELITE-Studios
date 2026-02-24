const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { db } = require('../db');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// Get account overview
router.get('/', requireAuth, (req, res) => {
  const user = req.user;
  const transactions = db.prepare(
    'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20'
  ).all(user.id);
  const licenses = db.prepare(
    'SELECT * FROM licenses WHERE user_id = ? ORDER BY created_at DESC'
  ).all(user.id);
  const balance = transactions.reduce((sum, t) => {
    if (t.type === 'credit' || t.type === 'refund') return sum + t.amount;
    if (t.type === 'debit' || t.type === 'purchase') return sum - t.amount;
    return sum;
  }, 0);
  res.json({ user, balance, transactions, licenses });
});

// Get all transactions
router.get('/transactions', requireAuth, (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const offset = (page - 1) * limit;
  const transactions = db.prepare(
    'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(req.user.id, limit, offset);
  const total = db.prepare('SELECT COUNT(*) as c FROM transactions WHERE user_id = ?').get(req.user.id).c;
  res.json({ transactions, total, page, limit });
});

// Get all licenses
router.get('/licenses', requireAuth, (req, res) => {
  const licenses = db.prepare(
    'SELECT * FROM licenses WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json({ licenses });
});

// Verify a license key
router.post('/licenses/verify', (req, res) => {
  const { key } = req.body;
  if (!key) return res.status(400).json({ error: 'License key required' });
  const license = db.prepare('SELECT * FROM licenses WHERE key = ?').get(key);
  if (!license) return res.status(404).json({ valid: false, error: 'Invalid license key' });
  if (license.status !== 'active') return res.json({ valid: false, status: license.status });
  if (license.expires_at && license.expires_at < Math.floor(Date.now() / 1000)) {
    db.prepare('UPDATE licenses SET status = ? WHERE id = ?').run('expired', license.id);
    return res.json({ valid: false, status: 'expired' });
  }
  res.json({ valid: true, product_name: license.product_name, status: 'active' });
});

module.exports = router;
