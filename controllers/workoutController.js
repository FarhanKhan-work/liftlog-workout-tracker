/*
 * controllers/workoutController.js
 * Create, Read, Update and Delete logic for workout logs.
 */
const mongoose = require('mongoose');
const Workout = require('../models/workout');
const { TYPES, INTENSITIES } = require('../models/workout');

// Success messages shown after a redirect (?msg=added etc.)
const MESSAGES = {
  added: 'Workout logged. Nice work.',
  updated: 'Workout updated.',
  deleted: 'Workout deleted.'
};

// Convert the form body into an object for Mongoose
function formToWorkout(body) {
  return {
    title: body.title,
    date: body.date,
    type: body.type,
    durationMinutes: body.durationMinutes,
    intensity: body.intensity,
    caloriesBurned: body.caloriesBurned || 0,
    // textarea: one exercise per line, blank lines removed
    exercises: (body.exercises || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean),
    notes: body.notes
  };
}

// Readable messages from a Mongoose ValidationError, or null
function validationErrors(err) {
  if (err.name !== 'ValidationError') return null;
  return Object.values(err.errors).map(e =>
    e.name === 'CastError' ? e.path + ' has an invalid value' : e.message
  );
}

// Returns the workout, or null if the id is invalid or not found
async function findWorkout(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Workout.findById(id).lean();
}

function notFound(res) {
  return res.status(404).render('error', {
    title: 'Workout Not Found',
    status: 404,
    message: 'That workout does not exist or was already deleted.'
  });
}

// Shared data for the add/edit form
function renderForm(res, status, mode, workout, errors) {
  res.status(status).render('workouts/form', {
    title: mode === 'edit' ? 'Edit Workout' : 'Log a Workout',
    mode, workout, errors, types: TYPES, intensities: INTENSITIES
  });
}

/* ---------- READ ---------- */

// GET /workouts : every document, with optional filter/search/sort
exports.list = async (req, res, next) => {
  try {
    const { type, q, sort } = req.query;
    const filter = {};
    if (type && TYPES.includes(type)) filter.type = type;
    if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    const sortBy = {
      newest: { date: -1 },
      oldest: { date: 1 },
      longest: { durationMinutes: -1 },
      calories: { caloriesBurned: -1 }
    }[sort] || { date: -1 };

    const workouts = await Workout.find(filter).sort(sortBy).lean();

    // Totals shown above the list
    const stats = { sessions: workouts.length, minutes: 0, calories: 0 };
    workouts.forEach(w => {
      stats.minutes += w.durationMinutes || 0;
      stats.calories += w.caloriesBurned || 0;
    });

    res.render('workouts/list', {
      title: 'Workout Logs',
      workouts, stats, types: TYPES,
      query: { type: type || '', q: q || '', sort: sort || 'newest' },
      message: MESSAGES[req.query.msg]
    });
  } catch (err) {
    next(err);
  }
};

// GET /workouts/:id
exports.details = async (req, res, next) => {
  try {
    const workout = await findWorkout(req.params.id);
    if (!workout) return notFound(res);
    res.render('workouts/details', { title: workout.title, workout, message: MESSAGES[req.query.msg] });
  } catch (err) {
    next(err);
  }
};

/* ---------- CREATE ---------- */

// GET /workouts/add
exports.showAdd = (req, res) => {
  renderForm(res, 200, 'add', { date: new Date(), intensity: 'Moderate', exercises: [] }, null);
};

// POST /workouts/add
exports.create = async (req, res, next) => {
  const data = formToWorkout(req.body);
  try {
    const saved = await Workout.create(data);
    res.redirect('/workouts/' + saved._id + '?msg=added');
  } catch (err) {
    const errors = validationErrors(err);
    if (!errors) return next(err);
    renderForm(res, 400, 'add', data, errors); // show form again with errors
  }
};

/* ---------- UPDATE ---------- */

// GET /workouts/edit/:id
exports.showEdit = async (req, res, next) => {
  try {
    const workout = await findWorkout(req.params.id);
    if (!workout) return notFound(res);
    renderForm(res, 200, 'edit', workout, null);
  } catch (err) {
    next(err);
  }
};

// POST /workouts/edit/:id
exports.update = async (req, res, next) => {
  const data = formToWorkout(req.body);
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const updated = await Workout.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true // apply schema rules on update too
    });
    if (!updated) return notFound(res);
    res.redirect('/workouts/' + updated._id + '?msg=updated');
  } catch (err) {
    const errors = validationErrors(err);
    if (!errors) return next(err);
    renderForm(res, 400, 'edit', { ...data, _id: req.params.id }, errors);
  }
};

/* ---------- DELETE ---------- */

// GET /workouts/delete/:id : confirmation page
exports.confirmDelete = async (req, res, next) => {
  try {
    const workout = await findWorkout(req.params.id);
    if (!workout) return notFound(res);
    res.render('workouts/delete', { title: 'Delete Workout', workout });
  } catch (err) {
    next(err);
  }
};

// POST /workouts/delete/:id : remove after the user confirmed
exports.remove = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    await Workout.findByIdAndDelete(req.params.id);
    res.redirect('/workouts?msg=deleted');
  } catch (err) {
    next(err);
  }
};
