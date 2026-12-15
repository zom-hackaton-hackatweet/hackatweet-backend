const mongoose = require('mongoose');

const tweetSchema = mongoose.Schema({
	//uid: String,
	content: String,
	date: { type: Date, default: Date.now },
	owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
	liked_ids: [ { type: mongoose.Schema.Types.ObjectId, ref: 'users' } ],
});

const Tweet = mongoose.model('tweets', tweetSchema);

module.exports = Tweet;
