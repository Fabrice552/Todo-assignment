const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const ensureAuth = require('../middleware/ensureAuth');

// List tasks (simple sorting query ?status=pending|completed)
router.get('/', ensureAuth, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { user: req.session.userId };
    if (status) filter.status = status;
    const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
    res.render('todos', { tasks, userId: req.session.userId });
  } catch (err) { next(err); }
});

// Create task
router.post('/', ensureAuth, async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).send('Missing title');
    await Task.create({ user: req.session.userId, title, description });
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

// Update status
router.post('/:id/status', ensureAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['pending','completed','deleted'].includes(status)) return res.status(400).send('Invalid status');
    const task = await Task.findOne({ _id: id, user: req.session.userId });
    if (!task) return res.status(404).send('Not found');
    task.status = status;
    await task.save();
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

module.exports = router;