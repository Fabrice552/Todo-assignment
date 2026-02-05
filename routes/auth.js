const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET register/login pages (EJS)
router.get('/register', (req, res) => res.render('register'));
router.get('/login', (req, res) => res.render('login'));

// POST register
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).send('Missing credentials');
    const existing = await User.findOne({ username });
    if (existing) return res.status(409).send('User exists');
    const user = await User.createUser(username, password);
    req.session.userId = user._id;
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

// POST login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).render('login', { error: 'Invalid' });
    const ok = await user.verifyPassword(password);
    if (!ok) return res.status(401).render('login', { error: 'Invalid' });
    req.session.userId = user._id;
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

// logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = router;