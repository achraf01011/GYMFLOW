# GymFlow — Log du Sprint 1 (Livrable L3.3)

**Sprint 1 : Socle & Authentification**
**Équipe :** Achraf (coordination agile et documentation), Youness Guadir (frontend), Sebbahi El Mehdi (DevOps), El Hakmi Oussama (backend)
**Suivi :** GitHub Projects, projet GYMFLOW

## Objectif du sprint

Poser les bases techniques et organisationnelles du projet : dépôt et environnement de travail communs, base de données, authentification des trois rôles (ADMIN, COACH, ADHERENT) et premiers écrans de connexion et d'inscription dans la charte rouge, noir et blanc.

## Sprint Backlog : prévu vs terminé

| # | Tâche | Responsable | Points | État |
|---|-------|-------------|--------|------|
| 1 | Initialiser le dépôt Git, les branches et l'arborescence | Sebbahi El Mehdi | 2 | Terminé |
| 2 | Configurer l'environnement Docker Compose (PostgreSQL, Spring Boot, React) | Sebbahi El Mehdi | 5 | Terminé |
| 3 | Configurer GitHub Projects et structurer le Backlog des 4 Sprints | Achraf | 2 | En cours |
| 4 | Rédiger le README et les standards de code | Achraf | 3 | Terminé |
| 5 | Figer le contrat d'API Auth et rédiger les cas de test UC1 / UC2 | Achraf | 2 | Terminé |
| 6 | Initialiser Spring Boot et écrire les scripts SQL | El Hakmi Oussama | 3 | Terminé |
| 7 | Créer les entités JPA et les repositories Spring Data | El Hakmi Oussama | 3 | Terminé |
| 8 | Authentification Spring Security + JWT (UC1 & UC2) | El Hakmi Oussama | 5 | Terminé |
| 9 | Initialiser React, le routing et le client HTTP | Youness Guadir | 3 | Terminé |
| 10 | Mettre en place le Design System (rouge/noir/blanc) et le Layout | Youness Guadir | 2 | Terminé |
| 11 | Écrans Connexion et Inscription (UC1 & UC2) | Youness Guadir | 5 | Terminé |

**Total prévu :** 11 tâches, 35 points.
**Total terminé :** 10 tâches, 33 points.
**Restant :** 1 tâche, 2 points (configuration complète du board GitHub Projects, issue #3).

## Vélocité réelle

La vélocité du Sprint 1 est de **33 points** sur 35 points engagés, soit 94 % du sprint livré. La seule tâche non terminée est organisationnelle (issue #3) et ne bloque pas les fonctionnalités : l'authentification complète, côté backend comme frontend, est livrée.

## Burndown chart

Points restants, reconstruits à partir des fermetures d'issues dans GitHub :

| Étape | Points restants |
|-------|-----------------|
| Début du sprint (11 tâches en Todo) | 35 |
| Dépôt initialisé (#1) | 33 |
| Documentation et contrat d'API Auth (#4, #5) | 28 |
| Environnement Docker Compose (#2) | 23 |
| Backend : base, entités, authentification (#6, #7, #8) | 12 |
| Frontend : initialisation, design, écrans auth (#9, #10, #11) | 2 |
| Fin du sprint | 2 |

```text
35 |*
33 | *
28 |   *
23 |     *
12 |        *
 2 |            *----*
   +----------------------
     début          fin
```

## Démo

La démonstration du Sprint 1 couvre :

- la création d'un compte et la connexion ;
- la redirection selon le rôle (ADMIN, COACH, ADHERENT) ;
- le refus d'accès sans connexion et pour un rôle non autorisé ;
- le design rouge, noir et blanc appliqué aux écrans d'authentification ;
- le board GitHub Projects avec les champs Sprint et Story Points.

## Rétrospective

### Points positifs

- Répartition claire des rôles dès le départ : DevOps, backend, frontend, coordination.
- Contrat d'API d'authentification écrit avant le développement, ce qui a aligné le backend et le frontend sur les mêmes formats.
- Environnement Docker Compose commun, identique pour toute l'équipe.
- Charte graphique fixée dès le Sprint 1 et réutilisée sur tous les écrans suivants.

### Difficultés rencontrées

- Configuration du board GitHub Projects incomplète : les colonnes Backlog et In Review prévues au départ n'ont pas été ajoutées, le board fonctionne avec Todo, In Progress et Done.
- Points de décision restés ouverts pendant le sprint : inscription publique du rôle ADMIN ou non, durée de validité du JWT, noms de champs alignés sur le schéma SQL.
- Coordination à quatre sur un dépôt privé : accès et assignations à régler en début de sprint.

### Actions d'amélioration pour le Sprint 2

- Terminer la configuration du board (issue #3) ou assumer officiellement les trois colonnes Todo, In Progress, Done.
- Trancher les règles métier en équipe avant de coder, et les écrire dans le contrat d'API.
- Suivre l'avancement dans GitHub Projects au fil de l'eau, sans attendre la fin du sprint.
- Préparer la démonstration et ses captures dès que les écrans sont prêts.
