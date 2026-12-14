# Coach — entraînement quotidien au comptoir

Appli d'entraînement personnelle (PWA) : quiz, cartes de révision, mises en situation, objections, pitchs de 30 secondes et fiches de référence.
Elle fonctionne hors ligne après la première visite. **Ne jamais y entrer d'informations de clients.**

Appli non officielle, sans logo ni marque de commerce de la banque.

---

## 1. Modifier le contenu (sans toucher au code)

Tout le contenu se trouve dans le dossier `public/data/` :

| Fichier | Contenu |
|---|---|
| `forfaits.json` | Les forfaits, les changements de 2027, les offres par profil |
| `cartes.json` | Les cartes de crédit |
| `regles.json` | Les modules, la méthode en 9 étapes, les règles, la date de vérification, les sources |
| `quiz.json` | Les questions du quiz |
| `flashcards.json` | Les cartes de révision |
| `scenarios.json` | Les mises en situation |
| `objections.json` | La banque d'objections |
| `pitchs.json` | Les pitchs de 30 secondes |

**La façon la plus simple :** sur github.com, ouvre le fichier, clique sur le crayon ✏️, modifie, puis clique sur « Commit changes ».
L'appli se met à jour toute seule en 1 à 2 minutes.

Exemple d'une question de quiz :

```json
{
  "id": "forfaits-25",
  "module": "forfaits",
  "question": "Ta question ici ?",
  "choix": ["Réponse A", "Réponse B", "Réponse C", "Réponse D"],
  "bonne": 0,
  "explications": ["Oui : pourquoi A est juste.", "Non : pourquoi B est faux.", "Non : …", "Non : …"]
}
```

- `bonne` est le numéro de la bonne réponse, en commençant à **0** (0 = la première).
- Il faut **une explication par choix**, dans le même ordre.
- Chaque `id` doit être unique.
- Attention aux virgules et aux guillemets : si le fichier est mal écrit, la mise en ligne s'arrête et GitHub t'indique l'erreur (onglet **Actions**).

Quand tu vérifies les chiffres, change aussi `verifie_le` dans `regles.json`, `forfaits.json` et `cartes.json`.

## 2. Mettre l'appli à jour

Chaque modification envoyée sur GitHub (branche `main`) relance la mise en ligne automatiquement.
Sur le téléphone, ferme puis rouvre l'appli : la nouvelle version se charge.

## 3. Pour les curieux (sur ordinateur)

```bash
npm install
npm run dev          # version de développement
npm run check-data   # vérifie les fichiers JSON
npm run build        # version finale dans dist/
npm run icons        # regénère l'icône et les écrans de démarrage
```

Technique : Vite + React + TypeScript, vite-plugin-pwa. La progression est enregistrée dans le téléphone (localStorage). Elle peut être exportée et importée depuis l'onglet Profil.
