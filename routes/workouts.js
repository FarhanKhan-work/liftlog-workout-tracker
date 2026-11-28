/*
 * routes/workouts.js
 * Maps /workouts URLs to controller functions.
 *
 *   GET  /workouts             Read    list all logs (public page)
 *   GET  /workouts/add         Create  show form
 *   POST /workouts/add         Create  save
 *   GET  /workouts/edit/:id    Update  show form
 *   POST /workouts/edit/:id    Update  save
 *   GET  /workouts/delete/:id  Delete  confirmation page
 *   POST /workouts/delete/:id  Delete  remove
 *   GET  /workouts/:id         Read    one log
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/workoutController');

router.get('/', ctrl.list);

router.get('/add', ctrl.showAdd);
router.post('/add', ctrl.create);

router.get('/edit/:id', ctrl.showEdit);
router.post('/edit/:id', ctrl.update);

router.get('/delete/:id', ctrl.confirmDelete);
router.post('/delete/:id', ctrl.remove);

// Must be last so "add", "edit", "delete" are not treated as an id
router.get('/:id', ctrl.details);

module.exports = router;
