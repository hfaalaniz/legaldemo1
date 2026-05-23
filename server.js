const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app        = express();
const PORT       = 3000;
const CONFIG_PATH = path.join(__dirname, 'config.json');
const LANDING_DIR = path.join(__dirname, 'landing');

app.use(express.json());
app.use(express.static(__dirname));

// Rutas limpias para landing pages (sin .html)
app.get('/:slug', (req, res, next) => {
  const slug = req.params.slug;
  // Evitar interferir con rutas de la API y archivos estáticos
  if (slug === 'config' || slug === 'config.json' || slug.includes('.')) return next();
  const filePath = path.join(LANDING_DIR, `${slug}.html`);
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  next();
});

// GET /config.json — serve the current config file
app.get('/config.json', (req, res) => {
  fs.readFile(CONFIG_PATH, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'No se pudo leer config.json' });
    try {
      res.json(JSON.parse(data));
    } catch {
      res.status(500).json({ error: 'config.json tiene formato inválido' });
    }
  });
});

// POST /config — overwrite config.json with the body received
app.post('/config', (req, res) => {
  const incoming = req.body;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ error: 'Cuerpo inválido' });
  }

  // Read current file, merge, write back (preserves any unknown keys)
  fs.readFile(CONFIG_PATH, 'utf8', (readErr, data) => {
    const current = readErr ? {} : (() => { try { return JSON.parse(data); } catch { return {}; } })();
    const merged  = { ...current, ...incoming };
    const output  = JSON.stringify(merged, null, 2);

    fs.writeFile(CONFIG_PATH, output, 'utf8', writeErr => {
      if (writeErr) return res.status(500).json({ error: 'No se pudo escribir config.json' });
      res.json({ ok: true });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
