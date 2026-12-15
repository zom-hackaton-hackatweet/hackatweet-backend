var express = require('express');
var router = express.Router();

require('../models/connection');
const User = require('../models/users');
const { checkBody } = require('../modules/checkBody');
const uid2 = require('uid2');
const bcrypt = require('bcrypt');


router.post('/signup', async (req, res) => {
  let isOk = false;
  let token = '';
	if (!checkBody(req.body, [ 'username', 'password', 'firstname' ])) {
    res.json({ result: false });
    return;
  }

  // Check if the user has not already been registered
  rec = await User.findOne({ username: req.body.username });
  if (rec === null) {
    token = uid2(32);
    const username = req.body.username.trim();
    const firstname = req.body.firstname.trim();
    const password = bcrypt.hashSync( req.body.password.trim(), 10);
    const newUser = new User({
      username,
      firstname,
      password,
      token,
    });
    //console.log( newUser )

    await newUser.save();
    isOk = true ;
  }

  // User already exists in database
  res.json({ result: isOk, token });
});


router.post('/signin', async (req, res) => {
  let isOk = false;
  let token = '';
  let firstname = '';
  if (!checkBody(req.body, ['username', 'password'])) {
    res.json({ result: isOk });
    return;
  }

  rec = await User.findOne({ username: req.body.username });
  if ( rec && bcrypt.compareSync(req.body.password, rec.password) ) {
      isOk = true;
      token = rec.token;
      firstname = rec.firstname;
  }

  //console.log( "{ result: isOk, token }", { result: isOk, token } )
  res.json( { result: isOk, token, firstname } );
});

module.exports = router;
