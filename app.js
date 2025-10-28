/**
  * @file     app.js
  * @author   WHDL
  * @version  1
  * @date     10/24/2025
  * @brief    Laboratoire 7
  */

//derniere sauvegarde2*/

const PORT = 8080;
var express = require('express');
var app = express();


app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.static('./public'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const cookieSession = require('cookie-session');//avant les routes
app.use(cookieSession({
  name: 'session',
  keys: ['root'], 
  maxAge: 3 * 60 * 1000 // 3 minutes
}));

app.use(function(req, res, next) {
  if (typeof req.session.user === 'undefined') {
    req.session.user = {
      ID: 0,
      login: '',
      type: 0
    };
  }
  next();
});

app.use(require('./routes/index'));
app.use(function (req, res, next) {
  res.status(404);
  res.render("pages/404.ejs", { error: null });
});

let server = app.listen(PORT, function () {
  console.log('Server is running on port ' + PORT);
});

//var io = require('socket.io')(server);

//app.set('io', io); // accessible par les routes//non requis pour le labo7

// gestion des erreurs
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // afficher la page d’erreurs
  res.status(err.status || 500);
  res.render('error');
});

module.exports = { app: app };
