// models/user.js
// A user who logged in with Google or GitHub (collection: users)

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true },   // 'google' or 'github'
    providerId: { type: String, required: true }, // the id Google/GitHub gives us
    displayName: String,
    email: String,
    avatar: String                                // profile picture url
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
