// ===== i18n ENGINE =====
// Dictionaries are loaded as globals from lang/es.js (const es) and lang/en.js (const en)
const LANGS = { es, en };

function applyLang(lang) {
  const t = LANGS[lang] || LANGS.es;

  // Translate innerHTML nodes — skip nodes that are owned by config.js (data-cfg)
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (el.dataset.cfg) return;          // config value takes priority
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.innerHTML = t[key];
  });

  // Translate placeholder attributes
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.dataset.i18nPh;
    if (t[key] !== undefined) el.placeholder = t[key];
  });

  document.documentElement.lang = lang;
  localStorage.setItem('lang', lang);

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // Update calendar slot hint (dynamically rendered)
  const slotHint = document.querySelector('.slot-hint');
  if (slotHint) slotHint.textContent = t['agenda.hint'] || slotHint.textContent;
}

const savedLang = localStorage.getItem('lang') || 'es';
applyLang(savedLang);

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => applyLang(btn.dataset.lang));
});

// ===== FLIP CARDS — tap to flip on touch devices =====
document.querySelectorAll('.flip-card').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('flipped');
  });
});

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ===== MOBILE NAV =====
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const open = navLinks.classList.contains('open');
  navToggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ===== SMOOTH ACTIVE LINK =====
const sections = document.querySelectorAll('section[id]');
const navAs    = document.querySelectorAll('.nav-links a[href^="#"]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navAs.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });

// ===== SCROLL FADE-IN =====
const fadeEls = document.querySelectorAll(
  '.flip-card, .testimonio-card, .step, .contact-item, .about-text, .about-img-wrap, .cta-text, .mini-calendar, .precio-card'
);
fadeEls.forEach(el => el.classList.add('fade-in'));

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });
fadeEls.forEach(el => observer.observe(el));

// ===== MINI CALENDAR =====
const MONTHS_ES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS_ES   = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const DAYS_EN   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const SLOTS     = ['09:00','10:00','11:00','11:30','14:00','15:00','16:30','17:00'];

let calYear  = 2026;
let calMonth = 4;
let selectedDay  = null;
let selectedTime = null;

function renderCalendar() {
  const lang   = localStorage.getItem('lang') || 'es';
  const MONTHS = lang === 'en' ? MONTHS_EN : MONTHS_ES;
  const DAYS   = lang === 'en' ? DAYS_EN   : DAYS_ES;

  const grid  = document.getElementById('calendarGrid');
  const title = document.getElementById('calMonthYear');
  const today = new Date();

  title.textContent = `${MONTHS[calMonth]} ${calYear}`;
  grid.innerHTML = '';

  DAYS.forEach(d => {
    const h = document.createElement('div');
    h.className = 'cal-day-header';
    h.textContent = d;
    grid.appendChild(h);
  });

  const firstDay    = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const e = document.createElement('div');
    e.className = 'cal-day empty';
    grid.appendChild(e);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const cell  = document.createElement('div');
    const date  = new Date(calYear, calMonth, d);
    const isToday = date.toDateString() === today.toDateString();
    const isPast  = date < today && !isToday;
    const isSun   = date.getDay() === 0;

    cell.className = 'cal-day';
    if (isToday)         cell.classList.add('today');
    if (isPast || isSun) cell.classList.add('past');
    else                 cell.classList.add('available-day');
    if (selectedDay === d) cell.classList.add('selected');

    cell.textContent = d;

    if (!isPast && !isSun) {
      cell.addEventListener('click', () => {
        selectedDay = d;
        document.querySelectorAll('.cal-day').forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');
        renderTimeSlots();
      });
    }
    grid.appendChild(cell);
  }
}

