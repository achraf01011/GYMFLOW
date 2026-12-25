# GymFlow — Application de Gestion de Salle de Sport

**GymFlow** est une application web complète dédiée à la gestion administrative, sportive et opérationnelle d'une salle de sport. Elle permet de gérer les adhérents, les abonnements, les paiements, le planning des cours, les réservations, le suivi physique, le contrôle d'accès à l'accueil et les statistiques de fréquentation.

---

## 1. Acteurs et fonctionnalités principales

L'application gère l'authentification et les autorisations selon **3 rôles** :

| Rôle | Fonctionnalités principales |
| :--- | :--- |
| **Administrateur (`ADMIN`)** | Gestion des adhérents, formules et abonnements, suivi des paiements, planification des cours, contrôle d'accès, tableau de bord et statistiques de fréquentation. |
| **Coach sportif (`COACH`)** | Organisation et gestion de ses cours, suivi physique de ses adhérents. |
| **Adhérent (`ADHERENT`)** | Consultation du planning hebdomadaire, réservation/annulation de séances, gestion de son abonnement, suivi de ses progrès physiques. |

---

## 2. Architecture et Stack technique

GymFlow repose sur une **architecture 3-tiers découplée** (client SPA + API REST en couches + base de données relationnelle) :

```text
React.js (Front-end) ── REST/JSON + JWT ──▶ Spring Boot (Back-end) ── JPA ──▶ PostgreSQL (BDD)
```

* **Front-end :** React.js (palette UI rouge / noir / blanc, routing protégé par rôle)
* **Back-end :** Spring Boot (API REST structurée en couches : `controller`, `service`, `repository`, `entity`, `dto`)
* **Sécurité :** Spring Security + JWT (hachage des mots de passe avec BCrypt)
* **Base de données :** PostgreSQL 17 (schéma initial dans `database/migrations/schema.sql`, données de démarrage dans `database/seeds/data.sql`)
* **DevOps & Outils :** Docker / Docker Compose, Git / GitHub Projects, Swagger / OpenAPI

---

## 3. Arborescence du dépôt

```text
/gymflow
├── frontend/               # Application React.js (Youness)
│   ├── src/
│   ├── tests/
│   └── README.md
├── backend/                # API REST Spring Boot + JWT (Oussama)
│   ├── api/                # Controllers & DTOs
│   ├── models/             # Entities, Repositories & Services
│   ├── tests/
│   └── README.md
├── database/               # Initialisation PostgreSQL
│   ├── migrations/schema.sql
│   └── seeds/data.sql
├── docs/                   # L3.2 Documentation technique & L3.3 Logs de Sprints
├── docker-compose.yml      # Orchestration PostgreSQL / Back / Front (Mehdi)
├── .env.example            # Modèle des variables d'environnement
└── README.md               # Présentation générale du projet
```

---

## 4. Prérequis et Démarrage rapide

### Prérequis
* **Git**
* **Docker** et **Docker Compose**
* *(Optionnel pour le développement hors conteneur)* **JDK 17+**, **Maven**, **Node.js 18+**

### Lancement en local
1. **Cloner le dépôt :**
   ```bash
   git clone https://github.com/achraf01011/gymflow.git
   cd gymflow
   ```

2. **Configurer les variables d'environnement :**
   ```bash
   cp .env.example .env
   ```
   *(Adapter les valeurs si nécessaire dans `.env`.)*

3. **Construire et démarrer PostgreSQL, Spring Boot et React avec Docker Compose :**
   ```bash
   docker compose up --build -d
   ```

> Le guide d'installation, de configuration, de déploiement et de dépannage est dans [`docs/INSTALLATION.md`](docs/INSTALLATION.md).

---

## 5. Documentation et Liens utiles

* **Suivi Agile (Tableau des Sprints) :** onglet *Projects* du dépôt GitHub (`gymflow`)
* **Documentation API (Swagger / OpenAPI) :** disponible localement après démarrage du backend (`/swagger-ui.html`)
* **Base de données :** schéma et plans initiaux dans `/database/migrations` et `/database/seeds`
* **Documentation technique (L3.2) & Logs de Sprints (L3.3) :** dossier `/docs`, en particulier `docs/INSTALLATION.md`
* **Guides spécifiques :** `/frontend/README.md` et `/backend/README.md`

---

## 6. Standards de code et Contribution (Workflow Git)

### Branches
* `main` : version stable (protégée).
* `develop` : branche d'intégration.
* `feature/<code-tache>-<description>` : une branche dédiée par tâche (ex. `feature/UC4-reservations`).

### Commits et Pull Requests
* Utiliser des messages de commit clairs avec préfixe : `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
* Toute fusion vers `develop` passe par une **Pull Request** relue et approuvée par au moins un autre membre de l'équipe.

### Règles qualité
* **Langue unique** dans le code (variables, classes, routes) sur tout le projet.
* **Séparation stricte** entre les Entités JPA et les DTOs.
* **Sécurité :** ne jamais exposer `mot_de_passe` dans une réponse API (hachage BCrypt obligatoire).
* **Tests :** les règles métier critiques (validité d'abonnement, capacité maximale d'un cours, absence de doublon, contrôle d'accès) doivent être couvertes par des tests unitaires.

---

## 7. Équipe projet

| Membre | Rôle (Phase 3 — Développement) | GitHub |
| :--- | :--- | :--- |
| **Achraf** | Coordination Agile & Documentation (L3.3, L3.2 Section 6, `README.md`) | `@achraf01011` |
| **Oussama** | Backend & Base de données (Spring Boot, JWT, PostgreSQL, API Docs) | *À compléter* |
| **Youness** | Frontend & Intégration (React.js, Design System, 6 maquettes) | `@younessGuadir` |
| **Mehdi** | DevOps & Gestion de version (Docker, CI/CD, Git workflow, Code reviews) | *À compléter* |
