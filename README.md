# Nexus Maison

**Français** · [English](README.en.md)

Un tableau de bord Home Assistant qui construit tout seul les pages de votre maison, étage par étage et pièce par pièce, et que vous complétez avec **vos propres capteurs**. Sans YAML.

![Accueil](images/accueil.png)

## Ce que vous obtenez

- **Accueil** : heure, météo, présence, plan de la maison, lumières, ouvrants, alertes, vos capteurs.
- **Étages et pièces** : lumières, prises, volets, chauffage, ouvrants, mouvement, multimédia, mesures.
- **Énergie, Sécurité, Batteries** : les piles les plus faibles en premier.
- **Mes pages** : créez une page « Piscine », « Serveur » ou « Voiture » avec les entités de votre choix.
- **Trois styles sombres** : Sobre, Nexus HUD, Steampunk.
- **Tous les écrans** : petit téléphone, téléphone couché, tablette, ordinateur, télévision. La mise en page se règle toute seule ; sur téléphone, le menu passe en bas.
- **Aucun défilement** : ce qui ne tient pas à l'écran passe sur une page suivante, avec les boutons ◀ ▶ ou en glissant le doigt.
- **Lisible** : gros textes, fort contraste, boutons d'au moins 48 px, état toujours écrit en toutes lettres.

## Installation

Il faut Home Assistant 2026.5 ou plus récent, et [HACS](https://hacs.xyz).

1. HACS > menu ⋮ > **Dépôts personnalisés** : `https://github.com/xez7082/nexus-maison`, type **Dashboard**.
2. Ouvrez **Nexus Maison** et choisissez **Télécharger**, puis rechargez la page.
3. **Paramètres > Tableaux de bord > Ajouter un tableau de bord**, puis **Nexus Maison** dans « Tableaux de bord communautaires ».

Installation à la main : copiez `dist/nexus-maison.js` dans `/config/www/`, puis ajoutez la ressource `/local/nexus-maison.js` (module JavaScript).

## Avant de commencer

Dans **Paramètres > Pièces, étiquettes et zones**, créez vos étages et vos pièces, puis rattachez-y vos appareils. C'est ce rangement qui crée les pages.

## Mettre ses propres capteurs

Ouvrez **Réglages** dans le menu (compte administrateur), faites vos choix, puis **Enregistrer**.

![Réglages](images/reglages.png)

| Rubrique | À quoi elle sert |
|---|---|
| Mes capteurs sur l'accueil | Capteurs, météo et personnes affichés sur l'accueil |
| Mes capteurs d'énergie | Solaire, maison, réseau, batteries (plusieurs capteurs possibles, additionnés) |
| Mes pages | Vos pages, avec les entités de votre choix |
| Pièces | Ajouter un capteur à une pièce, choisir sa température, la renommer, la déplacer, la masquer |
| Renommer ou protéger un appareil | Nom affiché, confirmation avant de couper |
| Masquer | Types d'appareils ou entités à ne pas montrer |
| Menu, Style | Ordre, noms, icônes, apparence |

## Bon à savoir

- **Tout éteindre** n'éteint que les lumières, jamais les prises.
- Une confirmation est demandée pour les serrures, les portes de garage, les portails, les vannes, et avant de couper un appareil important. Congélateur, réfrigérateur, serveur ou box sont protégés d'office, d'après leur nom ; pour les autres, activez la protection dans les réglages.
- Une confirmation évite les erreurs de doigt. Ce n'est pas une protection contre une personne mal intentionnée.
- Une alerte apparaît pour une pile à 15 % ou moins, un détecteur déclenché ou un appareil indisponible.
- Aucun jeton, aucune connexion extérieure : les polices sont incluses.

## Développement

`node build.mjs` crée `dist/nexus-maison.js`. `python3 test/test.py` le teste avec une maison fictive (3 étages, 10 pièces, 300 entités).

Licence MIT. Polices sous licence SIL OFL 1.1, voir `src/fonts`.
