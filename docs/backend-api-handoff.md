# GymFlow — spécification à transmettre au backend

## Objectif

Construire une API REST versionnée pour alimenter le frontend GymFlow : gestion multi-club, membres, formules et abonnements, cours, planning, réservations, paiements et tableau de bord. Le périmètre reprend des idées fonctionnelles visibles chez MFitness (activités, clubs, plannings, offres) et Mindbody (réservations, calendrier, paiements, gestion d'équipe et rapports), sans réutiliser leur code ou leurs médias.

## Fichiers de référence

- `frontend/openapi.yaml` : contrat OpenAPI 3.0.3, endpoints, paramètres, rôles et formats de réponse.
- `frontend/openapi.example-data.json` : données fictives de démonstration pour construire les migrations et les fixtures du backend.

Le contrat est une base d'intégration à valider ensemble avant de figer les DTO et les migrations. Les identifiants sont des UUID et les heures sont des dates ISO 8601 avec fuseau. Les montants sont en MAD.

## Modules et responsabilités

1. Authentification par JWT et utilisateur courant (`/auth/login`, `/auth/me`).
2. Clubs et utilisateurs avec portée d'accès par club.
3. Dossiers adhérents et recherche paginée.
4. Formules, abonnements, dates de validité et états.
5. Catalogue de cours, séances planifiées, capacité et réservations.
6. Paiements et indicateurs de gestion.
7. Métadonnées des photos, vidéos et modèles 3D.

## Règles métier à appliquer côté serveur

- Le backend doit vérifier les rôles et l'accès au club sur chaque requête; cacher un bouton dans l'interface ne constitue pas une autorisation.
- Un email de membre doit être unique selon la règle choisie (globale ou par organisation), et la politique doit être documentée.
- Une réservation ne doit pas dépasser la capacité de la séance ni être créée deux fois pour le même membre et la même séance. Ces contrôles doivent être atomiques pour résister aux requêtes simultanées.
- Refuser une réservation si la séance est annulée ou passée; définir le délai et les règles d'annulation avec le métier.
- Le statut d'abonnement et ses dates doivent gouverner les accès du membre.
- Le paiement enregistre un état et une référence; ne jamais conserver les numéros de carte ou le CVV dans la base GymFlow. Pour le paiement en ligne, intégrer un prestataire et stocker son identifiant de transaction.
- Utiliser une pagination plafonnée, des erreurs JSON cohérentes et des dates stockées en UTC puis affichées avec le fuseau du club.
- Le chiffre d'affaires est une donnée calculée côté serveur à partir des paiements retenus dans la période et selon les statuts métier convenus.

## Médias photo, vidéo et 3D

L'API fournit des métadonnées et des URL hébergées par GymFlow ou son fournisseur de stockage. Le backend ne devrait pas renvoyer de gros fichiers binaires dans les réponses JSON. Stocker les fichiers dans un stockage objet/CDN et conserver en base le type MIME, la clé, le texte alternatif, la miniature, la visibilité et les droits d'usage. Pour les modèles 3D, le frontend peut charger un modèle `.glb`/glTF via un composant WebGL; l'API fournit son URL et sa miniature.

Les photographies, vidéos, logos et modèles des sites de référence ne doivent pas être copiés ou intégrés sans autorisation. Les URL `example.test` du jeu de données sont des exemples fictifs à remplacer par des médias GymFlow autorisés.

## Décisions frontend/backend à synchroniser

- Le frontend actuel est encore un écran de démonstration. Les services API existants ne couvrent que `/auth/me`, `/dashboard/stats` et `/members`.
- Le service membres existant attend un tableau direct, tandis que le contrat propose une enveloppe paginée `{ items, page, pageSize, total }`. Mettre à jour le service/type frontend ou convenir d'une réponse non paginée pour la première version.
- Le type utilisateur actuel utilise `id: number` et n'inclut pas `email` ni `role`; le contrat utilise UUID et les rôles. Aligner les types avant l'intégration.
- Le client frontend utilise actuellement `http://localhost:4010/api/v1` par défaut. Le contrat propose `http://localhost:8080/api/v1`; le backend et `VITE_API_BASE_URL` doivent retenir la même adresse.
- Les fichiers de configuration frontend contiennent plusieurs clients Axios similaires. Garder un client partagé pour ajouter le JWT et traiter les erreurs de façon cohérente.

## Séquence d'implémentation proposée

1. Valider le contrat, les rôles et les règles de réservation/annulation.
2. Créer migrations et données de démonstration à partir des exemples, en gardant les comptes et coordonnées fictifs.
3. Implémenter d'abord auth, clubs, membres et abonnements; ensuite planning/réservations; enfin paiements et indicateurs.
4. Ajouter validations, pagination, contrôles d'accès par rôle/club et tests métier, notamment concurrence/capacité et abonnements expirés.
5. Générer/valider la documentation Swagger à partir du contrat et connecter le frontend via `VITE_API_BASE_URL`.
