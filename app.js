const envFile = (process.env.NODE_ENV === "dev" ) ? ".env.dev" :".env";

require('dotenv').config({ path: envFile });
//console.log( 'envFile', envFile );
//console.log( 'CONNECTION_STRING',process.env.CONNECTION_STRING );

var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

const connMongoDB = require('./models/connection');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var tweetsRouter = require('./routes/tweets');
var trendsRouter = require('./routes/trends');

var app = express();
app.connMongoDB = connMongoDB; //permet d'exporter la promise de co comme une propriété de l'app

const cors = require('cors');
app.use(cors());

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/tweets', /*checkApiKey,*/ tweetsRouter);
app.use('/trends', /*checkApiKey,*/ trendsRouter);

module.exports = app;
