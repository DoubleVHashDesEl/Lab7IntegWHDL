/**
 * @file     index.js
 * @author   WHDL
 * @version  1
 * @date     10/24/2025
 * @brief    Index routes
 */

var express = require('express');
var router = express.Router();



const { utilisateur, tabUtilisateurs } = require('../models/classUtilisateur');
// Home page route
router.get('/', function (req, res) {
  res.render('pages/index');
});

// Global set to track logged-in user IDs
const loggedInUsers = new Set();//eviter les données répétées

//LOGIN POST REQUEST
router.post('/loginAttempt', function (req, res) {
 /* if (req.session.user && req.session.user.ID !== 0) {
    return res.render('pages/404', { error: 'Vous êtes déjà connecté' });
  }*/

  const { login, password } = req.body;

  // Find the user in the tabUtilisateurs array
  tabUtilisateurs.comfirmationLogin(login, password, (utilisateur) => {
    if (utilisateur) {
      // Check if this user is already logged in elsewhere
      if (loggedInUsers.has(utilisateur.id)) {
        return res.render('pages/404', { error: 'Utilisateur déjà connecté.' });
      }
      loggedInUsers.add(utilisateur.id);
      req.session.utilisateur = utilisateur;
      req.session.user.ID = utilisateur.id;
      req.session.user.login = utilisateur.login;
      req.session.user.type = utilisateur.type;
      res.redirect('/accueil');
      } else {
        res.render('pages/404', { error: 'Invalid login credentials' });
      }
  });
});


router.get('/accueil', function (req, res) {

  if (!req.session.user || req.session.user.ID === 0) {//bonus (mais non-automatique(refresh ou action))3min
    return res.redirect('/logout');
  }


  tabUtilisateurs.refreshLocalDatabase(() => {
    req.session.utilisateur = tabUtilisateurs.refreshUserWithLocalData(req.session.utilisateur.login);
    const utilisateur = req.session.utilisateur;
    console.log('Utilisateur dans /accueil :', utilisateur);
    res.render('pages/pageUtilisateur', { tabUtilisateurs: tabUtilisateurs.tab, utilisateur });
  });
});

router.post('/changeMessage', function (req, res) {
  if (
      !req.body.newMessageDroit3 ||
      typeof req.body.newMessageDroit3 !== "string" ||
      (typeof req.body.newMessageDroit3 === "string" && req.body.newMessageDroit3.trim() === "")) {
  
      tabUtilisateurs.changeMessageUtilisateur(req.body.newMessage, req.session.utilisateur.login, () => {//callback after change
  
      res.redirect('/accueil');
      });
  } 
  else {
    if(tabUtilisateurs.tab.find(user => user.login === req.body.newMessageDroit3)) {
      tabUtilisateurs.changeMessageUtilisateur(req.body.newMessage, req.body.newMessageDroit3, () => {//callback after change
        res.redirect('/accueil');
      });
    }
    else {
      res.render('pages/404', { error: 'Utilisateur non trouvé' || null });
    }
  }
});

//code horrible (verify si le droit 3 veux faire un changement a un autre utilisateur en regardant l'input)
router.post('/changePassword', function (req, res) {
  const { newPassword } = req.body;

  // if newPasswordDroit3 is empty or not provided, change own password
  if (
    !req.body.newPasswordDroit3 ||
    typeof req.body.newPasswordDroit3 !== "string" ||
    (typeof req.body.newPasswordDroit3 === "string" && req.body.newPasswordDroit3.trim() === "")//check si le champ est vide
    ) 
  {
    const utilisateur = tabUtilisateurs.tab.find(user => user.login === req.session.utilisateur.login);
    if (utilisateur) {
      tabUtilisateurs.changePassword(newPassword, utilisateur.login, () => {
      res.redirect('/accueil');
      });
    }
  } else {
    const utilisateur = tabUtilisateurs.tab.find(user => user.login === req.body.newPasswordDroit3);
    if (utilisateur) {
        tabUtilisateurs.changePassword(newPassword, utilisateur.login, () => {
            res.redirect('/accueil');
      });
    } else {
      res.render('pages/404', { error: 'Utilisateur non trouvé' || null });
    }
  }
});

router.post('/logout', function(req, res) {
  if (req.session.user && req.session.user.ID) {
    loggedInUsers.delete(req.session.user.ID);
  }
  req.session.user = {
    ID: 0,
    login: '',
    type: 0
  };
  req.session.utilisateur = null;
  res.redirect('/');
});


module.exports = router;