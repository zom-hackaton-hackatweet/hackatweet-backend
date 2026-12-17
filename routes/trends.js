const mongoose = require('mongoose');
var express = require('express');
var router = express.Router();

require('../models/connection');
const Trend = require('../models/trends');
//const { checkBody } = require('../modules/checkBody');
const { isValidMongoId, makeExistString } = require('../modules/isValid');


/* Get all trends, with more tweets first */
router.get('/', async (req, res) => {

  //const trends = await Trend.find().select(/*'-_id */'-__v').lean().sort({ date: -1 });
  // Calcul du nombre de tweets associés à aux trends avec aggregation pipeline - utile pour tri selon nb de tweets pour plusieurs trends)
  const trends = await Trend.aggregate( [
    { $addFields: { tweets_nb: { $size: { $ifNull: [ "$tweet_ids", [] ] } } } },
    { $sort: { tweets_nb: -1 } },
    { $project: { __v: 0 } } // Supprime __v de tous les résultats
  ] );
  if ( trends ) {
    res.json({ result: true, trends });
  } else {
    res.json({ result: false });
  }
});


/* Get a given trend using its id */
router.get('/id/:id', async function(req, res, next) {
  //let isOk = false;
  if ( !isValidMongoId( req.params.id) ) {
    res.json({ result: false });
    return;
  }

  const _id = req.params.id;

  //const trend = await Trend.findOne( { _id } ).select(/*'-_id */'-__v').lean();
  // Calcul du nombre de tweets associés à ce trend avec aggregation pipeline (compliqué pour 1 element - utile pour tri si plusieurs trends)
  const trend = await Trend.aggregate( [
    { $match: { _id: new mongoose.Types.ObjectId(_id) } }, //{ $match: { _id } } ne fonctionne pas car _id est un ObjectId et req.body._id est une string
    { $addFields: { tweets_nb: { $size: { $ifNull: [ "$tweet_ids", [] ] } } } }, //$ifNull pour éviter une erreur si tweet_ids est null ou inexistant
    { $project: { __v: 0 } } // Supprime __v de tous les résultats
  ] );
  if ( trend ) {
    //console.log( "GET trend", trend );
    res.json({ result: true, trend: trend[ 0 ] });
  } else {
    res.json({ result: false });
  }
});


/* Get a given trend using its hashtag (without the "#") */
router.get('/ht/:ht', async function(req, res, next) {
  const ht = "#" + makeExistString( req.params.ht );
  if ( ht.length < 2 ) {
    res.json({ result: false });
    return;
  }

  //const trend = await Trend.findOne( { hashtag: ht } ).select(/*'-_id */'-__v').lean();
  // Calcul du nombre de tweets associés à ce trend avec aggregation pipeline (compliqué pour 1 element - utile pour tri si plusieurs trends)
  const trend = await Trend.aggregate( [
    { $match: { hashtag: ht } },
    { $addFields: { tweets_nb: { $size: { $ifNull: [ "$tweet_ids", [] ] } } } }, //$ifNull pour éviter une erreur si tweet_ids est null ou inexistant
    { $project: { __v: 0 } } // Supprime __v de tous les résultats
  ] );
  if ( trend ) {
    //console.log( "GET trend", trend );
    res.json({ result: true, trend: trend[ 0 ] });
  } else {
    res.json({ result: false });
  }
});


module.exports = router;
