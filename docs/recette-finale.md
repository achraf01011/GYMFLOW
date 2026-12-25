# GymFlow — Recette finale (issue #39)

**Date :** 25 décembre 2026
**Périmètre :** les 13 cas d'utilisation, sur le code de la branche `main`
(release v1.0.0), dépôt `achraf01011/GYMFLOW`.
**Responsable recette :** Achraf (achraf01011).

## Méthode et limites honnêtes

Cette recette distingue trois niveaux de vérification :

1. **Vérifié par exécution, ici :** frontend uniquement.
   `npm ci` (469 packages, exit 0), `npm run build`
   (`tsc -b && vite build`, exit 0, 3 010 modules, dist 1,6 Mo),
   `npm run lint` (exit 0). `npm test` échoue : **aucun script de test
   frontend**, `frontend/tests/` ne contient qu'un `.gitkeep`, aucun
   framework de test installé.
2. **Vérifié par lecture de code :** backend (contrôleurs, services,
   `SecurityConfig`), frontend (routes, pages, appels API), schéma SQL,
   `docker-compose.yml`, tests automatisés existants lus mais **non
   exécutés** : cette machine n'a ni Java ni Docker. Les 45 tests backend
   (BookingServiceTest 13, SessionServiceTest 8, SprintThreeControllerTest 6,
   SprintThreePersistenceIntegrationTest 6, PhysicalMeasurement 4+4,
   CourseServiceTest 3, contextLoads 1) sont donc cités pour leur
   couverture, pas pour un résultat constaté ici. La CI GitHub Actions
   (`.github/workflows/ci.yml`) les exécute sur PostgreSQL 17 à chaque PR
   vers `develop`/`main`.
3. **À vérifier en soutenance sur Docker :** démarrage complet
   `docker compose up --build`, parcours navigateur des 3 rôles,
   comptes bootstrap admin/coach, données de démonstration. Aucun compte
   n'est seedé : `database/seeds/data.sql` ne contient que 2 formules
   d'abonnement. Les comptes admin/coach n'existent que si les variables
   `GYMFLOW_BOOTSTRAP_*` du `.env` sont définies avant le premier
   démarrage ; aucun mot de passe de démo n'est dans le dépôt.

Verdicts utilisés : **Conforme**, **Conforme avec réserve**,
**Anomalie**, **Non vérifiable ici** (aucun UC n'est entièrement dans ce
dernier cas : tous ont été au moins lus dans le code).

## Tableau des 13 cas d'utilisation

| UC | Intitulé | Backend réel | Écran frontend | Test auto | Verdict |
|----|----------|--------------|----------------|-----------|---------|
| UC1 | Connexion | `POST /api/auth/login`, `GET /api/auth/me` (public / authentifié) | `/login` | Aucun | Conforme avec réserve |
| UC2 | Inscription | `POST /api/auth/register` (public, rôle forcé ADHERENT) | `/register` | Aucun | Conforme avec réserve |
| UC3 | Voir le planning | `GET /api/v1/sessions?weekOf=`, `GET /api/v1/classes` (3 rôles) | `/adherent/classes`, `/admin/schedule`, `/coach/schedule` | Oui | Conforme |
| UC4 | Réserver une séance | `POST /api/v1/sessions/{id}/bookings` (ADHERENT), `DELETE /api/v1/bookings/{id}` | `/adherent/sessions/:id` | Oui, le mieux couvert | Conforme |
| UC5 | Mon abonnement | `GET /api/v1/me/subscription` (ADHERENT), `GET /api/v1/plans` | `/adherent/subscription` | Aucun | Conforme avec réserve |
| UC6 | Suivi physique adhérent | `GET/POST /api/v1/progress` et doublon `GET/POST /api/suivi` | `/adherent/progress` | Oui pour `/api/suivi`, aucun pour `/progress` | Conforme avec réserve |
| UC7 | Organiser les cours | CRUD `/api/v1/classes`, CRUD `/api/v1/sessions` (ADMIN+COACH) | `/admin|coach/classes`, `/admin|coach/schedule/manage` | Oui | Conforme avec réserve |
| UC8 | Espace coach et suivi | Sessions/réservations filtrées, `/api/v1/coaches`, suivi | `/coach/dashboard`, `/coach/members`, `/coach/progress` | Aucun (coachs) | **Anomalie** |
| UC9 | Gérer les adhérents | `POST/GET/PATCH /api/members`, `POST /api/members/{id}/link-account` | `/admin/members` (+ new/détail/edit) | Aucun | Conforme avec réserve |
| UC10 | Gérer les abonnements | `GET/POST /api/v1/members/{id}/subscriptions` (ADMIN), `GET /api/v1/plans` | `/admin/subscriptions`, `/admin/plans` | Aucun | Conforme avec réserve |
| UC11 | Suivre les paiements | `GET/POST /api/v1/payments` (ADMIN) | `/admin/payments` | Aucun | Conforme avec réserve |
| UC12 | Voir les réservations | `GET /api/v1/bookings` (3 rôles, périmètre en service) | `/admin/reservations`, `/coach/members`, `/adherent/reservations` | Oui | Conforme |
| UC13 | Tableau de bord, statistiques, contrôle d'accès | `GET /api/v1/dashboard/stats` ; **aucun endpoint de contrôle d'accès** | `/admin/dashboard` ; `/admin/access` et `/admin/reports` en placeholder | Aucun | **Anomalie** |

