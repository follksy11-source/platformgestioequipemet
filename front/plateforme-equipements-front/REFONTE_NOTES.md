# Refonte de la plateforme — notes

Cette archive contient le frontend React/Vite avec une première refonte transversale.

## Changements inclus
- Nouveau système de design global : palette claire, surfaces, bordures, ombres douces et espacements plus compacts.
- Navigation responsive avec menu mobile et accès aux paramètres.
- Footer commun.
- Page `/settings` avec 4 thèmes (Clean Green, Ocean Blue, Soft Violet, Dark Mode) et densité confortable/compacte.
- Préférences de thème persistées dans le navigateur.
- Lecteur PDF avec chargement différé des pages, zoom, ouverture/téléchargement et état d'erreur récupérable.
- Contrôles de type et de taille pour les photos avant envoi.
- Correction de la double initialisation de `AuthProvider`.
- Suppression de la déclaration dupliquée de `/publications/:id`.
- Ajout du helper `uploadRequest` qui manquait dans `src/services/api.js`.

## Lancement
```bash
npm install
npm run dev
```

## À vérifier avec le backend
Le frontend seul ne contient pas les routes/controllers d'upload. Le helper multipart envoie le fichier sous le champ `file`. Vérifier que le middleware backend attend bien ce nom ; sinon adapter `formData.append("file", file)` dans `src/services/api.js`.

Les bugs PDF peuvent aussi dépendre des en-têtes HTTP, des droits d'accès, de la taille des fichiers et de la configuration CORS côté serveur. Cette archive améliore la résilience côté interface, mais ne peut pas corriger les problèmes serveur sans le dépôt backend.

## Portée
Cette livraison met en place la fondation visuelle et les composants transversaux. Les 31 pages métier restent présentes et fonctionnelles dans leur structure actuelle ; elles pourront ensuite être harmonisées individuellement avec les nouveaux composants et styles.
