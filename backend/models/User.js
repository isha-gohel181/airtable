const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  airtableUserId: { type: String, required: true, unique: true },
  profile: {
    name: String,
    email: String,
  },
  accessToken: { type: String, required: true },
  refreshToken: { type: String },
  loginTimestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);