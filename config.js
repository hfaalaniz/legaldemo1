// ===== CONFIG PANEL =====
// Reads from /config.json via GET and writes via POST /config (Express server).
// Opens after 7 consecutive clicks on the navbar logo within 2 seconds.

const CLICK_TARGET = 7;

// ── Fallback defaults (used only if /config.json is unreachable) ──
const CONFIG_DEFAULTS = {
  nombre:       'Estudio Jurídico de Abogados',
  tagline:      'Estudio jurídico comprometido con la defensa de sus derechos. Atención personalizada, resultados concretos.',
  ciudad:       'Córdoba',
  horario:      'Lun–Vie 9:00–18:00 / Sáb 9:00–13:00',
  direccion:    'Duarte Quiros 1234, Piso 8, Córdoba',
  telefono:     '+54 351 4000-0000',
  celular:      '+54 351 4000-0001',
  email:        'consultas@estudiojuridico.com',
  whatsapp:     '+54 351 4000-0001',
  linkedin:     '#',
  instagram:    '#',
  facebook:     '#',
  plan1_nombre: 'Consulta',
  plan1_precio: '0',
  plan1_nota:   'Sin costo — 100% gratuita',
  plan2_nombre: 'Asesoramiento',
  plan2_precio: '45.000',
  plan2_nota:   'Pago mensual · Cancelación sin penalidad',
  stat_casos:   '+120',
  stat_años:    '15+',
  stat_horas:   '24hs',
  stat_sat:     '98%',
};

