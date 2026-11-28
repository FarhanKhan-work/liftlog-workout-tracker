/*
 * models/workout.js
 * Mongoose schema for one workout log (collection: workouts).
 */
const mongoose = require('mongoose');

// Allowed values, also used to build dropdowns in the views
const TYPES = ['Strength', 'Cardio', 'HIIT', 'Mobility', 'Sports', 'Other'];
const INTENSITIES = ['Low', 'Moderate', 'High'];

const workoutSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Session name is required'], trim: true, maxlength: 80 },
    date: { type: Date, required: [true, 'Date is required'], default: Date.now },
    type: { type: String, enum: TYPES, required: [true, 'Workout type is required'] },
    durationMinutes: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [600, 'Duration cannot be more than 600 minutes']
    },
    intensity: { type: String, enum: INTENSITIES, default: 'Moderate' },
    caloriesBurned: { type: Number, min: [0, 'Calories cannot be negative'], default: 0 },
    exercises: { type: [String], default: [] }, // one exercise per line in the form
    notes: { type: String, trim: true, maxlength: 500 }
  },
  { timestamps: true } // adds createdAt and updatedAt
);

module.exports = mongoose.model('Workout', workoutSchema);
module.exports.TYPES = TYPES;
module.exports.INTENSITIES = INTENSITIES;
