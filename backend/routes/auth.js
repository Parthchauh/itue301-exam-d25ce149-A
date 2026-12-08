const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

function profile({ id, name, email, phone, role }) {
  return { id, name, email, phone, role };
}

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Supply a password of 1 to 72 bytes.' });
  }
  const customer = await Customer.create({ name, email, phone, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ customer: profile(customer) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const customer = typeof email === 'string' && await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!customer || typeof password !== 'string' || !await bcrypt.compare(password, customer.password)) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h', algorithm: 'HS256' });
  res.json({ token, customer: profile(customer) });
});
module.exports = router;