Bilan : 3 conformes, 8 conformes avec réserve, 2 anomalies, 0 non
vérifiable. Aucun UC n'est absent en totalité, mais UC8 et UC13 sont
incomplets, et plusieurs réserves touchent des règles critiques.

## Preuves et règles critiques, par UC

- **UC1** — BCrypt, message générique identique pour email inconnu et mot
  de passe faux, JWT 24 h, rôle relu en base à chaque requête
  (`AuthService`, `JwtAuthenticationFilter`). Réserve : email sensible à
  la casse à l'inscription/connexion, contrairement aux membres/coachs
  normalisés ; deux comptes ne différant que par la casse peuvent coexister.
- **UC2** — Rôle forcé ADHERENT, mot de passe ≥ 8, email unique (409),
  token retourné directement. Réserve majeure de parcours : l'inscription
  ne crée ni ne lie aucun profil `Member`. Un adhérent fraîchement inscrit
  reçoit des erreurs sur réservation, mon abonnement et suivi tant qu'un
  admin n'a pas créé le membre et appelé `link-account`.
- **UC3** — Semaine imposée au lundi (400 sinon), places restantes et
  statut personnel calculés, tests service + persistance + contrôleur.
  Particularité assumée : le coach ne voit que ses sessions dans la liste.
- **UC4** — Règles critiques toutes implémentées et testées, y compris en
  concurrence : abonnement ACTIVE exigé (403 `SUBSCRIPTION_REQUIRED`),
  capacité (409 `SESSION_FULL`, verrou pessimiste, pas de liste d'attente
  malgré le statut WAITLISTED), doublon (409), session annulée/terminée
  (409), annulation réservée au propriétaire/coach de la session/admin.
  Les 6 codes d'erreur sont traduits en français côté frontend
  (`bookingErrorMessage.ts`). Réserve : une session passée reste
  réservable, aucun délai d'annulation.
- **UC5** — Retourne l'abonnement ACTIVE non échu, sinon le prochain
  PENDING futur, sinon `null` en 200. Réserve liée à l'anomalie A3 :
  un abonnement PENDING ne devient jamais ACTIVE tout seul.
- **UC6** — Deux implémentations parallèles : `/api/v1/progress`
  (table `progress_records`, utilisée par le frontend) et `/api/suivi`
  (table `suivi_physique`, testée, non utilisée par le frontend). Les
  données saisies dans l'une sont invisibles dans l'autre. Sur
  `/api/v1/progress`, ADMIN et COACH peuvent voir/créer pour tout le monde
  sans restriction de périmètre.
