/*
 * routes/workouts.js
 * Maps /workouts URLs to controller functions.
 * requireLogin = only logged in users (Google/GitHub) can do this.
 *
 *   GET  /workouts             Read    public
 *   GET  /workouts/add         Create  login required
 *   POST /workouts/add         Create  login required
 *   GET  /workouts/edit/:id    Update  login required
 *   POST /workouts/edit/:id    Update  login required
 *   GET  /workouts/delete/:id  Delete  login required
 *   POST /workouts/delete/:id  Delete  login required
 *   GET  /workouts/:id         Read    public
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/workoutController');
const requireLogin = require('../middleware/auth');

// Public
router.get('/', ctrl.list);

// Logged in only
router.get('/add', requireLogin, ctrl.showAdd);
router.post('/add', requireLogin, ctrl.create);

router.get('/edit/:id', requireLogin, ctrl.showEdit);
router.post('/edit/:id', requireLogin, ctrl.update);

router.get('/delete/:id', requireLogin, ctrl.confirmDelete);
router.post('/delete/:id', requireLogin, ctrl.remove);

// Public. Must be last so "add", "edit", "delete" are not treated as an id
router.get('/:id', ctrl.details);

module.exports = router;
