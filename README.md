# Tests Cypress - Transfert Bancaire

## Description
Tests end-to-end pour la fonctionnalité de transfert bancaire avec Cypress et Cucumber. 
Les tests valident les règles métier, les limites et le contrôle d'accès.

## Ce qui est testé
- Happy path : transferts instantanés et programmés
- Validations : IBAN, montant, label, dates
- Contrôle d'accès : seuls Admin et Purchase Manager peuvent créer des transferts
- Tests de limites : montants min/max, longueurs IBAN, dates

## Comment lancer les tests

### Installation
```bash
npm install
```

### Lancement
```bash
# Interface Cypress
npm run cy:open

# Mode headless
npm run cy:run
```

## Configuration

J'ai laissé le `baseUrl` vide dans `cypress.config.js` car je n'ai pas d'application réelle à tester. 
Il faudra le remplacer par l'URL d'une application réelle.

De même pour les intercepteurs dans les step definitions, ils sont configurés avec des endpoints 
imaginaires qu'il faudra adapter selon l'API réelle de l'application.

## Ce que j'ai fait

Comme je n'avais pas d'app réelle, j'ai imaginé :
- Les sélecteurs DOM avec des `data-testid`
- Les endpoints API pour les validations
- La structure des messages d'erreur et de succès
- La gestion des rôles utilisateur via localStorage

Les dates sont calculées dynamiquement (pas de dates codées en dur).
J'ai utilisé `cy.intercept()` pour éviter les `cy.wait()` arbitraires et statiques.

## Structure du projet
```
/e2e/
  /features/
    bank_transfer.feature     # Scénarios Gherkin
  /steps/
    bank_transfer.steps.js    # Step definitions Cypress
cypress.config.js             # Config Cypress
package.json                  # Dépendances
README.md                     # Documentation et réponses aux questions
```

**Note sur la structure :**
L'énoncé proposait une structure avec `/support/commands.ts` et `/fixtures/` mais pour cet exercice, je n'ai pas besoin de :
- **Commands custom** : pas de sélecteurs ou fonctions réutilisables complexes
- **Fixtures** : pas de données de test volumineuses à externaliser

J'ai gardé une structure simple et adaptée à l'exercice. Dans un vrai projet, on ajouterait ces dossiers quand on aurait des besoins de réutilisabilité.

## Couverture des tests
- Happy paths (instant + scheduled)
- Validations métier (IBAN, montant, label)
- Tests de limites (min/max values)
- Contrôle d'accès par rôles
- Gestion des dates dynamiques

## 1. Stratégie QA

### Ce qu'on automatise vs manuel
**Automatisé :**
- Les tests de non régression (TNR): c'est des tests qui se répètent chaque homologation , le fait de l'automatiser ça garantit que l'existant ne se casse pas et aussi détecter les bugs en précoces 
- Les fonctionnalités critiques et stable
- Les tests des API nous aident à détecter certaines failles de sécurité
- Les tests d’accessibilité (partie technique) : on peut automatiser la vérification de certains points, comme :
 * la présence de textes alternatifs sur les images,
 * les boutons avec un nom (pas de bouton vide),
 * un ordre logique des titres (H1, H2, etc.),
 * la cohérence des liens ou des labels.
- Les incidents critiques remontés par les clients : les automatiser permet de s’assurer qu’ils ne se reproduisent pas après une mise à jour.

**Manuel :**
- Les tests exploratoires
- Les tests visuels
- Les tests d'utilisabilité
- L'accessibilité tout ce qu’on ne peut pas automatiser, comme :
 * tester la navigation au clavier (sans souris).
 * vérifier que le focus se déplace logiquement.
 * tester avec un lecteur d’écran (VoiceOver, TalkBack...) pour écouter la lecture de la page.
- Les tests de performance 


## Priorisation

**En général, je priorise selon :**
- **Impact métier** : les fonctionnalités qui génèrent du revenu ou évitent des pertes
- **Fréquence d'utilisation** : ce que les utilisateurs font le plus souvent
- **Criticité technique** : les bugs qui cassent tout le système
- **Complexité de test** : commencer par les cas simples avant les cas complexes

**Ordre typique :**
1. **Happy paths** des fonctionnalités principales
2. **Validations critiques** (données sensibles, sécurité)
3. **Contrôle d'accès** et permissions
4. **Tests de limites** et cas d'erreur
5. **Fonctionnalités secondaires**
6. **Tests de performance** et cas complexes

**Exemple concret - Transfert bancaire :**
**En premier :**
- Les transferts instantanés - c'est le plus utilisé chez nous
- Les validations IBAN - parce que si on se trompe, c'est chaud
- Le contrôle d'accès - sécurité obligatoire