- **UC7** — Sessions : le coach ne crée/modifie/annule que les siennes,
  capacité jamais inférieure aux réservations actives, annulation douce.
  Cours : aucune notion de propriétaire, tout coach modifie ou supprime
  n'importe quel cours ; suppression refusée si des sessions existent.
- **UC8** — Anomalie : l'écran suivi du coach (`/coach/progress`, présent
  dans la navigation) affiche « Accès non autorisé » car `ProgressPage`
  rejette tout rôle différent d'ADHERENT, alors que le backend expose
  `GET /api/v1/progress/{memberId}`, jamais appelé. De plus, le CRUD
  `/api/v1/coaches` n'a aucun contrôle de rôle : tout utilisateur
  authentifié, y compris un adhérent, peut créer/modifier/supprimer des
  comptes coach (anomalie critique A1). `/coach/members` affiche en
  réalité les réservations, pas les membres.
- **UC9** — Email unique insensible à la casse, pagination plafonnée,
  liaison compte un-à-un réservée aux comptes ADHERENT, archivage par
  `PATCH status: INACTIVE`. Pas de suppression de membre, aucun test.
  Le coach peut lire la liste complète des adhérents (emails, téléphones).
- **UC10** — Création avec calcul de date de fin, statut PENDING si début
  futur sinon ACTIVE. Manquent : renouvellement, annulation, modification,
  contrôle de chevauchement, CRUD des formules (lecture seule des 2 plans
  seedés, dans l'API comme dans l'UI).
- **UC11** — Montant > 0, devise MAD forcée, abonnement lié vérifié.
  Manquent : lien avec l'activation d'abonnement, contrôle du montant
  par rapport au prix de la formule, filtre par membre, modification.
  La date de paiement n'est pas fournie par le backend à l'écran.
- **UC12** — Périmètres corrects : adhérent = les siennes, coach = ses
  sessions, admin = tout avec filtres. Testé aux trois niveaux.
- **UC13** — Anomalie : le contrôle d'accès à l'accueil n'existe pas
  (entité `access_logs`, repository et DTO morts, aucun endpoint, écran
  placeholder « Données Backend indisponibles », idem rapports et profil
  adhérent). Statistiques présentes mais fausses sur deux indicateurs :
  `monthlyRevenue` additionne tous les paiements de tous les temps et
  tous statuts (FAILED/REFUNDED comptés), `todayCheckIns` est codé à 0.

## Cohérence technique vérifiée

- Chemins API frontend/backend cohérents : base `VITE_API_BASE_URL=.../api`,
  `/auth` et `/members` sans version, le reste en `/v1/...`, `/api/suivi`
  non utilisé par le frontend. Aucune page routée n'utilise de mock ;
  `VITE_DATA_MODE=mock` ne bascule en réalité rien (code mort trompeur).
- `docker-compose.yml` : 3 services (postgres:17-alpine, backend, frontend
  Nginx), healthchecks, schéma et seed montés en init une seule fois sur
  volume vide, réseaux interne/hôte, variables requises avec garde `:?`.
  Non exécuté ici (pas de Docker) : démarrage à prouver en soutenance.
- Schéma : 12 tables (`users`, `members`, `subscription_plans`,
  `plan_features`, `subscriptions`, `classes`, `sessions`, `bookings`,
  `payments`, `access_logs`, `progress_records`, `suivi_physique`),
  `ddl-auto: update` permanent en plus du SQL d'init : double source de
  vérité, pas de migrations versionnées.
- Sécurité transversale : aucun `@PreAuthorize`, droits par matchers URL
  dans `SecurityConfig` ; tout endpoint oublié tombe sur « authentifié »,
  d'où l'anomalie A1. Secret JWT par défaut commité dans
  `application.properties` (valeur courte non-Base64, surchargée par
  `JWT_SECRET` en Docker/CI, démarrage local impossible sans la variable).

## Anomalies et issues bug proposées (non créées)

