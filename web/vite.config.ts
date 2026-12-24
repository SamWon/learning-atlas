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
          const raw = await readBody(req);
          const payload = JSON.parse(raw);

          if (req.url === '/api/save-daily') {
            const safeDate = String(payload.date || '').replace(/[^0-9-]/g, '');
            if (!safeDate) return sendJson(res, 400, { error: 'Invalid date' });
            const dir = path.join(ROOT_DATA_DIR, 'daily');
            fs.mkdirSync(dir, { recursive: true });
            const target = path.join(dir, `${safeDate}.json`);
            fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf-8');
            return sendJson(res, 200, { ok: true, path: target });
          }

          if (req.url === '/api/save-weekly') {
            const safeId = String(payload.id || `${payload.week}-${payload.ticker}`).replace(
              /[^a-zA-Z0-9._-]/g,
              '',
            );
            if (!safeId) return sendJson(res, 400, { error: 'Invalid weekly id' });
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

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), localDataPersistencePlugin()],
  server: {
    fs: {
      allow: ['..'],
    },
  },
});
