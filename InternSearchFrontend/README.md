# InternSearch — application mobile (Expo)

Application React Native (JavaScript) qui consomme l'API Spring Boot `InternSearchBackend`.

## Démarrage

Prérequis : Node.js (version LTS), l'application **Expo Go** sur ton téléphone, et le backend qui tourne (`http://localhost:8080`).

```bash
npm install
npx expo start
```

Scanne le code QR avec Expo Go. **Le téléphone et l'ordinateur doivent être sur le même réseau Wi‑Fi.**

Premier essai : touche « Créer un compte », puis ajoute une candidature.

> Avant d'utiliser l'app plus de 15 minutes, applique le correctif décrit dans `BACKEND_PATCH.md`.

## Comment l'app trouve le backend

Rien à configurer : `src/config.js` réutilise l'adresse IP de ton ordinateur telle qu'Expo la connaît
(celle que ton téléphone utilise déjà pour charger l'app) et y ajoute le port 8080.

Si ça ne convient pas (mode tunnel, backend déployé), copie `.env.example` en `.env`, indique
`EXPO_PUBLIC_API_URL=...`, puis relance avec `npx expo start -c`.

## Si l'écran affiche « Impossible de joindre le serveur »

1. **Le backend tourne-t-il ?** Ouvre `http://localhost:8080/actuator/health` dans le navigateur de l'ordinateur.
2. **Même Wi‑Fi ?** Le Wi‑Fi d'une école ou d'un café isole souvent les appareils entre eux. Essaie le partage de connexion de ton téléphone, branche-y ton ordinateur.
3. **Pare-feu Windows.** Il bloque par défaut les connexions entrantes vers le port 8080. Dans un PowerShell **ouvert en administrateur** :
   ```powershell
   netsh advfirewall firewall add rule name="InternSearch API 8080" dir=in action=allow protocol=TCP localport=8080 profile=private
   ```
   Le Wi‑Fi doit aussi être classé « Réseau privé » (Paramètres Windows → Réseau et Internet → Wi‑Fi → ta connexion).
4. Dans un navigateur du **téléphone**, ouvre `http://ADRESSE_IP_DE_TON_PC:8080/actuator/health`. Si la page ne s'affiche pas, le problème vient du réseau ou du pare-feu, pas de l'app.

## Structure

```
App.js                      point d'entrée : fournisseur d'authentification + navigation
src/
  config.js                 adresse du backend
  theme.js                  couleurs, statuts, typographie
  api/
    client.js               axios : ajoute le token, le rafraîchit automatiquement s'il expire
    auth.js                 inscription, connexion, déconnexion
    applications.js         liste, détail, création, changement de statut, suppression
  storage/tokenStorage.js   tokens dans le stockage chiffré du téléphone (expo-secure-store)
  context/AuthContext.js    qui est connecté ? (React Context)
  navigation/RootNavigator.js   écrans accessibles selon l'état de connexion
  screens/                  Login, Register, Applications, AddApplication, ApplicationDetail
  components/               Button, TextField, StatusChips, PipelineBar, ApplicationRow
  utils/                    dates, messages d'erreur, boîtes de confirmation
```

## Les choix qui méritent d'être compris

- **Tokens.** Le token d'accès (15 min) est gardé en mémoire et joint à chaque requête. Le refresh token
  (30 jours) reste dans `expo-secure-store`, jamais dans `AsyncStorage` (non chiffré).
- **Rafraîchissement automatique.** Quand le backend répond 401, `client.js` demande une nouvelle paire de
  tokens et rejoue la requête échouée. Si plusieurs requêtes échouent en même temps, un seul rafraîchissement
  a lieu. Si le refresh token est refusé, l'app te ramène à la connexion.
- **Navigation selon l'état de connexion.** `RootNavigator` ne déclare que les écrans de connexion quand
  personne n'est connecté, et que les écrans de l'app quand quelqu'un l'est : impossible d'ouvrir un écran
  protégé sans compte.
- **Sécurité côté mobile.** Rien de ce qui est dans l'app n'est secret : le code est lisible par quiconque
  l'installe. Les vraies protections (propriété des candidatures, validation, limite de tentatives) sont dans
  le backend. L'app ne fait que répondre plus vite à l'utilisateur.

## Plus tard : publier l'app

Un build hors Expo Go (EAS Build) refuse par défaut le HTTP non chiffré sur Android et iOS. Il faudra
héberger le backend en HTTPS et mettre son adresse dans `EXPO_PUBLIC_API_URL`.
