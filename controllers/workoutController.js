// controllers/workoutController.js
// Handles all the CRUD logic for workouts

const Workout = require('../models/workout');

const types = ['Strength', 'Cardio', 'HIIT', 'Mobility', 'Sports', 'Other'];
const intensities = ['Low', 'Moderate', 'High'];

// takes the form data and turns it into a workout object
// exercises come in as one big text box, so we split it by line
function getFormData(body) {
  let exercises = [];
  if (body.exercises) {
    exercises = body.exercises.split('\n').map(e => e.trim()).filter(e => e !== '');
  }

  return {
    title: body.title,
    date: body.date,
    type: body.type,
    durationMinutes: body.durationMinutes,
    intensity: body.intensity,
    caloriesBurned: body.caloriesBurned || 0,
    exercises: exercises,
    notes: body.notes
  };
}

// ---------- READ: show all workouts ----------
exports.list = async (req, res, next) => {
  try {
    // build the filter from the search box and type buttons
    let filter = {};
    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (req.query.q) {
      filter.title = { $regex: req.query.q, $options: 'i' }; // i = ignore case
    }

    // pick how to sort (-1 = biggest/newest first)
    let sortBy = { date: -1 };
    if (req.query.sort === 'oldest') sortBy = { date: 1 };
    if (req.query.sort === 'longest') sortBy = { durationMinutes: -1 };
    if (req.query.sort === 'calories') sortBy = { caloriesBurned: -1 };

    const workouts = await Workout.find(filter).sort(sortBy);

    // add up totals for the summary bar
    let totalMinutes = 0;
    let totalCalories = 0;
    for (let w of workouts) {
      totalMinutes += w.durationMinutes;
      totalCalories += w.caloriesBurned || 0;
    }

    // success message after add/edit/delete (comes from ?msg= in the URL)
    let message = null;
    if (req.query.msg === 'deleted') message = 'Workout deleted.';

    res.render('workouts/list', {
      title: 'Workout Logs',
      workouts: workouts,
      stats: { sessions: workouts.length, minutes: totalMinutes, calories: totalCalories },
      types: types,
      query: { type: req.query.type || '', q: req.query.q || '', sort: req.query.sort || 'newest' },
      message: message
    });
  } catch (err) {
    next(err);
  }
};

// ---------- READ: show one workout ----------
exports.details = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).render('error', { title: 'Not Found', status: 404, message: 'Workout not found.' });
    }

    let message = null;
    if (req.query.msg === 'added') message = 'Workout logged. Nice work.';
    if (req.query.msg === 'updated') message = 'Workout updated.';

    res.render('workouts/details', { title: workout.title, workout: workout, message: message });
  } catch (err) {
    next(err); // bad id format ends up here
  }
};

// ---------- CREATE: show empty form ----------
exports.showAdd = (req, res) => {
  res.render('workouts/form', {
    title: 'Log a Workout',
    mode: 'add',
    workout: { date: new Date(), intensity: 'Moderate', exercises: [] },
    types: types,
    intensities: intensities,
    errors: null
  });
};

// ---------- CREATE: save new workout ----------
exports.create = async (req, res) => {
  const data = getFormData(req.body);
  try {
    const newWorkout = await Workout.create(data);
    res.redirect('/workouts/' + newWorkout._id + '?msg=added');
  } catch (err) {
    // validation failed, show the form again with the errors
    const errors = Object.values(err.errors || {}).map(e => e.message);
    res.status(400).render('workouts/form', {
      title: 'Log a Workout', mode: 'add', workout: data,
      types: types, intensities: intensities, errors: errors
    });
  }
};

// ---------- UPDATE: show form with current values ----------
exports.showEdit = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).render('error', { title: 'Not Found', status: 404, message: 'Workout not found.' });
    }
    res.render('workouts/form', {
      title: 'Edit Workout', mode: 'edit', workout: workout,
      types: types, intensities: intensities, errors: null
    });
  } catch (err) {
    next(err);
  }
};

// ---------- UPDATE: save changes ----------
exports.update = async (req, res) => {
  const data = getFormData(req.body);
  try {
    // runValidators makes Mongoose check the schema rules on update too
    await Workout.findByIdAndUpdate(req.params.id, data, { runValidators: true });
    res.redirect('/workouts/' + req.params.id + '?msg=updated');
  } catch (err) {
    const errors = Object.values(err.errors || {}).map(e => e.message);
    data._id = req.params.id;
    res.status(400).render('workouts/form', {
      title: 'Edit Workout', mode: 'edit', workout: data,
      types: types, intensities: intensities, errors: errors
    });
  }
};

// ---------- DELETE: show "are you sure?" page ----------
exports.confirmDelete = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).render('error', { title: 'Not Found', status: 404, message: 'Workout not found.' });
    }
    res.render('workouts/delete', { title: 'Delete Workout', workout: workout });
  } catch (err) {
    next(err);
  }
};

// ---------- DELETE: actually delete it ----------
exports.remove = async (req, res, next) => {
  try {
    await Workout.findByIdAndDelete(req.params.id);
    res.redirect('/workouts?msg=deleted');
  } catch (err) {
    next(err);
  }
};
