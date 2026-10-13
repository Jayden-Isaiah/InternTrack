# InternTrack

![Backend CI](https://github.com/Jayden-Isaiah/InternTrack/actions/workflows/backend-ci.yml/badge.svg)

Application mobile pour suivre ses candidatures de stage : où en est chaque candidature, de l'envoi jusqu'à l'offre. Un backend Spring Boot sécurisé par JWT, une base de données MariaDB et une application Expo / React Native.

<table>
  <tr>
    <td><img src="docs/screenshots/list.png" width="240" alt="Liste des candidatures avec la barre de pipeline"></td>
    <td><img src="docs/screenshots/add.png" width="240" alt="Ajout d'une candidature"></td>
    <td><img src="docs/screenshots/detail.png" width="240" alt="Détail d'une candidature et changement de statut"></td>
  </tr>
</table>

## Fonctionnalités

- Création de compte, connexion, déconnexion
- Liste des candidatures, avec une barre de pipeline qui montre la répartition par statut et sert de filtre
- Ajout d'une candidature (entreprise, poste, date, statut, notes)
- Changement de statut : Postulé, Entrevue, Offre, Refusé, Retiré
- Suppression d'une candidature
- Chaque utilisateur ne voit que ses propres candidatures

## Architecture

```mermaid
flowchart LR
    App["App mobile<br/>Expo · React Native"] -->|"HTTP + JWT"| API["API REST<br/>Spring Boot"]
    API -->|"JPA / Hibernate"| DB[("MariaDB")]
```

| Couche | Technologies |
|---|---|
| Mobile | Expo (SDK 57), React Native, React Navigation, axios, expo-secure-store |
| API | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, jjwt |
| Base de données | MariaDB (H2 en mémoire pour les tests) |
| Qualité | JUnit 5, Mockito, MockMvc, GitHub Actions |

## Sécurité

- **Mots de passe** hachés avec BCrypt, jamais stockés en clair.
- **JWT** : token d'accès de 15 minutes et refresh token de 30 jours. Chaque rafraîchissement renvoie une nouvelle paire de tokens. Un refresh token ne donne jamais accès à l'API directement.
- **Autorisation par ressource** : la propriété d'une candidature est vérifiée à chaque requête. Une candidature appartenant à quelqu'un d'autre répond 404 (et non 403), pour ne pas révéler son existence.
- **Limitation de débit** sur la connexion, l'inscription et le rafraîchissement (filtre maison, en mémoire : valable pour une seule instance du serveur).
- **Validation** des entrées avec Bean Validation, erreurs renvoyées dans un format cohérent.
- **Secrets** hors du code : variables d'environnement, aucune valeur par défaut dans le profil de production.
- **Côté mobile** : tokens dans le stockage chiffré du téléphone (`expo-secure-store`), renouvellement automatique du token d'accès quand il expire.

## API

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter |
| POST | `/api/auth/refresh` | Obtenir une nouvelle paire de tokens |
| GET | `/api/applications` | Lister mes candidatures |
| POST | `/api/applications` | Ajouter une candidature |
| GET | `/api/applications/{id}` | Voir une candidature |
| PATCH | `/api/applications/{id}/status?status=INTERVIEW` | Changer le statut |
| DELETE | `/api/applications/{id}` | Supprimer une candidature |
| GET | `/actuator/health` | État du serveur (public) |

Toutes les routes `/api/applications` demandent l'en-tête `Authorization: Bearer <token>`.

## Démarrer le projet

Prérequis : JDK 21, MariaDB, Node.js (version LTS), et l'application Expo Go sur un téléphone.

### Backend

```bash
# 1. Créer la base de données
mysql -u root -p -e "CREATE DATABASE interntrack CHARACTER SET utf8mb4;"

# 2. Copier la configuration locale (ce fichier n'est pas versionné)
cp InternTrackBackend/src/main/resources/application.properties.example \
   InternTrackBackend/src/main/resources/application.properties

# 3. Lancer l'API sur http://localhost:8080
cd InternTrackBackend
mvn spring-boot:run
```

Adapte `spring.datasource.password` dans `application.properties` à ton installation de MariaDB.

### Application mobile

```bash
cd InternTrackFrontend
npm install
npx expo start
```

Scanne le code QR avec Expo Go. Le téléphone et l'ordinateur doivent être sur le même réseau Wi‑Fi. L'app trouve toute seule l'adresse du backend. Les détails et le dépannage sont dans [`InternTrackFrontend/README.md`](InternTrackFrontend/README.md).

## Tests

```bash
cd InternTrackBackend
mvn test
```

Les tests couvrent plusieurs niveaux : unitaires purs (JWT, limitation de débit), services avec Mockito (dont la vérification qu'un utilisateur ne peut pas accéder aux candidatures d'un autre), contrôleurs avec MockMvc, et dépôts JPA avec `@DataJpaTest` sur une base H2. Ils sont lancés automatiquement par GitHub Actions à chaque push.

## Structure du dépôt

```
InternTrackBackend/    API Spring Boot (controller, service, repository, model, dto, security, exception)
InternTrackFrontend/   application Expo / React Native
.github/workflows/     intégration continue
docs/screenshots/      captures d'écran du README
```

## Docker

Un `Dockerfile` (build en deux étapes, utilisateur non-root) et un `docker-compose.yml` (API + MariaDB) sont fournis dans `InternTrackBackend/`. Le profil `prod` n'a aucune valeur par défaut pour les secrets : copie `.env.example` en `.env` et renseigne `DB_PASSWORD`, `DB_ROOT_PASSWORD` et `JWT_SECRET` avant de lancer `docker compose up --build`.

## Pistes d'amélioration

- Modifier une candidature complète (le backend n'a pas encore de route `PUT`)
- Rappels de relance
- Cache hors ligne avec SQLite
- Recherche d'offres via une API d'agrégation d'emplois
- Migrations de schéma avec Flyway, plutôt que `ddl-auto`

## Auteur

Jayden-Isaiah Saint-Cyr, projet personnel réalisé pendant ma formation en Techniques de l'informatique au Cégep Marie-Victorin.