// ── Fetch config.json from server ──
async function fetchConfig() {
  try {
    const res = await fetch('/config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { ...CONFIG_DEFAULTS, ...data };
  } catch {
    console.warn('config.json no disponible, usando valores por defecto.');
    return { ...CONFIG_DEFAULTS };
  }
}

// ── POST updated config to server (writes config.json on disk) ──
async function postConfig(data) {
  const res = await fetch('/config', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Apply config object to the live page DOM ──
function applyConfigToPage(cfg) {
  // Generic: every [data-cfg="key"] gets cfg[key] as textContent
  Object.keys(cfg).forEach(key => {
    document.querySelectorAll(`[data-cfg="${key}"]`).forEach(el => {
      el.textContent = cfg[key];
    });
  });

  // WhatsApp href
  document.querySelectorAll('.btn-whatsapp, .whatsapp-float').forEach(el => {
    const num = (cfg.whatsapp || '').replace(/\D/g, '');
    if (num) el.href = `https://wa.me/${num}`;
  });

  // Social links
  const li = document.querySelector('[aria-label="LinkedIn"]');
  const ig = document.querySelector('[aria-label="Instagram"]');
  const fb = document.querySelector('[aria-label="Facebook"]');
  if (li) li.href = cfg.linkedin  || '#';
  if (ig) ig.href = cfg.instagram || '#';
  if (fb) fb.href = cfg.facebook  || '#';

  // Hero badge — translation-aware city suffix
  const badge = document.querySelector('[data-i18n="hero.badge"]');
  if (badge) {
    const lang = localStorage.getItem('lang') || 'es';
    badge.textContent = lang === 'en'
      ? `Professional Law Firm · ${cfg.ciudad}`
      : `Estudio Jurídico Profesional · ${cfg.ciudad}`;
  }
}

// ── Build the config modal with values from cfg ──
function buildConfigModal(cfg) {
  if (document.getElementById('configModal')) return;

  const modal = document.createElement('div');
  modal.id = 'configModal';
  modal.className = 'cfg-modal-backdrop';
  modal.innerHTML = `
    <div class="cfg-modal">
      <div class="cfg-modal-header">
        <div class="cfg-modal-title">
          <span class="cfg-icon">⚙</span>
          <div>
            <h2>Panel de Configuración</h2>
            <p>Los cambios se guardan en <code>config.json</code> y se aplican al instante.</p>
          </div>
        </div>
        <button class="cfg-close" id="cfgClose" aria-label="Cerrar">✕</button>
      </div>

      <div class="cfg-modal-body">
        <div class="cfg-tabs">
          <button class="cfg-tab active" data-tab="estudio">🏛 Estudio</button>
          <button class="cfg-tab" data-tab="contacto">📞 Contacto</button>
          <button class="cfg-tab" data-tab="redes">🌐 Redes</button>
          <button class="cfg-tab" data-tab="precios">💰 Precios</button>
          <button class="cfg-tab" data-tab="hero">📊 Estadísticas</button>
        </div>

        <!-- ESTUDIO -->
        <div class="cfg-tab-panel active" id="tab-estudio">
          <div class="cfg-section-title">Información del Estudio</div>
          <div class="cfg-field">
            <label>Nombre del estudio</label>
            <input type="text" data-field="nombre" value="${esc(cfg.nombre)}" placeholder="Estudio Jurídico de Abogados" />
          </div>
          <div class="cfg-field">
            <label>Tagline / Descripción corta</label>
            <textarea data-field="tagline" rows="2">${esc(cfg.tagline)}</textarea>
          </div>
          <div class="cfg-field">
            <label>Ciudad (aparece en el Hero)</label>
            <input type="text" data-field="ciudad" value="${esc(cfg.ciudad)}" placeholder="Córdoba" />
          </div>
          <div class="cfg-field">
            <label>Horario de atención</label>
            <input type="text" data-field="horario" value="${esc(cfg.horario)}" placeholder="Lun–Vie 9:00–18:00" />
          </div>
        </div>

        <!-- CONTACTO -->
        <div class="cfg-tab-panel" id="tab-contacto">
          <div class="cfg-section-title">Datos de Contacto</div>
          <div class="cfg-field">
            <label>Dirección</label>
            <input type="text" data-field="direccion" value="${esc(cfg.direccion)}" placeholder="Calle 1234, Piso 8, Ciudad" />
          </div>
          <div class="cfg-row">
            <div class="cfg-field">
              <label>Teléfono fijo</label>
              <input type="tel" data-field="telefono" value="${esc(cfg.telefono)}" placeholder="+54 351 4000-0000" />
            </div>
            <div class="cfg-field">
              <label>Celular</label>
              <input type="tel" data-field="celular" value="${esc(cfg.celular)}" placeholder="+54 351 4000-0001" />
            </div>
          </div>
          <div class="cfg-field">
            <label>Email de consultas</label>
            <input type="email" data-field="email" value="${esc(cfg.email)}" placeholder="consultas@estudio.com" />
          </div>
          <div class="cfg-field">
            <label>WhatsApp (con código de país)</label>
            <input type="text" data-field="whatsapp" value="${esc(cfg.whatsapp)}" placeholder="+54 351 4000-0001" />
            <span class="cfg-hint">Usado en los botones de WhatsApp de la página.</span>
          </div>
        </div>

        <!-- REDES -->
        <div class="cfg-tab-panel" id="tab-redes">
          <div class="cfg-section-title">Redes Sociales</div>
          <div class="cfg-field">
            <label>LinkedIn</label>
            <input type="url" data-field="linkedin" value="${esc(cfg.linkedin)}" placeholder="https://linkedin.com/in/..." />
          </div>
          <div class="cfg-field">
            <label>Instagram</label>
            <input type="url" data-field="instagram" value="${esc(cfg.instagram)}" placeholder="https://instagram.com/..." />
          </div>
          <div class="cfg-field">
            <label>Facebook</label>
            <input type="url" data-field="facebook" value="${esc(cfg.facebook)}" placeholder="https://facebook.com/..." />
          </div>
          <p class="cfg-hint cfg-hint-block">Usar <code>#</code> para deshabilitar el enlace.</p>
        </div>

        <!-- PRECIOS -->
        <div class="cfg-tab-panel" id="tab-precios">
          <div class="cfg-section-title">Plan Consulta (gratuito)</div>
          <div class="cfg-row">
            <div class="cfg-field">
              <label>Nombre del plan</label>
              <input type="text" data-field="plan1_nombre" value="${esc(cfg.plan1_nombre)}" placeholder="Consulta" />
            </div>
            <div class="cfg-field">
              <label>Precio</label>
              <div class="cfg-price-wrap">
                <span class="cfg-currency">$</span>
                <input type="text" data-field="plan1_precio" value="${esc(cfg.plan1_precio)}" placeholder="0" />
              </div>
            </div>
          </div>
          <div class="cfg-field">
            <label>Nota debajo del botón</label>
            <input type="text" data-field="plan1_nota" value="${esc(cfg.plan1_nota)}" placeholder="Sin costo — 100% gratuita" />
          </div>

          <div class="cfg-divider"></div>
          <div class="cfg-section-title">Plan Asesoramiento (mensual)</div>
          <div class="cfg-row">
            <div class="cfg-field">
              <label>Nombre del plan</label>
              <input type="text" data-field="plan2_nombre" value="${esc(cfg.plan2_nombre)}" placeholder="Asesoramiento" />
            </div>
            <div class="cfg-field">
              <label>Precio mensual</label>
              <div class="cfg-price-wrap">
                <span class="cfg-currency">$</span>
                <input type="text" data-field="plan2_precio" value="${esc(cfg.plan2_precio)}" placeholder="45.000" />
              </div>
            </div>
          </div>
          <div class="cfg-field">
            <label>Nota debajo del botón</label>
            <input type="text" data-field="plan2_nota" value="${esc(cfg.plan2_nota)}" placeholder="Pago mensual · Cancelación sin penalidad" />
          </div>
        </div>

        <!-- ESTADÍSTICAS -->
        <div class="cfg-tab-panel" id="tab-hero">
          <div class="cfg-section-title">Estadísticas del Hero</div>
          <p class="cfg-hint cfg-hint-block">Estos valores aparecen en los 4 contadores de la sección principal.</p>
          <div class="cfg-stats-grid">
            <div class="cfg-field">
              <label>Casos resueltos</label>
              <input type="text" data-field="stat_casos" value="${esc(cfg.stat_casos)}" placeholder="+120" />
            </div>
            <div class="cfg-field">
              <label>Años de ejercicio</label>
              <input type="text" data-field="stat_años" value="${esc(cfg.stat_años)}" placeholder="15+" />
            </div>
            <div class="cfg-field">
              <label>Disponibilidad</label>
              <input type="text" data-field="stat_horas" value="${esc(cfg.stat_horas)}" placeholder="24hs" />
            </div>
            <div class="cfg-field">
              <label>Clientes satisfechos</label>
              <input type="text" data-field="stat_sat" value="${esc(cfg.stat_sat)}" placeholder="98%" />
            </div>
          </div>
        </div>
      </div>

      <div class="cfg-modal-footer">
        <div class="cfg-save-status" id="cfgSaveStatus"></div>
        <div class="cfg-footer-actions">
          <button class="cfg-btn-reset" id="cfgReset">↩ Restablecer valores</button>
          <button class="cfg-btn-save"  id="cfgSave">💾 Guardar en config.json</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  initConfigEvents(modal, cfg);
}

// Escape HTML special chars for safe injection into attribute values
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function initConfigEvents(modal, initialCfg) {
  let currentCfg = { ...initialCfg };

  // Tab switching
  modal.querySelectorAll('.cfg-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      modal.querySelectorAll('.cfg-tab').forEach(t => t.classList.remove('active'));
      modal.querySelectorAll('.cfg-tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // Live preview on every keystroke
  modal.querySelectorAll('[data-field]').forEach(input => {
    input.addEventListener('input', () => {
      currentCfg[input.dataset.field] = input.value;
      applyConfigToPage(currentCfg);
    });
  });

  // Save → POST /config → writes config.json on disk
  document.getElementById('cfgSave').addEventListener('click', async () => {
    const btn = document.getElementById('cfgSave');
    btn.disabled = true;
    btn.textContent = 'Guardando...';
    try {
      await postConfig(currentCfg);
      showSaveStatus('✓ Guardado en config.json', 'ok');
    } catch (err) {
      showSaveStatus(`✗ Error: ${err.message}`, 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 Guardar en config.json';
    }
  });

  // Reset → restore defaults, save to server, rebuild modal
  document.getElementById('cfgReset').addEventListener('click', async () => {
    if (!confirm('¿Restablecer todos los valores a los valores por defecto?')) return;
    currentCfg = { ...CONFIG_DEFAULTS };
    try {
      await postConfig(currentCfg);
      applyConfigToPage(currentCfg);
      modal.remove();
      buildConfigModal(currentCfg);
      openConfigModal();
      showSaveStatus('↩ Valores restablecidos', 'ok');
    } catch (err) {
      showSaveStatus(`✗ Error al restablecer: ${err.message}`, 'err');
    }
  });

  // Close handlers
  document.getElementById('cfgClose').addEventListener('click', closeConfigModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeConfigModal(); });
  document.addEventListener('keydown', function onEsc(e) {
    if (e.key === 'Escape') { closeConfigModal(); document.removeEventListener('keydown', onEsc); }
  });
}

function showSaveStatus(msg, type) {
  const el = document.getElementById('cfgSaveStatus');
  if (!el) return;
  el.textContent = msg;
  el.className = `cfg-save-status ${type}`;
  setTimeout(() => { el.textContent = ''; el.className = 'cfg-save-status'; }, 3500);
}

function openConfigModal() {
  const modal = document.getElementById('configModal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeConfigModal() {
  const modal = document.getElementById('configModal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

// ── 7-click trigger on the navbar logo ──
(function initTrigger() {
  let clicks = 0;
  let timer  = null;

  function attachTrigger() {
    const logo = document.querySelector('.nav-logo');
    if (!logo) return;
    logo.addEventListener('click', async () => {
      clicks++;
      clearTimeout(timer);
      timer = setTimeout(() => { clicks = 0; }, 2000);

      if (clicks >= CLICK_TARGET) {
        clicks = 0;
        clearTimeout(timer);
        if (!document.getElementById('configModal')) {
          const cfg = await fetchConfig();
          buildConfigModal(cfg);
        }
        openConfigModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachTrigger);
  } else {
    attachTrigger();
  }
})();

// ── On page load: fetch config.json and apply to DOM ──
(function initConfig() {
  async function run() {
    const cfg = await fetchConfig();
    applyConfigToPage(cfg);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
