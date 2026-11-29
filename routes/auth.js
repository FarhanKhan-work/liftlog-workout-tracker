// routes/auth.js
// Login page, Google/GitHub login and logout

const express = require('express');
const passport = require('passport');
const router = express.Router();

// GET /login : page with the Google and GitHub buttons
router.get('/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/workouts');

  let message = null;
  if (req.query.msg === 'required') message = 'Please log in to add, edit or delete workouts.';
  if (req.query.msg === 'failed') message = 'Login failed. Please try again.';

  res.render('login', { title: 'Log In', message: message });
});

// Google: send user to Google, then Google sends them back to the callback
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?msg=failed' }),
  (req, res) => res.redirect('/workouts')
);

// GitHub: same idea
router.get('/auth/github', passport.authenticate('github'));

router.get('/auth/github/callback',
  passport.authenticate('github', { failureRedirect: '/login?msg=failed' }),
  (req, res) => res.redirect('/workouts')
);

// GET /logout
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
});

module.exports = router;
