# GymFlow — Script de démonstration finale (issue #40)

Soutenance GymFlow, parcours Admin puis Coach puis Adhérent.
Durée cible : 12 minutes de démonstration, hors questions.

## Préparation, la veille et le matin même

1. Sur le poste de soutenance, cloner le dépôt, copier `.env.example`
   en `.env`, définir `POSTGRES_PASSWORD`, `JWT_SECRET` et les mots de
   passe bootstrap admin et coach. Ne jamais projeter le `.env`.
2. Lancer `docker compose up --build -d` une première fois la veille
   pour remplir le cache d'images, vérifier les 3 services healthy,
   puis `docker compose down` sans `-v` pour garder les données.
3. Préparer les données de démo avec le compte admin : 2 ou 3 adhérents
   avec comptes liés, un abonnement actif, un abonnement expiré, des
   cours et des séances dans la semaine en cours dont une séance presque
   complète, un paiement enregistré, une mesure de suivi physique.
   Vérifier que les séances sont dans la semaine affichée par défaut.
4. Tester les 3 connexions. Comptes : admin et coach bootstrap
   (`admin@gymflow.local`, `coach@gymflow.local`, mots de passe du
   `.env` local, non écrits ici), adhérent créé et lié pendant la
   préparation. Attention : un compte simplement inscrit via
   `/register` n'a pas de profil membre lié et ne pourra ni réserver ni
   voir son abonnement ; utiliser l'adhérent préparé.
5. Ouvrir à l'avance : navigateur sur `http://localhost:8000`,
   GitHub Projects du projet, et ce script. Fermer les onglets inutiles.

## Scénario chronométré

### 0:00 – 1:00 Introduction

Présenter GymFlow en trois phrases : gestion d'une salle de sport,
trois rôles, 4 sprints suivis dans GitHub Projects. Montrer le board
brièvement : Todo, In Progress, Done, champs Sprint et Story Points.

### 1:00 – 5:00 Parcours Administrateur

1. Connexion admin, arrivée sur le tableau de bord : indicateurs
   adhérents, cours de la semaine, abonnements expirés. Ne pas
   présenter le chiffre de revenu comme un revenu mensuel : c'est un
   total historique, le dire si le jury le relève.
2. Adhérents : liste, recherche, création d'un adhérent, liaison à un
   compte, archivage par statut.
3. Abonnements et formules : les 2 formules, création d'un abonnement
   pour l'adhérent de démo, date de fin calculée automatiquement.
4. Paiements : enregistrer un paiement, montrer l'historique.
5. Cours et séances : créer un cours, planifier une séance dans la
   semaine avec capacité limitée, montrer les places restantes.
6. Réservations : vue globale admin avec filtres.
Ne pas ouvrir les écrans contrôle d'accès et rapports : ce sont des
placeholders, fonctionnalité non implémentée, à assumer si question.

### 5:00 – 8:00 Parcours Coach

1. Déconnexion, connexion coach, tableau de bord coach.
2. Planning : le coach voit ses séances, crée ou modifie une de ses
   séances, capacité protégée par les réservations existantes.
3. Réservations de ses séances : qui est inscrit.
4. Suivi physique : ne pas ouvrir l'écran suivi du coach, il affiche
   « Accès non autorisé » (anomalie connue A5 de la recette). Montrer
   le suivi côté adhérent à la place, et assumer la limite si question.

### 8:00 – 11:00 Parcours Adhérent

1. Connexion adhérent préparé, tableau de bord.
2. Mon abonnement : formule, dates, statut actif.
3. Planning hebdomadaire, détail d'une séance, réservation : places
   restantes qui diminuent, confirmation.
4. Réservations : la réservation apparaît, annulation, place libérée.
5. Refus métier, le moment fort : tenter de réserver avec le compte à
   abonnement expiré, montrer le message de refus ; séance complète et
   double réservation si les données préparées le permettent.
6. Suivi physique : historique des mesures, ajout d'une mesure.

### 11:00 – 12:00 Clôture

Rappeler l'architecture en une phrase (React, Spring Boot, PostgreSQL,
Docker), la recette des 13 cas d'utilisation et ses anomalies assumées,
puis ouvrir aux questions.

## Plan B si Docker échoue

1. D'abord `docker compose ps` et `docker compose logs backend` :
   causes fréquentes, `.env` incomplet, port 8000 ou 8080 déjà pris,
   volume ancien avec un schéma différent. Changer `FRONTEND_PORT` ou
   `BACKEND_PORT` dans `.env` plutôt que débattre avec le poste.
2. Si la base est incohérente : `docker compose down -v` puis relancer,
   et recréer les données de démo, d'où l'intérêt de les avoir répétées.
3. Si rien ne démarre : basculer sur la vidéo de démonstration
   préparée, puis montrer le code et le board GitHub Projects, en
   expliquant l'architecture et les règles métier sur les services
   backend. Ne jamais improviser un résultat : dire ce qui est vérifié
   par les tests et la CI, et ce qui ne l'est pas.
4. Garder une capture du board et des écrans principaux en local,
   hors connexion.

## Questions probables du jury, réponses honnêtes

- **Comment la réservation évite-t-elle le surbooking ?** Verrou
  pessimiste sur la séance, comptage des réservations actives,
  test de concurrence dans la suite backend.
- **Que se passe-t-il si l'abonnement est expiré ?** Refus 403
  `SUBSCRIPTION_REQUIRED`, message traduit côté frontend, testé.
- **Pourquoi deux tables de suivi physique ?** Héritage de deux
  implémentations, le frontend utilise `/api/v1/progress`, unification
  consignée comme anomalie A8.
- **Le contrôle d'accès à l'accueil ?** Non implémenté : table et
  entité présentes, pas d'endpoint ni d'écran fonctionnel, assumé en
  recette comme anomalie majeure A2.
- **Les statistiques sont-elles justes ?** Indicateurs d'activité oui,
  revenu non : total historique tous statuts, anomalie A4, correction
  proposée.
- **Sécurité ?** BCrypt, JWT 24 h, rôles vérifiés côté serveur,
  périmètres dans les services. Limite connue : gestion des coachs à
  restreindre à l'admin, anomalie critique A1, correction identifiée.
- **Tests ?** 45 tests backend sur les règles critiques de réservation,
  séances, cours, suivi ; pas de tests frontend ni sur auth, membres,
  abonnements, paiements ; build et lint frontend verts, CI sur PR.
- **Déploiement ?** Une commande Docker Compose, healthchecks,
  variables d'environnement, release v1.0.0 sur `main`.
