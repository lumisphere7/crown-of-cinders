'use strict';

const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const DATA_DIR = path.resolve(ROOT, 'data');
const SAVE_FILE = path.resolve(DATA_DIR, 'save.json');
const DOWNLOAD_DIR = path.resolve(ROOT, 'downloads');
const RELEASE_ZIP = path.resolve(DOWNLOAD_DIR, 'crown-of-cinders-v0.9.5.zip');
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.ogg': 'audio/ogg',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

function isSafeChild(baseDir, candidatePath) {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(candidatePath);
  return resolvedTarget.startsWith(resolvedBase + path.sep);
}

function isSameOrigin(req) {
  const origin = req.get('Origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const forwardedHost = req.get('X-Forwarded-Host');
      const host = (forwardedHost ? forwardedHost.split(',')[0].trim() : req.get('Host')) || '';
      return Boolean(host && originHost === host);
    } catch {
      return false;
    }
  }
  return req.get('X-Requested-With') === 'CrownOfCinders';
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '5mb' }));

app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');

  const reqPath = req.path || '/';
  if (
    BLOCKED_PATHS.has(reqPath) ||
    reqPath.startsWith('/node_modules') ||
    reqPath.startsWith('/data') ||
    reqPath.startsWith('/downloads') ||
    reqPath.split('/').some((segment) => segment.startsWith('.'))
  ) {
    return res.status(404).send('Not Found');
  }
  return next();
});

app.get('/api/save', (req, res) => {
  try {
    if (!isSafeChild(DATA_DIR, SAVE_FILE) || !fs.existsSync(SAVE_FILE)) {
      return res.json({ ok: true, data: null });
    }
    const raw = fs.readFileSync(SAVE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.slots)) {
      return res.json({ ok: true, data: null });
    }
    return res.json({ ok: true, data: parsed });
  } catch {
    return res.status(500).json({ ok: false, error: 'Could not read local save file.' });
  }
});

app.post('/api/save', (req, res) => {
  if (!isSameOrigin(req)) {
    return res.status(403).json({ ok: false, error: 'Origin rejected.' });
  }
  const payload = req.body;
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.slots)) {
    return res.status(400).json({ ok: false, error: 'Invalid save payload.' });
  }
  try {
    if (!isSafeChild(DATA_DIR, SAVE_FILE)) {
      return res.status(400).json({ ok: false, error: 'Invalid save path.' });
    }
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpFile = path.resolve(DATA_DIR, `save.${process.pid}.${Date.now()}.tmp`);
    if (!isSafeChild(DATA_DIR, tmpFile)) {
      return res.status(400).json({ ok: false, error: 'Invalid temp save path.' });
    }
    fs.writeFileSync(tmpFile, JSON.stringify(payload), 'utf8');
    fs.renameSync(tmpFile, SAVE_FILE);
    return res.json({ ok: true, savedAt: Date.now() });
  } catch {
    return res.status(500).json({ ok: false, error: 'Could not write local save file.' });
  }
});

app.get('/download', (req, res) => {
  if (!isSafeChild(DOWNLOAD_DIR, RELEASE_ZIP) || !fs.existsSync(RELEASE_ZIP)) {
    return res.status(404).send('Release archive not built yet.');
  }
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename="crown-of-cinders-v0.9.5.zip"');
  return res.sendFile(RELEASE_ZIP);
});

app.use(
  express.static(ROOT, {
    index: 'index.html',
    dotfiles: 'ignore',
    setHeaders(res, filePath) {
      const ext = path.extname(filePath).toLowerCase();
      if (MIME_TYPES[ext]) {
        res.setHeader('Content-Type', MIME_TYPES[ext]);
      }
    },
  }),
);

app.listen(PORT, HOST, () => {
  console.log(`Crown of Cinders server running at http://${HOST}:${PORT}/`);
});
