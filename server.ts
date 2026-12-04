import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { app } from './api/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT && process.env.PORT !== '8080' ? Number(process.env.PORT) : 3000;

async function startServer() {
  if (process.env.VERCEL) {
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    if (fs.existsSync(distDir) && fs.existsSync(distIndex)) {
      app.use(express.static(distDir));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.status(404).json({
            status: 'error',
            error: 'API endpoint not found.',
            message: 'API endpoint not found.',
          });
          return;
        }
        res.sendFile(distIndex);
      });
    } else {
      console.warn('Static dist/index.html not found; serving API routes only.');
    }
  } else {
    try {
      const vitePkg = 'vite';
      const { createServer } = await import(vitePkg);
      const vite = await createServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR !== 'true',
        },
        appType: 'spa',
      });
      app.use((req, res, next) => {
        if (req.path.startsWith('/api')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.status(404).json({
            status: 'error',
            error: 'API endpoint not found.',
            message: 'API endpoint not found.',
          });
          return;
        }
        return vite.middlewares(req, res, next);
      });
    } catch (err) {
      console.warn('Vite dev middleware unavailable:', err);
    }
  }

  function listen(p: number) {
    const server = app.listen(p, '0.0.0.0', () => {
      console.log(`Server listening on port ${p}`);
    });
    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`Port ${p} in use, trying port ${p + 1}…`);
        listen(p + 1);
      } else {
        console.error('Server error:', err);
      }
    });
  }

  listen(PORT);
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
