# Azur Piscines

Démonstration de site vitrine pour un pisciniste : prestations et galerie de réalisations.

[Voir le site](https://rzu-it.github.io/azur-piscines.fr/)

![Azur Piscines](assets/images/hero-water-poster.jpg)

HTML, CSS et JavaScript. Le panneau `admin.html` permet d’essayer une interface de gestion. Les données restent dans le navigateur et ne modifient pas le site publié.

## En local

```sh
python run_site.py dev
```

Ouvrir http://127.0.0.1:9581/ depuis la racine du dépôt.

## Droits

Ce site est une démonstration de RZU Informatique. Consultation des sources autorisée ; merci de demander une autorisation avant de réutiliser le code, le design ou les contenus. Les éléments tiers conservent leurs droits et licences.

## Sources et génération

Les textes et libellés partagés sont centralisés dans `content.rb`.
Les pages sources sont dans `views/pages`, les sections dans `views/sections`
et les éléments communs dans `views/partials`. Les fichiers HTML publics sont
générés : modifier les sources ERB puis exécuter `python run_site.py install` à la racine.
L’hébergement reste statique ; il ne nécessite pas Ruby en production.
Conserver les fichiers HTML générés lors de la publication.

Les couleurs et durées CSS partagées sont définies dans `assets/styles/root.css`.
Les feuilles spécialisées les utilisent sans changer leur ordre de chargement.
Les bibliothèques tierces et les valeurs techniques 3D restent distinctes.

## Lancement par le point d’entrée Python

Utiliser `python run_site.py` à la racine du projet :

- `python run_site.py install` : vérifie Ruby et génère les pages depuis les sources ERB.
- `python run_site.py dev` : génère puis ouvre un serveur HTTP local sur `127.0.0.1:9581`.
- `python run_site.py dev --bind ADRESSE_IPV4_DU_PC --port PORT` : accès explicite depuis le réseau local.
- `python run_site.py dev-prod --cert-file CHEMIN_CERTIFICAT --key-file CHEMIN_CLE` : même génération, aperçu HTTPS local. La clé doit rester hors des sources. Un certificat manquant ou invalide bloque le démarrage ; aucun repli HTTP.

Ruby peut être sélectionné par `RZU_RUBY`. Aucun accès Internet public ni tunnel
n’est créé automatiquement. Le serveur ne publie pas `content.rb`, les vues,
les scripts de génération, les fichiers privés ou la liste des répertoires.
Le mode `dev-prod` des pages générées reste un aperçu HTTPS ; il ne prétend pas
ajouter un backend, Redis ou une authentification. Conserver les protections
et le parcours d’hébergement propres au site. `run_site.py` reste l’entrée
locale obligatoire, même lorsque le résultat de la génération est statique.

<!-- Site créé par RZD Informatique — © 2026 -->
