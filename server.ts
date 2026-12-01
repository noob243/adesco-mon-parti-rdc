import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: 'Google Firebase Firestore',
    projectId: 'gen-lang-client-0089224348'
  });
});

// Vite middleware in development
if (process.env.NODE_ENV !== 'production' || process.env.VITE_DEV === 'true') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ADESCO App running on http://0.0.0.0:${PORT} (Powered by Google Firebase Firestore)`);
});
