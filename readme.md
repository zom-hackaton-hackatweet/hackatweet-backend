Pour lancer l'appli faire un fichier .env qui contient la string de co à mongoDB soit :
  CONNECTION_STRING="MaStringDeCo" incluant le nom de la DB

Ladite DB utilise les collections "users" et "tweets".


Les routes de l'app sont :

///// USERS //////
------------------
** Ajoute un nouvel user **
GET  /users/signup : Demande 3 body param "username", "firstname" et "password"
                     Retourne "result" (Boolean) et si "result" true: "token" (String)

** Connecte un user existant **
GET  /users/signin : Demande 2 body param "username" et "password"
                     Retourne "result" (Boolean) et si "result" true: "token" (String) et "firstname" (String)

///// TWEETS //////
-------------------
** Ajoute un nouveau tweet **
POST /tweets :       Demande 2 body param "content" et "token"
                     Retourne "result" (Boolean) et si "result" true: "_id" (ObjectId)

** Recupere tous les tweets, le plus récent d'abord **
GET /tweets :        Demande -
                     Retourne "result" (Boolean) et si "result" true: "tweets" (la liste des tweets)

** Recupere une liste de tweets, le plus récent d'abord **
GET /tweets/byidlist : Demande 1 body param "_idList"
                     Retourne "result" (Boolean) et si "result" true: "tweets" (la liste des tweets)

** Recupere un tweet par son id **
GET /tweets/byid :   Demande 1 body param "_id"
                     Retourne "result" (Boolean) et si "result" true: "tweet" (le tweet)

** Détruit un tweet existant par son id **
DEL  /tweets/byid :  Demande 2 body param "_id" et "token"
                     Retourne "result" (Boolean)

** Ajoute/supprime un like sur un tweet par son id **
PATCH /tweets/byid : Demande 2 body param "_id" et "token"
                     Retourne "result" (Boolean) et si "result" true: "added" (Boolean) et "liked_names" ([String])

///// TRENDS //////
-------------------
** Recupere tous les trends, trié par nombre descendant de hashtag **
GET /trends :        Demande -
                     Retourne "result" (Boolean) et si "result" true: "trends" (la liste des trends)

** Recupere un trend par son id **
GET /trends/byid :   Demande 1 body param "_id"
                     Retourne "result" (Boolean) et si "result" true: "trend" (le trend)