| # | Sévérité | Anomalie | Issue bug proposée (label `bug`) | Assigné suggéré |
|---|----------|----------|----------------------------------|-----------------|
| A1 | Critique | CRUD `/api/v1/coaches` ouvert à tout authentifié : un adhérent peut créer/supprimer des comptes coach | `[BUG] Restreindre /api/v1/coaches au rôle ADMIN dans SecurityConfig` | Oussama (lazylad28) |
| A2 | Majeure | Contrôle d'accès UC13 absent : pas d'endpoint, écran placeholder, `todayCheckIns` à 0 | `[BUG] UC13 contrôle d'accès non implémenté (endpoint + écran)` | Oussama + Youness |
| A3 | Majeure | Abonnement PENDING ne passe jamais ACTIVE, EXPIRED/CANCELLED jamais écrits, pas de renouvellement | `[BUG] Cycle de vie des abonnements : transitions de statut et renouvellement` | Oussama |
| A4 | Majeure | Statistiques fausses : revenu « mensuel » = total historique tous statuts | `[BUG] monthlyRevenue du dashboard incorrect` | Oussama |
| A5 | Majeure | Suivi coach inaccessible dans l'UI malgré route et nav (UC8) | `[BUG] Écran suivi des progrès coach affiche Accès non autorisé` | Youness (YounessGuadir) |
| A6 | Majeure | Inscription sans profil membre lié : parcours adhérent bloqué jusqu'à intervention admin ; résolution membre par email ici, par lien là | `[BUG] Lier automatiquement un profil Member à l'inscription` | Oussama |
| A7 | Majeure | Secret JWT par défaut commité, démarrage local cassé sans `JWT_SECRET` | `[BUG] Retirer le secret JWT par défaut de application.properties` | Oussama / Mehdi |
| A8 | Moyenne | Doublon suivi physique `/api/suivi` vs `/api/v1/progress`, tables séparées | `[BUG] Unifier le suivi physique sur une seule API et une seule table` | Oussama + Youness |
| A9 | Moyenne | Tout coach modifie/supprime tout cours ; lit tous les adhérents | `[BUG] Restreindre le coach à ses cours et à ses adhérents` | Oussama |
| A10 | Moyenne | Réservation d'une session passée possible, annulation sans délai | `[BUG] Refuser la réservation d'une session passée` | Oussama |
| A11 | Moyenne | Aucun test : UC1, UC2, UC5, UC9, UC10, UC11, UC13, coachs ; zéro test frontend | `[BUG] Couverture de tests absente sur auth, membres, abonnements, paiements, dashboard` | Équipe |
| A12 | Moyenne | Docs promettant Swagger et des chemins français inexistants ; `VITE_DATA_MODE=mock` trompeur ; URL API localhost figée au build | `[BUG] Documentation API et mode mock incohérents avec le code` | Achraf + Mehdi |
| A13 | Mineure | Écrans placeholder rapports/profil, settings non persisté, notifications inertes, libellé « Mes membres » coach trompeur | `[BUG] Écrans placeholder et libellés trompeurs à retirer ou terminer` | Youness |

## Bilan de recette

Le cœur métier est là et, pour la réservation, sérieusement testé :
planning, réservation avec ses trois règles critiques, réservations par
rôle, authentification, gestion des adhérents, abonnements et paiements
en création/lecture. Le frontend compile et passe le lint, branché sur
l'API réelle sans mock.

La recette ne peut pas être signée « conforme » en l'état pour deux
raisons : UC13 est incomplet (contrôle d'accès absent, statistiques
partiellement fausses) et UC8 est cassé côté écran coach, avec en plus
une faille de droits critique sur la gestion des coachs (A1) à corriger
avant toute démonstration publique. Les réserves A3, A4 et A6 doivent au
minimum être assumées et présentées comme limites connues si elles ne
sont pas corrigées.

Reste à vérifier en soutenance, sur Docker : démarrage en une commande
sur poste propre, création des comptes bootstrap, parcours complet des
trois rôles dans le navigateur, et exécution réelle des 45 tests backend
(ou leur résultat CI sur la PR de release).
