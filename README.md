# Azur Piscines

Vitrine de pisciniste : construction, rénovation, entretien et galerie de réalisations. Réalisation RZU Informatique en HTML, CSS et JavaScript.

[Voir le site](https://rzu-it.github.io/azur-piscines.fr/)

![Univers Azur Piscines](assets/images/hero-water-poster.jpg)

## Pages

`index.html` présente les prestations. `gallery.html` regroupe les réalisations. Les styles, scripts et médias sont dans `assets/` ; la navigation et le pied de page sont dans `partials/`.

`admin.html` ouvre une démonstration sans compte ni mot de passe. Les essais restent dans le navigateur, via `localStorage` ; ils ne modifient pas le site publié. Ce panneau ne constitue pas une administration serveur.

## Lancer en local

Depuis la racine du dépôt, avec Python installé :

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Ouvrir <http://127.0.0.1:8000/>. HTTP est nécessaire au chargement des éléments partagés et des modules JavaScript.

## Consultation et réutilisation

Ce site est une démonstration réalisée par **RZU Informatique**. Vous pouvez le consulter et explorer les sources. Pour reprendre le code, le design ou les contenus dans un autre projet, merci de demander une autorisation préalable.

Les éléments tiers conservent leurs droits et licences respectifs.