function renderTimeSlots() {
  const lang    = localStorage.getItem('lang') || 'es';
  const t       = LANGS[lang];
  const container = document.getElementById('timeSlots');
  const confirm   = document.getElementById('calConfirm');

  container.innerHTML = '<div class="slots-grid"></div>';
  const grid = container.querySelector('.slots-grid');
  selectedTime = null;
  confirm.style.display = 'none';

  SLOTS.forEach(time => {
    const chip = document.createElement('button');
    chip.className = 'time-chip';
    chip.textContent = time;
    chip.addEventListener('click', () => {
      document.querySelectorAll('.time-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedTime = time;
      confirm.style.display = 'flex';
      confirm.innerHTML = t['agenda.confirm'] || 'Confirmar →';
      confirm.href = '#contacto';
    });
    grid.appendChild(chip);
  });
}

function resetCalSlotHint() {
  const lang = localStorage.getItem('lang') || 'es';
  const t    = LANGS[lang];
  document.getElementById('timeSlots').innerHTML =
    `<p class="slot-hint">${t['agenda.hint'] || 'Seleccione un día para ver horarios disponibles'}</p>`;
  document.getElementById('calConfirm').style.display = 'none';
}

document.getElementById('prevMonth').addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  selectedDay = null;
  renderCalendar();
  resetCalSlotHint();
});
document.getElementById('nextMonth').addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  selectedDay = null;
  renderCalendar();
  resetCalSlotHint();
});

renderCalendar();

// ===== CONTACT FORM =====
const form       = document.getElementById('contactForm');
const successDiv = document.getElementById('formSuccess');
const submitBtn  = document.getElementById('submitBtn');
const textarea   = document.getElementById('mensaje');
const charCount  = document.getElementById('charCount');
const MAX_CHARS  = 500;

textarea.addEventListener('input', () => {
  const len = textarea.value.length;
  charCount.textContent = `${len} / ${MAX_CHARS}`;
  charCount.style.color = len > MAX_CHARS ? '#dc2626' : 'var(--gray)';
});

function validateField(id, errorId, rule) {
  const el  = document.getElementById(id);
  const err = document.getElementById(errorId);
  if (rule(el.value.trim())) {
    el.classList.remove('error');
    err.textContent = '';
    return true;
  }
  el.classList.add('error');
  return false;
}

function showError(errorId, message) {
  document.getElementById(errorId).textContent = message;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const lang = localStorage.getItem('lang') || 'es';
  const t    = LANGS[lang];
  let valid  = true;

  if (!validateField('nombre',   'error-nombre',   v => v.length >= 3))                       { showError('error-nombre',   t['err.nombre']);    valid = false; }
  if (!validateField('telefono', 'error-telefono', v => /^[\d\s+\-()]{7,}$/.test(v)))         { showError('error-telefono', t['err.telefono']);  valid = false; }
  if (!validateField('email',    'error-email',    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))){ showError('error-email',    t['err.email']);     valid = false; }
  if (!validateField('area',     'error-area',     v => v !== ''))                             { showError('error-area',     t['err.area']);      valid = false; }
  if (!validateField('mensaje',  'error-mensaje',  v => v.length >= 20 && v.length <= MAX_CHARS)){ showError('error-mensaje', t['err.mensaje']);  valid = false; }

  const privCheck = document.getElementById('privacidad');
  if (!privCheck.checked) {
    showError('error-privacidad', t['err.privacidad']);
    valid = false;
  } else {
    document.getElementById('error-privacidad').textContent = '';
  }

  if (!valid) return;

  const btnText   = submitBtn.querySelector('.btn-text');
  const btnLoader = submitBtn.querySelector('.btn-loader');
  btnText.style.display   = 'none';
  btnLoader.style.display = 'inline';
  submitBtn.disabled = true;

  await new Promise(r => setTimeout(r, 1800));

  const nombre = document.getElementById('nombre').value.trim().split(' ')[0];
  document.getElementById('successName').textContent = nombre;
  form.style.display = 'none';
  successDiv.style.display = 'block';
  successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

['nombre','telefono','email','area','mensaje'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('blur', () => {
    if (el.classList.contains('error')) {
      el.classList.remove('error');
      document.getElementById('error-' + id).textContent = '';
    }
  });
});


// ===== NAV DROPDOWNS � mobile toggle =====
document.querySelectorAll('.nav-dropdown-toggle').forEach(toggle => {
  toggle.addEventListener('click', e => {
    // En desktop el hover maneja todo; en mobile usamos click
    if (window.innerWidth > 900) return;
    e.preventDefault();
    const li = toggle.closest('.nav-dropdown');
    const isOpen = li.classList.contains('open');
    // Cerrar todos
    document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
    if (!isOpen) li.classList.add('open');
  });
});

// Cerrar dropdown al hacer click fuera
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-dropdown')) {
    document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
  }
});
