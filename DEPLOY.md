# Canal de déploiement automatique — École Aventure

Ce dépôt héberge l'app **École Aventure** sur GitHub Pages. Les nouvelles
versions sont produites dans une conversation Claude (Cowork) et publiées
comme artifact « bundle de déploiement » :

**Artifact source : https://claude.ai/code/artifact/ba5e5181-ae40-44ef-b66c-825d132aceff**

## Procédure de mise à jour (pour une session Claude Code connectée à ce dépôt)

L'artifact (aussi joignable par https://claude.ai/artifact/Q1neMutAwjUahuyKJMT2eA) publie,
à côté de sa page, les fichiers exacts à déposer : `repo/index.html`, `repo/sw.js`,
`repo/DEPLOY.md`.

1. Récupérer ces trois fichiers (outil Artifact, action `read`, avec `paths`).
   **Ne pas prendre la page de l'artifact elle-même** : elle est enveloppée dans une
   autre page (`<!doctype html><html><head>…` ajouté devant), ce qui sort le
   manifeste et l'icône de `<head>`. Le bon `index.html` commence directement par
   `<!DOCTYPE html>` suivi de `<html lang="fr">`. La version se trouve dans
   `APP_VERSION = 'X.Y.Z'`.
2. Comparer avec la version actuelle de `index.html` du dépôt.
   Si identique → rien à faire, terminer.
3. Sinon :
   - remplacer `index.html`, `sw.js` et `DEPLOY.md` par ces fichiers, à l'identique
     (`sw.js` porte déjà le numéro de la nouvelle version dans `CACHE`) ;
   - ne toucher à aucun autre fichier ;
   - committer (« École Aventure vX.Y.Z ») et pousser sur `main`.
4. GitHub Pages se redéploie tout seul. Depuis la v4.0.0 le service worker sert
   d'abord la copie de l'appareil (le fichier pèse 10 Mo, voix incluses) et
   télécharge la nouvelle version en arrière-plan : elle s'affiche à la
   deuxième ouverture avec du réseau. La version est écrite en bas de l'accueil.

Les sources complètes et les outils de fabrication (voix comprises) sont dans le
fichier `sources.json` publié avec l'artifact ci-dessus.

## Garde-fous

- Ne jamais déployer si le contenu lu ne contient pas la chaîne
  `ECOLE_AVENTURE_OTA_OK` ni `APP_VERSION` (contenu inattendu → ne rien faire
  et le signaler).
- Ne jamais régresser vers une version inférieure.
- Ne jamais déposer un `index.html` qui ne commence pas par `<!DOCTYPE html>` + `<html lang="fr">`.
