# Contrat d'API REST — GymFlow

Ce document définit le format officiel des échanges JSON entre le **Front-end (React.js — Youness)** et le **Back-end (Spring Boot — Oussama)**. Toute modification d'une route ou d'un nom de champ doit être validée en équipe avant d'être implémentée.

## 1. Conventions générales

* **URL de base (local) :** `http://localhost:8080/api`
* **Format des données :** `application/json` (UTF-8)
* **Dates :** format ISO 8601 (`YYYY-MM-DD` pour les dates, `YYYY-MM-DDTHH:mm:ss` pour les dates avec heure).
* **Authentification :** pour toutes les routes protégées, envoyer le jeton JWT dans l'en-tête HTTP :
  ```http
  Authorization: Bearer <votre_token_jwt>
  ```
* **Sécurité :** le champ `motDePasse` n'est **jamais** renvoyé dans une réponse API.

### Format standard des erreurs (HTTP 400, 401, 403, 404, 409)
```json
{
  "status": 400,
  "message": "Description claire de l'erreur pour l'utilisateur",
  "timestamp": "2026-12-11T14:30:00Z"
}
```

---

## 2. Sprint 1 — Authentification (`/api/auth`)

### `POST /api/auth/register` — Inscription *(Public)*
**Requête :**
```json
{
  "nom": "Alami",
  "prenom": "Sara",
  "email": "sara.alami@email.com",
  "motDePasse": "Secret123!",
  "role": "ADHERENT"
}
```
**Réponse (`201 Created`) :**
```json
{
  "id": 12,
  "nom": "Alami",
  "prenom": "Sara",
  "email": "sara.alami@email.com",
  "role": "ADHERENT"
}
```
*Erreurs possibles :* `409 Conflict` (email déjà utilisé), `400 Bad Request` (champ invalide).

