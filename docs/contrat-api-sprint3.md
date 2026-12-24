# GymFlow — Contrat d'API Sprint 3 (issue #28)

Planning, cours et réservations (UC3, UC4, UC7, UC12).
À valider par Oussama (backend, issues #30 à #32) et Youness (frontend,
issues #33 à #35) pour que les écrans et l'API aient exactement le même
format. Ce document reprend les conventions des contrats des Sprints 1 et 2.

## Conventions générales

- Base URL en développement : `http://localhost:8080`
- JSON partout (`Content-Type: application/json`), dates au format
  `AAAA-MM-JJ`, heures au format `HH:MM`
- Toutes les routes ci-dessous exigent l'en-tête
  `Authorization: Bearer <token>` ; sans token ou token expiré : `401`
- Token valide mais rôle non autorisé : `403`
- Format d'erreur unique, identique aux sprints précédents :

```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Ce cours est complet",
  "timestamp": "2026-12-24T19:00:00"
}
```

## 1. Cours et planning — UC7 et UC3

Format d'un cours renvoyé par l'API :

```json
{
  "id": 7,
  "titre": "Musculation",
  "description": "Séance libre encadrée",
  "date": "2026-12-29",
  "heureDebut": "18:00",
  "dureeMinutes": 60,
  "capaciteMax": 20,
  "placesRestantes": 12,
  "coachId": 3,
  "coachNom": "Nom du coach"
}
```

`placesRestantes` est calculé côté backend : `capaciteMax` moins le nombre
de réservations actives sur ce cours. Il n'est jamais envoyé par le front.

### GET /api/cours — tous les rôles connectés

Retourne le planning des cours, trié par date puis heure de début.
Filtre optionnel par semaine : `GET /api/cours?semaine=2026-12-28` retourne
les cours de la semaine qui commence à cette date.
Réponse `200 OK` : liste au format ci-dessus. Une semaine sans cours
retourne une liste vide `[]`, pas une erreur.

### POST /api/cours — ADMIN et COACH

Requête :

```json
{
  "titre": "Musculation",
  "description": "Séance libre encadrée",
  "date": "2026-12-29",
  "heureDebut": "18:00",
  "dureeMinutes": 60,
  "capaciteMax": 20,
  "coachId": 3
}
```

Réponse `201 Created` : le cours créé, avec son `id` et
`placesRestantes = capaciteMax`.
Erreurs : `400` si un champ obligatoire manque, si `capaciteMax` est
inférieur ou égal à 0, ou si la durée est invalide ; `404` si le coach
n'existe pas ; `403` si le rôle est ADHERENT.

### PUT /api/cours/{id} — ADMIN et COACH

Même corps que le POST. Un coach ne modifie que ses propres cours,
l'administrateur peut modifier tous les cours.
Réponse `200 OK` : le cours mis à jour, `placesRestantes` recalculé.
Erreurs : `404` si le cours n'existe pas, `403` si le coach n'est pas le
propriétaire du cours ou si le rôle est ADHERENT, `400` si les données
sont invalides, en particulier une `capaciteMax` inférieure au nombre de
réservations déjà actives.

### DELETE /api/cours/{id} — ADMIN et COACH

Un coach ne supprime que ses propres cours.
Réponse `204 No Content`. Les réservations liées au cours sont supprimées
avec lui.
Erreurs : `404` si le cours n'existe pas, `403` si le coach n'est pas le
propriétaire ou si le rôle est ADHERENT.

## 2. Réservations — UC4 et UC12

Format d'une réservation renvoyée par l'API :

```json
{
  "id": 15,
  "coursId": 7,
  "coursTitre": "Musculation",
  "date": "2026-12-29",
  "heureDebut": "18:00",
  "adherentId": 12,
  "adherentNom": "Alaoui Achraf",
  "dateReservation": "2026-12-24"
}
```

### POST /api/reservations — ADHERENT et ADMIN

Requête : `{ "idCours": 7 }`
L'adhérent est identifié par le token, il n'envoie pas son propre id.
Réponse `201 Created` : la réservation créée, au format ci-dessus.

Les trois règles métier sont vérifiées côté backend, dans cet ordre :

1. L'adhérent possède un abonnement `ACTIF`, sinon
   `403 Forbidden` : « Abonnement expiré ou inexistant ».
2. Il reste au moins une place, sinon
   `409 Conflict` : « Ce cours est complet ».
3. L'adhérent n'est pas déjà inscrit à ce cours, sinon
   `409 Conflict` : « Vous êtes déjà inscrit à ce cours ».

Autres erreurs : `404` si le cours n'existe pas, `403` si le rôle est COACH.

### DELETE /api/reservations/{idCours} — ADHERENT

Annule la réservation de l'adhérent connecté sur ce cours et libère une
place. Réponse `204 No Content`.
Erreurs : `404` si l'adhérent n'a pas de réservation sur ce cours.

### GET /api/reservations — ADMIN et ADHERENT

- Rôle `ADMIN` : toutes les réservations, filtre optionnel
  `GET /api/reservations?coursId=7`.
- Rôle `ADHERENT` : uniquement ses réservations (« Mes réservations »).
- Rôle `COACH` : `403`.

Réponse `200 OK` : liste au format ci-dessus, la plus récente d'abord.
Un adhérent sans réservation reçoit une liste vide `[]`.

## Cas de test UC3, UC4, UC7, UC12

| # | Cas | Requête | Résultat attendu |
|---|-----|---------|------------------|
| 1 | Planning de la semaine (UC3) | GET /api/cours?semaine=2026-12-28 | 200, cours de la semaine avec placesRestantes |
| 2 | Semaine sans cours (UC3) | GET /api/cours sur une semaine vide | 200, liste vide |
| 3 | Création de cours (UC7) | POST /api/cours en ADMIN, données valides | 201, placesRestantes = capaciteMax |
| 4 | Création par un adhérent (UC7) | POST /api/cours en ADHERENT | 403 |
| 5 | Capacité invalide (UC7) | POST /api/cours avec capaciteMax 0 | 400 |
| 6 | Coach inconnu (UC7) | POST /api/cours avec un coachId inexistant | 404 |
| 7 | Modification par le coach propriétaire (UC7) | PUT /api/cours/{id} par son coach | 200, cours mis à jour |
| 8 | Modification du cours d'un autre coach (UC7) | PUT /api/cours/{id} par un autre coach | 403 |
| 9 | Suppression de cours (UC7) | DELETE /api/cours/{id} en ADMIN | 204, cours et réservations supprimés |
| 10 | Réservation valide (UC4) | POST /api/reservations, abonnement actif, places libres | 201, réservation créée, placesRestantes diminué de 1 |
| 11 | Abonnement expiré (UC4) | POST /api/reservations, abonnement EXPIRE | 403, message explicite |
| 12 | Sans abonnement (UC4) | POST /api/reservations, aucun abonnement | 403, message explicite |
| 13 | Cours complet (UC4) | POST /api/reservations, placesRestantes à 0 | 409, « Ce cours est complet » |
| 14 | Double réservation (UC4) | POST /api/reservations deux fois sur le même cours | 409, « déjà inscrit » |
| 15 | Cours inexistant (UC4) | POST /api/reservations avec un idCours inconnu | 404 |
| 16 | Annulation (UC4) | DELETE /api/reservations/{idCours} après réservation | 204, place libérée |
| 17 | Annulation sans réservation (UC4) | DELETE /api/reservations/{idCours} sans être inscrit | 404 |
| 18 | Mes réservations (UC12) | GET /api/reservations en ADHERENT | 200, uniquement ses réservations |
| 19 | Toutes les réservations (UC12) | GET /api/reservations en ADMIN | 200, toutes les réservations |
| 20 | Réservations filtrées par cours (UC12) | GET /api/reservations?coursId=7 en ADMIN | 200, uniquement ce cours |
| 21 | Accès coach aux réservations (UC12) | GET /api/reservations en COACH | 403 |
| 22 | Sans token | n'importe quelle route ci-dessus sans Authorization | 401 |

## Points à confirmer en équipe

- Noms de champs à aligner sur le schéma SQL d'Oussama (`titre`, `date`,
  `heureDebut`, `dureeMinutes`, `capaciteMax`) si la base utilise d'autres
  noms.
- Le filtre semaine attend la date du lundi de la semaine visée.
- Un adhérent peut-il réserver un cours déjà passé ? Proposition : non,
  le backend renvoie `400`.
- Délai d'annulation : proposition, annulation libre jusqu'au début du
  cours pour ce sprint.
