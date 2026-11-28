/*
 * routes/index.js
 * Splash/home page and About page.
 */
const express = require('express');
const router = express.Router();
const Workout = require('../models/workout');

// GET / : splash page with the 3 most recent logs
router.get('/', async (req, res, next) => {
  try {
    const recent = await Workout.find().sort({ date: -1 }).limit(3).lean();
    const total = await Workout.countDocuments();
    res.render('index', { title: 'Home', recent, total });
  } catch (err) {
    next(err);
  }
});

// GET /about
router.get('/about', (req, res) => {
  res.render('about', { title: 'About' });
});

module.exports = router;
