# Guide d’installation local — GymFlow

Ce guide permet de lancer PostgreSQL et l’API Spring Boot de GymFlow avec la même configuration Docker Compose sur les postes de l’équipe. Le frontend React est lancé séparément en mode développement.

## Prérequis

- Git
- Docker Desktop (Windows/macOS) ou Docker Engine avec le plugin Docker Compose v2 (Linux)
- Pour lancer le frontend séparément : Node.js et npm

Vérifier que Docker fonctionne :

```sh
docker --version
docker compose version
```

## Configuration

Depuis la racine du dépôt, créer le fichier local `.env` à partir du modèle :

```sh
cp .env.example .env
```

Sous PowerShell, utiliser :

```powershell
Copy-Item .env.example .env
```

Modifier `.env` et remplacer les marqueurs par des valeurs locales. `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` et `POSTGRES_PORT` configurent la base et son port publié sur la machine (par défaut `5432`). Générer une valeur Base64 aléatoire pour `JWT_SECRET` (au moins 32 octets avant encodage) :

```sh
openssl rand -base64 32
```

Sous PowerShell, cette commande produit également 32 octets aléatoires encodés en Base64 :

```powershell
$bytes = [byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 })
[Convert]::ToBase64String($bytes)
```

Copier le résultat dans `JWT_SECRET`. Les variables de comptes bootstrap sont optionnelles. Pour créer les comptes de démonstration, renseigner les deux mots de passe avec des valeurs fortes dans `.env` ; ne jamais mettre de véritables secrets dans `.env.example`.

Le fichier `.env` est ignoré par Git. Ne pas le commiter ni partager ses valeurs.

## Lancement de PostgreSQL et de l’API

Depuis la racine du dépôt :

```sh
docker compose up -d
```

Compose construit et démarre l’API sur le port `8080` et PostgreSQL sur le port local configuré (`5432` par défaut). Les conteneurs communiquent sur le réseau Compose. PostgreSQL utilise un volume nommé persistant. L’API attend que le contrôle de santé de PostgreSQL soit réussi avant de démarrer.

## Vérification

Consulter l’état des services :

```sh
docker compose ps
```

Vérifier que PostgreSQL accepte les connexions :

```sh
docker compose exec postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Afficher les journaux en cas de problème :

```sh
docker compose logs --tail=100 postgres backend
```

L’API écoute sur `http://localhost:8080`. Les erreurs de configuration JWT ou de connexion à la base apparaissent dans les journaux du service `backend`.

## Lancer le frontend (optionnel)

Dans un second terminal :

```sh
cd frontend
npm ci
npm run dev
```

Vite affiche l’adresse locale à ouvrir dans le navigateur.

## Arrêt

Arrêter les conteneurs tout en conservant les données de PostgreSQL :

```sh
docker compose down
```

Le volume `gymflow_postgres_data` reste présent pour le prochain démarrage.
