# GymFlow — Log du Sprint 2 (Livrable L3.3)

**Sprint 2 : Adhérents, Abonnements & Paiements**
**Équipe :** Achraf (coordination agile et documentation), Youness Guadir (frontend), Sebbahi El Mehdi (DevOps), El Hakmi Oussama (backend)
**Suivi :** GitHub Projects, projet GYMFLOW

## Objectif du sprint

Mettre en place le cœur de gestion de la salle : les adhérents, les formules et abonnements avec renouvellement, le suivi des paiements, les écrans de l'administrateur et la vue « Mon abonnement » de l'adhérent, ainsi que la vérification automatique du code.

## Sprint Backlog : prévu vs terminé

| # | Tâche | Responsable | Points | État |
|---|-------|-------------|--------|------|
| 14 | Mettre en place le pipeline CI (build & tests automatiques) | Sebbahi El Mehdi | 5 | Terminé |
| 15 | Superviser les Code Reviews et préparer la release v0.2.0 | Sebbahi El Mehdi | 2 | Terminé |
| 16 | Rédiger le Log du Sprint 1 | Achraf | 3 | Terminé avec ce livrable |
| 17 | Valider le contrat d'API Sprint 2 et rédiger les cas de test UC5, UC9, UC10, UC11 | Achraf | 3 | Terminé avec le contrat d'API |
| 18 | Piloter le Sprint 2 (daily meetings, suivi du board, démo) | Achraf | 2 | Terminé |
| 19 | Module Adhérents : consulter, rechercher, modifier, activer/désactiver (UC9) | El Hakmi Oussama | 3 | Terminé |
| 20 | Modules Types d'abonnement et Abonnements (UC10 & UC5) | El Hakmi Oussama | 5 | Terminé |
| 21 | Module Paiements et tests des règles métier (UC11) | El Hakmi Oussama | 5 | Terminé |
| 22 | Écran Liste des adhérents (UC9) | Youness Guadir | 5 | Restant |
| 23 | Écran Abonnements et Paiements (UC10 & UC11) | Youness Guadir | 5 | Terminé |
| 24 | Vue « Mon abonnement », espace adhérent (UC5) | Youness Guadir | 3 | Terminé |

**Total prévu :** 11 tâches, 41 points.
**Total terminé :** 10 tâches, 36 points, en comptant les deux livrables documentaires #16 et #17.
**Restant :** 1 tâche, 5 points : l'écran Liste des adhérents (issue #22), dont le backend est déjà livré.

## Vélocité réelle

La vélocité du Sprint 2 est de **36 points** sur 41 points engagés, soit 88 % du sprint livré.

Comparaison avec le Sprint 1 : 33 points livrés sur 35. L'équipe a donc livré plus de points au Sprint 2 (36 contre 33), sur un engagement plus élevé (41 contre 35). Le pourcentage livré baisse légèrement parce que la tâche restante, l'écran Liste des adhérents, pèse 5 points à elle seule.

## Burndown chart

Points restants, reconstruits à partir des fermetures d'issues dans GitHub :

| Étape | Points restants |
|-------|-----------------|
| Début du sprint (11 tâches en Todo) | 41 |
| Backend adhérents, abonnements, paiements (#19, #20, #21) | 28 |
| Écrans abonnements/paiements et « Mon abonnement » (#23, #24) | 20 |
| Pipeline CI et release v0.2.0 (#14, #15) | 13 |
| Pilotage du sprint (#18) | 11 |
| Logs et contrat d'API (#16, #17) | 5 |
| Fin du sprint | 5 |

```text
41 |*
28 |   *
20 |      *
13 |         *
11 |           *
 5 |              *----*
   +----------------------
     début          fin
```

## Démo

La démonstration du Sprint 2 couvre :

- la gestion des formules d'abonnement mensuelle, trimestrielle et annuelle ;
- la souscription d'un adhérent et le calcul automatique de la date de fin ;
- le renouvellement d'un abonnement avec enregistrement du paiement ;
- l'historique des paiements ;
- la vue « Mon abonnement » côté adhérent, avec le statut actif ou expiré ;
- la vérification automatique du code à chaque changement.

L'écran Liste des adhérents reste à démontrer une fois l'issue #22 terminée ; la gestion des adhérents est déjà fonctionnelle côté backend.

## Rétrospective

### Points positifs

- Le backend des trois modules (adhérents, abonnements, paiements) a été livré en premier, ce qui a permis de brancher les écrans dessus.
- Le contrat d'API du Sprint 2 a aligné le backend et le frontend sur les mêmes formats avant l'intégration.
- La vérification automatique du code et la release v0.2.0 structurent la livraison.
- Vélocité en hausse en points livrés par rapport au Sprint 1.

### Difficultés rencontrées

- Écart entre l'écran d'administration, qui prévoit d'ajouter un adhérent, et le backend, qui ne prévoyait au départ que la consultation et la modification : la solution retenue doit être écrite dans le contrat d'API.
- Règles métier à figer en cours de sprint : un seul abonnement actif par adhérent, format du renouvellement, statut calculé côté backend.
- L'écran Liste des adhérents n'a pas été terminé dans le sprint, alors que son backend l'était.
- Documentation et logs rédigés en fin de sprint plutôt qu'au fil de l'eau.

### Actions d'amélioration retenues pour le Sprint 3

- Écrire le contrat d'API du Sprint 3 (cours et réservations) avant le développement des écrans.
- Couvrir les règles critiques par des cas de test écrits : abonnement expiré, cours complet, double réservation, annulation.
- Terminer l'écran Liste des adhérents en priorité pour clore le Sprint 2.
- Tenir le board GitHub Projects à jour en temps réel et préparer la démo dès que les écrans sont prêts.