**En deuxième :**
- Les transferts programmés (moins critiques)
- Les tests de limites (montants min/max)

### Intégration CI/CD
Je ferais des tags comme ça :
- `@smoke` : pour les tests critiques à lancer en CI rapide
- `@critical` : les trucs qui cassent tout si ça marche pas

- `@regression` : pour la suite complète, et des tags par produit(ex: `@login`, `@paiement`) afin
d'exécuter un seul module si besoin

Dans la CI, on lance d'abord les `@smoke`, puis les `@critical`. Les `@regression` on peut les lancer
en parallèle.

## 2. Organisation du repository et structure d'équipe

**Organisation du repository**
J’ai l’habitude de bien séparer mes fichiers de tests, mes données de test (fixtures), mes sélecteurs et
mes fonctions réutilisables (commands). Par exemple, je peux structurer un dossier `tests/` avec des
sous-dossiers par type : un dossier `Features` pour les scénarios Gherkin (fichiers .feature), un dossier
`Pages` pour regrouper les sélecteurs et actions de chaque page (en suivant le design pattern Page
Object afin d'éviter la duplication des locators), un dossier `Fixtures` pour les données de test (JSON,
la classe setup/teardown, etc.) et un dossier `Utils` pour les actions communes (ex : login, navigation,
etc.).

Dans la plupart de mes projets, j'utilise justement cette organisation (avec des sous-dossiers par
module métier à l'intérieur de `features/` et `pages/`), et ça m'a beaucoup aidé à garder des tests
lisibles et faciles à mettre à jour en même temps que l’application devient plus importante.

**Conventions de nommage** et **Stratégie de tags**
Pour le nommage Gherkin, j'utilise des titres explicites et cohérents. Chaque fichier feature porte le
nom de la fonctionnalité métier (par ex. `bank_transfer.feature` avec en en-tête `Feature: Transfert
bancaire`), et chaque scénario décrit clairement le comportement testé (ex : `Scenario: Transfert
instantané réussi avec des données valides`). Je garde le même style dans tous les scénarios pour
garder de la cohérence.

Pour les tags, pour moi le mieux est de taguer mes scénarios par type ou priorité pour pouvoir filtrer
les exécutions : par exemple `@smoke` pour les tests critiques à lancer en CI rapide, `@regression`
pour la suite complète, et des tags par composant du produit (ex : `@bank`, `@transfer`)/ Comme
cela je peux n'exécuter qu'un seul module si besoin.

**Maintenabilité**
Pour garder ma base de tests maintenable et évolutive, je factorise au maximum les éléments
communs : j'utilise des steps Gherkin génériques et j'applique des patterns d'abstraction (comme le
Page Object) pour isoler les détails d'implémentation.

L’idée pour moi est que chaque scénario doit pouvoir s'exécuter de façon indépendante des autres.

C’est vraiment important d'avoir dès le départ une structure logique et des conventions claires : ça
rend la suite de tests bien plus robuste dans le temps.

