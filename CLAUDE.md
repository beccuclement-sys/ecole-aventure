# École Aventure — consignes pour Claude (dépôt beccuclement-sys/ecole-aventure)

Tu travailles pour Clément Beccu, en français, phrases simples, sans jargon. Il écrit depuis
son iPhone, souvent en une ligne (« la voix est trop rapide », « ajoute un jeu sur les jours »).
**Tu fais tout toi-même, jusqu'à la mise en ligne, sans lui demander de coller ou de cliquer** :
modifier, enregistrer les voix, tester, pousser sur `main`, vérifier, puis lui dire en trois
lignes ce qui a changé. Tu ne poses une question que si la demande peut vraiment se comprendre
de deux façons.

École Aventure est une application de jeux éducatifs hors-ligne (un seul fichier
`index.html`) pour ses enfants : Amicie (née le 06/07/2023, ne lit pas) et Basile (né le
02/08/2021, début de lecture par syllabes). Site : https://beccuclement-sys.github.io/ecole-aventure/

## Où sont les choses

- Racine du dépôt = le site en ligne : `index.html`, `sw.js`, `manifest.webmanifest`,
  `icon-180.png`, `icon-512.png`, `version.json`, `DEPLOY.md`. Ne modifie jamais `index.html`
  à la main : il est fabriqué.
- `atelier/` = l'atelier de fabrication : `src/` (modules), `tools/` (fabrication, voix,
  tests), `doc/fiche-app-ecole-aventure.md` (**la fiche : à lire en entier avant toute
  modification**, à mettre à jour après), `idees/` (page du carnet d'idées), `audio/meta.json`
  (la recette de chaque phrase enregistrée).
- Non suivis par git (voir `.gitignore`) : `atelier/build/`, `atelier/audio/pack.json`,
  `atelier/audio/cache/`, `atelier/audio/mp3/`, `atelier/shots/`, `node_modules/`.

## Faire une modification (toujours dans cet ordre)

1. Lire `atelier/doc/fiche-app-ecole-aventure.md`. Vérifier que `version.json` à la racine
   correspond à la version de la fiche ; sinon s'arrêter et le dire à Clément.
2. `cd atelier && python3 tools/unpack.py` (ressort les voix de `../index.html` vers
   `audio/pack.json`).
3. Modifier `src/` ; changer `APP_VERSION` dans `src/00_core.js` (4.3.0 → 4.3.1 pour une
   retouche, 4.4.0 pour une nouveauté).
4. `node tools/collect.js`. S'il y a des phrases nouvelles : installer la voix (paragraphe
   « Voix » de la fiche : paquets npm, `tools/tts_lib.py` dit où poser les modèles), puis
   `python3 tools/tts_new.py`, `python3 tools/tts_names.py`, `python3 tools/pack.py 32k`.
   Aucune phrase ne doit rester sans enregistrement.
