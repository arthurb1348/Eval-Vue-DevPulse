# DevPulse

DevPulse est une application Vue 3 qui permet de consulter des CVE, de combiner des filtres, d’épingler les vulnérabilités à patcher et de déclarer une alerte interne. Le flux initial utilise des données de démonstration. Les épingles sont conservées dans le navigateur.

## Installation et lancement

Depuis la racine du projet, avec Node.js et npm installés :

| Action | Commande |
|---|---|
| Installer les dépendances | `npm install` |
| Démarrer le serveur de développement | `npm run dev` |
| Lancer les tests unitaires avec Vitest | `npm run test:unit` |
| Exécuter les tests une seule fois | `npm run test:unit -- --run` |
| Compiler pour la production dans `dist/` | `npm run build` |

Après `npm run dev`, ouvrir l’adresse locale indiquée dans le terminal.

## Jeu d’essai

Effectuer les vérifications avec les filtres réinitialisés et les neuf fiches initiales.

| Scénario | Données en entrée | Résultat attendu | Résultat obtenu |
|---|---|---|---|
| Affichage d’une description contenant du balisage (XSS) | Ouvrir la fiche `CVE-2026-10419` | Les balises `<script>` sont visibles comme du texte dans la description. | À vérifier |
| Normalisation d’une fiche corrompue | Ouvrir `CVE-2026-10427`, dont le JSON contient `cvss: 12`, `stack: null` et aucune description | La carte est conservée et affiche `0.0`, `Autre` et `Aucune description disponible.` | À vérifier |
| Validation du formulaire | Soumettre le formulaire vide | Cinq erreurs s’affichent, le focus revient à l’identifiant et le compteur reste à 9. | À vérifier |
| Filtrage combiné | Rechercher `pRoToTyPe` et sélectionner `Critique` | Une seule carte reste affichée, `CVE-2026-10421`, avec un score de `9.8`. | À vérifier |
| Ajout d’une alerte interne | Réinitialiser les filtres. Déclarer `CVE-2026-10428`, titre `Alerte interne`, score `9.1`, stack `Vue`, description `Vérification du composant.` | La nouvelle carte apparaît en tête. Le flux passe à 10 fiches et le compteur critique à 2. | À vérifier |

## Security watch — XSS and CSRF

- XSS can happen when a web page runs code from user input.
- Vue 3 escapes text displayed with `{{ }}`.
- DevPulse uses this feature to display titles and descriptions.
- A tag inside a description appears as text on the page.
- The `v-html` directive tells the browser to read a value as HTML.
- Using it with untrusted input can make a page unsafe.
- CSRF can trick a browser into sending an unwanted request to a server.
- The browser may send the user's session cookie with this request.
- A server can require a CSRF token for actions that change data.
- The server must check the token before it accepts the action.
- A `SameSite` session cookie adds another layer of protection.
- GET requests should only read data.

Sources: [Vue 3 Security Guide](https://vuejs.org/guide/best-practices/security.html) · [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
