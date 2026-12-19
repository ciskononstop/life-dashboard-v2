# Life Dashboard 2.0 — audit et feuille de route

## 1. Audit de la version actuelle (v1)

**Points solides** : aucune dépendance externe, aucune donnée personnelle dans le code, échappement HTML systématique des textes saisis.

**Points faibles corrigés dans la phase 1** :
- Script en ligne dans `index.html` : impossible d'appliquer une politique de sécurité du contenu (CSP) stricte. Le code est maintenant dans `app.js`.
- Données en clair dans `localStorage` : remplacées par IndexedDB, avec chiffrement optionnel.
- Import non validé : l'import contrôle désormais les types et l'intégrité.
- Service worker : il mettait en cache toute réponse. Il ne garde plus que les 6 fichiers de l'application.
- Aucune migration ni version de sauvegarde : migration non destructive et versions automatiques ajoutées.

## 2. Limites techniques à connaître

- **Pas de synchronisation sans serveur** : GitHub Pages ne sert que des fichiers. Synchroniser iPad et iPhone demande un service externe (accord préalable requis).
- **Code public** : le code de l'application est lisible par tous, mais il ne contient aucune donnée. Tes données restent dans ton navigateur.
- **Stockage navigateur** : il peut être effacé par le système. Les sauvegardes régulières restent indispensables.
- **Apple Santé (HealthKit)** : inaccessible depuis une PWA. Seul un import manuel d'exports est envisageable.
- **Face ID / WebAuthn** : la connexion par WebAuthn est possible, mais utiliser Face ID pour déchiffrer les données dépend du support d'iPadOS. À vérifier avant tout engagement.
- **Notifications** : sur iPad, elles exigent l'app installée et un serveur de notifications (externe).
- **Codes-barres** : la détection native n'est pas fiable sur Safari. Cela demanderait une bibliothèque embarquée.
- **Apple Calendrier** : l'export/import ICS est réalisable, pas l'intégration directe.
- **Open Food Facts** : possible, mais chaque recherche envoie un nom ou code d'aliment à un tiers (jamais le journal). Accord requis.
- **Tests automatisés** : possibles via GitHub Actions, mais à mettre en place dans une phase dédiée.

## 3. Inventaire des fonctionnalités

### A. Réalisables localement sur GitHub Pages
Tableau de bord personnalisable, agenda (4 vues, récurrence, glisser-déposer, conflits, ICS), tâches et projets, matrice d'Eisenhower, études (matières, chapitres, notes, moyennes pondérées, répétition espacée, cartes, QCM, Pomodoro), planificateur de blocus, programmes de musculation complets, progression, 1RM, volume par muscle, suivi physique, nutrition (journal, bibliothèque, recettes, objectifs, courses), finances (comptes, budgets, épargne, patrimoine, CSV), sommeil, activité, santé mentale, journal, respiration, objectifs, habitudes, vie quotidienne, bilans, assistant local par règles, sauvegardes chiffrées, thème, accessibilité, français/anglais.

### B. Réalisables avec adaptations
Photos (corporelles, tickets, documents médicaux) : stockées chiffrées en IndexedDB, mais volumineuses. Export PDF : via impression du navigateur. Carte anatomique interactive : SVG à dessiner. Rappels : uniquement quand l'app est ouverte. Import de relevés CSV : formats bancaires variables. Estimation de repas par photo : non fiable en local, restera optionnelle ou abandonnée.

### C. Nécessitant une infrastructure ou une autorisation
Synchronisation multi-appareils chiffrée de bout en bout, notifications push, assistant conversationnel IA, base d'aliments en ligne, lecture de codes-barres, accès HealthKit (impossible en PWA).

## 4. Phases

1. **Fondations** : stockage, migration, chiffrement, verrouillage, sauvegardes, CSP, service worker *(livrée, voir ci-dessous)*. Reste : tableau de bord personnalisable, recherche globale, bouton d'ajout rapide, FR/EN, tutoriel, ordre des rubriques, changement de phrase secrète.
2. **Organisation** : agenda, tâches, objectifs, habitudes, études, blocus.
3. **Sport et nutrition**.
4. **Finances**.
5. **Santé** : physique, mentale, journal, documents protégés.
6. **Intelligence et statistiques** : bilans, analyses croisées, rubrique « Sources et méthodologie ».
7. **Finalisation** : tests, sécurité, iPad, documentation.

## 5. Contenu de la livraison « Fondations »

- Migration automatique et vérifiée depuis `lifedash.v1` (l'ancienne copie n'est jamais supprimée sans ton accord).
- Stockage IndexedDB avec chiffrement AES-GCM 256, clé dérivée par PBKDF2-SHA-256 (600 000 itérations, sel aléatoire). Ni la phrase ni la clé ne sont stockées.
- Verrouillage manuel et automatique.
- Sauvegardes chiffrées ou non, contrôle d'intégrité, restauration validée, 8 versions automatiques.
- CSP stricte (aucun script externe ou en ligne), service worker limité aux fichiers de l'application.
- Perte de la phrase secrète = données irrécupérables.