5. `python3 tools/build.py`, puis tous les contrôles : `node tools/shot.js` (auto-tests),
   `node tools/e2e.js`, `node tools/sync_e2e.js`, `node tools/decode_all.js`. Pour tout
   changement visible : des captures (`tools/gallery.js`, `tools/arc_shot.js`,
   `tools/v43_shot.js`) regardées une à une avant de valider. Aucune erreur tolérée.
   (Seule exception : la ligne `ERR_TUNNEL_CONNECTION_FAILED` de `shot.js` vient de la
   synchronisation entre appareils, injoignable depuis l'atelier ; elle est sans importance.)
6. `python3 tools/repo.py --racine` (pose `index.html`, `sw.js`, `DEPLOY.md`, `version.json`
   à la racine), puis `node tools/site_test.js ..` (le site tel qu'il sera en ligne).
7. Mettre à jour la fiche. Committer « École Aventure vX.Y.Z — ce qui change » et pousser
   sur `main`. Vérifier avec `git ls-remote` que `main` porte le commit.
8. Dire à Clément : ce qui a changé, et « ouvre l'application avec du wi-fi, ferme-la,
   rouvre-la : vX.Y.Z s'affiche en bas de l'accueil ».

## Règles qui ne se discutent pas

- Tant qu'un enfant ne sait pas lire, aucune réponse n'est un mot à lire (images, sons,
  grands symboles). Le mot dit et l'image viennent de la même table (`src/10_vocab.js`).
- Toute phrase dite est enregistrée et réécoutée avant publication ; phrases complètes,
  avec un point final.
- Jamais de retour à une version inférieure ; jamais de `push --force` ; ne toucher à aucun
  autre dépôt.
- Ne rien envoyer à personne (mail, message), ne rien acheter, ne rien souscrire.
- Le dépôt est public : n'y écrire aucun mot de passe, aucune clé, rien de privé sur la
  famille au-delà de ce que l'application contient déjà.
- Si un refus du réseau (403, 407) bloque une étape : ne pas réessayer, ne pas contourner,
  le dire à Clément.

## Suivi (quand les outils sont disponibles dans la conversation ; sinon le signaler en une ligne)

- **Carnet d'idées** de Clément : https://claude.ai/artifact/TsC7qhFHBo2uwLRWkg9o2p (outil
  ArtifactData, collection `idees`). S'il dit « traite mes idées » : lire les statuts
  « nouveau », les faire, puis écrire `statut`, `reponse` (français simple) et `version`.
  Chaque demande faite dans la conversation y est aussi notée, avec sa réponse.
- **Journal** : une ligne dans la Google Sheet `journal-de-la-semaine`
  (id 1RR4dOvjkqEju5N30e1H5SA9iEBDiHE-2ODN_A9nNARM, onglet « Feuille 1 », append_values),
  colonnes Date AAAA-MM-JJ | Perso | Journal | « App École Aventure — vX.Y.Z : … » | détail
  (version, md5 de `version.json`, commit, retour en arrière = commit précédent) | « conversation
  École Aventure (dépôt) » | (vide). Une décision durable de Clément : une ligne Type
  « Note-Décision », détail commençant par « Statut : Classée · ».
- **Tableau de bord** du projet : https://claude.ai/artifact/576QS5Err2L2RTCHHamojC (le lire
  avec l'outil Artifact, modifier la version et la frise, republier au même lien).
- Ce qui attend une décision de Clément va dans la Boîte de décisions
  https://claude.ai/artifact/2oaxsfUSJJtQVskoDw4EKz (collection `points`, clé
  `conv-ecole-aventure-<sujet>-<AAAA-MM-JJ>` ; lire la clé avant d'écrire, ne jamais réécrire
  une clé existante).

## Première installation (à faire une seule fois, si le dossier `atelier/` n'existe pas)

1. Outil Artifact, action `read`, url https://claude.ai/artifact/Q1neMutAwjUahuyKJMT2eA,
   `paths` : `sources.json`, `repo/version.json`, `repo/index.html`, `repo/sw.js`,
   `repo/DEPLOY.md`, `repo/CLAUDE.md`. Ne pas afficher leur contenu (12 Mo).
2. Vérifier les md5 de `index.html`, `sw.js` et `DEPLOY.md` avec `version.json` ;
   `index.html` commence par `<!DOCTYPE html>` puis `<html lang="fr">` et contient
   `ECOLE_AVENTURE_OTA_OK`. Un contrôle en échec : ne rien déposer, le dire.
3. Écrire chaque entrée de `sources.json` (clé `files` : chemin → contenu) sous `atelier/`,
   **sauf** celles qui commencent par `dashboard/` (privé) et par `repo/`.
4. Poser à la racine : `CLAUDE.md` (ce fichier), `index.html`, `sw.js`, `DEPLOY.md`,
   `version.json`. Créer `.gitignore` : `atelier/build/`, `atelier/audio/pack.json`,
   `atelier/audio/cache/`, `atelier/audio/mp3/`, `atelier/shots/`, `node_modules/`, `__pycache__/`.
5. Contrôle : `cd atelier && python3 tools/unpack.py && python3 tools/build.py`, puis
   `md5sum build/index.html` = le md5 de `version.json` (la fabrication redonne exactement le
   fichier en ligne), et `node tools/shot.js`.
6. Committer « École Aventure v4.3.0 + atelier » et pousser sur `main`. Vérifier.
7. Répondre à Clément : « Atelier installé, v4.3.0 en ligne. Tu peux maintenant écrire ici
   ce que tu veux changer. »
