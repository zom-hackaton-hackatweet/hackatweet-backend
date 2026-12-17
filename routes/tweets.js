var express = require('express');
var router = express.Router();

require('../models/connection');
const User = require('../models/users');
const Tweet = require('../models/tweets');
const Trend = require('../models/trends');
const { checkBody } = require('../modules/checkBody');
const { isValidMongoId, isValidMongoIdList } = require('../modules/isValid');
//const uid2 = require('uid2');
//const bcrypt = require('bcrypt');


/* Create a tweet */
router.post('/', async (req, res) => {
  if (!checkBody(req.body, [ 'content', 'token' ])) {
    res.json({ result: false });
    return;
  }

  const token = req.body.token.trim();
  const content = req.body.content.trim();

  const curUser = await User.findOne( { token } );
  if ( curUser ) {

    let newTweet = {
      content,
      date: Date.now(),
      owner_id: curUser._id,
      liked_ids: [],
    };

    //si utilisation de .save() alors il faux créer le document MongoDb avant avec "newTweet = new Tweet( blabla )"
    newTweet = await Tweet.create( newTweet );
    //console.log( "POST newTweet", newTweet )

    // Le "|| []" évite que la variable soit "null" s'il n'y a aucun hashtag
    const hashtags = (content.match(/#[a-zA-Z0-9_À-ÿ]+/g) || []).map( (hashtag) => hashtag.toLowerCase() );

    // Mise à jour ou création de chaque hashtag en parallèle
    await Promise.all(
      hashtags.map( tag => Trend.findOneAndUpdate( { hashtag: tag },
          { $addToSet: { tweet_ids: newTweet._id } }, // Ajoute l'ID au tableau sans doublon
          { upsert: true, new: true } // Crée le document s'il n'existe pas
      ) )
    );

    res.json({ "result": true, "_id": newTweet._id });
  } else {
    res.json({ "result": false });
  }
});


/* Get all tweets, newest first */
// router.get('/', async (req, res) => {

//   const tweets = await Tweet.find().populate("owner_id liked_ids").select(/*'-_id */'-__v').lean().sort({ date: -1 });
//   if ( tweets ) {
//     //console.log( "GET curTweet", tweets );
//     const tweets2 = tweets.map( ({ owner_id, liked_ids, ...remaining }) => { return { ...remaining, owner: { username: owner_id.username, firstname: owner_id.firstname }, likes: liked_ids.map( (user) => user.username ) } } );
//     //tweets2.sort( (a, b) => b.date - a.date ); //Pas besoin car trié directement par MongoDB avec .sort({ date: -1 })
//     //console.log( "GET tweets2", tweets2 );

//     res.json({ result: true, tweets: tweets2 });
//   } else {
//     res.json({ result: false });
//   }
// });


/* Get a given tweet using its id */
// router.get('/byid', async function(req, res, next) {
//   //let isOk = false;
//   if ( !isValidMongoId( req.body._id) ) {
//     res.json({ result: false });
//     return;
//   }

//   const _id = req.body._id.trim();

//   const curTweet = await Tweet.findOne( { _id } ).populate("owner_id liked_ids").select(/*'-_id */'-__v').lean();
//   if ( curTweet ) {
//     //console.log( "GET curTweet", curTweet );
//     const { owner_id, liked_ids, ...curTw2 } = curTweet;
//     //console.log( "GET curTw2", curTw2 );
//     curTw2.owner = { username: owner_id.username, firstname: owner_id.firstname };
//     curTw2.likes = liked_ids.map( (user) => user.username );
//     //console.log( "GET curTw2 bis", curTw2 );

//     res.json({ result: true, tweet: curTw2 });
//   } else {
//     res.json({ result: false });
//   }
// });


/* Get a given tweet list using their ids or all if no id list provided*/
router.get('/', async function(req, res, next) {
  //console.log( req.query.ids );
  let findParam = {};
  let listLength = 0;

  const idList = req.query.ids;
  if ( !idList || idList.length === 0 ) {
    // empty: no param for .find request
  } else {
    ids = idList.split(',');
    listLength = ids.length;
    //console.log( "GET ids", ids );
    if ( !isValidMongoIdList( ids ) ) {
      res.json({ result: false });
      return;
    } else {
      findParam = { _id: { $in: ids } };
    }
  }

  const tweets = await Tweet.find( findParam ).populate("owner_id liked_ids").select(/*'-_id */'-__v').lean().sort({ date: -1 });
  console.log( "GET curTweet", tweets, "listLength", listLength );

  if ( ( 0 === listLength ) || ( tweets.length === listLength ) ) {
    const tweets2 = tweets.map( ( { owner_id, liked_ids, ...remaining } ) => {
      return {
         ...remaining,
         owner: { username: owner_id.username, firstname: owner_id.firstname },
         likes: liked_ids.map( (user) => user.username ),
      }
    } );
    //tweets2.sort( (a, b) => b.date - a.date ); //Pas besoin car trié directement par MongoDB avec .sort({ date: -1 })
    //console.log( "GET tweets2", tweets2 );

    res.json({ result: true, tweets: tweets2 });
  } else {
    res.json({ result: false });
  }
});


/* Add/Suppress a like into a given tweet using its id */
router.patch('/byid', async (req, res) => {
  if ( !isValidMongoId( req.body._id ) || !checkBody( req.body, [ 'token' ] ) ) {
    res.json({ result: false });
    return;
  }

  const token = req.body.token.trim();
  const _id = req.body._id.trim();

  const curTweet = await Tweet.findOne( { _id } ).populate("liked_ids");
  const curUser = await User.findOne( { token } );
  if ( curTweet && curUser ) {
    let property = {};
    let added = false;
    if ( curTweet.liked_ids.some( (user_id) => user_id.equals( curUser._id ) ) ) {
      property = { $pull: { liked_ids: curUser._id } };
    } else {
      property = { $push: { liked_ids: curUser._id } };
      added = true;
    }
    const updTweet = await Tweet.findByIdAndUpdate( _id,
      property,
      { returnDocument: 'after' }
    ).populate("liked_ids");
    const like_names = updTweet.liked_ids.map( (user) => user.username );
    //console.log( "PATCH updTweet", updTweet );
    res.json({ result: true, added, like_names });
  } else {
    res.json({ result: false });
  }
});


/* Delete a given tweet using its id */
router.delete('/byid', async (req, res) => {
  let deleted = false;
  if ( !isValidMongoId( req.body._id ) || !checkBody( req.body, [ 'token' ] ) ) {
    res.json({ result: false });
    return;
  }

  const token = req.body.token.trim();
  const _id = req.body._id.trim();

  const curTweet = await Tweet.findOne( { _id } ).populate("owner_id");
  if ( curTweet && curTweet.owner_id.token === token ) {
    await Tweet.deleteOne( { _id } );
    deleted = true;

    await Trend.updateMany(
      { tweet_ids: _id }, // Filtre : cherche tous les trends liés à ce tweet
      { $pull: { tweet_ids: _id } } // Action : retire cet ID du tableau tweet_ids
    );
    await Trend.deleteMany( { tweet_ids: { $size: 0 } } ); // Supprime les trends qui n'ont plus de tweets associés
  }

  res.json({ "result": deleted });
});


module.exports = router;
