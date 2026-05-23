/**
 * Cloudflare Pages Function — reemplaza los endpoints de server.js:
 *   GET  /config   → devuelve la config actual desde KV
 *   POST /config   → guarda la config en KV (merge con la existente)
 *
 * Requiere un KV namespace llamado CONFIG_KV vinculado en el dashboard
 * de Cloudflare Pages → Settings → Functions → KV namespace bindings.
 *   Variable name : CONFIG_KV
 * La clave usada internamente es "config".
 */

const KV_KEY = 'config';

export async function onRequestGet({ env }) {
  try {
    const raw = await env.CONFIG_KV.get(KV_KEY);
    if (!raw) {
      return Response.json({ error: 'config.json no encontrado' }, { status: 404 });
    }
    return Response.json(JSON.parse(raw), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return Response.json({ error: 'Error al leer config' }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const incoming = await request.json();
    if (!incoming || typeof incoming !== 'object') {
      return Response.json({ error: 'Cuerpo inválido' }, { status: 400 });
    }

    // Leer config actual y hacer merge (igual que server.js)
    const raw     = await env.CONFIG_KV.get(KV_KEY);
    const current = raw ? JSON.parse(raw) : {};
    const merged  = { ...current, ...incoming };

    await env.CONFIG_KV.put(KV_KEY, JSON.stringify(merged, null, 2));
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: 'Error al guardar config' }, { status: 500 });
  }
}