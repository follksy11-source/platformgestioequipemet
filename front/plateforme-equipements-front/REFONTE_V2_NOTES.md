# Refonte V2 — largeur et actualités

## Changements
- Les pages de consultation, listes, espaces utilisateurs et pages d'administration utilisent maintenant un conteneur beaucoup plus large (jusqu'à 1800px) avec des marges latérales réduites.
- Les formulaires d'authentification et les formulaires courts restent volontairement plus étroits pour la lisibilité.
- Les pages Actualités et Publications utilisent une présentation éditoriale avec une actualité à la une et une grille de cartes.
- La page de détail d'une publication adopte une mise en page de blog : catégorie, titre, date, image de couverture, contenu et échéance éventuelle.
- Le document PDF est intégré en continuité de l'article : pas de barre d'outils, pas de cadre de lecteur ni de fond gris. Un lien discret permet de télécharger le document.
- Les pages du document sont chargées progressivement pour limiter la charge mémoire.

## Lancement
```bash
npm install
npm run dev
```

## Limite importante
Le contenu textuel du PDF est toujours rendu à partir des pages du fichier. Pour transformer automatiquement un PDF en vrais paragraphes éditables dans l'article (et permettre un rendu totalement identique à un article de blog), il faudrait ajouter une extraction de texte PDF côté backend ou saisir le contenu directement dans le champ `contenu` de la publication.
