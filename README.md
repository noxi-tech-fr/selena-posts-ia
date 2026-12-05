# Séléna Studio · posts Instagram par l'IA

Jour 8/10 du défi « 10 jours, 10 projets IA ». Un outil qui écrit des posts Instagram pour promouvoir mon roman **Séléna ~ Captive de la tempête ~** (fantasy romance, auto-édition).

**Le code calcule, l'IA restitue, l'autrice valide.**
- Le code choisit la citation (banque d'extraits du livre), calcule les hashtags, vérifie la longueur, l'appel à l'action et l'absence de spoiler.
- L'IA (Gemini) écrit l'accroche, la légende, les slides du carrousel et une idée de photo à partir de la fiche du roman (modifiable dans l'appli).
- Je relis, je corrige, je télécharge le visuel 1080×1350 et je copie la légende.

Si l'IA ne répond pas (ou sans clé), le code fournit un post de secours.

## Lancer
```
node dev.js        # http://localhost:3000  (mode démo sans clé : /?demo)
npm test
```
Sur Vercel : variable `GEMINI_API_KEY` (clé Google AI Studio). Option `GEMINI_MODEL` (par défaut `gemini-3.8-flash,gemini-flash-lite-latest`).
