Pour lancer l'appli faire un fichier .env qui contient la string de co à mongoDB soit :
  CONNECTION_STRING="MaStringDeCo" incluant le nom de la DB

Ladite DB utilise les collections "users" et "tweets".


Les routes de l'app sont :

///// USERS //////
------------------
** Ajoute un nouvel user **
POST /users/signup :  Demande 3 body param "username", "firstname" et "password"
                      Retourne "result" (Boolean) et si "result" true: "token" (String)

** Connecte un user existant **
POST /users/signin :  Demande 2 body param "username" et "password"
                      Retourne "result" (Boolean) et si "result" true: "token" (String) et "firstname" (String)

///// TWEETS //////
-------------------
** Ajoute un nouveau tweet **
POST  /tweets :       Demande 2 body param "content" et "token"
                      Retourne "result" (Boolean) et si "result" true: "_id" (ObjectId)

** Recupere tous les tweets (ou une liste), le plus récent d'abord **
GET /tweets :         Demande -
GET /tweets?ids=x,y : Demande 1 query param "ids" avec 1 ou plusieurs id séparés par des virgules
                      Retourne "result" (Boolean) et si "result" true: "tweets" (la liste des tweets)

** Détruit un tweet existant par son id **
DEL  /tweets/byid :  Demande 2 body param "_id" et "token"
                     Retourne "result" (Boolean)

** Ajoute/supprime un like sur un tweet par son id **
PATCH /tweets/byid : Demande 2 body param "_id" et "token"
                     Retourne "result" (Boolean) et si "result" true: "added" (Boolean) et "likes" ([String])

///// TRENDS //////
-------------------
** Recupere tous les trends, trié par nombre descendant de hashtag **
GET /trends :        Demande -
                     Retourne "result" (Boolean) et si "result" true: "trends" (la liste des trends)

** Recupere un trend par son id **
GET /trends/id/:id : Demande 1 req param "id"
                     Retourne "result" (Boolean) et si "result" true: "trend" (le trend)

** Recupere un trend par son hashtag **
GET /trends/ht/:ht : Demande 1 req param "ht" (SANS le #)
                     Retourne "result" (Boolean) et si "result" true: "trend" (le trend)
