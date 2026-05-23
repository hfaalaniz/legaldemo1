#!/usr/bin/env node
/**
 * migrate-config-to-kv.js
 * Sube tu config.json actual al KV namespace de Cloudflare.
 * Ejecutar UNA SOLA VEZ después de crear el KV namespace.
 *
 * Requiere Wrangler instalado: npm install -g wrangler
 * y haber hecho: wrangler login
 *
 * Uso:
 *   node migrate-config-to-kv.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, 'config.json');

if (!fs.existsSync(CONFIG_PATH)) {
  console.error('❌ No se encontró config.json');
  process.exit(1);
}

const content = fs.readFileSync(CONFIG_PATH, 'utf8');

// Verificar que es JSON válido
try {
  JSON.parse(content);
} catch {
  console.error('❌ config.json tiene formato inválido');
  process.exit(1);
}

console.log('📤 Subiendo config.json a Cloudflare KV...');
console.log('');
console.log('⚠️  Reemplazá NAMESPACE_ID con el ID real de tu KV namespace.');
console.log('   Lo encontrás en: Cloudflare Dashboard → Workers & Pages → KV');
console.log('');

// Escribe a archivo temporal y lo sube
const tmpFile = path.join(__dirname, '_config_tmp.json');
fs.writeFileSync(tmpFile, content);

try {
  execSync(
    `wrangler kv key put --namespace-id=748da31c48f249708293cc36f8179a52 "config" --path="${tmpFile}" --remote`,
    { stdio: 'inherit' }
  );
  console.log('✅ config.json subido a KV exitosamente');
} catch (err) {
  console.error('❌ Error al subir a KV. Verificá que Wrangler esté logueado y el NAMESPACE_ID sea correcto.');
} finally {
  fs.unlinkSync(tmpFile);
}