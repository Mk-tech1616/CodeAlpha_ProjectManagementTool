const express = require('express');
const auth = require('../middleware/auth');
const Task = require('../models/Task');

const router = express.Router();

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    await task.populate('assignedTo', 'username email');
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tasks for project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'username email')
      .populate('comments.user', 'username email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('assignedTo', 'username email').populate('comments.user', 'username email');
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    task.comments.push({
      user: req.userId,
      text: req.body.text
    });
    await task.save();
    await task.populate('comments.user', 'username email');
    res.json(task.comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; // Make sure this is router, not an object