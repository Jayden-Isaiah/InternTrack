# InternSearch — squelette backend (Spring Boot)

**v3** — projet complet et autonome (inclut enfin `pom.xml` et la classe `main`
`InternSearchApplication.java`, absents des versions précédentes qui supposaient
un projet IntelliJ déjà existant). Ouvre simplement ce dossier dans VS Code
(avec l'extension "Extension Pack for Java") et ça compile directement.

**v2** — ajoute : refresh tokens, rate limiting maison (sans librairie externe),
headers de sécurité, Docker/docker-compose, config prod, notes mobile/Expo.

Architecture en couches classique d'une API d'entreprise :

```
controller/   -> reçoit les requêtes HTTP, valide les DTO, ne contient AUCUNE logique métier
service/      -> logique métier, règles d'autorisation
repository/   -> accès aux données (Spring Data JPA)
model/        -> entités JPA (tables de la base)
dto/          -> objets d'entrée/sortie de l'API (jamais les entités directement)
security/     -> JWT, filtre de rate limiting, config Spring Security
exception/    -> gestion centralisée des erreurs (@RestControllerAdvice)
```

## 1. Dépendances (déjà dans le `pom.xml` fourni)

Le `pom.xml` à la racine de ce zip est complet et prêt à l'emploi — tu n'as
rien à ajouter toi-même. Pour référence, voici ce qu'il contient :

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<!-- Driver MariaDB -->
<dependency>
    <groupId>org.mariadb.jdbc</groupId>
    <artifactId>mariadb-java-client</artifactId>
    <scope>runtime</scope>
</dependency>

<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.6</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.6</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.6</version>
    <scope>runtime</scope>
</dependency>

<!-- H2 : base en mémoire, utilisée uniquement pour les tests -->
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>test</scope>
</dependency>
```

`spring-boot-starter-test` est déjà inclus par défaut par Spring Initializr.

## 2. Ouvrir le projet

1. Dézippe ce dossier n'importe où sur ton disque (ex: `D:\InternSearch`)
2. Dans VS Code : `File > Open Folder`, choisis ce dossier
3. L'extension Java détecte le `pom.xml` et télécharge les dépendances automatiquement
4. `src/main/resources/application.properties` est déjà prêt pour du dev local
   (MariaDB sur `localhost`, secret JWT de dev) — ajuste `DB_USERNAME`/`DB_PASSWORD`
   si besoin, ou laisse les valeurs par défaut si ta DB locale utilise `root`
   sans mot de passe.
5. `application.properties.example` reste comme modèle de référence/sauvegarde ;
   tu peux le supprimer une fois `application.properties` en place.

## 3. Base de données

```sql
CREATE DATABASE internsearch CHARACTER SET utf8mb4;
```

## 4. Tester

```
mvn test
```

Styles de tests couverts : unitaire pur (`JwtServiceTest`), Mockito
(`JobApplicationServiceTest`), filtre en isolation (`RateLimitFilterTest`),
MockMvc standalone (`AuthControllerTest`), et `@DataJpaTest` avec H2
(`JobApplicationRepositoryTest`).

## 5. Authentification : access + refresh token

- `POST /api/auth/register` et `/login` renvoient maintenant `accessToken`
  (15 min) **et** `refreshToken` (30 jours).
- `POST /api/auth/refresh` avec `{ "refreshToken": "..." }` renvoie une
  nouvelle paire de tokens (rotation à chaque appel).
- Un refresh token ne peut jamais servir directement d'accès à l'API — le
  `JwtAuthFilter` le rejette explicitement s'il est présenté comme access token.

**Pourquoi cette durée courte pour l'access token ?** Si un access token fuit
(logs, requête interceptée), la fenêtre d'exploitation est de 15 minutes max.
Le refresh token, plus sensible, ne doit être envoyé que vers `/api/auth/refresh`
et jamais logué.

## 6. Rate limiting (sans Bucket4j)

`RateLimitFilter` est un filtre maison, en mémoire (`ConcurrentHashMap`),
fenêtre fixe d'une minute, par IP + endpoint :

| Endpoint              | Limite / minute |
|------------------------|-----------------|
| `/api/auth/login`      | 5               |
| `/api/auth/register`   | 3               |
| `/api/auth/refresh`    | 10              |

Dépassement → `429 Too Many Requests`. **Limite connue** : chaque instance a
sa propre mémoire, donc si tu déploies plusieurs instances derrière un load
balancer, la limite réelle globale devient (limite × nb d'instances). Pour une
seule instance — largement suffisant ici — c'est correct. Pour scaler plus
tard, il faudrait déplacer les compteurs vers Redis (ou effectivement Bucket4j
avec un backend Redis).

## 7. Prêt pour le déploiement

- **`Dockerfile`** — build multi-étapes (Maven puis JRE Alpine léger), rôle
  non-root dans le conteneur.
- **`docker-compose.yml`** — lance le backend + une base MariaDB ensemble,
  avec health check sur la DB avant de démarrer l'API.
- **`application-prod.properties`** — profil `prod` : aucune valeur par défaut
  pour les secrets (l'app refuse de démarrer si `JWT_SECRET`, `DATABASE_URL`,
  etc. manquent), `ddl-auto=validate` (ne modifie jamais le schéma tout seul),
  stack traces et messages d'erreur détaillés désactivés.
- **`/actuator/health`** — endpoint public minimal pour les health checks
  (Docker, Railway, Render...), sans détails internes exposés.

**Pour lancer en local avec Docker :**
```
cp .env.example .env   # puis remplis les vraies valeurs
docker compose up --build
```

**Pour déployer (Railway/Render/VPS) :** build l'image avec le Dockerfile,
configure les variables d'environnement (`DATABASE_URL`, `DB_USERNAME`,
`DB_PASSWORD`, `JWT_SECRET`), et active `SPRING_PROFILES_ACTIVE=prod`.

**Prochaine étape recommandée** (pas encore dans ce squelette) : Flyway pour
gérer les migrations de schéma proprement plutôt que `ddl-auto`.

## 8. Adaptations pour l'app mobile (Expo)

- **CORS ne concerne que les clients navigateur.** Une fois ton app buildée
  en natif (iOS/Android), elle n'envoie pas de header `Origin` et n'est donc
  pas soumise à CORS — la config CORS actuelle ne sert qu'au dev via Expo web
  / Metro bundler dans un navigateur.
- **HTTPS obligatoire en prod** — les tokens JWT transitent en clair sur HTTP,
  ce qui est inacceptable sur un réseau public. Railway/Render fournissent
  HTTPS automatiquement.
- **Stockage des tokens côté app** — utilise `expo-secure-store`, jamais
  `AsyncStorage` (non chiffré), pour l'access token ET le refresh token.
- **Flow de refresh côté client** — pattern standard avec axios : intercepter
  les réponses 401, appeler `/api/auth/refresh` avec le refresh token stocké,
  puis rejouer la requête originale avec le nouvel access token. Exemple :

```javascript
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      const { data } = await axios.post('/api/auth/refresh', { refreshToken });
      await SecureStore.setItemAsync('accessToken', data.accessToken);
      await SecureStore.setItemAsync('refreshToken', data.refreshToken);
      error.config.headers.Authorization = `Bearer ${data.accessToken}`;
      return axios(error.config);
    }
    return Promise.reject(error);
  }
);
```

## 9. Concepts "industrie" présents dans ce squelette

- Séparation DTO / Entité, JWT stateless, BCrypt
- Autorisation au niveau ressource (pas juste "es-tu connecté ?")
- 404 plutôt que 403 sur une ressource d'un autre utilisateur
- Access + refresh token avec rotation
- Rate limiting sur les routes sensibles
- Headers de sécurité (HSTS, X-Frame-Options, X-Content-Type-Options)
- Config strictement séparée dev / prod, secrets jamais en dur
- Conteneurisation avec image minimale et utilisateur non-root
- Gestion d'erreurs centralisée, aucune fuite de stack trace en prod
