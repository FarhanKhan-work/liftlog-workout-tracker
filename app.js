/*
 * app.js
 * INFR 3120 Assignment 3 + 4: LiftLog
 * Entry point: loads .env, connects to MongoDB, sets up sessions,
 * Google/GitHub login, EJS and routes.
 */
require('dotenv').config(); // must be first so process.env is filled

const path = require('path');
const express = require('express');
const logger = require('morgan');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const passport = require('./config/passport');
const connectDB = require('./config/db');

const indexRouter = require('./routes/index');
const authRouter = require('./routes/auth');
const workoutRouter = require('./routes/workouts');

const app = express();

// Render sits behind a proxy, needed for secure cookies
app.set('trust proxy', 1);

// EJS views
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Middleware
app.use(logger('dev'));
app.use(express.urlencoded({ extended: false })); // read form posts
app.use(express.static(path.join(__dirname, 'public')));

// Sessions: keeps users logged in. Stored in MongoDB so they
// survive Render restarts. Secret comes from .env.
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    secure: process.env.NODE_ENV === 'production' // https only on Render
  }
}));

// Passport (Google + GitHub login)
app.use(passport.initialize());
app.use(passport.session());

// Available in every view (active nav link, footer year, logged in user)
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.year = new Date().getFullYear();
  res.locals.user = req.user || null;
  next();
});

// Routes
app.use('/', indexRouter);
app.use('/', authRouter);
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
