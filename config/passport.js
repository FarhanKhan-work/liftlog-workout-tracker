// config/passport.js
// Sets up Google and GitHub login with Passport.
// Client IDs and secrets come from .env (never hard coded).

const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/user');

// After Google/GitHub sends the user back, find them in our database
// or create them the first time they log in
async function findOrCreateUser(provider, profile, done) {
  try {
    let user = await User.findOne({ provider: provider, providerId: profile.id });

    if (!user) {
      user = await User.create({
        provider: provider,
        providerId: profile.id,
        displayName: profile.displayName || profile.username,
        email: profile.emails && profile.emails[0] ? profile.emails[0].value : '',
        avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : ''
      });
    }

    done(null, user);
  } catch (err) {
    done(err);
  }
}

// Google login
passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.BASE_URL + '/auth/google/callback'
  },
  (accessToken, refreshToken, profile, done) => findOrCreateUser('google', profile, done)
));

// GitHub login
passport.use(new GitHubStrategy(
  {
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.BASE_URL + '/auth/github/callback',
    scope: ['user:email']
  },
  (accessToken, refreshToken, profile, done) => findOrCreateUser('github', profile, done)
));

// Only the user's id is saved in the session cookie
passport.serializeUser((user, done) => done(null, user.id));

// On every request, turn that id back into the full user
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
