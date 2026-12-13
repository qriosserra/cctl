# Entraînement QCM CCTL

Application web pour s’entraîner sur les QCM des sujets corrigés **CCTL 2025 (FISA INFO)** :

- **Sécurité du S.I.** : 20 questions à réponse unique
- **Administration du S.I. & Interactions Systèmes** : 30 questions, dont 3 à réponses multiples

Aucune dépendance, aucune étape de build : c’est du HTML, du CSS et du JavaScript.

## Lancer

Ouvrir `index.html` dans un navigateur. Pour un serveur local :

```bash
python3 -m http.server 8000
```

puis aller sur <http://localhost:8000>. Les polices viennent de Google Fonts : sans connexion, l’app utilise les polices du système.

## Fonctionnalités

- **Deux modes** : *Entraînement* (correction après chaque question) ou *Examen* (correction à la fin, retour en arrière possible, avertissement si des questions restent sans réponse).
- **Questions** : toutes, 10 ou 20 au hasard, ou seulement *Mes erreurs* (les questions dont la dernière tentative n’était pas juste).
- **Mélange** des questions et des réponses, désactivable.
- **Résultats** : score, pourcentage, échelle A/B du sujet, relecture détaillée avec « Refaire les questions à revoir ».
- **Clavier** : `A` à `E` (ou `1` à `5`) pour cocher, `Entrée` pour valider puis continuer.
- **Progression** enregistrée dans le navigateur (`localStorage`) : questions maîtrisées, à revoir, dernier et meilleur passage par sujet. Le bouton *Effacer ma progression* remet tout à zéro.
- Thème clair ou sombre selon le système, affichage adapté au téléphone.

## Barème

1 point par question. Comme sur le sujet, on compte les **discordances** : une bonne réponse non cochée, ou une mauvaise réponse cochée.

```
points = max(0, 1 − discordances / nombre de bonnes réponses)
```

Une question à réponse unique vaut donc 0 ou 1. Pour les réponses multiples, chaque discordance retire une part de point. Le sujet donne l’échelle **A au-dessus de 75 %** et **B entre 50 et 75 %**. Rien n’est précisé en dessous de 50 %.

## Ajouter des questions

Tout se passe dans `data.js`. Une question :

```js
{
  text: 'Énoncé',
  options: ['Option A', 'Option B', 'Option C'],
  answer: [1],          // indices (à partir de 0) des bonnes réponses
  multiple: true,       // seulement si plusieurs bonnes réponses
  note: 'Commentaire de correction (facultatif)'
}
```

Pour un nouveau sujet, ajouter un objet `{ id, prefix, title, source, questions }` dans `quizzes`. Il apparaît automatiquement sur l’accueil et dans « Les deux sujets mélangés ».

Vérifier le format et le barème :

```bash
node scripts/check.js
```

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page et chargement des scripts |
| `styles.css` | Styles (thèmes clair et sombre) |
| `data.js` | Banque de questions |
| `scoring.js` | Barème et échelle, sans accès au DOM |
| `app.js` | Écrans, état et stockage local |
| `scripts/check.js` | Contrôle des données et tests du barème |

## Fidélité aux sujets

Les énoncés et les bonnes réponses reprennent les sujets corrigés, y compris les options dupliquées signalées par les correcteurs (sécurité Q6, Q8, Q10 ; administration Q19, Q29) : la question est maintenue et la réponse attendue n’est jamais l’option dupliquée. Le commentaire de correction s’affiche avec la correction.
