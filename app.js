/*
 * app.js
 * INFR 3120 Assignment 3: Workout Logs
 * Entry point: loads .env, connects to MongoDB, sets up EJS and routes.
 */
require('dotenv').config(); // must be first so process.env is filled

const path = require('path');
const express = require('express');
const logger = require('morgan');
const connectDB = require('./config/db');

const indexRouter = require('./routes/index');
const workoutRouter = require('./routes/workouts');

const app = express();

// EJS views
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Middleware
app.use(logger('dev'));
app.use(express.urlencoded({ extended: false })); // read form posts
app.use(express.static(path.join(__dirname, 'public')));

// Available in every view (used for active nav link and footer year)
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.year = new Date().getFullYear();
  next();
});

// Routes
app.use('/', indexRouter);
app.use('/workouts', workoutRouter);

// 404
app.use((req, res) => {
  res.status(404).render('error', { title: 'Not Found', status: 404, message: "We couldn't find that page." });
});

// 500
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Error', status: 500, message: err.message });
});

// Connect first, then start the server (Render provides PORT)
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log('Running on http://localhost:' + PORT));
});
