# The Last Voyage : mission décarbonation
Jeu éducatif (Phaser 3). Fiction pédagogique, non officielle.

## Publier sur GitHub Pages
1. Créez un dépôt public sur github.com.
2. « Add file » > « Upload files » : déposez les 4 fichiers à la racine, puis « Commit changes ».
3. Settings > Pages > « Deploy from a branch » > `main`, dossier `/ (root)` > Save.
4. Après quelques minutes, le jeu est à `https://VOTRE-NOM.github.io/NOM-DU-DEPOT/`.

## Tester en local
`python -m http.server` puis http://localhost:8000

## Ajouter une question
Ajoutez un objet dans `questions.json` (id unique, `bonne_reponse` de 0 à 3, `categorie` existante).
