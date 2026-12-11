# Stratégie Git — GymFlow

Cette stratégie organise le développement de GymFlow, application React.js / Spring Boot avec PostgreSQL. `main` contient les versions stables ; `develop` rassemble les changements validés avant leur publication.

## Rôle des branches

- `main` : branche stable. Elle ne reçoit que des versions intégrées et vérifiées depuis `develop`.
- `develop` : branche d’intégration. Les fonctionnalités terminées y sont regroupées avant une version stable.
- `feature/frontend` : branche de travail frontend React.js. Elle part de `develop` et revient dans `develop` par Pull Request.
- `feature/backend` : branche de travail backend Spring Boot. Elle part de `develop` et revient dans `develop` par Pull Request.
- `feature/database` : branche de travail PostgreSQL, migrations et données de référence. Elle part de `develop` et revient dans `develop` par Pull Request.

Pour un changement ponctuel, créer une branche dédiée à partir de `develop` en suivant la convention ci-dessous. Les branches `feature/frontend`, `feature/backend` et `feature/database` sont des branches de travail par domaine ; synchroniser régulièrement leur contenu avec `develop` via les Pull Requests.

## Nommage des branches

Utiliser des noms courts, en minuscules, avec des mots séparés par des tirets :

- `feature/<domaine-ou-sujet>` pour une fonctionnalité, par exemple `feature/uc4-reservations` ;
- `fix/<sujet>` pour une correction, par exemple `fix/reservation-capacity` ;
- `docs/<sujet>` pour la documentation, par exemple `docs/git-workflow` ;
- `chore/<sujet>` pour la maintenance, par exemple `chore/dependency-update`.

Créer les branches de travail depuis `develop`. Ne pas développer directement sur `main`.

## Messages de commit

Suivre Conventional Commits : `<type>(<portée facultative>): <résumé à l’impératif>`.

Types courants : `feat` (fonctionnalité), `fix` (correction), `docs` (documentation), `test` (tests), `refactor` (refactorisation), `chore` (maintenance), `build` (construction) et `ci` (intégration continue).

Exemples :

- `feat(frontend): add weekly class schedule`
- `fix(backend): reject full class reservations`
- `docs: describe Git workflow`
- `test(database): cover migration constraints`

Garder le résumé concis, sans point final. Ajouter `!` après le type ou une section `BREAKING CHANGE:` dans le corps pour signaler une rupture de compatibilité.

## Pull Requests et intégration

1. Mettre à jour `develop`, puis créer une branche de travail à partir de celle-ci.
2. Commiter les changements avec des messages Conventional Commits et publier la branche sur le dépôt distant.
3. Ouvrir une Pull Request vers `develop`, décrire le besoin et la solution, et indiquer les vérifications effectuées.
4. Faire relire la Pull Request par au moins un autre membre de l’équipe, résoudre les remarques et s’assurer que les vérifications requises passent.
5. Fusionner dans `develop` après approbation. Pour les branches de domaine persistantes, intégrer régulièrement les changements de `develop` et utiliser également une Pull Request.
6. Quand `develop` est prêt pour une version stable, ouvrir une Pull Request de `develop` vers `main`. Après revue et vérification, fusionner et marquer la version si le projet utilise des tags.

Le flux de livraison est donc : branche de travail → Pull Request vers `develop` → Pull Request de `develop` vers `main`. Les correctifs urgents faits sur `main` doivent être réintégrés dans `develop` par Pull Request.
