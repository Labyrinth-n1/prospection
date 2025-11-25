# 🚀 LeadPath -- Solution de Gestion de Prospection Commerciale

LeadPath est une application moderne de gestion de prospection
commerciale, construite avec **React 19**, **TypeScript**, **Tailwind
CSS 4** et une **Clean Architecture**.\
L'application communique avec une **API REST externe** pour gérer
l'authentification et les données métiers.

## ✨ Fonctionnalités

-   🔐 **Authentification & Sécurité**\
    Gestion des sessions via JWT, rôles et permissions.

-   👥 **Gestion des Tiers**\
    Administration complète des clients et prospects.

-   📅 **Agenda Commercial**\
    Planification et suivi des visites commerciales.

-   ✅ **Suivi d'Activité**\
    Actions commerciales, rappels et tâches.

-   📊 **Analytics**\
    Tableaux de bord interactifs et statistiques de performance.

-   👨‍💼 **Gestion d'Équipe**\
    Hiérarchie managériale : Admin, Manager, Commercial.

-   🎨 **Interface Moderne**\
    UI responsive et performante basée sur Metronic.

## ⚙️ Installation & Démarrage

### 🧰 Prérequis

-   **Node.js** : v16.x ou supérieur\
-   **Gestionnaire de paquets** : npm ou yarn

### 1️⃣ Installation

Installez les dépendances du projet.\
React 19 étant très récent, utilisez le flag `--force` pour éviter les
conflits :

``` bash
npm install --force
```

### 2️⃣ Configuration de l'environnement

Créez un fichier `.env` à la racine du projet :

``` env
VITE_API_URL=http://lead-api.becotrac.com/api
```

### 3️⃣ Lancement du projet en développement

``` bash
npm run dev
```

L'application sera accessible sur :\
👉 http://localhost:5173

## 🔐 Comptes de Démonstration

  -------------------------------------------------------------------------
  Rôle             Email                       Mot de passe   Description
  ---------------- --------------------------- -------------- -------------
  👤               admin@vigipilote.com        password       Accès complet
  Administrateur                                              

  👔 Manager       manager@vigipilote.com      password       Supervision

  💼 Commercial    commercial@vigipilote.com   password       Gestion perso
  -------------------------------------------------------------------------

## 📚 Documentation API

-   Base URL : http://lead-api.becotrac.com/api\
-   Swagger : http://lead-api.becotrac.com/docs/api\
-   Authentification via JWT (`POST /auth/login`)

## 📄 Licence

Projet propriétaire -- utilisation interne uniquement.
