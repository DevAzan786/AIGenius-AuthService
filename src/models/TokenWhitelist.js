const mongoose = require('mongoose');

const tokenWhitelistSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }
  }
}, {
  timestamps: true
});

const TokenWhitelist = mongoose.model('TokenWhitelist', tokenWhitelistSchema);
module.exports = TokenWhitelist;
