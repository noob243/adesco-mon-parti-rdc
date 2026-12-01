# ADESCO Gestion & Élections

## Développement local

Prérequis : Node.js.

```bash
npm install
npm run dev
```

Le serveur de développement démarre sur `http://localhost:3000`.

## Déploiement sur Vercel

1. Importez le dépôt dans Vercel et sélectionnez le framework **Vite**. Le fichier `vercel.json` définit déjà la commande de build, le dossier de sortie et le repli des routes de l'application monopage.
2. Déployez avec la commande `npm run build` et le dossier de sortie `dist`.
3. Dans Firebase, autorisez le domaine Vercel de production dans les domaines autorisés si les fournisseurs d'authentification utilisés l'exigent, puis configurez et publiez les règles Firestore adaptées à l'application.

L'interface se connecte directement à Firebase depuis le navigateur. Aucune variable d'environnement serveur n'est requise pour le build actuel. Les paramètres Firebase intégrés au client ne sont pas des secrets ; protégez les données avec les règles Firestore et les restrictions de clé API Firebase. Ne placez jamais de clé privée ou de compte de service dans une variable `VITE_*`.
