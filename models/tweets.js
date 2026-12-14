const mongoose = require('mongoose');

const tweetSchema = mongoose.Schema({
	uid: String,
	content: String,
	author: String,
	likes: [ { type: mongoose.Schema.Types.ObjectId, ref: 'users' } ],
});

const Tweet = mongoose.model('tweets', tweetSchema);

module.exports = Tweet;
