// middleware/auth.js
// Put this in front of any route that needs the user to be logged in.
// Logged out users get sent to the login page instead.

function requireLogin(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login?msg=required');
}

module.exports = requireLogin;