**En pratique :**
- Sélecteurs centralisés (comme j'ai fait avec `sel` dans les step definitions)
- Données de test externalisées dans des fixtures
- Steps réutilisables entre différents scénarios
- Noms de fichiers et conventions cohérents
- Documentation des patterns utilisés

## 3.Suivi et collaboration

**Onboarding Junior QA (2 premières semaines)**

Avant son arrivée, je contacte l'équipe informatique pour m’assurer qu’on a bien préparé tout son
matériel : ordinateur, souris, casque, ainsi que l'ensemble des accès aux outils dont il aura besoin.
Pour moi c’est la base, il faut avoir tout préparé avant son arrivée.

Ensuite quand il arrive le matin pour son premier jour, je m’organise pour pouvoir l’accompagner au
Service Support Informatique. Là, il récupère tout son matériel qu’il peut aller poser sur son bureau.
Une fois que c’est fait, je lui fais faire un petit tour dans le service pour le présenter aux différents
collaborateurs (QA, Devs et PMs  ) et lui donner une première vision de son environnement de travail,
sans oublier les aspects plutôt pratiques.

Pour le premier jour, il est très important pour moi de ne pas mettre le junior sous pression donc je
fais en sorte d’organiser un moment convivial (café ou petit-déjeuner de 15-20 minutes) avec
l'équipe QA, pour que chacun puisse se présenter, lui souhaiter la bienvenue et apprendre à le
connaitre dans un contexte moins formel qu’une réunion.

Je prends ensuite environ deux heures ou plus (ça dépend aux besoins) pour lui expliquer :
- les produits sur lesquels on travaille
- les équipes avec lesquelles on collabore (PMs, Devs)
- nos rituels (daily, sprint review, rétrospective, demo)

- nos méthodes de travail et nos outils de communication (et notre manière de les utiliser)

Je lui montre également les outils utilisés par l'équipe QA et je lui demande de vérifier qu'il a bien
accès à toutes les plateformes. Je m’assure systématiquement qu’il comprend bien ce que je lui dis,
au moins dans les grandes lignes, car je sais qu’il n’a pas toujours facile pour un junior de faire savoir
qu’il n’a pas saisi une information.
L’idée est de le faire évoluer rapidement donc je considère dommage de perdre du temps juste parce
qu’on ose pas dire « je n’ai pas compris » et de rester bloqué sur une mauvaise compréhension
d’une organisation ou d’un process.

Ensuite, un référent lui est attribué au sein de l'équipe avec moi en backup. Ce collègue sera à 100%
avec lui les 2 premiers jours (après le premier jour), puis après il n'est pas dédié à 100%, mais il reste
disponible pour répondre à ses questions avec les autres QA aussi.

Les deux premières semaines sont consacrées à :
- la prise en main des produits
- la lecture de la documentation
- les installations nécessaires
- la familiarisation avec nos outils
- la découverte de nos produits
- l'intégration progressive au sein de l'équipe et des autres pôles (QA, PMs, Devs)

Dans notre méthode Agile/Scrum, cette période correspond généralement à un sprint complet.

À la fin de ces deux semaines, j'organise un point avec lui pour faire le point sur :
- ses accès et ses besoins
- son ressenti global sur son intégration
- sa compréhension des missions et des produits
- la qualité de la communication et de la collaboration
- ses éventuelles suggestions ou points d'amélioration

L'objectif est de s'assurer que son intégration se déroule dans les meilleures conditions et qu'il se
sente pleinement accompagné.

**Review des PRs et progression vers l'autonomie**
Tout d'abord je m’assure que durant sa période d'onboarding il a bien compris les standards de
qualité et les bonnes pratiques liées aux critères de test, que ce soit au niveau du nommage, de la
structure, des conventions d'équipe ou encore des guides de workflow. L'ensemble de ces éléments
est d'ailleurs accessible dans notre base documentaire.

Lors de la relecture de ses premières PRs, j'adopte une approche constructive. Je commence toujours
par valoriser les points positifs de son code, puis je formule des suggestions concrètes
d'amélioration, dans un esprit bienveillant, sans critique négative. J'explique systématiquement le «
pourquoi » de chaque remarque afin qu'il comprenne la logique essentielle.

Je commente les lignes nécessitant des précisions ou des ajustements et je montre deux à trois
exemples de corrections afin d'illustrer mes propos. Je l'encourage ensuite à appliquer ces
améliorations dans ses prochaines PRs. Les premières relectures sont réalisées en détail, puis, au fur
et à mesure de sa progression, seules les remarques critiques sont mentionnées.

Je l'incite également à effectuer une auto-review avant de « pusher » sa PR. J'ai mis en place un
système de cross-review entre les autres QA et moi : les QA relisent mes PRs et je relis celles d'autres
QA, y compris les siennes. Je trouve ça intéressant car cela lui permet aussi de participer à ces
relectures, ce qui renforce son autonomie, sa compréhension et ses compétences.
Je l'encourage autant que je peux à s'inspirer des codes existants.

Enfin, j'organise régulièrement de courts points d'échange pour suivre sa progression : ce qu'il fait
bien, ce qu'il peut améliorer, ses besoins d'apprentissage, et pour rappeler l'objectif principal — le rendre autonome.

**Collaboration avec les développeurs et les PMs**

Je collabore étroitement avec les développeurs. On se met d'accord ensemble sur les data-testid
qu'ils vont mettre dans leur code, comme ça on évite les sélecteurs fragiles.
On se fait aussi des revues de code mutuelles : les devs peuvent relire nos tests automatisés, et les
QA peuvent regarder leur code si c'est possible bien sûr. Ça permet de détecter les problèmes tôt et
de s'assurer que tout le monde comprend bien les enjeux des uns et des autres. J'incite les devs à
nous prévenir à l'avance s'il y a un impact sur les tests automatisés suite à une mise à jour ou une
évolution de produit.
J’échange aussi avec les devs pour voir s'il y a des complexités pour certains tests que ce soit manuel
ou automatisé et comment on trouve une solution.

De notre côté QA, j'assure que les bugs qui sont remontés suivent la convention, bugs détaillés avec
les infos nécessaires et des screenshots ou une petite vidéo pour aider les devs à gagner du temps au
moment du debug.

Avec les Product Managers, je m'assure qu'on valide ensemble les critères d'acceptation avant de
commencer à développer. C'est important qu'on soit tous d'accord sur ce qu'on teste et pourquoi.
On participe aussi aux démos pour montrer les tests en action et que chacun comprenne ce qu'on
fait et l'importance de notre travail.

On a instauré quelques rituels communs : un standup qualité hebdomadaire avec les devs et les PMs
pour parler des problèmes rencontrés et des améliorations possibles. Et dans chaque rétrospective,
on fait toujours un point sur la qualité en abordant les questions suivantes :
- Qu'est-ce qui a bien fonctionné ?
- Qu'est-ce qu'on peut améliorer ?
- On discute aussi de ce qui nous fait perdre du temps en QA:
manque d'informations sur les fonctionnalités,
obstacles techniques, specs pas claires, ou encore des changements de dernière minute.
Ça permet aux autres équipes de comprendre nos contraintes et d'anticiper nos besoins.
Mon objectif, c'est que tout le monde se sente responsable de la qualité, pas seulement l'équipe QA.
Quand un bug arrive en production, pour moi il est important de se prendre du temps pour se
demander comment on aurait pu éviter que ca arrive. Je considère que c’est toujours bénéfique de
partager ces REX et de ne pas s’arrêter à la seule correction en se disant simplement qu’il y aura
toujours des bug à corriger.


 ## 4.Vision et amélioration continue
**Métriques d'efficacité QA**

Je mesure l'efficacité de notre QA grâce à plusieurs indicateurs qu'on suit à chaque sprint.

**Les métriques de base qu'on suit :**

- **Taux de détection des défauts** : mon objectif est de détecter la majorité des défauts avant la
prod.

- **Temps d'exécution des tests** : je surveille le temps d'exécution des suites. Si ça devient trop
long, j’optimise ou je sépare en plusieurs suites.

- **Couverture des exigences** : je teste toutes les fonctionnalités critiques. Pour le reste, j’essaie
de couvrir le maximum possible.

- **Densité des défauts** : j’essaie de rester sous 1 défaut pour 1000 lignes de code (norme industrielle) ce qui me semble être un bon indicateur de la qualité globale.

**Les métriques avancées qu'on regarde :**

- **Efficacité de résolution** : Pour moi l’important est de regarder combien de bugs sont
corrigés avant la prod. Si l’équipe en rate trop au global, cela indique un problème de processus.

- **Couverture d'exécution** : j’essaie d'exécuter tous les tests planifiés qu’il m’est possible de
prendre en charge. Le temps et les ressources sont les deux facteurs qui vont limiter cette
couverture.

- **Indice de gravité** : je priorise toujours les bugs critiques. S'il y a trop de bugs bloquants, ça veut dire
qu'on teste pas assez tôt

=>  Mon équipe et moi-même regardons ces chiffres à chaque sprint dans notre standup qualité. Si
quelque chose dérape, on ajuste nos processus. L'important n'est pas d'avoir des chiffres parfaits,
mais de comprendre pourquoi ça marche ou ça ne marche pas.

**Initiatives d'amélioration de la culture QA**

Je voudrais mettre en place un wiki QA vivant et collaboratif, où on documente nos patterns de test,
les pièges à éviter et des exemples concrets de bugs qu'on a rencontrés. Pas une documentation
figée ou théorique, mais un espace pratique et utile au quotidien. L'idée, c'est que tout le monde
puisse y contribuer : les développeurs peuvent y ajouter des exemples de bugs qu'ils ont corrigés, et
les Product Managers peuvent y partager des critères d'acceptation qui marchent bien. Comme ça, la
documentation devient un véritable outil d'équipe, pas seulement par la QA.

En parallèle, je me dis que cela pourrait être intéressant d’instaurer des journées "Hell Day" inter-
équipes avant chaque version majeure, si le planning le permet bien sûr. 
Ces journées serait l'occasion pour les développeurs, les QA et les PMs de tester librement l'application, sans suivre un cahier de test strict. À chaque version, on pourrait choisir un thème pour orienter la session. Ce serait très utile pour tout le monde : les développeurs pourraient mieux comprendre nos méthodes de test, les PMs pourraient découvrir des cas d'erreur auxquels ils n'auraient pas pensé, et côté QA cela nous
permettrait de prendre du recul sur le produit.

Mon objectif à travers ces initiatives,  c'est que la qualité devienne vraiment l'affaire de tous. Cela va dans le sens l'amélioration continue du produit.