### `POST /api/auth/login` — Connexion *(Public)*
**Requête :**
```json
{
  "email": "sara.alami@email.com",
  "motDePasse": "Secret123!"
}
```
**Réponse (`200 OK`) :**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "utilisateur": {
    "id": 12,
    "nom": "Alami",
    "prenom": "Sara",
    "email": "sara.alami@email.com",
    "role": "ADHERENT"
  }
}
```
*Erreurs possibles :* `401 Unauthorized` (email ou mot de passe incorrect).

---

## 3. Sprint 2 — Adhérents, Abonnements & Paiements

### Adhérents (`/api/adherents`) — *Rôle : `ADMIN`*

* **`GET /api/adherents`** *(paramètre optionnel : `?search=alami`)* → `200 OK`
```json
[
  {
    "id": 12,
    "nom": "Alami",
    "prenom": "Sara",
    "email": "sara.alami@email.com",
    "actif": true
  }
]
```

* **`PUT /api/adherents/{id}`** — Modifier ou activer/désactiver un adhérent → `200 OK`
```json
{
  "nom": "Alami",
  "prenom": "Sara",
  "email": "sara.alami@email.com",
  "actif": true
}
```

### Types d'abonnement (`/api/types-abonnement`)

* **`GET /api/types-abonnement`** *(Tous les rôles)* → `200 OK`
```json
[
  {
    "id": 1,
    "libelle": "Mensuel",
    "dureeJours": 30,
    "prix": 300.0
  }
]
```

* **`POST /api/types-abonnement`** / **`PUT /api/types-abonnement/{id}`** *(`ADMIN`)* → `201 Created` / `200 OK`
```json
{
  "libelle": "Trimestriel",
  "dureeJours": 90,
  "prix": 800.0
}
```

### Abonnements (`/api/abonnements`)

* **`GET /api/abonnements`** *(`ADMIN` : tous ; `ADHERENT` : uniquement les siens)* → `200 OK`
```json
[
  {
    "id": 5,
    "idUtilisateur": 12,
    "nomUtilisateur": "Sara Alami",
    "typeAbonnement": "Mensuel",
    "dateDebut": "2026-12-01",
    "dateFin": "2026-12-31",
    "statut": "ACTIF"
  }
]
```

* **`POST /api/abonnements`** *(`ADMIN`, `ADHERENT`)* — Souscrire à une formule → `201 Created`
```json
{
  "idUtilisateur": 12,
  "idType": 1,
  "dateDebut": "2026-12-11"
}
```

* **`POST /api/abonnements/{id}/renouveler`** *(`ADMIN`)* — Renouveler et enregistrer un paiement → `200 OK`
```json
{
  "montant": 300.0,
  "modePaiement": "CARTE"
}
```

### Paiements (`/api/paiements`) — *Rôle : `ADMIN`*

* **`GET /api/paiements`** *(paramètre optionnel : `?idUtilisateur=12`)* → `200 OK`
```json
[
  {
    "id": 21,
    "idAbonnement": 5,
    "montant": 300.0,
    "datePaiement": "2026-12-01T10:15:00",
    "modePaiement": "ESPECES"
  }
]
```

* **`POST /api/paiements`** → `201 Created`
```json
{
  "idAbonnement": 5,
  "montant": 300.0,
  "modePaiement": "CARTE"
}
```

---

## 4. Sprint 3 — Planning, Cours & Réservations

### Cours (`/api/cours`)

* **`GET /api/cours`** *(Tous les rôles — filtre optionnel : `?semaine=2026-12-14`)* → `200 OK`
```json
[
  {
    "id": 3,
    "titre": "CrossFit",
    "dateHeure": "2026-12-15T18:00:00",
    "dureeMinutes": 60,
    "capaciteMax": 15,
    "placesRestantes": 4,
    "idCoach": 2,
    "nomCoach": "Karim Coach"
  }
]
```

* **`POST /api/cours`** / **`PUT /api/cours/{id}`** *(`ADMIN`, `COACH`)* → `201 Created` / `200 OK`
```json
{
  "titre": "Yoga",
  "dateHeure": "2026-12-16T10:00:00",
  "dureeMinutes": 60,
  "capaciteMax": 20,
  "idCoach": 2
}
```

* **`DELETE /api/cours/{id}`** *(`ADMIN`, `COACH`)* → `204 No Content`

### Réservations (`/api/reservations`)

* **`GET /api/reservations`** *(`ADMIN` : toutes ; `ADHERENT` : les siennes)* → `200 OK`
```json
[
  {
    "idUtilisateur": 12,
    "idCours": 3,
    "titreCours": "CrossFit",
    "dateHeureCours": "2026-12-15T18:00:00",
    "dateReservation": "2026-12-11T15:00:00"
  }
]
```

* **`POST /api/reservations`** *(`ADHERENT`, `ADMIN`)* → `201 Created`
```json
{
  "idCours": 3
}
```
*Règles vérifiées côté Back-end :*
  * `403 Forbidden` : abonnement expiré ou inexistant.
  * `409 Conflict` : cours complet (`placesRestantes == 0`) ou adhérent déjà inscrit à ce cours.

* **`DELETE /api/reservations/{idCours}`** *(`ADHERENT`)* — Annuler sa réservation → `204 No Content`

---

## 5. Sprint 4 — Suivi physique, Contrôle d'accès & Statistiques

### Suivi physique (`/api/suivi`) — *Rôles : `ADHERENT`, `COACH`*

* **`GET /api/suivi`** *(pour un coach : `?idUtilisateur=12`)* → `200 OK`
```json
[
  {
    "id": 8,
    "idUtilisateur": 12,
    "dateMesure": "2026-12-11",
    "poids": 68.5,
    "tourDeTaille": 76.0,
    "commentaire": "Bonne progression"
  }
]
```

* **`POST /api/suivi`** → `201 Created`
```json
{
  "idUtilisateur": 12,
  "poids": 68.5,
  "tourDeTaille": 76.0,
  "commentaire": "Bonne progression"
}
```

### Contrôle d'accès (`/api/acces`) — *Rôle : `ADMIN`*

* **`POST /api/acces`** — Vérifier l'accès à l'accueil → `200 OK`
**Requête :**
```json
{
  "idUtilisateur": 12
}
```
**Réponse :**
```json
{
  "idAcces": 45,
  "idUtilisateur": 12,
  "dateHeure": "2026-12-11T17:45:00",
  "statut": "ACCEPTE",
  "motif": "Abonnement actif jusqu'au 2026-12-31"
}
```
*(Si expiré : `"statut": "REFUSE"`, `"motif": "Abonnement expiré"`.)*

### Statistiques (`/api/statistiques`) — *Rôle : `ADMIN`*

* **`GET /api/statistiques`** → `200 OK`
```json
{
  "totalAdherentsActifs": 42,
  "abonnementsExpires": 5,
  "coursCetteSemaine": 18,
  "frequentationParJour": [
    { "date": "2026-12-09", "passages": 34 },
    { "date": "2026-12-10", "passages": 41 },
    { "date": "2026-12-11", "passages": 29 }
  ]
}
```