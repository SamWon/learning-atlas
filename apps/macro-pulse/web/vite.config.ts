import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ROOT_DATA_DIR = path.resolve(__dirname, '../data');

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function localDataPersistencePlugin(): Plugin {
  return {
    name: 'macro-pulse-local-persistence',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'POST' || !req.url?.startsWith('/api/save-')) {
          return next();
        }
        try {
          if (req.headers.origin !== 'http://' + req.headers.host ||
              req.headers['content-type'] !== 'application/json') {
            return sendJson(res, 403, { error: 'Local JSON requests only' });
          }
          const raw = await readBody(req);
          const payload = JSON.parse(raw);

          if (req.url === '/api/save-daily') {
            const safeDate = String(payload.date || '').trim();
            if (!/^\d{4}-\d{2}-\d{2}$/.test(safeDate)) {
              return sendJson(res, 400, { error: 'Invalid date (expected YYYY-MM-DD)' });
            }
            const dir = path.join(ROOT_DATA_DIR, 'daily');
            fs.mkdirSync(dir, { recursive: true });
            const target = path.join(dir, `${safeDate}.json`);
            fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf-8');
            return sendJson(res, 200, { ok: true, path: target });
          }

          if (req.url === '/api/save-weekly') {
            const safeId = String(payload.id || `${payload.week}-${payload.ticker}`).trim();
            if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,80}$/.test(safeId) || safeId.includes('..')) {
              return sendJson(res, 400, { error: 'Invalid weekly id' });
            }
            const dir = path.join(ROOT_DATA_DIR, 'weekly');
            fs.mkdirSync(dir, { recursive: true });
            const target = path.join(dir, `${safeId}.json`);
            fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf-8');
            return sendJson(res, 200, { ok: true, path: target });
          }

          if (req.url === '/api/save-concepts') {
            const target = path.join(ROOT_DATA_DIR, 'concepts.json');
            fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf-8');
            return sendJson(res, 200, { ok: true, path: target });
          }

          if (req.url === '/api/save-portfolio') {
            const dir = path.join(ROOT_DATA_DIR, 'portfolio');
            fs.mkdirSync(dir, { recursive: true });
            const target = path.join(dir, 'ledger.json');
            fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf-8');
            return sendJson(res, 200, { ok: true, path: target });
          }

          return next();
        } catch (err) {
          return sendJson(res, 500, {
            error: err instanceof Error ? err.message : 'Failed to save file',
          });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), mode === 'manage' && localDataPersistencePlugin()],
  resolve: {
    alias: {
      '@atlas-shared': path.resolve(__dirname, '../../../shared'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/echarts') || id.includes('node_modules/zrender')) {
            return 'vendor-echarts';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/lucide-react')) {
            return 'vendor-react';
          }
          if (id.includes('data/portfolio/market-cache.json')) {
            return 'data-market-cache';
          }
        },
      },
    },
  },
  server: {
    fs: {
      allow: ['../../..'],
    },
  },
}));
