/**
 * class utilisateurs.js qui s'occupe de communiquer avec une database SQL hostée sur localhost/MariaDB
 * 
 * Fonctions:
 * - comfirmationLogin() : permet de confirmer le login et le mot de passe d'un utilisateur
 * - utilisateurDataRetrieval() : permet de récupérer les données d'un utilisateur
 * - dataBaseRetrieval() : permet de récupérer tous les utilisateurs de la base de données (Tableau+Permission de type 3)
 * - refreshLocalDatabase() : permet de rafraîchir la base de données locale avec les données de la base de données SQL
 * -etc...
 * @param {string} id 
 * @param {string} login 
 * @param {string} password
 * @param {string} nivDroits - niveau de droits de l'utilisateur
 * @param {string} textAccueil - texte d'accueil de l'utilisateur

 * 
 * @author   WHDL
 * @version  1
 * @date     10/24/2025
 */


//Setup SQL (connect to localhost/MariaDB) 
//(utilisation de mysql2 pour l'utilisation de la base de donnees)
const mysql = require('mysql2');

const connectionSql = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'ballsballs11@@',//changer pour root
  database: 'utilisateurs'
});

connectionSql.connect((err) => {
  if (err) throw err;
  console.log('Connected to database!');
});

//Requetes SQL POUR LE GESTION DES UTILISATEURS
let comfirmationLoginSql = "SELECT * FROM infoUtilisateurs WHERE login = ? AND password = ? LIMIT 1;";
let utilisateurDataRetrievalSql = "SELECT * FROM infoUtilisateurs WHERE login = ?;";
let dataBaseRetrievalSql = "SELECT * FROM infoUtilisateurs";//retrieves the table (infoutilisateurs)
let changementDeMessagePerso = "UPDATE infoUtilisateurs SET texteAccueil = ? WHERE login = ?;";
let changementDePassword = "UPDATE infoUtilisateurs SET password = ? WHERE login = ?;";

class utilisateur {
  constructor(id, login, password, nivDroits, texteAccueil) {
    this.id = id;
    this.login = login;
    this.password = password;
    this.nivDroits = nivDroits;
    this.texteAccueil = texteAccueil;
  }
}

class TabUtilisateurs {

  constructor() {
    this.tab = [];
    
  }

  refreshLocalDatabase(callback) {
    this.tab = [];
    connectionSql.query(dataBaseRetrievalSql, (err, results) => {
      if (err) throw err;
     // console.log('Résultats de la requête de récupération des utilisateurs :', results);
      this.tab = this.traitementResultsSql(results);
      //console.log(this.tab);//debbug
      if (callback) callback();
    });
    
  }
  refreshUserWithLocalData(userLogin) {
    const user = this.tab.find(user => user.login === userLogin);
    console.log('Utilisateur rafraîchi avec les données locales :', user);
    return user;
  }

 /* ajouterUtilisateur(utilisateur) {
    connectionSql.query('INSERT INTO infoUtilisateurs (login, password, nivDroits, textAccueil) VALUES (?, ?, ?, ?)', 
    [utilisateur.login, utilisateur.password, utilisateur.nivDroits, utilisateur.textAccueil], 
    (err, results) => {
      if (err) throw err;
      console.log('Utilisateur ajouté avec ID :', results.insertId);
    });
  }*/

  comfirmationLogin(login, password, callback) {
    connectionSql.query(comfirmationLoginSql, [login, password], (err, results) => {
      if (err) throw err;
      console.log('Résultats de la requête de confirmation de login :', results);
    if (results.length > 0) {
      const user = new utilisateur(
        results[0].id,
        results[0].login,
        results[0].password,
        results[0].nivDroits,
        results[0].texteAccueil
      );
      callback(user);
    } else {
      callback(null);
    }
    });
  }

  traitementResultsSql(results) {
      let tab = results.map(row => new utilisateur(
      row.id,
      row.login,
      row.password,
      row.nivDroits,
      row.texteAccueil
    ));
    return tab;
  }

  changeMessageUtilisateur(newMessage, login, callback) {
    connectionSql.query(changementDeMessagePerso, [newMessage, login], (err, results) => {
      if (err) throw err;
      console.log('Message personnel mis à jour pour l\'utilisateur :', login);
      if (callback) callback();
    });
  }
  changePassword(newPassword, login, callback) {
    connectionSql.query(changementDePassword, [newPassword, login], (err, results) => {
      if (err) throw err;
      console.log('Mot de passe mis à jour pour l\'utilisateur :', login);
      if (callback) callback();
    });
  }

}

const tabUtilisateurs = new TabUtilisateurs();

module.exports = {
  tabUtilisateurs,
  utilisateur
};
