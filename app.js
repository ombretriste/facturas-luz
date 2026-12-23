'use strict';

// ---------- Configuración ----------
// Versión de la app (se ve en la pantalla de inicio). Arreglos y ajustes: 1.0.x; novedades: 1.x.0.
const APP_VERSION = '1.0.4';
// Uso de la app en Vercel Analytics: es una sola página, así que cada función se cuenta como una
// página virtual. Solo se envía el nombre de la función, nunca datos de la app.
const track = (path) => { try { window.va?.('pageview', { path }); } catch (_) { /* sin analítica */ } };
const trackLabel = (label) => track(`/${label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`);
const CURRENCY = 'EUR';
const LOCALE = 'es-ES';
const STORAGE_KEY = 'watt:data';
const CRED_KEY = 'watt:credId';
const PRIVACY_KEY = 'watt:private';
const SESSION_KEY = 'watt:session';
const LAST_VIEW_KEY = 'watt:lastView';
const PIN_KEY = 'watt:pin';
const SECURITY_KEY = 'watt:security';
const INSTALL_HINT_KEY = 'watt:installHint';
const DISPLAY_KEY = 'watt:display';
const ENV_KEY = 'watt:env'; // entorno: 'energy' (luz) o 'phone' (telefonía)
// Tras desbloquear, volver a la app antes de este tiempo no pide Face ID otra vez.
const RELOCK_AFTER_MS = 2 * 60 * 1000;
const MASK = '••••••';
const TOTAL_ID = 'total';
const PROFILE_COLORS = ['#facc15', '#f472b6', '#4f8cff', '#f5a524', '#a78bfa', '#34d399', '#ff9f6b'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const ICONS = {
  wifi: '<path d="M2.5 9.5a14 14 0 0 1 19 0M5.8 13a9.2 9.2 0 0 1 12.4 0M9 16.4a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".9" fill="currentColor"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.8 1.17V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-2.9-1.08l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.09 14H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.28-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.8 1.18l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.7c0 1.7-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>',
  summary: '<path d="M21 12a9 9 0 1 1-9-9v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  bills: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12.5 10.5l-2.5 4h3l-1.5 3.5"/>',
  usage: '<path d="M4.5 20v-6M9.5 20V9M14.5 20v-8M19.5 20V5"/>',
  price: '<circle cx="12" cy="12" r="8.5"/><path d="M15 8.8a3.6 3.6 0 1 0 0 6.4M7.5 11h5.5M7.5 13.5h5"/>',
  compare: '<path d="M12 4v16M5 8h14"/><path d="M5 8l-2.5 6a2.8 2.8 0 0 0 5 0zM19 8l-2.5 6a2.8 2.8 0 0 0 5 0z"/><path d="M8.5 20h7"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  payslips: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 12.5h7M8.5 16h4.5"/>',
  concepts: '<path d="M4 6.5h16M4 12h16M4 17.5h10"/><circle cx="18.5" cy="17.5" r="2"/>',
  evolution: '<path d="M4.5 20v-5M9.5 20v-8M14.5 20v-5.5M19.5 20V9"/><path d="M4.5 11l5-4.5 5 3 5-5"/>',
  documents: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  renta: '<path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
  proj: '<path d="M4 19.5h16"/><path d="M5 16l4.5-4 3.5 2.5L19 8"/><path d="M15 8h4v4"/><path d="M5 4.5v15" opacity=".5"/>',
  sim: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><circle cx="9" cy="11.5" r=".9" fill="currentColor"/><circle cx="12" cy="11.5" r=".9" fill="currentColor"/><circle cx="15" cy="11.5" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/><circle cx="12" cy="15" r=".9" fill="currentColor"/><path d="M15 14v3"/><circle cx="9" cy="18" r=".9" fill="currentColor"/><circle cx="12" cy="18" r=".9" fill="currentColor"/>',
  alert: '<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/><path d="M12 11v5M9.5 13.5L12 11l2.5 2.5"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4 17v1.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V17"/>',
  swap: '<path d="M7 4L4 7l3 3"/><path d="M4 7h12.5"/><path d="M17 20l3-3-3-3"/><path d="M20 17H7.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1-.1-2.2 1.1-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
};
Object.assign(ICONS, { tbills: ICONS.payslips, tfee: ICONS.evolution, textra: ICONS.alert, tplan: ICONS.wifi, tcompare: ICONS.compare });
const icon = (name, size = 22) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Bloques del Resumen: cada uno abre su pantalla (y es también una pestaña de la barra inferior).
const SCREENS = [
  { key: 'bills',   label: 'Facturas', color: '#facc15' },
  { key: 'usage',   label: 'Consumo',  color: '#fde047' },
  { key: 'price',   label: 'Precio',   color: '#eab308' },
  { key: 'compare', label: 'Comparar', color: '#a3e635' },
];
// Lo mismo en el entorno Telefonía (phone.js)
const PHONE_SCREENS = [
  { key: 'tbills',   label: 'Facturas',    color: '#3b82f6' },
  { key: 'tfee',     label: 'Evolución',   color: '#6366f1' },
  { key: 'textra',   label: 'Extras',      color: '#f97316' },
  { key: 'tplan',    label: 'Mi contrato', color: '#14b8a6' },
  { key: 'tcompare', label: 'Comparar',    color: '#a855f7' },
];
// Pantallas que se abren desde el menú ⋯ (no salen en el Resumen ni en la barra inferior).
const MENU_SCREENS = [
  { key: 'documents', label: 'Documentos', color: '#facc15' },
  { key: 'help', label: 'Instrucciones', color: '#facc15' },
];
const SUB_SCREENS = [];
const screenByKey = Object.fromEntries([...SCREENS, ...PHONE_SCREENS, ...MENU_SCREENS, ...SUB_SCREENS].map((s) => [s.key, s]));

// ---------- Utilidades ----------
const $ = (id) => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const round2 = (n) => Math.round((n || 0) * 100) / 100;
const sumBy = (arr, fn) => round2(arr.reduce((a, x) => a + (fn(x) || 0), 0));

const formatters = {};
const fmtCcy = (signed = false) =>
  (formatters[signed] ??= new Intl.NumberFormat(LOCALE, {
    style: 'currency', currency: CURRENCY, currencyDisplay: 'narrowSymbol', useGrouping: 'always',
    ...(signed ? { signDisplay: 'exceptZero' } : {}),
  }));
const isPrivate = () => document.body.classList.contains('private');
const money = (n, signed = false) => (isPrivate() ? `${MASK} €` : fmtCcy(signed).format(n || 0));
const pctText = (x) => (isPrivate() ? MASK : `${(x * 100).toLocaleString(LOCALE, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} %`);
const numStr2 = (n) => (isPrivate() ? MASK : (n || 0).toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }));
const formatInput = (n) => (n ? n.toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) : '');
const sizeText = (b) => (b > 1e6 ? `${(b / 1e6).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

// Importes: admite 1.234,56 · 1234.56 · 1.234
function parseAmount(str) {
  let s = String(str).replace(/[^\d.,-]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

// ---------- Almacenamiento ----------
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// Los PDF e imágenes de las facturas van en IndexedDB (localStorage se queda corto).
const files = {
  db: null,
  open() {
    return (this.db ??= new Promise((resolve, reject) => {
      const req = indexedDB.open('watt-files', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const t = db.transaction('files', mode);
      const r = fn(t.objectStore('files'));
      t.oncomplete = () => resolve(r?.result);
      t.onerror = () => reject(t.error);
    });
  },
  put: (id, blob) => files.tx('readwrite', (s) => s.put(blob, id)),
  get: (id) => files.tx('readonly', (s) => s.get(id)),
  del: (id) => files.tx('readwrite', (s) => s.delete(id)),
  keys: () => files.tx('readonly', (s) => s.getAllKeys()), // solo los nombres, sin cargar los PDF
  clear: () => files.tx('readwrite', (s) => s.clear()),
};

// Identificadores y colores que acaban dentro de atributos HTML (data-…, style): se validan al cargar
// para que unos datos manipulados (copia importada, nube) no puedan inyectar HTML.
function safeId(v) { const s = String(v ?? ''); return /^[A-Za-z0-9_-]{1,64}$/.test(s) ? s : uid(); }
function safeColor(v) { return /^#[0-9a-fA-F]{3,8}$/.test(String(v ?? '')) ? v : null; }
function safeFile(f, fallbackName) {
  if (!f || !/^[A-Za-z0-9_-]{1,64}$/.test(String(f.id ?? ''))) return null;
  return { id: String(f.id), name: String(f.name || fallbackName), type: String(f.type || ''), size: Number(f.size) || 0 };
}

// ---------- Lectura de facturas de la luz en PDF ----------
// No hay un formato único: cada comercializadora maqueta la suya. Desde 2021 (Circular 1/2021 de
// la CNMC) todas deben mostrar lo mismo: periodo, potencia contratada, consumo por periodos,
// término de potencia, término de energía, impuesto eléctrico, alquiler del contador, IVA y total.
// El lector busca cada dato por su etiqueta en el texto del PDF, ordenado en líneas por su posición
// (así el importe de la derecha queda en la misma línea que su concepto). Se comprueba que los
// importes suman el total: si cuadra se guarda; si no, se revisa antes de guardar.
const PDFJS_SRC = 'vendor/pdf.min.js'; // pdf.js 3.11.174 (Apache 2.0), se carga solo al leer un PDF
const PDFJS_WORKER = 'vendor/pdf.worker.min.js';
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('script'));
    document.head.append(s);
  });
}
async function loadPdfJs() {
  if (!window.pdfjsLib) await loadScript(PDFJS_SRC);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  return window.pdfjsLib;
}

// Texto con posiciones de cada página (las 8 primeras). El PDF se cierra siempre al terminar: cada documento
// abierto deja un proceso de pdf.js en memoria y, con muchos, el iPhone cierra la app.
let pdfWorker = null;
async function readPdfPages(file) {
  const lib = await loadPdfJs();
  pdfWorker ??= new lib.PDFWorker(); // el mismo proceso para todos
  const task = lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false, worker: pdfWorker });
  try {
    const pdf = await task.promise;
    const pages = [];
    for (let n = 1; n <= Math.min(pdf.numPages, 8); n++) pages.push((await (await pdf.getPage(n)).getTextContent()).items);
    return pages;
  } finally {
    await task.destroy().catch(() => {});
  }
}

// Texto del PDF en líneas: los trozos con la misma altura (± 2,5 pt) se unen de izquierda a derecha.
async function pdfLines(file) {
  const lines = [];
  // Algunas facturas traen el € de Windows-1252 (0x80): se cambia por €
  for (const raw of await readPdfPages(file)) {
    const items = raw.filter((it) => it.str.trim())
      .map((it) => ({ s: it.str.replace(/\u0080/g, '€').replace(/\s+/g, ' ').trim(), x: it.transform[4], y: it.transform[5], w: it.width, h: Math.abs(it.transform[0]) || 8, sp: /\s$/.test(it.str), ps: /^\s/.test(it.str) }));
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const rows = [];
    for (const it of items) {
      const row = rows.find((r) => Math.abs(r.y - it.y) <= 2.5);
      if (row) row.items.push(it); else rows.push({ y: it.y, items: [it] });
    }
    rows.sort((a, b) => b.y - a.y);
    // Entre trozos se pone espacio solo si hay hueco: algunos PDF (Curenergía) parten las palabras
    // en cada letra con tilde («energ» «í» «a»), y unirlas siempre con espacio las rompería.
    for (const r of rows) {
      const its = r.items.sort((a, b) => a.x - b.x);
      let line = '';
      its.forEach((it, i) => {
        const prev = its[i - 1];
        const gap = prev ? it.x - (prev.x + prev.w) : 0;
        line += !prev ? it.s : (gap > Math.max(0.8, it.h * 0.18) || prev.sp || it.ps ? ' ' : '') + it.s;
      });
      lines.push(line);
    }
  }
  return lines;
}

const MESES_RE = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre';
const MES_N = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12 };
// Fecha: 05/02/2020 · 05.02.2020 · 05-02-20 · 5 de febrero de 2020 · 5 feb 2020
const DATE_RE = new RegExp(`(\\d{1,2})[\\/.\\-](\\d{1,2})[\\/.\\-](\\d{4}|\\d{2})(?!\\d)|(\\d{1,2})\\s*(?:de\\s+)?(${MESES_RE}|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\\.?\\s*(?:de\\s+|del\\s+)?(\\d{4})`, 'gi');
function dateFrom(m) {
  let d, mo, y;
  if (m[1]) { d = +m[1]; mo = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
  else { d = +m[4]; mo = MES_N[m[5].toLowerCase().slice(0, 3)]; y = +m[6]; }
  if (!(d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y >= 2000 && y <= 2100)) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
const datesIn = (s) => [...s.matchAll(DATE_RE)].map((m) => ({ iso: dateFrom(m), i: m.index, end: m.index + m[0].length })).filter((x) => x.iso);
const dayNum = (iso) => Math.floor(Date.parse(`${iso}T12:00:00Z`) / 864e5);
const isoFromDay = (n) => new Date(n * 864e5).toISOString().slice(0, 10);

// Importe en euros con 2 decimales («40,52 €», «-3,43€», «1.234,56 EUR»); no precios unitarios (€/kWh).
const EUR_RE = /(-?\s?\d{1,3}(?:\.\d{3})*,\d{2}|-?\d+,\d{2})(?!\d)\s*(?:€|eur(?:os)?\b)(?!\s*\/)/gi;
const eurosIn = (s) => [...s.matchAll(EUR_RE)].map((m) => parseAmount(m[1].replace(/\s/g, '')));
// Importe sin símbolo al final de la línea (columnas de importes sin «€»)
const lastNum = (s) => { const m = s.match(/(-?\d{1,3}(?:\.\d{3})*,\d{2}|-?\d+,\d{2})\s*(?:€|eur(?:os)?)?\s*$/i); return m ? parseAmount(m[1]) : null; };
const kwNum = (s) => parseAmount(s);

// Busca la primera línea que cumple `re` (y no `not`) y devuelve el último importe en euros de esa
// línea (o el número final). Con `sum`, suma todas las líneas que la cumplen.
function amountOf(lines, re, { not = null, sum = false, from = 0, to = lines.length } = {}) {
  let total = null;
  for (let i = from; i < to; i++) {
    const l = lines[i];
    if (!re.test(l) || (not && not.test(l))) continue;
    const e = eurosIn(l);
    const v = e.length ? e.at(-1) : lastNum(l);
    if (v == null) continue;
    if (!sum) return v;
    total = round2((total ?? 0) + v);
  }
  return total;
}

const COMPANIES = [
  ['Iberdrola', /iberdrola/i], ['Curenergía', /curenerg[ií]a/i], ['Endesa', /endesa/i], ['Energía XXI', /energ[ií]a\s*xxi/i],
  ['Naturgy', /naturgy|gas natural fenosa/i], ['Comercializadora Regulada', /comercializadora regulada/i], ['Repsol', /repsol/i],
  ['TotalEnergies', /totalenergies|total energies/i], ['Holaluz', /holaluz/i], ['Octopus Energy', /octopus/i], ['EDP', /\bedp\b/i],
  ['Lucera', /lucera/i], ['Factor Energía', /factor\s*energ[ií]a/i], ['Audax', /audax/i], ['Aldro', /aldro/i], ['Plenitude', /plenitude/i],
  ['Som Energia', /som energia/i], ['Gana Energía', /gana energ[ií]a/i], ['Podo', /\bpodo\b/i], ['Pepeenergy', /pepeenergy|pepe energy/i],
  ['Imagina Energía', /imagina energ[ií]a/i], ['Feníe Energía', /fen[ií]e energ[ií]a/i], ['Visalia', /visalia/i], ['Baser', /\bbaser\b/i],
  ['Energía Nufri', /nufri/i], ['Bulb', /\bbulb\b/i], ['Xenera', /xenera/i], ['Fortia', /fortia/i], ['CHC Energía', /chc energ[ií]a/i],
  ['Viesgo', /viesgo/i], ['Régsiti', /r[ée]gsiti/i], ['Cide', /\bcide\b/i], ['Nexus Energía', /nexus energ[ií]a/i],
];

// Devuelve los datos de la factura o null si el PDF no parece una factura de electricidad.
// Cualquier factura: { kind: 'energy' | 'phone', r } (r: null si no se reconoce)
async function readAnyPdf(file) {
  const lines = await pdfLines(file);
  return isPhoneBill(lines) ? { kind: 'phone', r: parsePhoneLines(lines) } : { kind: 'energy', r: parseBillLines(lines) };
}
async function readBillPdf(file) {
  return parseBillLines(await pdfLines(file));
}
function parseBillLines(lines) {
  if (!lines.length) return null;
  const text = lines.join('\n');
  // Electricidad: consumo en kWh y potencia contratada (las de solo gas no tienen potencia)
  const isElec = /kwh/i.test(text) && /potencia/i.test(text);
  if (!isElec) return null;
  const out = { company: '', number: '', issued: null, start: null, end: null, days: null, cups: '', tariff: '',
    powerP1: null, powerP2: null, kwh: { p1: null, p2: null, p3: null }, kwhTotal: null,
    power: null, energy: null, discount: null, tax: null, meter: null, other: null, vat: null, vatRate: null, total: null,
    surplus: null, joint: false, pvpc: false };

  // Comercializadora: la primera conocida que aparece (el pie legal suele llevar la razón social)
  let best = null;
  for (const [name, re] of COMPANIES) { const m = re.exec(text); if (m && (!best || m.index < best.i)) best = { name, i: m.index }; }
  out.company = best?.name ?? '';
  // Curenergía (comercializadora regulada del grupo Iberdrola, PVPC): sus facturas también nombran a
  // Iberdrola o i-DE, así que si aparece manda ella.
  if (/curenerg[ií]a/i.test(text)) out.company = 'Curenergía';
  out.pvpc = /pvpc|precio voluntario|comercializador(?:a)? de (?:último recurso|referencia)/i.test(text);

  // Factura conjunta luz + gas: se lee solo la parte de electricidad
  // (con importes de gas: «Total gas natural», «Consumo gas»; no basta con que se mencione el gas)
  const gasLine = lines.findIndex((l) => /total\s+gas|consumo\s+gas/i.test(l));
  let scope = { from: 0, to: lines.length };
  if (gasLine >= 0) {
    const eStart = lines.findIndex((l) => /electricidad/i.test(l) && /contrato|del\s+\d/i.test(l));
    const eEnd = lines.findIndex((l, i) => i > eStart && /total\s+electricidad/i.test(l));
    if (eStart >= 0) { scope = { from: eStart, to: eEnd >= 0 ? eEnd + 1 : lines.length }; out.joint = true; }
  }
  const sl = lines.slice(scope.from, scope.to);
  const st = sl.join('\n');

  // Nº de factura y fecha de emisión
  const num = text.match(/n(?:[º°o.]|úm(?:ero)?\.?)\s*(?:de\s+)?factura\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{4,})/i)
    || text.match(/factura\s*n(?:[º°o.]|úm(?:ero)?\.?)\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{4,})/i);
  out.number = num?.[1] ?? '';
  for (const l of lines) {
    if (!/fecha\s+(?:de\s+)?(?:emisi[oó]n|factura|expedici[oó]n)|emitida\s+el/i.test(l)) continue;
    const d = datesIn(l)[0];
    if (d) { out.issued = d.iso; break; }
  }

  // Periodo: dos fechas seguidas («del … al …», «… - …», «desde … hasta …») cerca de «periodo»,
  // «consumo» o «facturación»; si no, el primer par de fechas separadas entre 10 y 100 días.
  const pairs = [];
  const flat = st.replace(/\n/g, ' ');
  const ds = datesIn(flat);
  for (let i = 0; i + 1 < ds.length; i++) {
    const gap = flat.slice(ds[i].end, ds[i + 1].i);
    if (!/^\s*(?:-|–|a|al|hasta|y)\s*$/i.test(gap)) continue;
    const span = dayNum(ds[i + 1].iso) - dayNum(ds[i].iso);
    if (span < 5 || span > 400) continue;
    const before = flat.slice(Math.max(0, ds[i].i - 70), ds[i].i);
    pairs.push({ a: ds[i].iso, b: ds[i + 1].iso, span, ctx: /periodo|período|consumo|factura|suministro|del\s*$|desde\s*$/i.test(before) });
  }
  const pick = pairs.find((p) => p.ctx && p.span >= 10 && p.span <= 100) || pairs.find((p) => p.span >= 10 && p.span <= 100) || pairs.find((p) => p.ctx) || pairs[0];
  if (pick) { out.start = pick.a; out.end = pick.b; }
  // «(93 días)», «Días facturados: 30»
  const dm = flat.match(/(\d{1,3})\s*d[ií]as(?!\s*h[áa]biles)/i) || flat.match(/d[ií]as(?:\s+facturados)?\s*:?\s*(\d{1,3})\b/i);
  if (out.start && out.end) {
    const span = dayNum(out.end) - dayNum(out.start);
    const printed = dm ? +dm[1] : null;
    out.days = printed && Math.abs(printed - span) <= 1 ? printed : span + 1;
  } else if (dm) out.days = +dm[1];

  // CUPS de electricidad (los de gas empiezan por ES02)
  const cups = [...text.matchAll(/ES\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\s?[A-Z]{2}(?:\s?\d\s?[FPRCXYZ])?(?![A-Za-z])/g)].map((m) => m[0].replace(/\s/g, ''));
  out.cups = cups.find((c) => !c.startsWith('ES02')) || '';
  // Peaje de acceso
  out.tariff = (text.match(/\b(2\.0\s?TD|3\.0\s?TD|6\.[1-4]\s?TD|2\.0\s?DHS|2\.0\s?DHA|2\.0\s?A|2\.1\s?DHS|2\.1\s?DHA|2\.1\s?A|3\.0\s?A)\b/i)?.[1] ?? '').replace(/\s/g, '').toUpperCase();

  // Potencia contratada (kW): P1 (punta) y P2 (valle). Se descartan precios (€/kW…).
  const KW = '(\\d{1,3}(?:[.,]\\d{1,3})?)\\s*kW(?!h)(?!\\s*\\/)';
  const p1 = st.match(new RegExp(`(?:P1|punta(?:[\\s\\-]*llano)?)\\s*[:=]?\\s*${KW}`, 'i'));
  const p2 = st.match(new RegExp(`(?:P2|valle)\\s*[:=]?\\s*${KW}`, 'i'));
  const pc = st.match(new RegExp(`potencia\\s+contratada[^\\n\\d]{0,40}?${KW}`, 'i')) || st.match(new RegExp(`t[ée]rmino\\s+de\\s+potencia\\s*\\(?\\s*${KW}`, 'i'));
  out.powerP1 = p1 ? kwNum(p1[1]) : pc ? kwNum(pc[1]) : null;
  out.powerP2 = p2 ? kwNum(p2[1]) : out.powerP1;
  if (out.powerP1 > 100 || out.powerP1 <= 0) out.powerP1 = null;
  if (out.powerP2 > 100 || out.powerP2 <= 0) out.powerP2 = out.powerP1;

  // Consumo (kWh). Primero por periodos (punta/llano/valle o P1/P2/P3) en líneas de consumo; si no,
  // el total con etiqueta; si no, la suma de las líneas «N kWh × precio €/kWh» de energía.
  const KWH = '(\\d{1,3}(?:\\.\\d{3})*(?:,\\d{1,3})?|\\d+(?:,\\d{1,3})?)\\s*kWh(?!\\s*\\/)';
  const notKwh = /€\s*\/\s*kWh|lectura|lect\.|contador|anterior|actual|media|promedio|hist[óo]ric|año|mes\b|equivalente|emisi|co2|ahorr/i;
  const per = (re) => {
    // «Consumo en P1: 53 kWh» (Curenergía y otras), aunque la línea lleve también la lectura
    const n = re.match(/P(\d)/)[1];
    const direct = st.match(new RegExp(`consumo\\s+(?:en\\s+)?(?:el\\s+)?(?:periodo\\s+)?P${n}\\b[^\\n€\\d]{0,20}${KWH}`, 'i'));
    if (direct) return kwNum(direct[1]);
    for (const l of sl) {
      if (/lectura/i.test(l)) continue;
      if (notKwh.test(l) && !/consumo/i.test(l)) continue;
      const m = l.match(new RegExp(`(?:${re})[^\\n€]{0,30}?${KWH}`, 'i'));
      if (m && !/€\s*\/\s*kWh/i.test(l.slice(m.index, m.index + m[0].length + 4))) return kwNum(m[1]);
    }
    return null;
  };
  out.kwh.p1 = per('\\bP1\\b|\\bpunta\\b');
  out.kwh.p2 = per('\\bP2\\b|\\bllano\\b');
  out.kwh.p3 = per('\\bP3\\b|\\bvalle\\b');
  const labelled = st.match(new RegExp(`(?:consumo\\s+total|total\\s+consumo|energ[ií]a\\s+consumida|consumo\\s+(?:en\\s+(?:el\\s+)?|del\\s+)?periodo|consumo\\s+facturado|consumo\\s+electricidad|consumo\\s*:\\s*\\w*)[^\\n€\\d]{0,25}${KWH}`, 'i'));
  // Líneas «343 kWh 0,150451 €/kWh» (energía facturada), sin peajes/cargos repetidos ni impuestos
  let billed = 0, billedN = 0;
  const billedVals = [];
  for (const l of sl) {
    if (/impuesto|hidrocarburo|peaje|cargo|gas/i.test(l)) continue;
    for (const m of l.matchAll(new RegExp(`${KWH}\\s*[x×*]?\\s*\\d+,\\d+\\s*€?\\s*\\/\\s*kWh`, 'gi'))) { billed += kwNum(m[1]); billedN++; billedVals.push(kwNum(m[1])); }
  }
  // Peaje y coste de la energía en líneas aparte con los mismos kWh: cuentan una vez
  if (billedN > 1 && billedVals.every((v) => v === billedVals[0])) billed = billedVals[0];
  // Tabla de lecturas «Nº contador · Desde · Lectura · Hasta · Lectura · 64 kWh» (una fila por tramo)
  let table = 0;
  for (const l of sl) {
    const m = l.match(new RegExp(`^\\d{6,}\\s+\\d{2}\\/\\d{2}\\/\\d{4}\\s+\\d+\\s+\\d{2}\\/\\d{2}\\/\\d{4}\\s+\\d+\\s+${KWH}`, 'i'));
    if (m) table += kwNum(m[1]);
  }
  let sumP = ['p1', 'p2', 'p3'].reduce((a, k) => a + (out.kwh[k] || 0), 0);
  out.kwhTotal = labelled ? kwNum(labelled[1]) : sumP || table || (billedN ? round2(billed) : null);
  // Si no cuadran, por las líneas de detalle «P1 (punta): 31 kWh x 0,03 €/kWh»: salen una vez por
  // peajes, otra por cargos… (y otra por cada tramo de precios), así que se divide por las veces que
  // se repite el total.
  if (out.kwhTotal && Math.abs(sumP - out.kwhTotal) > 1.5) {
    const acc = { p1: 0, p2: 0, p3: 0 };
    for (const l of sl) {
      const m = l.match(new RegExp(`^\\s*P([123])\\b[^\\n€]{0,20}?${KWH}\\s*[x×*]`, 'i'));
      if (m) acc[`p${m[1]}`] += kwNum(m[2]);
    }
    const all = acc.p1 + acc.p2 + acc.p3;
    const f = Math.round(all / out.kwhTotal);
    if (f >= 1 && Math.abs(all / f - out.kwhTotal) <= 1.5) { out.kwh = { p1: acc.p1 / f, p2: acc.p2 / f, p3: acc.p3 / f }; sumP = out.kwhTotal; }
  }
  if (sumP && out.kwhTotal && Math.abs(sumP - out.kwhTotal) > 1.5) {
    // Los periodos no suman el total: se fían más del total facturado
    if (billedN && Math.abs(billed - out.kwhTotal) < 1.5) out.kwh = { p1: null, p2: null, p3: null };
  }
  // Autoconsumo: compensación de excedentes
  const sur = st.match(new RegExp(`excedentes[^\\n€]{0,40}?${KWH}`, 'i'));
  out.surplus = sur ? kwNum(sur[1]) : null;

  // Importes
  const R = (re, opt) => amountOf(sl, re, opt);
  out.power = R(/^por\s+potencia|t[ée]rmino\s+(?:de\s+)?potencia|importe\s+(?:por\s+)?potencia|facturaci[óo]n\s+(?:por\s+)?potencia|^potencia(?:\s+contratada)?\b(?!.*kWh)/i, { not: /peaje|cargo|margen/i });
  out.energy = R(/^por\s+energ[ií]a|t[ée]rmino\s+(?:de\s+)?energ[ií]a|energ[ií]a\s+(?:activa|consumida)|importe\s+(?:por\s+)?energ[ií]a|facturaci[óo]n\s+(?:por\s+)?energ[ií]a|^energ[ií]a\b|^consumo(?:\s+(?:de\s+)?electricidad)?\b/i, { not: /peaje|cargo|reactiva|impuesto|excedente|descuento/i });
  // Si la energía va en varias líneas (un precio por tramo de fechas), se suman los importes de cada «N kWh × precio»
  if (out.energy == null) {
    let e = 0, n = 0;
    for (const l of sl) {
      if (/impuesto|hidrocarburo|peaje|cargo|gas|descuento/i.test(l)) continue;
      if (!new RegExp(`${KWH}\\s*[x×*]?\\s*\\d+,\\d+\\s*€?\\s*\\/\\s*kWh`, 'i').test(l)) continue;
      const v = eurosIn(l).at(-1) ?? lastNum(l);
      if (v != null) { e += v; n++; }
    }
    if (n) out.energy = round2(e);
  }
  // Descuentos (siempre restan). «Bono social»: con importe negativo es el descuento del bono; en
  // positivo es su financiación, que pagan todos los consumidores (va a «otros»).
  // La financiación sale en el resumen («Por financiación del bono social») y otra vez en el desglose
  // (a veces en dos tramos de fechas): si está la del resumen, solo cuenta esa.
  let disc = null, bono = null, bonoSummary = null;
  for (const l of sl) {
    const e = eurosIn(l); const v = e.length ? e.at(-1) : lastNum(l);
    if (v == null) continue;
    if (/bono\s+social/i.test(l) && !/descuento/i.test(l)) {
      if (v < 0) disc = round2((disc ?? 0) + v);
      else if (/^por\s+financiaci/i.test(l)) bonoSummary ??= v;
      else bono = round2((bono ?? 0) + v);
      continue;
    }
    if (/descuento|bonificaci[óo]n/i.test(l) && !/sin\s+descuento|base|subtotal|total/i.test(l)) disc = round2((disc ?? 0) - Math.abs(v));
  }
  if (bonoSummary != null) bono = bonoSummary;
  out.discount = disc;
  out.tax = R(/impuesto\s+(?:especial\s+)?(?:sobre\s+(?:la\s+)?)?electricidad|impuesto\s+el[ée]ctrico|\bI\.?E\.?E\.?\b/i);
  out.meter = R(/alquiler|equipos?\s+de\s+medida/i);
  out.other = R(/suplemento\s+territorial|servicios?\s+adicional|mantenimiento|otros\s+conceptos(?!\s+electricidad)/i, { sum: true, not: /bono\s+social|subtotal/i });
  if (bono != null) out.other = round2((out.other ?? 0) + bono);
  const vatLine = sl.find((l) => /\bI\.?V\.?A\.?\b|\bIGIC\b/.test(l) && !/base\s+imponible.*\d+,\d{2}.*\d+,\d{2}/i.test(l) && !/incluido|no\s+incluye/i.test(l));
  const vr = text.match(/(?:\bI\.?V\.?A\.?|IGIC)(?:\s*reducido)?\s*(?:\(\*\))?\s*\(?\s*(\d{1,2}(?:,\d{1,2})?)\s*%/i);
  out.vatRate = vr ? parseAmount(vr[1]) / 100 : null;
  if (vatLine) { const e = eurosIn(vatLine); out.vat = e.length ? e.at(-1) : lastNum(vatLine); }

  // Total de la factura
  out.total = amountOf(lines, /total\s+(?:importe\s+)?(?:a\s+pagar|factura|de\s+la\s+factura)|importe\s+total(?:\s+(?:de\s+la\s+)?factura)?|total\s+importe/i, { not: /productos|servicios|sin\s+iva/i });

  // Factura conjunta: total de electricidad (antes de IVA) + su IVA
  if (out.joint) {
    const base = amountOf(sl, /total\s+electricidad/i);
    const destino = text.match(/importe\s+de\s+electricidad\s+de\s+(?:la|su)\s+factura,?\s*([\d.]+,\d{2})/i);
    if (base != null) {
      const rate = out.vatRate ?? 0.21;
      out.vat = round2(base * rate);
      out.total = round2(base + out.vat);
    }
    if (destino) out.total = parseAmount(destino[1]);
    if (out.vatRate && out.total) out.vat = round2(out.total - out.total / (1 + out.vatRate));
  }
  // Una factura de luz sin consumo ni periodo no es una factura de luz
  if (!out.kwhTotal && !out.start && !out.total) return null;
  return out;
}

// Suma de los conceptos frente al total impreso
function billCheck(b) {
  const parts = [b.power, b.energy, b.discount, b.tax, b.meter, b.other, b.vat];
  const sum = round2(parts.reduce((a, v) => a + (v || 0), 0));
  return { sum, ok: b.total != null && b.power != null && b.energy != null && Math.abs(sum - b.total) <= 0.05 };
}


// ---------- Facturas ----------
// Una factura: periodo (inicio, fin, días), comercializadora, contrato (peaje, potencias, CUPS),
// consumo por periodos (P1 punta, P2 llano, P3 valle) e importes por concepto. El total es el
// impreso; si no lo hay, la suma de los conceptos.
const numOrNull = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const isoOrNull = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v ?? '')) ? String(v) : null);
function normBill(b) {
  const k = b.kwh && typeof b.kwh === 'object' ? b.kwh : {};
  const start = isoOrNull(b.start), end = isoOrNull(b.end);
  let days = Math.round(Number(b.days)) || 0;
  if (start && end && !days) days = Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1;
  return {
    id: safeId(b.id),
    start, end, days: Math.max(1, Math.min(400, days || 30)),
    issued: isoOrNull(b.issued),
    number: String(b.number ?? '').slice(0, 40),
    company: String(b.company ?? '').slice(0, 60),
    tariff: String(b.tariff ?? '').slice(0, 12),
    cups: String(b.cups ?? '').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 22),
    powerP1: numOrNull(b.powerP1), powerP2: numOrNull(b.powerP2),
    kwh: { p1: numOrNull(k.p1), p2: numOrNull(k.p2), p3: numOrNull(k.p3) },
    kwhTotal: numOrNull(b.kwhTotal),
    power: numOrNull(b.power), energy: numOrNull(b.energy), discount: numOrNull(b.discount),
    tax: numOrNull(b.tax), meter: numOrNull(b.meter), other: numOrNull(b.other), vat: numOrNull(b.vat),
    vatRate: numOrNull(b.vatRate), total: numOrNull(b.total), surplus: numOrNull(b.surplus),
    pvpc: !!b.pvpc,   // precio regulado (PVPC), p. ej. Curenergía
    joint: !!b.joint, // factura conjunta de luz y gas: solo la parte de luz
    read: !!b.read,   // leída del PDF (y cuadrada con su total)
    file: safeFile(b.file, 'factura'),
    demo: !!b.demo,
  };
}
// Oferta para el comparador: precios de energía (€/kWh por periodo), de potencia (€/kW·día) y cuota fija.
function normOffer(o) {
  const n = (v) => Math.max(0, Number(v) || 0);
  return { id: safeId(o.id), name: String(o.name || 'Oferta').slice(0, 40), e1: n(o.e1), e2: n(o.e2), e3: n(o.e3), p1: n(o.p1), p2: n(o.p2), fixed: n(o.fixed) };
}

function normData(d) {
  const profiles = Array.isArray(d?.profiles) && d.profiles.length ? d.profiles : [{ name: 'Casa' }];
  return {
    profiles: profiles.map((p, i) => ({
      id: safeId(p.id),
      name: p.name || `Vivienda ${i + 1}`,
      color: safeColor(p.color) || PROFILE_COLORS[i % PROFILE_COLORS.length],
      bills: (p.bills || []).map(normBill),
      offers: (p.offers || []).map(normOffer),
      phones: (p.phones || []).map(normPhone),           // telefonía (phone.js)
      phoneOffers: (p.phoneOffers || []).map(normPhOffer),
    })),
  };
}

let data = normData(load(STORAGE_KEY, null));
let viewId = load(LAST_VIEW_KEY, null);
let screen = 'lock';
let navDir = null;
let navScrollY = 0;
let selYear = new Date().getFullYear();
// ---------- Entornos ----------
let env = load(ENV_KEY, 'energy') === 'phone' ? 'phone' : 'energy';
const isPhone = () => env === 'phone';
const envScreens = () => (isPhone() ? PHONE_SCREENS : SCREENS);
document.documentElement.dataset.env = env;
// Cambia de entorno sin pintar (lo usan las facturas recién guardadas)
function useEnv(next) {
  if (next === env) return;
  env = next;
  save(ENV_KEY, env);
  document.documentElement.dataset.env = env;
  buildTabbar();
}
// Cambia de entorno en el Resumen, con la animación del lado que toque
function switchEnv(next) {
  if (next === env || screen !== 'summary') return;
  useEnv(next);
  track(`/entorno/${next === 'phone' ? 'telefonia' : 'energia'}`);
  session.mark();
  closeMenu();
  navScrollY = window.scrollY;
  navDir = next === 'phone' ? 'forward' : 'back';
  window.scrollTo(0, 0);
  render();
}
const envBar = () => `<div class="env-bar" role="group" aria-label="Entorno">${[['energy', 'Energía', 'bolt'], ['phone', 'Telefonía', 'wifi']].map(([k, l, i]) =>
  `<button type="button" data-env-to="${k}" class="${env === k ? 'on' : ''}" aria-pressed="${env === k}">${icon(i, 17)}<span>${l}</span><i></i></button>`).join('')}</div>`;
const bindEnvBar = (el) => el.querySelectorAll('[data-env-to]').forEach((b) => b.addEventListener('click', () => switchEnv(b.dataset.envTo)));
// Deslizar el Resumen a los lados cambia de entorno (como las cuadrillas de BingAPP). No se activa en los
// bordes (gestos del sistema) ni sobre lo que ya se desliza.
(function swipeEnv() {
  const host = $('view');
  let x0 = 0, y0 = 0, dx = 0, tracking = false, horizontal = null, swipedAt = 0;
  const reset = () => { host.style.transition = ''; host.style.transform = ''; host.style.opacity = ''; };
  host.addEventListener('touchstart', (e) => {
    tracking = false;
    if (screen !== 'summary' || document.querySelector('.sheet-backdrop') || e.touches.length !== 1) return;
    if (e.target.closest('input, textarea, select, .pc-scroll, .year-seg.scrolls')) return;
    const t = e.touches[0];
    if (t.clientX < 24 || t.clientX > innerWidth - 24) return;
    x0 = t.clientX; y0 = t.clientY; dx = 0; horizontal = null; tracking = true;
  }, { passive: true });
  host.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const t = e.touches[0], dy = t.clientY - y0;
    dx = t.clientX - x0;
    if (horizontal === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) horizontal = Math.abs(dx) > Math.abs(dy) * 1.4;
    if (!horizontal) return;
    const free = isPhone() ? dx > 0 : dx < 0; // hacia el lado donde no hay nada, casi no se mueve
    host.style.transition = 'none';
    host.style.transform = `translateX(${dx * (free ? 0.85 : 0.18)}px)`;
    if (free) host.style.opacity = String(1 - Math.min(0.5, Math.abs(dx) / 600));
  }, { passive: true });
  const end = (e) => {
    if (!tracking) return;
    tracking = false;
    reset();
    if (!horizontal) return;
    swipedAt = Date.now();
    if (e.type !== 'touchcancel' && Math.abs(dx) >= 70) switchEnv(dx < 0 ? 'phone' : 'energy');
  };
  host.addEventListener('touchend', end);
  host.addEventListener('touchcancel', end);
  // Al soltar, que no se pulse la tarjeta que había debajo
  host.addEventListener('click', (e) => { if (Date.now() - swipedAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
const openYears = new Set([String(new Date().getFullYear())]);

// ---------- Deshacer ----------
const undoStack = [];
function persist() {
  save(STORAGE_KEY, data);
  markDirty(); // se sube a la nube si la sincronización está activa
}
function trackUndo() {
  undoStack.push(JSON.stringify(data));
  if (undoStack.length > 60) undoStack.shift();
  updateUndoBtn();
}
function updateUndoBtn() {
  $('undo-btn').classList.toggle('dim', !undoStack.length);
}
// Si la factura abierta ya no existe, se vuelve a su lista
function fixDetail() {
  if (screen.startsWith('bill:') && !findBill(screen.slice(5))) screen = 'bills';
  if (screen.startsWith('tbill:') && !findPhone(screen.slice(6))) screen = 'tbills';
}
function undo() {
  if (!undoStack.length) return;
  data = normData(JSON.parse(undoStack.pop()));
  persist();
  updateUndoBtn();
  fixDetail();
  render();
  showToast('Cambio deshecho');
}
// Cambio con posibilidad de deshacer: guarda el estado anterior, aplica y guarda.
function change(fn) {
  trackUndo();
  fn();
  persist();
}

// ---------- Viviendas (perfiles) ----------
const isTotal = () => viewId === TOTAL_ID && data.profiles.length > 1;
const profileById = (id) => data.profiles.find((p) => p.id === id);
const viewProfiles = () => (isTotal() ? data.profiles : [profileById(viewId) ?? data.profiles[0]]);
const currentProfile = () => (isTotal() ? null : viewProfiles()[0]);
const avatarLabel = (p) => esc((p.name.trim()[0] || '?').toUpperCase());
const viewName = () => (isTotal() ? 'Total' : viewProfiles()[0].name);
function validView(id) {
  return id === TOTAL_ID ? data.profiles.length > 1 : !!profileById(id);
}
if (!validView(viewId)) viewId = data.profiles[0].id;

// ---------- Cálculos ----------
const dayNo = (iso) => Math.floor(Date.parse(`${iso}T12:00:00Z`) / 864e5);
const isoOf = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
const billStart = (b) => b.start ?? (b.end ? isoOf(dayNo(b.end) - b.days + 1) : b.issued ? isoOf(dayNo(b.issued) - b.days - 5) : null);
const billEnd = (b) => isoOf(dayNo(billStart(b)) + b.days - 1);
const billYear = (b) => Number(billEnd(b).slice(0, 4));
const billKwh = (b) => b.kwhTotal ?? ((b.kwh.p1 ?? 0) + (b.kwh.p2 ?? 0) + (b.kwh.p3 ?? 0));
const hasPeriods = (b) => b.kwh.p1 != null && (b.kwh.p2 != null || b.kwh.p3 != null);
const conceptSum = (b) => round2([b.power, b.energy, b.discount, b.tax, b.meter, b.other, b.vat].reduce((a, v) => a + (v || 0), 0));
const billTotal = (b) => b.total ?? conceptSum(b);
// Reparto de una factura: energía (con sus descuentos), potencia, impuestos (eléctrico + IVA) y otros
// (alquiler del contador y demás). Lo que no esté desglosado va a «otros».
function billParts(b) {
  const total = billTotal(b);
  const energy = round2((b.energy || 0) + (b.discount || 0));
  const power = b.power || 0;
  const taxes = round2((b.tax || 0) + (b.vat || 0));
  const other = round2(total - energy - power - taxes);
  return { total, kwh: billKwh(b), energy, power, taxes, other, days: b.days,
    p1: b.kwh.p1 || 0, p2: b.kwh.p2 || 0, p3: b.kwh.p3 || 0, withPeriods: hasPeriods(b) ? billKwh(b) : 0 };
}
const PART_KEYS = ['total', 'kwh', 'energy', 'power', 'taxes', 'other', 'days', 'p1', 'p2', 'p3', 'withPeriods'];
const emptyAgg = () => Object.fromEntries(PART_KEYS.map((k) => [k, 0]));
function addAgg(a, x, f = 1) { PART_KEYS.forEach((k) => { a[k] += (x[k] || 0) * f; }); return a; }
function finishAgg(a) {
  PART_KEYS.forEach((k) => { a[k] = k === 'kwh' || k.startsWith('p') || k === 'withPeriods' ? Math.round(a[k] * 10) / 10 : k === 'days' ? Math.round(a[k]) : round2(a[k]); });
  a.price = a.kwh ? a.total / a.kwh : 0;          // € por kWh, todo incluido
  a.energyPrice = a.kwh ? a.energy / a.kwh : 0;   // € por kWh, solo energía
  a.perDay = a.days ? a.total / a.days : 0;
  a.kwhDay = a.days ? a.kwh / a.days : 0;
  return a;
}
const allBills = (profiles = viewProfiles()) => profiles.flatMap((p) => p.bills.map((b) => ({ ...b, owner: p })));
const sortBills = (arr) => [...arr].sort((a, b) => billStart(b).localeCompare(billStart(a)));
// Cada factura se reparte entre los meses que abarca, en proporción a sus días.
function monthMap(bills) {
  const m = new Map();
  for (const b of bills) {
    const parts = billParts(b);
    const s = dayNo(billStart(b));
    const share = new Map();
    for (let d = s; d < s + b.days; d++) { const ym = isoOf(d).slice(0, 7); share.set(ym, (share.get(ym) || 0) + 1); }
    share.forEach((n, ym) => {
      if (!m.has(ym)) m.set(ym, emptyAgg());
      addAgg(m.get(ym), parts, n / b.days);
    });
  }
  m.forEach(finishAgg);
  return m;
}
function yearAgg(year, profiles = viewProfiles()) {
  const a = emptyAgg();
  monthMap(allBills(profiles)).forEach((v, ym) => { if (ym.startsWith(`${year}-`)) addAgg(a, v); });
  return finishAgg(a);
}
const billsOfYear = (year, profiles) => allBills(profiles).filter((b) => billYear(b) === year);
function yearsWithData(profiles = viewProfiles()) {
  if (isPhone()) return [...new Set([...phYears(profiles), new Date().getFullYear()])].sort((a, b) => b - a);
  const ys = new Set([...monthMap(allBills(profiles)).keys()].map((ym) => Number(ym.slice(0, 4))));
  ys.add(new Date().getFullYear());
  return [...ys].sort((a, b) => b - a);
}
function findBill(id) {
  for (const p of data.profiles) {
    const b = p.bills.find((x) => x.id === id);
    if (b) return { b, p };
  }
  return null;
}
const fmtDay = (iso, year = true) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS_SHORT[m - 1]}${year ? ` ${y}` : ''}`; };
const billPeriod = (b) => { const s = billStart(b), e = billEnd(b); return `${fmtDay(s, s.slice(0, 4) !== e.slice(0, 4))} – ${fmtDay(e)}`; };
const billShort = (b) => { const s = billStart(b), e = billEnd(b); const ms = MONTHS_SHORT[Number(s.slice(5, 7)) - 1], me = MONTHS_SHORT[Number(e.slice(5, 7)) - 1]; return ms === me ? ms : `${ms}–${me}`; };
const billTitle = (b) => { const e = billEnd(b); const m = MONTHS[Number(e.slice(5, 7)) - 1]; return `Factura de ${m} ${e.slice(0, 4)}`; };

// Cifras: kWh y precios unitarios
const kwhText = (n, dec = 0) => `${(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: dec, minimumFractionDigits: dec, useGrouping: 'always' })} kWh`;
const priceText = (x, unit = '€/kWh', dec = 4) => (isPrivate() ? MASK : `${(x || 0).toLocaleString(LOCALE, { minimumFractionDigits: dec, maximumFractionDigits: dec })} ${unit}`);
const pctPlain = (x, dec = 0) => `${(x * 100).toLocaleString(LOCALE, { maximumFractionDigits: dec, minimumFractionDigits: dec })} %`;
const deltaPct = (cur, prev) => (prev ? (cur - prev) / prev : null);


// ---------- Face ID / Touch ID ----------
// El sistema usa el sensor que tenga el dispositivo; aquí solo se adapta el texto.
const isIPad = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
const isAndroid = /Android/.test(navigator.userAgent);
const isWindows = /Windows/.test(navigator.userAgent);
const BIO = isIPhone ? 'Face ID' : isAndroid ? 'la huella' : isWindows ? 'Windows Hello' : 'Touch ID';
const BIO_NAME = BIO === 'la huella' ? 'Huella dactilar' : BIO;
let bioAvailable = null;
const securityLevel = () => {
  const s = load(SECURITY_KEY, null);
  return s === 'pin' || s === 'none' ? s : 'bio';
};
const effectiveLevel = () => (securityLevel() === 'bio' && bioAvailable === false ? 'pin' : securityLevel());
const b64 = {
  enc: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))),
  dec: (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0)),
};
const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));

async function biometricsAvailable() {
  return !!(window.PublicKeyCredential &&
    await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
}
async function registerFaceId() {
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: randomBytes(32),
      rp: { name: 'BillCTRL' },
      user: { id: randomBytes(16), name: 'omt-watt', displayName: 'BillCTRL' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000,
    },
  });
  localStorage.setItem(CRED_KEY, b64.enc(cred.rawId));
}
async function verifyFaceId() {
  const id = localStorage.getItem(CRED_KEY);
  await navigator.credentials.get({
    publicKey: {
      challenge: randomBytes(32),
      allowCredentials: [{ type: 'public-key', id: b64.dec(id) }],
      userVerification: 'required',
      timeout: 60000,
    },
  });
}

// ---------- Bloqueo y sesión ----------
const session = {
  mark: () => save(SESSION_KEY, { at: Date.now() }),
  clear: () => { try { localStorage.removeItem(SESSION_KEY); } catch {} },
  get: () => {
    const s = load(SESSION_KEY, null);
    return s && Date.now() - s.at < RELOCK_AFTER_MS ? s : null;
  },
};
let unlocked = false;

function lockApp() {
  closeSheet();
  closeViewer();
  unlocked = false;
  session.clear();
  closeMenu();
  go('lock');
}

async function pinHash(pin, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 200000 }, base, 256);
  return b64.enc(bits);
}

function pinSheet(create, intro = '') {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'sheet-backdrop';
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Código de acceso">
        <h2 class="sheet-title">${create ? 'Crea un código de acceso' : 'Código de acceso'}</h2>
        <p class="muted small">${intro || (create
          ? 'Elige un código numérico de al menos 4 cifras para proteger la app en este dispositivo.'
          : 'Introduce tu código para ver los datos.')}</p>
        <label class="field"><span>Código</span><input class="p1" type="password" inputmode="numeric" autocomplete="${create ? 'new-password' : 'current-password'}" maxlength="32"></label>
        ${create ? '<label class="field"><span>Repite el código</span><input class="p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="32"></label>' : ''}
        <p class="error p-err" role="alert"></p>
        <div class="body-actions">
          <button class="text-btn p-cancel" type="button">Cancelar</button>
          <button class="text-btn done-btn p-ok" type="button">${create ? 'Guardar' : 'Entrar'}</button>
        </div>
      </div>`;
    const q = (sel) => back.querySelector(sel);
    const done = (v) => { back.remove(); resolve(v); };
    q('.p-cancel').addEventListener('click', () => done(false));
    const submit = async () => {
      const pin = q('.p1').value;
      if (pin.length < 4) return void (q('.p-err').textContent = 'Mínimo 4 caracteres.');
      if (create) {
        if (!/^\d{4,12}$/.test(pin)) return void (q('.p-err').textContent = 'Usa solo números (de 4 a 12 cifras).');
        if (pin !== q('.p2').value) return void (q('.p-err').textContent = 'Los códigos no coinciden.');
        const salt = crypto.getRandomValues(new Uint8Array(16));
        save(PIN_KEY, { salt: b64.enc(salt), hash: await pinHash(pin, salt) });
        return done(true);
      }
      const stored = load(PIN_KEY, null);
      if (stored && (await pinHash(pin, b64.dec(stored.salt))) === stored.hash) return done(true);
      q('.p-err').textContent = 'Código incorrecto.';
      q('.p1').select();
    };
    q('.p-ok').addEventListener('click', submit);
    back.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    document.body.append(back);
    q('.p1').focus();
  });
}

async function authenticate(level = effectiveLevel()) {
  if (level === 'none') return true;
  if (level === 'pin' || !(await biometricsAvailable())) return pinSheet(!load(PIN_KEY, null));
  return bioAuth();
}
async function bioAuth() {
  try {
    if (!localStorage.getItem(CRED_KEY)) await registerFaceId();
    else await verifyFaceId();
    return true;
  } catch (err) {
    console.warn(err);
    showToast(err.name === 'NotAllowedError'
      ? `Verificación cancelada. Vuelve a tocar el botón para intentarlo con ${BIO}.`
      : `No se pudo verificar con ${BIO}.`, { warn: true });
    return false;
  }
}
async function unlock() {
  if (!session.get() && !(await authenticate())) return false;
  unlocked = true;
  session.mark();
  syncNow();
  return true;
}

biometricsAvailable().then((v) => {
  bioAvailable = v;
  if (screen === 'lock') render();
}).catch(() => { bioAvailable = false; });

// ---------- Nivel de seguridad (menú ⋯) ----------
const FACE_GLYPH = '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 9.5v3.5h-1M9.5 15.5c1.5 1.2 3.5 1.2 5 0"/>';
const FINGER_GLYPH = '<path d="M7.5 17.5c.8-1.6 1.2-3.4 1.2-5.3a3.3 3.3 0 0 1 6.6 0c0 .9 0 1.8-.2 2.6"/><path d="M5.2 14.8c.3-.9.5-1.8.5-2.8a6.3 6.3 0 0 1 12.2-2.2"/><path d="M12 12.2c0 2.9-.8 5.6-2.2 7.8"/><path d="M14.8 17.2c-.3 1-.7 1.9-1.2 2.8"/><path d="M18.3 13.5c0 1.5-.2 3-.6 4.4"/>';
const LOCK_GLYPH = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
const KEYPAD_GLYPH = [6, 12, 18].flatMap((y) => [6, 12, 18].map((x) => `<circle cx="${x}" cy="${y - 1.5}" r="1.6"/>`)).join('') + '<circle cx="12" cy="22" r="1.6"/>';
const ENTER_GLYPH = '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>';
const SECURITY_OPTS = [
  { key: 'bio', title: () => BIO_NAME, sub: () => (bioAvailable === false ? 'No disponible en este dispositivo' : `Se pide ${BIO} al entrar en la app.`) },
  { key: 'pin', title: () => 'Código numérico', sub: () => 'Un código de 4 a 12 cifras.' },
  { key: 'none', title: () => 'Sin protección', sub: () => 'Se entra con un toque. Quien use este dispositivo podrá ver tus facturas.' },
];
const SECURITY_GLYPH = { bio: () => (isIPhone ? FACE_GLYPH : FINGER_GLYPH), pin: () => KEYPAD_GLYPH, none: () => ENTER_GLYPH };

function openSecuritySheet() {
  const back = newSheet();
  const draw = () => {
    const cur = effectiveLevel();
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Nivel de seguridad">
        <h2 class="sheet-title">Nivel de seguridad</h2>
        <p class="muted small">Cómo se entra en la app en este dispositivo. Para cambiarlo se pide primero el método actual.</p>
        <div class="list sec-list" role="radiogroup">${SECURITY_OPTS.map((o) => `
          <button class="sec-opt ${cur === o.key ? 'on' : ''}" type="button" role="radio" aria-checked="${cur === o.key}" data-level="${o.key}" ${o.key === 'bio' && bioAvailable === false ? 'disabled' : ''}>
            <span class="cat-icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SECURITY_GLYPH[o.key]()}</svg></span>
            <span class="sec-text"><span class="sec-title">${esc(o.title())}</span><span class="muted small">${esc(o.sub())}</span></span>
            <span class="sec-check">${cur === o.key ? icon('check', 18) : ''}</span>
          </button>`).join('')}</div>
        ${cur === 'pin' ? '<button class="link-btn-text sec-change" type="button">Cambiar el código</button>' : ''}
        <div class="body-actions"><span></span><button class="text-btn done-btn s-close" type="button">Listo</button></div>
      </div>`;
    back.querySelectorAll('.sec-opt').forEach((b) => b.addEventListener('click', async () => {
      if (b.dataset.level === effectiveLevel()) return;
      if (await changeSecurity(b.dataset.level)) draw();
    }));
    back.querySelector('.sec-change')?.addEventListener('click', async () => {
      if (await changeSecurity('pin', true)) draw();
    });
    back.querySelector('.s-close').addEventListener('click', closeSheet);
  };
  draw();
}
async function changeSecurity(next, changePin = false) {
  const cur = effectiveLevel();
  if (cur === 'bio' && !(await bioAuth())) return false;
  if (cur === 'pin' && load(PIN_KEY, null) &&
      !(await pinSheet(false, changePin ? 'Introduce el código actual.' : 'Introduce tu código actual para cambiar el nivel de seguridad.'))) return false;
  if (next === 'pin' && !(await pinSheet(true, changePin ? 'Elige el nuevo código (de 4 a 12 cifras).' : 'Elige un código numérico de 4 a 12 cifras para entrar en la app.'))) return false;
  if (next === 'bio' && !(await bioAuth())) return false;
  if (next !== 'pin') { try { localStorage.removeItem(PIN_KEY); } catch {} }
  save(SECURITY_KEY, next);
  session.mark();
  showToast(changePin ? 'Código actualizado'
    : next === 'none' ? 'Seguridad desactivada: se entra con un toque'
    : `Se pedirá ${next === 'pin' ? 'el código' : BIO} al entrar`);
  return true;
}

document.addEventListener('visibilitychange', () => {
  if (!unlocked) {
    if (!document.hidden && sync) syncNow(); // en la pantalla de entrada también se trae lo nuevo
    return;
  }
  if (document.hidden) {
    session.mark(); // hora en que se salió de la app
    if (sync?.dirty) syncNow(); // sube lo pendiente antes de salir
  } else if (session.get() || effectiveLevel() === 'none') {
    session.mark();
    syncNow();
  } else {
    lockApp();
  }
});


// ---------- Navegación ----------
function buildTabbar() {
  const tabs = [{ key: 'summary', label: 'Resumen' }, ...envScreens()];
  $('tabbar').innerHTML = tabs.map((t) =>
    `<button class="tab" data-tab="${t.key}">${icon(t.key, 24)}<span>${t.label}</span></button>`).join('');
  $('tabbar').querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));
}

// Nivel de cada pantalla: Resumen 0, pantallas 1, factura 2. Cada nivel por encima del Resumen tiene
// su entrada en el historial: el gesto de volver del móvil (deslizar desde el borde izquierdo) o el
// botón atrás del navegador sube un nivel, como en PayCTRL.
const navLevel = (s) => (s === 'summary' || s === 'lock' ? 0 : /^t?bill:/.test(s) || screenByKey[s]?.parent ? 2 : 1);
const navParent = (s) => (s.startsWith('bill:') ? 'bills' : s.startsWith('tbill:') ? 'tbills' : screenByKey[s]?.parent ?? 'summary');
let ignorePop = false;
function syncHistory(next) {
  const d = navLevel(next) - navLevel(screen);
  if (d > 0) for (let l = navLevel(screen) + 1; l <= navLevel(next); l++) history.pushState({ watt: l }, '');
  else if (d < 0) {
    const n = Math.min(-d, history.state?.watt ?? 0);
    if (n > 0) { ignorePop = true; history.go(-n); }
  }
}
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; return; }
  if (screen === 'lock' || !unlocked) return;
  const target = history.state?.watt ?? 0;
  if (navLevel(screen) <= target) return;
  let t = screen;
  while (navLevel(t) > target) t = navParent(t);
  closeSheet();
  closeViewer();
  go(t, null, true); // sin animación: el gesto del sistema ya hace la suya
});
history.replaceState({ watt: 0 }, '');

// dir: 'forward' (entra desde la derecha) | 'back' (desde la izquierda) | null (sin animación)
function go(next, dir = null, fromPop = false) {
  if (!fromPop) syncHistory(next);
  // De las facturas (bill:id) no se envía cuál
  if (next !== screen && next !== 'lock') track(`/pantalla/${next.split(':')[0]}`);
  navScrollY = window.scrollY;
  navDir = dir;
  screen = next;
  closeMenu();
  window.scrollTo(0, 0);
  render();
}
function back() {
  go(navParent(screen), 'back');
}
function switchView(id) {
  if (!validView(id) || id === viewId) return;
  viewId = id;
  save(LAST_VIEW_KEY, id);
  session.mark();
  closeMenu();
  if (/^t?bill:/.test(screen)) screen = navParent(screen);
  render();
}

function render() {
  const locked = screen === 'lock' || !unlocked;
  if (locked) screen = 'lock';
  document.body.classList.toggle('locked', locked);
  $('tabbar').hidden = locked;
  $('profilebar').hidden = locked || data.profiles.length < 2;
  if (!$('profilebar').hidden) buildProfileBar();
  $('back-btn').hidden = screen === 'summary';
  const bill = screen.startsWith('bill:') ? findBill(screen.slice(5)) : null;
  const tel = screen.startsWith('tbill:') ? findPhone(screen.slice(6)) : null;
  fixDetail();
  // Arriba va el nombre de la app (como MarketCTRL, SheetCTRL…); el de la pantalla es el título grande
  // al principio de la página
  const pageTitle = locked ? '' : screen === 'summary' ? 'Resumen' : bill || tel ? 'Factura' : screenByKey[screen].label;
  const tabKey = bill ? 'bills' : tel ? 'tbills' : screenByKey[screen]?.parent ?? screen;
  $('tabbar').querySelectorAll('.tab').forEach((b) => b.toggleAttribute('aria-current', b.dataset.tab === tabKey));
  // Si las pestañas no caben (iPad pequeño), la elegida se desplaza a la vista
  const curTab = $('tabbar').querySelector('.tab[aria-current]');
  if (curTab && $('tabbar').scrollWidth > $('tabbar').clientWidth) {
    const bar = $('tabbar');
    const l = curTab.offsetLeft - 8, r = curTab.offsetLeft + curTab.offsetWidth + 8 - bar.clientWidth;
    if (bar.scrollLeft > l) bar.scrollLeft = l; else if (bar.scrollLeft < r) bar.scrollLeft = r;
  }

  const el = locked ? renderLock()
    : screen === 'summary' ? (isPhone() ? renderPhoneSummary() : renderSummary())
    : tel ? renderPhBill(tel.b, tel.p)
    : screen === 'tbills' ? renderPhBills()
    : screen === 'tfee' ? renderPhFee()
    : screen === 'textra' ? renderPhExtras()
    : screen === 'tplan' ? renderPhPlan()
    : screen === 'tcompare' ? renderPhCompare()
    : bill ? renderBill(bill.b, bill.p)
    : screen === 'bills' ? renderBills()
    : screen === 'usage' ? renderUsage()
    : screen === 'price' ? renderPrice()
    : screen === 'compare' ? renderCompare()
    : screen === 'help' ? renderHelp()
    : renderDocuments();
  // La vivienda va arriba junto al logo (como la planta en Up to 40 %); el Resumen no lleva título
  $('home-name').textContent = locked ? '' : viewName();
  if (!locked && screen !== 'summary') {
    const head = document.createElement('header');
    head.className = 'page-head';
    head.innerHTML = `<h1 class="page-title">${esc(pageTitle)}</h1>`;
    el.prepend(head);
  }
  const dir = navDir;
  navDir = null;
  swapView(el, locked ? null : dir);
  scheduleFade();
}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function swapView(el, dir) {
  const view = $('view');
  view.querySelectorAll('.page-old').forEach((p) => p.remove());
  const old = view.firstElementChild;
  if (!dir || !old || reduceMotion.matches) {
    view.replaceChildren(el);
    return;
  }
  old.classList.add('page-old');
  old.style.top = `${-navScrollY}px`;
  view.append(el);
  const dx = dir === 'forward' ? 1 : -1;
  const timing = { duration: 340, easing: 'cubic-bezier(.22,.8,.24,1)' };
  const out = old.animate([
    { transform: 'translateX(0)', opacity: 1 },
    { transform: `translateX(${-dx * 35}%)`, opacity: 0 },
  ], timing);
  el.animate([
    { transform: `translateX(${dx * 100}%)`, opacity: 0.4 },
    { transform: 'translateX(0)', opacity: 1 },
  ], timing);
  out.onfinish = () => old.remove();
}

// ---------- Instrucciones de uso ----------
// Textos fijos (sin datos de usuario). Cada apartado se abre y se cierra tocándolo.
const HELP = [
  { icon: 'lock', title: 'Primeros pasos', items: [
    '<b>Instálala en el móvil</b> para abrirla como una app más: en el iPhone o iPad, desde Safari, botón Compartir › <b>Añadir a pantalla de inicio</b>; en Android, desde Chrome, menú de los tres puntos › <b>Instalar aplicación</b>. En el ordenador funciona en el navegador.',
    'Al abrirla se entra con <b>Face ID</b> (o Touch ID, huella o Windows Hello), con un <b>código</b> o sin protección, según lo elegido en <b>⋯ › Ajustes › Nivel de seguridad</b>.',
    'Las facturas y sus PDF se guardan <b>en el dispositivo</b>. Para tenerlos en varios (móvil, iPad, ordenador) activa la sincronización en la nube.',
    'La flecha de arriba a la izquierda, o <b>deslizar desde el borde izquierdo</b>, vuelve atrás. La flecha curva <b>deshace</b> el último cambio.',
    'El <b>selector de año</b> cambia el año de todas las pantallas; se desliza para ver los anteriores.',
  ] },
  { icon: 'swap', title: 'Energía y Telefonía', items: [
    'La app tiene dos entornos: <b>Energía</b> (luz) y <b>Telefonía</b> (internet, móviles y televisión). En el Resumen se cambia <b>deslizando la pantalla a los lados</b> o tocando su nombre arriba. Cada uno tiene su color y sus pantallas.',
    'Al tocar la tarjeta de Telefonía se ve también <b>Toda la casa</b>: lo que cuestan los dos al mes, cuando hay facturas de ambos en ese año.',
    'Al subir facturas da igual en cuál estés: la app reconoce de qué es cada PDF y lo guarda en su sitio.',
  ] },
  { icon: 'users', title: 'Viviendas', items: [
    'Cada <b>vivienda</b> (o suministro) tiene sus facturas. «Total» suma todas.',
    'Se añaden, renombran y eliminan en <b>⋯ › Ajustes › Administrar viviendas</b>. Con dos o más aparece abajo la barra para cambiar de una a otra.',
    'Al subir una factura de luz con el mismo <b>CUPS</b> (el código del punto de suministro) que otra ya guardada, va sola a su vivienda.',
  ] },
  { icon: 'upload', title: 'Subir facturas', items: [
    'En <b>Facturas › Subir facturas</b> (o el botón del Resumen) se eligen uno o varios PDF y se leen solos: periodo, días, comercializadora, peaje, potencia contratada, CUPS, consumo por periodos (punta, llano y valle) e importes de potencia, energía, descuentos, impuesto eléctrico, alquiler del contador, IVA y total.',
    'La app comprueba que los conceptos suman el total impreso. Si cuadra se guarda directamente; si no (o falta algún dato), se abre para que lo revises con el PDF.',
    'En las facturas conjuntas de <b>luz y gas</b> se toma solo la parte de la luz, con su parte del IVA.',
    'Con <b>Revisar una carpeta</b> se elige una carpeta entera (en el iPhone, desde Archivos) y entran solo las facturas que falten.',
    'Las <b>fotos</b> no se leen: la factura se mete a mano y la imagen queda adjunta. Si subes una factura que ya tienes (mismo periodo o mismo número), no se duplica.',
  ] },
  { icon: 'summary', title: 'Resumen de Energía', items: [
    'El <b>gasto en luz</b> del año y cuatro cuadros: consumo, precio medio por kWh (todo incluido), gasto al día y consumo al día. Debajo, a qué se va el dinero: energía, potencia, impuestos y otros.',
    'Las facturas que abarcan dos meses (o dos años) se reparten entre ellos en proporción a sus días.',
  ] },
  { icon: 'usage', title: 'Consumo', items: [
    'Los kWh de cada mes del año con el mismo mes del año anterior al lado, la media diaria y el reparto entre <b>punta, llano y valle</b> (peaje 2.0TD).',
    'Punta: laborables de 10 a 14 y de 18 a 22 h. Llano: laborables de 8 a 10, de 14 a 18 y de 22 a 24 h. Valle: de 0 a 8 h y fines de semana y festivos todo el día. Cuanto más consumo en valle, mejor para las tarifas con precios por periodos.',
  ] },
  { icon: 'price', title: 'Precio', items: [
    'El <b>precio medio</b> es lo que pagas por cada kWh con todo incluido (potencia, impuestos, alquiler). El <b>precio de la energía</b> es solo el término de energía (con sus descuentos) entre los kWh.',
    'El gráfico muestra los dos factura a factura; la tabla, cada año con su variación.',
  ] },
  { icon: 'compare', title: 'Comparar ofertas', items: [
    'Escribe los precios de otra oferta (energía por periodo en €/kWh, potencia en €/kW·día y, si la tiene, una cuota fija al mes) y la app calcula <b>cuánto habrías pagado</b> con ella en tus facturas de los últimos 12 meses, con tus consumos y potencias reales.',
    'Usa los mismos impuestos que llevaba cada factura (el IVA y el impuesto eléctrico cambiaron entre 2021 y 2024) y su alquiler del contador, para que la comparación sea justa.',
    'Las ofertas se guardan y se ordenan de la más barata a la más cara. Toca una para editarla.',
  ] },
  { icon: 'wifi', title: 'Telefonía', items: [
    'Las facturas de <b>Movistar</b> se leen enteras: cuota, televisión, dispositivos, descuentos, extras por línea, servicios contratados y fechas de los dispositivos. De otras compañías se leen el total y las fechas, y se revisan antes de guardar.',
    'La <b>cuota</b> es el total sin los <b>extras</b> (llamadas, datos o mensajes que se cobran aparte). Cada factura cuenta en el mes en que se emite.',
    '<b>Evolución</b> muestra la factura mes a mes y los cambios de cuota con su motivo. <b>Extras</b>, qué línea gastó de más y en qué. <b>Mi contrato</b>, lo que incluye y hasta cuándo llegan los dispositivos.',
    'En <b>Comparar</b> se escribe la cuota de otra oferta, con su promoción y su alta, y se ve la diferencia en el primer año.',
  ] },
  { icon: 'documents', title: 'Documentos', items: [
    'En <b>⋯ › Documentos</b> están todos los PDF de tus facturas.',
    'El visor se amplía con <b>dos dedos</b>, con <b>doble toque</b> o con los botones − / +.',
  ] },
  { icon: 'cloud', title: 'Nube y copias', items: [
    '<b>⋯ › Nube y copias › Sincronización en la nube</b>: con un usuario y una contraseña, tus datos y los PDF se guardan cifrados y se mantienen iguales en todos tus dispositivos. Para crear la cuenta hace falta la clave de registro. Si olvidas la contraseña, los datos de la nube no se pueden recuperar.',
    '<b>⋯ › Nube y copias › Facturas automáticas</b>: con la nube activada, el programa <b>InboxCTRL</b> de tu Mac vigila la carpeta donde guardas las facturas y manda aquí las nuevas, cifradas. Con los avisos activados llega una notificación, y al abrir la app la factura se lee y se guarda sola. El Mac tiene que estar encendido; si no, llega cuando lo enciendas.',
    '<b>⋯ › Nube y copias › Importar/exportar copia</b>: guarda todos los datos, documentos incluidos, en un archivo.',
    '<b>⋯ › Ajustes › Opciones de visualización</b>: modo oscuro, claro o automático y el fondo.',
  ] },
  { icon: 'shield', title: 'Seguridad y privacidad', items: [
    'En <b>⋯ › Ajustes › Nivel de seguridad</b> se elige, en cada dispositivo, entrar con Face ID (o la biometría que tenga), con un código o sin protección.',
    'Los PDF se leen <b>en el propio dispositivo</b>: no se envían a ningún servidor. Con la nube, los datos se cifran antes de subirse.',
  ] },
];
const helpOpen = new Set();
function renderHelp() {
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact">
      <p class="label">Instrucciones de uso</p>
      <p class="muted small">Toca cada apartado para ver cómo funciona.</p>
    </section>
    <section class="group help-list">
      ${HELP.map((h, i) => `
      <details class="help-sec" data-h="${i}" ${helpOpen.has(i) ? 'open' : ''}>
        <summary><span class="cat-icon">${icon(h.icon, 20)}</span><b>${h.title}</b><span class="help-chev">${icon('plus', 18)}</span></summary>
        <ul>${h.items.map((t) => `<li>${t}</li>`).join('')}</ul>
      </details>`).join('')}
    </section>`;
  el.querySelectorAll('.help-sec').forEach((d) => d.addEventListener('toggle', () => {
    const i = Number(d.dataset.h);
    if (d.open) helpOpen.add(i); else helpOpen.delete(i);
  }));
  return el;
}

// ---------- Menú ⋯ ----------
// Por temas: cada bloque (con `items`) despliega sus opciones debajo; solo hay uno abierto a la vez.
// Documentos y Bloquear van sueltos, a un toque.
const MENU = [
  { label: 'Documentos', icon: 'documents', run: () => go('documents', screen === 'documents' ? null : 'forward') },
  { label: 'Ajustes', icon: 'gear', items: [
    { label: 'Administrar viviendas', run: () => openProfilesSheet() },
    { label: 'Opciones de visualización', run: () => openDisplaySheet() },
    { label: 'Nivel de seguridad', run: () => openSecuritySheet() },
  ] },
  { label: 'Nube y copias', icon: 'cloud', items: [
    { label: 'Sincronización en la nube', run: () => openSyncSheet() },
    { label: 'Facturas automáticas', run: () => openAutoSheet() },
    { label: 'Importar/exportar copia', run: () => openBackupSheet() },
  ] },
  { label: 'Ayuda', icon: 'help', items: [
    { label: 'Instrucciones de uso', run: () => go('help', screen === 'help' ? null : 'forward') },
    { label: 'Información', run: () => openInfoSheet() },
  ] },
  { label: 'Bloquear', icon: 'lock', run: () => lockApp() },
];

// ---------- Logo ----------
// Logo de BillCTRL (by OmT Finance): un recibo blanco con un rayo sobre un cuadrado redondeado con degradado ámbar, coral e índigo (energía y
// telefonía). En la entrada el cuadrado aparece, el recibo se dibuja y un brillo lo recorre (clases lg-*, animadas solo dentro de .lockscreen).
// Cada logo lleva identificadores propios: si se repiten, uno oculto (el de la barra durante la entrada) deja al otro sin color
let logoN = 0;
function logoSVG(size = 132) {
  const n = ++logoN;
  return `
    <svg class="logo-mark" viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <defs>
        <linearGradient id="lg-bg-${n}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f59e0b"/><stop offset=".48" stop-color="#ef5b6b"/><stop offset="1" stop-color="#4f46e5"/>
        </linearGradient>
        <linearGradient id="lg-gloss-${n}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="lg-sh-${n}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="lg-clip-${n}"><rect x="0" y="0" width="120" height="120" rx="26.9"/></clipPath>
      </defs>
      <g class="lg-tile">
        <rect x="0" y="0" width="120" height="120" rx="26.9" fill="url(#lg-bg-${n})"/>
        <rect x="0" y="0" width="120" height="120" rx="26.9" fill="url(#lg-gloss-${n})"/>
      </g>
      <g clip-path="url(#lg-clip-${n})"><rect class="lg-shine" x="-50" y="-10" width="34" height="140" fill="url(#lg-sh-${n})"/></g>
      <path class="lg-doc" pathLength="1" d="M33 23 H87 V97 L78 89 L69 97 L60 89 L51 97 L42 89 L33 97 Z" stroke="#fff" stroke-width="7"/>
      <path class="lg-fold" pathLength="1" d="M64 35 L48 58 H59 L56 77 L72 54 H61 Z" fill="#fff" stroke="#fff" stroke-width="3"/>
    </svg>`;
}

// Icono de la app en la barra de arriba (junto al nombre)
document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = logoSVG(Number(el.dataset.logo)); });

// Menú desplegable junto a `anchor`; los bloques (con `items`) se abren y cierran tocándolos
function openPopover(anchor, items) {
  const menu = $('menu');
  menu.innerHTML = items.map((m, i) => m.items ? `
    <button class="menu-item menu-group" role="menuitem" aria-expanded="false" data-g="${i}">${icon(m.icon, 20)}<span>${m.label}</span><i class="menu-chev">${icon('chevron', 16)}</i></button>
    <div class="menu-sub" role="group" aria-label="${m.label}" inert><div>
      ${m.items.map((x, j) => `<button class="menu-item" role="menuitem" data-i="${i}" data-j="${j}"><span>${x.label}</span></button>`).join('')}
    </div></div>` :
    `<button class="menu-item ${m.danger ? 'danger' : ''}" role="menuitem" data-i="${i}">${icon(m.icon, 20)}<span>${m.label}</span></button>`).join('');
  const groups = [...menu.querySelectorAll('.menu-group')];
  groups.forEach((g) => g.addEventListener('click', () => {
    const open = g.getAttribute('aria-expanded') !== 'true';
    groups.forEach((x) => {
      const on = x === g && open;
      x.setAttribute('aria-expanded', String(on));
      x.nextElementSibling.inert = !on;
    });
  }));
  menu.querySelectorAll('.menu-item[data-i]').forEach((b) => b.addEventListener('click', () => {
    const m = items[b.dataset.i];
    const it = b.dataset.j === undefined ? m : m.items[b.dataset.j];
    closeMenu();
    trackLabel(it.label);
    it.run();
  }));
  const r = anchor.getBoundingClientRect();
  menu.style.top = `${r.bottom + 6}px`;
  menu.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
  menu.style.maxHeight = `${Math.max(160, window.innerHeight - r.bottom - 18)}px`;
  menu.hidden = false;
  menu.scrollTop = 0;
}
function openMenu() {
  openPopover($('menu-btn'), MENU);
  $('menu-btn').setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  $('menu').hidden = true;
  $('menu-btn').setAttribute('aria-expanded', 'false');
}

// Sin nivel de seguridad, al abrir la app no hay botón: el logo se ve un instante y se pasa sola al
// Resumen con la transición de cristal de las otras apps de OmT (ChatCTRL, TaskCTRL…). Con Face ID o
// código, o tras «Bloquear», se entra con el botón como siempre.
// La transición empieza cuando el icono aparece y el brillo lo recorre una vez (≈1,9 s).
// Si se cambian los tiempos de .lg-shine en styles.css, hay que cambiarlos aquí también.
const SHINE_DELAY_MS = 950, SHINE_CYCLE_MS = 2400;
const SPLASH_HOLD_MS = SHINE_DELAY_MS + SHINE_CYCLE_MS * 0.41 + 100;
const SPLASH_OUT_MS = 700;
let autoEntry = true; // solo al abrir la app
async function autoEnter() {
  autoEntry = false;
  if (screen !== 'lock' || effectiveLevel() !== 'none') return void render();
  // La pantalla de inicio pasa a una capa fija y se disuelve en cristal sobre el Resumen
  const veil = document.createElement('div');
  veil.className = 'splash-veil';
  const lock = $('view').querySelector('.lockscreen');
  if (lock) veil.append(lock.cloneNode(true));
  document.body.append(veil);
  if (!(await unlock())) { veil.remove(); return void render(); }
  go('summary');
  document.body.classList.add('entering');
  setTimeout(() => {
    veil.remove();
    document.body.classList.remove('entering');
    setTimeout(maybeShowInstallHint, 350);
  }, SPLASH_OUT_MS);
}

function renderLock() {
  const el = document.createElement('div');
  const level = effectiveLevel();
  const auto = autoEntry && level === 'none';
  el.className = auto ? 'lockscreen auto' : 'lockscreen';
  const glyph = level === 'none' ? ENTER_GLYPH
    : level === 'pin' ? KEYPAD_GLYPH
    : isIPhone ? FACE_GLYPH : (isAndroid || isIPad || !isWindows) ? FINGER_GLYPH : LOCK_GLYPH;
  const label = level === 'none' ? 'Entrar' : level === 'pin' ? 'Entrar con código' : `Entrar con ${BIO}`;
  el.innerHTML = `
    <div class="ls-top">
      ${logoSVG()}
      <div class="brand-mark"><span class="bm-omt">Bill<b>CTRL</b></span><span class="bm-by">by OmT Finance</span></div>
    </div>
    ${auto ? '' : `
    <div class="ls-bottom">
      <button class="ls-unlock" type="button" aria-label="${esc(label)}">
        <svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph}</svg>
      </button>
      <p class="ls-label">${esc(label)}</p>
    </div>
    `}
    <p class="ls-version">Versión ${APP_VERSION}</p>`;
  const btn = el.querySelector('.ls-unlock');
  btn?.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      if (await unlock()) {
        go('summary');
        setTimeout(maybeShowInstallHint, 350);
      }
    } finally {
      btn.disabled = false;
    }
  });
  return el;
}

// ---------- Aviso: añadir a la pantalla de inicio (solo móvil y tablet) ----------
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installHintShown = false;
const HINT_ICONS = {
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
  more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
  add: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const hintIcon = (name) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINT_ICONS[name]}</svg>`;

function maybeShowInstallHint() {
  const isIOS = isIPhone || isIPad;
  if (installHintShown || !(isIOS || isAndroid) || isStandalone()) return;
  if (load(INSTALL_HINT_KEY, null) === 'off') return;
  installHintShown = true;
  const steps = isIOS
    ? [
        ['share', 'Pulsa el botón <b>Compartir</b> de Safari (abajo en el iPhone, arriba en el iPad).'],
        ['add', 'Desliza hacia abajo y elige <b>Añadir a pantalla de inicio</b>.'],
        ['check', 'Pulsa <b>Añadir</b>. El icono de BillCTRL aparecerá junto a tus apps.'],
      ]
    : [
        ['more', 'Pulsa el menú <b>⋮</b> de Chrome, arriba a la derecha.'],
        ['add', 'Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'],
        ['check', 'Confirma con <b>Instalar</b>. El icono de BillCTRL aparecerá junto a tus apps.'],
      ];
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop blur center';
  back.innerHTML = `
    <div class="sheet install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <span class="install-logo">${logoSVG(56)}</span>
      <h2 class="sheet-title" id="install-title">Añade BillCTRL a tu pantalla de inicio</h2>
      <p class="muted small">Así la abrirás como una app más, a pantalla completa y con un solo toque.</p>
      <ol class="install-steps">
        ${steps.map(([ic, text]) => `<li><span class="step-icon">${hintIcon(ic)}</span><span>${text}</span></li>`).join('')}
      </ol>
      <div class="install-footer">
        <label class="no-more"><input type="checkbox" id="install-no-more" /> No mostrar más</label>
        <button class="text-btn done-btn" type="button" id="install-ok">Aceptar</button>
      </div>
    </div>`;
  document.body.append(back);
  back.querySelector('#install-ok').addEventListener('click', () => {
    if (back.querySelector('#install-no-more').checked) save(INSTALL_HINT_KEY, 'off');
    closeSheet();
  });
}

// ---------- Barra de perfiles (abajo; aparece con dos o más personas) ----------
function buildProfileBar() {
  const chips = [
    ...data.profiles.map((p) => ({ id: p.id, name: p.name, color: p.color, label: avatarLabel(p) })),
    { id: TOTAL_ID, name: 'Total', color: null, label: icon('users', 15) },
  ];
  const bar = $('profilebar');
  bar.innerHTML = chips.map((ch) => `
    <button class="pchip ${ch.id === viewId ? 'on' : ''}" type="button" data-view="${ch.id}" aria-pressed="${ch.id === viewId}">
      <span class="pchip-av ${ch.color ? '' : 'total'}" ${ch.color ? `style="background:${ch.color}"` : ''}>${ch.label}</span>
      <span class="pchip-name">${esc(ch.name)}</span>
    </button>`).join('');
  bar.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
}

// ---------- Ventanas (sheets) ----------
function newSheet() {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop';
  document.body.append(back);
  back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
  return back;
}
function closeSheet() {
  document.querySelector('.sheet-backdrop')?.remove();
}
function confirmSheet(title, text, okLabel = 'Eliminar') {
  return new Promise((resolve) => {
    const back = newSheet();
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <h2 class="sheet-title">${esc(title)}</h2>
        <p class="muted small">${text}</p>
        <div class="body-actions">
          <button class="text-btn c-no" type="button">Cancelar</button>
          <button class="text-btn done-btn c-yes" type="button">${esc(okLabel)}</button>
        </div>
      </div>`;
    back.querySelector('.c-no').addEventListener('click', () => { closeSheet(); resolve(false); });
    back.querySelector('.c-yes').addEventListener('click', () => { closeSheet(); resolve(true); });
  });
}

// ---------- Administrar perfiles ----------
function openProfilesSheet() {
  const back = newSheet();
  const draw = () => {
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Administrar viviendas">
        <h2 class="sheet-title">Administrar viviendas</h2>
        <p class="muted small">Una vivienda (o suministro) por perfil, cada una con sus facturas. Con dos o más aparece abajo la barra para cambiar y el «Total».</p>
        <div class="list adm-list">${data.profiles.map((p) => `
          <div class="adm-row" data-p="${p.id}">
            <span class="avatar small-avatar" style="background:${p.color}">${avatarLabel(p)}</span>
            <span class="adm-name">${esc(p.name)}<small class="muted">${p.bills.length} ${p.bills.length === 1 ? 'factura' : 'facturas'}</small></span>
            <button class="mini-icon" data-act="rename" type="button" aria-label="Cambiar nombre">${icon('pencil', 16)}</button>
            <button class="mini-icon" data-act="delete" type="button" aria-label="Eliminar" ${data.profiles.length < 2 ? 'disabled' : ''}>${icon('trash', 16)}</button>
          </div>`).join('')}
        </div>
        <button class="add-btn adm-add" type="button">${icon('plus', 18)} Añadir vivienda</button>
        <div class="body-actions"><span></span><button class="text-btn done-btn adm-close" type="button">Listo</button></div>
      </div>`;
    back.querySelectorAll('[data-p]').forEach((row) => {
      const p = profileById(row.dataset.p);
      row.querySelector('[data-act="rename"]').addEventListener('click', () => {
        const name = prompt('Nombre de la vivienda', p.name)?.trim();
        if (!name) return;
        change(() => { p.name = name; });
        render(); draw();
      });
      row.querySelector('[data-act="delete"]').addEventListener('click', async () => {
        if (!(await confirmSheet('Eliminar vivienda', `Se borrarán «${esc(p.name)}» y sus ${p.bills.length} facturas. Se puede deshacer.`))) return openProfilesSheet();
        change(() => { data.profiles = data.profiles.filter((x) => x !== p); });
        if (!validView(viewId)) viewId = data.profiles[0].id;
        render(); openProfilesSheet();
      });
    });
    back.querySelector('.adm-add').addEventListener('click', () => {
      const name = prompt('Nombre de la vivienda')?.trim();
      if (!name) return;
      change(() => { data.profiles.push(normData({ profiles: [{ name, color: PROFILE_COLORS[data.profiles.length % PROFILE_COLORS.length] }] }).profiles[0]); });
      render(); draw();
    });
    back.querySelector('.adm-close').addEventListener('click', closeSheet);
  };
  draw();
}

const openFolds = new Set();
function foldGroup(key, title, total, inner) {
  const open = openFolds.has(key);
  return `
    <section class="group fold ${open ? 'open' : ''}" data-fold="${key}">
      <h2><button class="fold-head" type="button" aria-expanded="${open}"><span class="fold-title">${title}</span><span class="fold-amt">${total}</span><span class="sh-chev">${icon('down', 16)}</span></button></h2>
      <div class="fold-body" ${open ? '' : 'hidden'}>${inner}</div>
    </section>`;
}
function bindFolds(el) {
  el.querySelectorAll('[data-fold]').forEach((sec) => sec.querySelector('.fold-head').addEventListener('click', () => {
    const k = sec.dataset.fold;
    if (openFolds.has(k)) openFolds.delete(k);
    else openFolds.add(k);
    const open = openFolds.has(k);
    sec.classList.toggle('open', open);
    sec.querySelector('.fold-head').setAttribute('aria-expanded', String(open));
    sec.querySelector('.fold-body').hidden = !open;
  }));
}

// ---------- Visor del documento ----------
let viewerUrl = null, viewerTask = null;
// ref: { id, name, type } del archivo; title: lo que se ve arriba del visor.
async function openFile(ref, title) {
  let blob = null;
  try { blob = await files.get(ref.id); } catch {}
  if (!blob) return showToast('El archivo no está en este dispositivo.', { warn: true });
  closeViewer();
  viewerUrl = URL.createObjectURL(blob);
  const isImg = (ref.type || blob.type).startsWith('image/');
  const v = document.createElement('div');
  v.className = 'sheet-backdrop doc-viewer';
  v.innerHTML = `
    <div class="sheet doc-sheet" role="dialog" aria-modal="true" aria-label="${esc(ref.name)}">
      <div class="doc-head">
        <h2 class="sheet-title">${esc(title)}</h2>
        <div class="doc-zoom-ctl" role="group" aria-label="Zoom">
          <button class="icon-btn z-out" type="button" aria-label="Reducir">−</button>
          <span class="z-val">100 %</span>
          <button class="icon-btn z-in" type="button" aria-label="Ampliar">+</button>
        </div>
        <button class="icon-btn doc-close" type="button" aria-label="Cerrar">${icon('plus', 20).replace('M12 5v14M5 12h14', 'M6 6l12 12M18 6L6 18')}</button>
      </div>
      <div class="doc-body"><div class="doc-zoom">${isImg ? `<img src="${viewerUrl}" alt="${esc(ref.name)}">` : '<p class="muted small doc-loading">Cargando…</p>'}</div></div>
      <div class="body-actions">
        <a class="text-btn" href="${viewerUrl}" download="${esc(ref.name)}">Descargar</a>
        <a class="text-btn done-btn" href="${viewerUrl}" target="_blank" rel="noopener">Abrir</a>
      </div>
    </div>`;
  v.addEventListener('click', (e) => { if (e.target === v) closeViewer(); });
  v.querySelector('.doc-close').addEventListener('click', closeViewer);
  document.body.append(v);
  const box = v.querySelector('.doc-body');
  const inner = v.querySelector('.doc-zoom');
  const pdfView = isImg ? null : renderPdfPages(blob, box, inner);
  setupDocZoom(v, box, inner, (z) => pdfView?.then((pv) => pv?.render(z)));
}
// Zoom del visor: pellizco con dos dedos (centrado donde se pellizca), doble toque o doble clic
// (100 % ↔ 250 %) y botones − / +. Al terminar, el PDF se vuelve a dibujar a más resolución.
function setupDocZoom(v, box, inner, onSettle) {
  const MIN = 1, MAX = 5;
  let z = 1, settle = 0;
  const label = v.querySelector('.z-val');
  const apply = (nz, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
    nz = Math.min(MAX, Math.max(MIN, nz));
    if (Math.abs(nz - z) < 0.001) return;
    const ox = box.scrollLeft + cx, oy = box.scrollTop + cy; // punto del documento bajo el dedo
    const k = nz / z;
    z = nz;
    inner.style.width = `${z * 100}%`;
    box.scrollLeft = ox * k - cx;
    box.scrollTop = oy * k - cy;
    label.textContent = `${Math.round(z * 100)} %`;
    clearTimeout(settle);
    settle = setTimeout(() => onSettle(z), 250);
  };
  const local = (x, y) => { const r = box.getBoundingClientRect(); return [x - r.left, y - r.top]; };
  v.querySelector('.z-in').addEventListener('click', () => apply(z + 0.5));
  v.querySelector('.z-out').addEventListener('click', () => apply(z - 0.5));
  box.addEventListener('dblclick', (e) => apply(z > 1 ? 1 : 2.5, ...local(e.clientX, e.clientY)));
  let pinch = null, lastTap = 0, moved = false;
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const mid = (t) => local((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
  box.addEventListener('touchstart', (e) => {
    moved = false;
    if (e.touches.length === 2) pinch = { d: dist(e.touches), z };
  }, { passive: true });
  box.addEventListener('touchmove', (e) => {
    moved = true;
    if (e.touches.length !== 2 || !pinch) return;
    e.preventDefault();
    apply(pinch.z * dist(e.touches) / pinch.d, ...mid(e.touches));
  }, { passive: false });
  box.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) pinch = null;
    if (e.touches.length || e.changedTouches.length !== 1 || moved) return;
    const now = Date.now();
    if (now - lastTap < 300) {
      e.preventDefault();
      const t = e.changedTouches[0];
      apply(z > 1 ? 1 : 2.5, ...local(t.clientX, t.clientY));
      lastTap = 0;
    } else lastTap = now;
  });
}
// El PDF se dibuja con pdf.js en lienzos, página a página: se ve igual en cualquier navegador
// (Safari en iPhone no muestra bien los PDF dentro de la página, y la CSP bloquea su visor).
async function renderPdfPages(blob, box, inner) {
  try {
    const lib = await loadPdfJs();
    const task = lib.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false });
    if (!box.isConnected) return void task.destroy();
    viewerTask = task; // se cierra con el visor
    const pdf = await task.promise;
    inner.replaceChildren();
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const canvas = document.createElement('canvas');
      canvas.className = 'doc-page';
      canvas.setAttribute('aria-label', `Página ${n} de ${pdf.numPages}`);
      inner.append(canvas);
      pages.push({ page, canvas });
    }
    let gen = 0;
    // Dibuja todas las páginas al ancho visible × zoom (con un tope de píxeles por memoria)
    const render = async (z = 1) => {
      const my = ++gen;
      const width = (box.clientWidth || 320) * z;
      for (const { page, canvas } of pages) {
        if (my !== gen || !box.isConnected) return;
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min((width / base.width) * ratio, 4096 / base.width);
        const vp = page.getViewport({ scale });
        const off = document.createElement('canvas'); // se dibuja aparte y se copia: sin parpadeo
        off.width = Math.floor(vp.width);
        off.height = Math.floor(vp.height);
        await page.render({ canvasContext: off.getContext('2d'), viewport: vp }).promise;
        if (my !== gen) return;
        canvas.width = off.width;
        canvas.height = off.height;
        canvas.getContext('2d').drawImage(off, 0, 0);
      }
    };
    await render(1);
    return { render };
  } catch (e) {
    console.warn(e);
    inner.innerHTML = '<p class="muted small doc-loading">No se ha podido mostrar el PDF. Usa «Abrir» o «Descargar».</p>';
    return null;
  }
}
function closeViewer() {
  document.querySelector('.doc-viewer')?.remove();
  if (viewerUrl) URL.revokeObjectURL(viewerUrl);
  viewerUrl = null;
  viewerTask?.destroy().catch(() => {});
  viewerTask = null;
}

// ---------- Selector de año ----------
// Todos los años con datos, del más antiguo (izquierda) al más reciente (derecha). Caben 4 a la
// vista; la barra se desliza para ver los anteriores y se abre colocada en el año elegido.
function yearSelector() {
  const ys = yearsWithData().sort((a, b) => a - b);
  if (!ys.includes(selYear)) selYear = ys.at(-1);
  return `<div class="seg full year-seg ${ys.length > 4 ? 'scrolls' : ''}" role="group" aria-label="Año">${ys.map((y) =>
    `<button type="button" data-year="${y}" class="${y === selYear ? 'on' : ''}">${y}</button>`).join('')}</div>`;
}
let yearSegScroll = null; // posición de la barra, para que no salte al cambiar de año
function bindYearSelector(el) {
  const seg = el.querySelector('.year-seg');
  el.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => {
    selYear = Number(b.dataset.year);
    yearSegScroll = seg.scrollLeft;
    render();
  }));
  if (!seg?.classList.contains('scrolls')) return;
  requestAnimationFrame(() => {
    const on = seg.querySelector('.on');
    if (yearSegScroll != null) { seg.scrollLeft = yearSegScroll; yearSegScroll = null; }
    else if (on) seg.scrollLeft = on.offsetLeft + on.offsetWidth - seg.clientWidth + 3;
  });
}

// ---------- A qué se va el dinero ----------
const SPLIT = [['energy', 'Energía', '#facc15'], ['power', 'Potencia', '#38bdf8'], ['taxes', 'Impuestos', '#fb923c'], ['other', 'Otros', '#a78bfa']];
function splitBar(t, title = 'A qué se va el dinero') {
  if (isPrivate() || t.total <= 0) return '';
  const parts = SPLIT.map(([k, l, c]) => [k, l, c, t[k]]).filter((p) => p[3] > 0.005);
  const sum = parts.reduce((a, p) => a + p[3], 0);
  return `
    <section class="composition">
      <p class="label">${title}</p>
      <div class="bar">${parts.map(([, , c, v]) => `<span style="width:${(v / sum) * 100}%;background:${c}"></span>`).join('')}</div>
      <div class="legend">${parts.map(([, l, c, v]) => `<span><i style="background:${c}"></i>${l} ${Math.round((v / sum) * 100)}%</span>`).join('')}</div>
    </section>`;
}
// Punta / llano / valle
const PERIODS = [['p1', 'Punta', '#fb7185'], ['p2', 'Llano', '#facc15'], ['p3', 'Valle', '#34d399']];
function periodBar(t, title = 'Consumo por periodos') {
  const sum = (t.p1 || 0) + (t.p2 || 0) + (t.p3 || 0);
  if (sum <= 0) return '';
  const parts = PERIODS.map(([k, l, c]) => [l, c, t[k] || 0]).filter((p) => p[2] > 0);
  return `
    <section class="composition">
      <p class="label">${title}</p>
      <div class="bar">${parts.map(([, c, v]) => `<span style="width:${(v / sum) * 100}%;background:${c}"></span>`).join('')}</div>
      <div class="legend">${parts.map(([l, c, v]) => `<span><i style="background:${c}"></i>${l} ${Math.round((v / sum) * 100)}%</span>`).join('')}</div>
    </section>`;
}

// ---------- Resumen ----------
// Resumen en modo tarjeta (como Up to 40 %): gasto del año, anillo con a qué se va el dinero y el
// precio medio en el centro, y cuatro datos. Al pulsarla se abre el resumen completo (openSummaryPop).
// Anillo de reparto: energía, potencia, impuestos y otros en blanco con distinta opacidad
function splitRing(t, size = 76) {
  const r = 32, c = 2 * Math.PI * r;
  const parts = SPLIT.map(([k]) => Math.max(0, t[k] || 0));
  const sum = parts.reduce((a, v) => a + v, 0);
  let off = 0;
  const op = [1, .7, .45, .3];
  const segs = sum > 0 ? parts.map((v, i) => {
    const len = (v / sum) * c;
    const seg = len > 0.5 ? `<circle cx="38" cy="38" r="${r}" fill="none" stroke="#fff" stroke-opacity="${op[i]}" stroke-width="8" stroke-dasharray="${Math.max(0, len - 2).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>` : '';
    off += len;
    return seg;
  }).join('') : '';
  return `<svg viewBox="0 0 76 76" width="${size}" height="${size}" aria-hidden="true"><circle cx="38" cy="38" r="${r}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="8"/>${segs}</svg>`;
}
function renderSummary() {
  const profiles = viewProfiles();
  const t = yearAgg(selYear, profiles);
  const prev = yearAgg(selYear - 1, profiles);
  const nBills = billsOfYear(selYear, profiles).length;
  const dp = deltaPct(t.price, prev.price);
  const blockValue = {
    bills: nBills ? `${nBills}` : '',
    usage: t.kwh ? kwhText(t.kwh) : '',
    price: t.kwh ? priceText(t.price, '€/kWh', 3) : '',
    compare: '',
  };
  const hasAny = allBills(profiles).length > 0;
  const priv = isPrivate();
  const p3 = (x) => (priv ? MASK : x.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 }));
  const el = document.createElement('div');
  el.innerHTML = `
    ${envBar()}
    <div class="summary-grid"><div class="sum-left">
    <button class="sum-card" type="button" aria-label="Ver el resumen de ${selYear}">
      <span class="sc-shine"></span>
      <span class="sc-top"><span class="sc-pill">${icon('bolt', 14)} ${selYear}</span><span class="sc-pct">${dp != null && !priv ? `Precio ${dp > 0 ? '+' : ''}${pctPlain(dp)} vs ${selYear - 1}` : `${nBills} ${nBills === 1 ? 'factura' : 'facturas'}`}</span></span>
      <span class="sc-body"><span class="sc-ring">${splitRing(t)}<b>${t.kwh ? p3(t.price) : '—'}<small>€/kWh</small></b></span>
        <span class="sc-text"><span class="sc-big">${money(t.total)}</span><span class="sc-label">gastados en luz en ${selYear}</span><span class="sc-sub">${t.total ? `${nBills} ${nBills === 1 ? 'factura' : 'facturas'} · ${money(t.total / Math.max(1, t.days / 30.44))} al mes` : 'Aún no hay facturas de este año'}</span></span></span>
      <span class="sc-chips">
        <span class="sc-chip"><b>${t.kwh ? Math.round(t.kwh).toLocaleString(LOCALE) : '—'}</b><small>kWh</small></span>
        <span class="sc-chip"><b>${t.kwh ? kwhText(t.kwhDay, 1).replace(' kWh', '') : '—'}</b><small>kWh/día</small></span>
        <span class="sc-chip"><b>${t.days ? money(t.perDay) : '—'}</b><small>al día</small></span>
        <span class="sc-chip"><b>${t.kwh ? p3(t.energyPrice) : '—'}</b><small>solo energía</small></span>
      </span>
      <span class="sc-foot"><span>${months2(t)}</span><span class="sc-tap">Ver resumen ${icon('chevron', 14)}</span></span>
    </button>
    ${yearSelector()}
    ${hasAny ? '' : `
    <section class="group demo-box">
      <div class="list demo-card">
        <p class="muted small">Todavía no has subido ninguna factura. Pulsa «Subir facturas» para añadir la primera (el PDF que te manda tu comercializadora) o mira cómo queda la app con datos de ejemplo.</p>
        <button class="add-btn demo-load" type="button">${icon('sparkle', 18)} Ver con datos de ejemplo</button>
      </div>
    </section>`}
    </div><div class="sum-right">
    <section class="group">
      <h2>Bloques</h2>
      <div class="blocks">
        ${isTotal() ? '' : `<button class="block add-bill-btn" type="button" style="--block-color:#f59e0b">
          <span class="cat-icon" style="color:#f59e0b">${icon('upload')}</span>
          <span class="cat-text"><span class="cat-name">Subir facturas</span></span>
          <span class="amount"></span>
          <span class="chev">${icon('chevron', 16)}</span>
        </button>`}${SCREENS.map((b) => `
        <button class="block" type="button" data-go="${b.key}" style="--block-color:${b.color}">
          <span class="cat-icon" style="color:${b.color}">${icon(b.key)}</span>
          <span class="cat-text"><span class="cat-name">${b.label}</span></span>
          <span class="amount">${blockValue[b.key]}</span>
          <span class="chev">${icon('chevron', 16)}</span>
        </button>`).join('')}</div>
      ${allBills(profiles).some((b) => b.demo) ? `<button class="link-btn-text demo-clear" type="button">Borrar los datos de ejemplo</button>` : ''}
    </section>
    </div></div>`;
  bindYearSelector(el);
  bindEnvBar(el);
  el.querySelector('.sum-card').addEventListener('click', () => { track('/resumen'); openSummaryPop(); });
  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go, 'forward')));
  el.querySelector('.add-bill-btn')?.addEventListener('click', () => openBillSheet());
  el.querySelector('.demo-load')?.addEventListener('click', loadDemo);
  el.querySelector('.demo-clear')?.addEventListener('click', clearDemo);
  return el;
}
// Pie de la tarjeta: meses con facturas del año
function months2(t) {
  const n = [...monthMap(allBills(viewProfiles())).keys()].filter((ym) => ym.startsWith(`${selYear}-`)).length;
  return t.total ? `${n} ${n === 1 ? 'mes' : 'meses'} con facturas` : 'Sin facturas';
}

// Resumen grande del año (emergente): cabe entero en la pantalla, sin desplazarse
function openSummaryPop() {
  const profiles = viewProfiles();
  const t = yearAgg(selYear, profiles);
  const prev = yearAgg(selYear - 1, profiles);
  const dp = deltaPct(t.price, prev.price);
  const dk = prev.kwhDay ? deltaPct(t.kwhDay, prev.kwhDay) : null;
  const priv = isPrivate();
  const p3 = (x) => (priv ? MASK : `${x.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €/kWh`);
  const vs = (d) => (d == null || priv ? '' : ` · <span class="${d > 0 ? 'neg' : 'pos'}">${d > 0 ? '+' : ''}${pctPlain(d, 1)}</span> vs ’${String(selYear - 1).slice(2)}`);
  const parts = SPLIT.map(([k, l, c]) => [l, c, t[k] || 0]).filter((p) => p[2] > 0.005);
  const psum = parts.reduce((a, p) => a + p[2], 0);
  const per = (t.p1 || 0) + (t.p2 || 0) + (t.p3 || 0);
  const pp = (k) => `${Math.round(((t[k] || 0) / per) * 100)} %`;
  const row = (ic, color, label, sub, val) => `<div class="sp2-row"><span class="sp2-ic" style="background:${color}">${icon(ic, 18)}</span><span>${label}<small>${sub}</small></span><b>${val}</b></div>`;
  const back = newSheet();
  back.className = 'sheet-backdrop blur center';
  back.innerHTML = `<div class="sheet sum-pop" role="dialog" aria-modal="true" aria-label="Resumen de ${selYear}">
    <div class="sp2-hero"><span class="sc-ring">${splitRing(t, 96)}<b>${t.kwh ? (priv ? MASK : t.price.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })) : '—'}<small>€/kWh</small></b></span>
      <span class="sc-text"><h2>${selYear} · ${esc(viewName())}</h2><span class="sc-big">${money(t.total)}</span><span class="sc-label">gastados en luz</span><span class="sc-sub">${t.days ? `${money(t.perDay)}/día · ${money(t.total / Math.max(1, t.days / 30.44))}/mes` : 'Sin facturas de este año'}</span></span></div>
    ${psum > 0 && !priv ? `<div class="sp2-sec"><p>A qué se va el dinero</p>
      <div class="sp2-bar">${parts.map(([, c, v]) => `<i style="width:${(v / psum) * 100}%;background:${c}"></i>`).join('')}</div>
      <div class="sp2-legend">${parts.map(([l, c, v]) => `<span style="--dot:${c}">${l} ${money(v)}</span>`).join('')}</div></div>` : ''}
    <div class="sp2-sec"><p>Consumo</p>
      <div class="sp2-list">
        ${row('usage', '#34c759', 'Consumo', `${t.days ? `${kwhText(t.kwhDay, 1)} al día` : '—'}${vs(dk)}`, t.kwh ? kwhText(t.kwh) : '—')}
        ${per > 0 ? row('evolution', '#5e5ce6', 'Por periodos', `punta ${pp('p1')} · llano ${pp('p2')}`, `${pp('p3')} valle`) : ''}
      </div></div>
    <div class="sp2-sec"><p>Precio</p>
      <div class="sp2-list">
        ${row('price', '#f59e0b', 'Precio medio', `todo incluido${vs(dp)}`, t.kwh ? p3(t.price) : '—')}
        ${row('bolt', '#0a84ff', 'Solo energía', 'sin impuestos ni fijos', t.kwh ? p3(t.energyPrice) : '—')}
        ${row('compare', '#ff9f0a', 'Potencia', `${t.days ? `${money(t.power / t.days)}/día` : '—'} · fija ${t.total && !priv ? pctPlain((t.power + t.other) / t.total) : '—'}`, money(t.power))}
      </div></div>
    <button class="done-btn" type="button">Cerrar</button>
  </div>`;
  back.addEventListener('click', (e) => { if (e.target.closest('.done-btn')) closeSheet(); });
  fitPop(back.querySelector('.sum-pop'));
}
// Todo tiene que caber sin desplazarse: con letra grande o pantallas bajas se compacta
function fitPop(pop) {
  if (pop.scrollHeight > pop.clientHeight + 1) pop.classList.add('tight');
  if (pop.scrollHeight > pop.clientHeight + 1) pop.classList.add('tighter');
}

// ---------- Facturas (lista por años plegables) ----------
function renderBills() {
  const profiles = viewProfiles();
  const bills = sortBills(allBills(profiles));
  const years = new Map();
  bills.forEach((b) => {
    const y = billYear(b);
    if (!years.has(y)) years.set(y, []);
    years.get(y).push(b);
  });
  const t = yearAgg(selYear, profiles);
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero">
      <p class="label">Gasto ${selYear}</p>
      <p class="net amount">${money(t.total)}</p>
    </section>
    <section class="summary">
      <div class="pill"><span class="label">Consumo ${selYear}</span><span class="amount">${t.kwh ? kwhText(t.kwh) : '—'}</span></div>
      <div class="pill"><span class="label">Precio medio</span><span class="amount">${t.kwh ? priceText(t.price, '€/kWh', 3) : '—'}</span></div>
    </section>
    ${yearSelector()}
    <section class="group">
      <h2>Facturas <span class="hint">· ${bills.length}</span></h2>
      <ul class="movs amort hist-list" id="bill-list"></ul>
      ${isTotal() ? '<p class="muted small amort-note">Para subir una factura, elige abajo la vivienda (o súbela: si su CUPS ya está en alguna, irá a ella).</p>' : `<button class="add-btn bill-add" type="button">${icon('upload', 18)} Subir facturas</button>`}
    </section>`;
  bindYearSelector(el);
  const list = el.querySelector('#bill-list');
  const draw = () => {
    if (!bills.length) {
      list.innerHTML = '<li class="mv-empty muted">Aún no hay facturas. Pulsa «Subir facturas» para añadir la primera.</li>';
      return;
    }
    list.innerHTML = [...years].map(([y, rows]) => {
      const open = openYears.has(String(y));
      const yt = sumBy(rows, (b) => billTotal(b));
      return `
      <li class="mv-year ${open ? 'open' : ''}" data-y="${y}">
        <button class="mv-year-head ay-head" type="button" aria-expanded="${open}">
          <span class="mv-type">${y}</span>
          <span class="mv-amt">${money(yt)}</span>
          <span class="sh-chev">${icon('down', 16)}</span>
        </button>
        ${open ? `<div class="amort-rows">
          <div class="amort-cols bill-cols"><span>Periodo</span><span>kWh</span><span>€/kWh</span><span>Total</span></div>
          ${rows.map((b) => {
            const kwh = billKwh(b), tot = billTotal(b);
            return `
            <div class="amort-row bill-cols" data-bill="${b.id}" role="button" tabindex="0">
              <span>${esc(billShort(b))} <small class="muted">${b.days} d</small>${b.file ? ' <small class="muted">📎</small>' : ''}${isTotal() ? ` <small class="muted">${esc(b.owner.name)}</small>` : ''}</span>
              <span>${kwh ? kwh.toLocaleString(LOCALE, { maximumFractionDigits: 0 }) : '—'}</span>
              <span>${kwh ? (isPrivate() ? MASK : (tot / kwh).toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })) : '—'}</span>
              <span>${numStr2(tot)}</span>
            </div>`;
          }).join('')}
        </div>` : ''}
      </li>`;
    }).join('');
    list.querySelectorAll('.mv-year-head').forEach((b) => b.addEventListener('click', () => {
      const y = b.closest('.mv-year').dataset.y;
      if (openYears.has(y)) openYears.delete(y);
      else openYears.add(y);
      draw();
    }));
    list.querySelectorAll('[data-bill]').forEach((r) => {
      const open = () => go(`bill:${r.dataset.bill}`, 'forward');
      r.addEventListener('click', open);
      r.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
    });
  };
  draw();
  el.querySelector('.bill-add')?.addEventListener('click', () => openBillSheet());
  return el;
}

// ---------- Detalle de una factura ----------
function rowLine(label, value, cls = '', sub = '') {
  return `<div class="cat-row"><span class="cat-name">${label}${sub ? `<small class="muted">${sub}</small>` : ''}</span><span class="amount ${cls}">${value}</span></div>`;
}
function renderBill(b, p) {
  const t = finishAgg(addAgg(emptyAgg(), billParts(b)));
  const sum = conceptSum(b);
  const check = b.total != null && b.power != null && b.energy != null
    ? Math.abs(sum - b.total) <= 0.05
      ? `<p class="muted small ok-line">${icon('check', 14)} Los conceptos suman el total de la factura</p>`
      : `<p class="small warn-line">Los conceptos suman ${money(sum)} y el total impreso es ${money(b.total)}.</p>`
    : '';
  const kwhs = PERIODS.filter(([k]) => b.kwh[k] != null);
  const pSum = kwhs.reduce((a, [k]) => a + b.kwh[k], 0);
  const powerTxt = b.powerP1 != null ? (b.powerP2 != null && b.powerP2 !== b.powerP1
    ? `${b.powerP1.toLocaleString(LOCALE)} kW / ${b.powerP2.toLocaleString(LOCALE)} kW` : `${b.powerP1.toLocaleString(LOCALE)} kW`) : '';
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero">
      <p class="label">${esc(billPeriod(b))} · ${b.days} días${data.profiles.length > 1 ? ` · ${esc(p.name)}` : ''}</p>
      <div class="net-row">
        <p class="net amount">${money(t.total)}</p>
        <button class="icon-btn bill-edit" type="button" aria-label="Editar factura" title="Editar factura">${icon('pencil', 20)}</button>
      </div>
      <p class="muted small">${[b.company, b.tariff, b.pvpc ? 'PVPC (precio regulado)' : '', b.joint ? 'parte de luz de una factura conjunta con gas' : ''].filter(Boolean).map(esc).join(' · ') || 'Total de la factura'}</p>
      ${check}
    </section>
    <section class="summary">
      <div class="pill"><span class="label">Consumo</span><span class="amount">${t.kwh ? kwhText(t.kwh) : '—'}</span></div>
      <div class="pill"><span class="label">Precio medio</span><span class="amount">${t.kwh ? priceText(t.price) : '—'}</span></div>
      <div class="pill"><span class="label">Al día</span><span class="amount">${money(t.perDay)}</span></div>
      <div class="pill"><span class="label">Precio energía</span><span class="amount">${t.kwh && b.energy != null ? priceText(t.energyPrice) : '—'}</span></div>
    </section>
    ${splitBar(t, 'Reparto de la factura')}
    <section class="group"><h2>Importes</h2><div class="list ts-list">
      ${rowLine('Potencia', b.power != null ? money(b.power) : '—', '', b.power != null && b.days ? `${money(b.power / b.days)} al día${powerTxt ? ` · ${powerTxt}` : ''}` : powerTxt)}
      ${rowLine('Energía', b.energy != null ? money(b.energy) : '—', '', b.energy != null && t.kwh ? `${priceText(b.energy / t.kwh)} sin descuentos` : '')}
      ${b.discount ? rowLine('Descuentos', money(b.discount), 'pos') : ''}
      ${rowLine('Impuesto eléctrico', b.tax != null ? money(b.tax) : '—')}
      ${rowLine('Alquiler del contador', b.meter != null ? money(b.meter) : '—')}
      ${b.other ? rowLine('Otros', money(b.other), '', 'Bono social, suplementos y servicios') : ''}
      ${rowLine(`IVA${b.vatRate ? ` (${pctPlain(b.vatRate)})` : ''}`, b.vat != null ? money(b.vat) : '—')}
      ${rowLine('<b>Total</b>', `<b>${money(t.total)}</b>`)}
    </div></section>
    ${kwhs.length ? `
    <section class="group"><h2>Consumo por periodos <span class="hint">· ${kwhText(pSum)}</span></h2><div class="list ts-list">
      ${kwhs.map(([k, l, c]) => rowLine(`<i class="dot" style="background:${c}"></i>${l} <small class="muted">${k.toUpperCase()}</small>`, kwhText(b.kwh[k]), '', pSum ? pctPlain(b.kwh[k] / pSum) : '')).join('')}
    </div></section>` : ''}
    <section class="group"><h2>Contrato</h2><div class="list ts-list">
      ${b.company ? rowLine('Comercializadora', esc(b.company)) : ''}
      ${b.tariff ? rowLine('Peaje de acceso', esc(b.tariff)) : ''}
      ${powerTxt ? rowLine('Potencia contratada', powerTxt, '', b.powerP2 != null ? 'P1 punta-llano / P2 valle' : '') : ''}
      ${b.cups ? rowLine('CUPS', `<span class="mono">${esc(b.cups)}</span>`) : ''}
      ${b.number ? rowLine('Nº de factura', esc(b.number)) : ''}
      ${b.issued ? rowLine('Fecha de emisión', fmtDay(b.issued)) : ''}
      ${b.surplus ? rowLine('Excedentes (autoconsumo)', kwhText(b.surplus)) : ''}
    </div></section>
    <section class="group">
      <h2>Documento</h2>
      ${b.file ? `
      <button class="block" type="button" data-file style="--block-color:#facc15">
        <span class="cat-icon" style="color:#facc15">${icon('documents')}</span>
        <span class="cat-text"><span class="cat-name">${esc(b.file.name)}</span><span class="muted small">${sizeText(b.file.size)}</span></span>
        <span class="chev">${icon('chevron', 16)}</span>
      </button>` : '<p class="empty muted small">No hay archivo adjunto. Pulsa el lápiz para añadir el PDF.</p>'}
    </section>
    <button class="link-btn-text danger slip-del bill-del" type="button">Eliminar esta factura</button>`;
  el.querySelector('.bill-edit').addEventListener('click', () => openBillSheet(b, p));
  el.querySelector('[data-file]')?.addEventListener('click', () => openFile(b.file, billTitle(b)));
  el.querySelector('.bill-del').addEventListener('click', async () => {
    if (!(await confirmSheet('Eliminar factura', `Se borrará la factura del ${esc(billPeriod(b))}. Se puede deshacer.`))) return;
    change(() => { p.bills = p.bills.filter((x) => x.id !== b.id); });
    go('bills', 'back');
  });
  return el;
}

// ---------- Subir facturas ----------
// Los PDF se leen solos. Si cuadran (conceptos = total, con periodo y consumo) se guardan; si no,
// se revisan de una en una. Una foto o un PDF que no se puede leer se mete a mano.
// Elegir una carpeta entera (en el iPhone, desde Archivos; Safari no deja recordarla)
const canPickFolder = 'webkitdirectory' in document.createElement('input');
const fileRef = (id, f) => ({ id, name: f.name, type: f.type || 'application/pdf', size: f.size });
const sameBill = (x, r) => (r.number && x.number === r.number) || (x.start === r.start && x.end === r.end && !!r.start);
// Lee un PDF y, si cuadra, lo guarda en su vivienda y en su entorno. Devuelve { status, kind, … }:
// 'done' (guardada), 'skip' (ya estaba), 'review' (no cuadra o falta algo) o 'bad' (no es una factura legible).
async function storeBill(f, owner) {
  let kind = env, r = null;
  if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
    try { ({ kind, r } = await readAnyPdf(f)); } catch (e) { console.warn(e); }
  }
  if (!r) return { status: 'bad', kind, owner };
  if (kind === 'phone') return storePhone(f, r, owner);
  // A la vivienda que ya tenga ese CUPS
  const target = (r.cups && data.profiles.find((p) => p.bills.some((x) => x.cups === r.cups))) || owner || data.profiles[0];
  const ok = billCheck(r).ok && r.start && r.end && r.kwhTotal;
  if (!ok) return { status: 'review', kind, prefill: r, owner: target };
  const dup = target.bills.find((x) => sameBill(x, r));
  // Si ya estaba y cuadraba, no se toca; si se guardó con errores, la nueva lectura la sustituye
  if (dup && dup.read && billCheck(dup).ok) return { status: 'skip', kind, bill: dup };
  const id = uid();
  await files.put(id, f);
  const bill = normBill({ ...r, read: true, file: fileRef(id, f) });
  change(() => {
    target.bills = target.bills.filter((x) => !x.demo && x !== dup); // los datos de ejemplo se quitan al subir los reales
    target.bills.push(bill);
  });
  return { status: 'done', kind, bill };
}
async function storePhone(f, r, owner) {
  const kind = 'phone';
  // A la vivienda que ya tenga ese contrato (identificador de acceso)
  const target = (r.access && data.profiles.find((p) => p.phones.some((x) => x.access === r.access))) || owner || data.profiles[0];
  if (!phoneCheck(r).ok) return { status: 'review', kind, prefill: r, owner: target };
  const dup = target.phones.find((x) => samePhone(x, r));
  if (dup && dup.read) return { status: 'skip', kind, bill: dup };
  const id = uid();
  await files.put(id, f);
  const bill = normPhone({ ...r, read: true, file: fileRef(id, f) });
  change(() => { target.phones = [...target.phones.filter((x) => !x.demo && x !== dup), bill]; });
  return { status: 'done', kind, bill };
}
// Una factura guardada, sea de luz o de teléfono
const itemYear = (x) => (x.kind === 'phone' ? phYear(x.bill) : billYear(x.bill));
const itemText = (x) => (x.kind === 'phone' ? `teléfono, ${MONTHS[phMonth(x.bill)]} ${phYear(x.bill)}` : `luz, ${billPeriod(x.bill)}`);
const itemTotal = (x) => (x.kind === 'phone' ? phTotal(x.bill) : billTotal(x.bill));
const itemExtra = (x) => (x.kind === 'phone' && phExtra(x.bill) >= 1 ? ` · ${money(phExtra(x.bill))} de extras` : '');
function openItems(done) {
  const x = done[0], one = done.length === 1;
  useEnv(x.kind);
  if (x.kind === 'phone') go(one && findPhone(x.bill.id) ? `tbill:${x.bill.id}` : 'tbills', 'forward');
  else go(one && findBill(x.bill.id) ? `bill:${x.bill.id}` : 'bills', 'forward');
}
const reviewSheet = (x, resolve, counter) => (x.kind === 'phone' ? openPhoneSheet : openBillSheet)(null, x.owner, x.file, x.prefill, resolve, counter);
// Botones para elegir archivos o una carpeta: los mismos en los dos entornos (la app sabe qué es cada PDF)
const pickHTML = () => `
      <label class="add-btn file-pick main-pick">${icon('upload', 18)} <span>Elegir PDF de facturas</span>
        <input type="file" class="multi-pick" accept="application/pdf,image/*" multiple hidden>
      </label>
      ${canPickFolder ? `<label class="add-btn file-pick">${icon('documents', 18)} <span>Revisar una carpeta</span>
        <input type="file" class="dir-pick" webkitdirectory hidden>
      </label>` : ''}
      <p class="muted small">De luz o de teléfono e internet: la app sabe cuál es cada una. Puedes elegir varias a la vez, o una carpeta entera (entran solo las que falten). Si alguna no cuadra, podrás revisarla.</p>
      <p class="opt-label">O a mano</p>`;
function bindPicks(back, owner) {
  back.querySelector('.multi-pick')?.addEventListener('change', (e) => {
    const fl = e.target.files;
    if (!fl.length) return;
    closeSheet();
    importFiles(fl, owner);
  });
  back.querySelector('.dir-pick')?.addEventListener('change', (e) => {
    const fl = [...e.target.files].filter((f) => /\.pdf$/i.test(f.name) && !f.name.startsWith('.'));
    closeSheet();
    if (!fl.length) return void showToast('En esa carpeta no hay ningún PDF.', { warn: true });
    importFiles(fl, owner, { folder: true });
  });
}
// folder: al revisar una carpeta entera se saltan sin preguntar los PDF que no son facturas
async function importFiles(fileList, owner, { folder = false } = {}) {
  const list = [...fileList];
  const done = [], skipped = [], review = [];
  showToast(`Leyendo ${list.length === 1 ? 'el archivo' : `${list.length} archivos`}…`);
  for (const f of list) {
    const r = await storeBill(f, owner);
    if (r.status === 'done') done.push(r);
    else if (r.status === 'skip') skipped.push(itemText(r));
    else if (r.status === 'review' || !folder) review.push({ file: f, kind: r.kind, prefill: r.prefill ?? null, owner: r.owner });
  }
  if (done.length) {
    selYear = Math.max(...done.map(itemYear)); // al subir varias, se ve el año más reciente
    done.forEach((x) => openYears.add(String(itemYear(x))));
  }
  const msg = [
    done.length ? `${done.length === 1 ? `Factura guardada${itemExtra(done[0])}` : `${done.length} facturas guardadas`}` : '',
    skipped.length ? (skipped.length > 3 ? `${skipped.length} ya estaban` : `ya estaban: ${skipped.join(', ')}`) : '',
    folder && !done.length && !skipped.length && !review.length ? 'No hay facturas de luz ni de teléfono en esa carpeta' : '',
  ].filter(Boolean).join(' · ');
  if (msg) showToast(msg, { warn: !done.length });
  if (done.length) openItems(review.length ? [done[0], ...done] : done);
  for (const [i, item] of review.entries()) {
    await new Promise((resolve) => reviewSheet(item, resolve, review.length > 1 ? `${i + 1} de ${review.length}` : ''));
  }
}

// Ventana para subir (elegir PDF) o meter/editar a mano una factura.
// prefill: lo leído del PDF para revisarlo; onClose: al guardar o cancelar (cola de revisión).
const BILL_FIELDS = [
  ['power', 'Potencia (€)'], ['energy', 'Energía (€)'], ['discount', 'Descuentos (€)'], ['tax', 'Impuesto eléctrico (€)'],
  ['meter', 'Alquiler contador (€)'], ['other', 'Otros (€)'], ['vat', 'IVA (€)'], ['total', 'Total factura (€)'],
];
const fmtN = (n, dec = 2) => (n == null ? '' : n.toLocaleString(LOCALE, { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' }));
const fmtKw = (n) => (n == null ? '' : n.toLocaleString(LOCALE, { maximumFractionDigits: 3 }));
function openBillSheet(existing = null, owner = currentProfile(), pendingFile = null, prefill = null, onClose = null, counter = '') {
  if (!owner && !existing) owner = null;
  let closed = false;
  const finish = () => { if (closed) return; closed = true; onClose?.(); };
  if (!owner && !pendingFile && !existing) {
    // En «Total»: solo se pueden subir PDF (van a la vivienda de su CUPS o a la primera)
    owner = data.profiles[0];
  }
  const today = new Date().toISOString().slice(0, 10);
  const s = existing ? { ...existing, kwh: { ...existing.kwh } } : normBill({ end: today, days: 30, ...(prefill || {}) });
  if (!existing && !prefill) { s.start = null; s.end = null; }
  let pickedFile = pendingFile;
  const back = newSheet();
  back.addEventListener('click', (e) => { if (e.target === back) finish(); });
  const chk = prefill ? billCheck(prefill) : null;
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${existing ? 'Editar factura' : 'Subir facturas'}">
      <h2 class="sheet-title">${existing ? 'Editar factura' : prefill ? 'Revisa la factura' : pendingFile ? 'Factura a mano' : 'Subir facturas'}${counter ? ` <small class="muted">· ${counter}</small>` : ''}</h2>
      ${existing || pendingFile ? '' : `
${pickHTML()}`}
      ${pendingFile && prefill ? `<p class="muted small">«${esc(pendingFile.name)}» se ha leído, pero ${!prefill.start || !prefill.end ? 'no se ha encontrado el periodo' : !prefill.kwhTotal ? 'no se ha encontrado el consumo' : 'sus conceptos no suman el total'}. Revísala con el PDF antes de guardar.</p>
      ${chk && prefill.total != null ? (chk.ok ? `<p class="small ok-line">${icon('check', 14)} Los conceptos suman el total (${money(prefill.total)})</p>`
        : `<p class="small warn-line">Conceptos: ${money(chk.sum)} · total impreso: ${money(prefill.total)}</p>`) : ''}` : ''}
      ${pendingFile && !prefill ? `<p class="muted small">No se ha podido leer «${esc(pendingFile.name)}»${/^image\//.test(pendingFile.type) ? ' (es una foto: la app no lee imágenes)' : ''}. Rellena los datos y se guardará con el archivo.</p>` : ''}
      ${existing ? `
      <label class="add-btn file-pick">${icon('upload', 18)} <span class="fp-name">${s.file ? esc(s.file.name) : 'Adjuntar PDF o foto'}</span>
        <input type="file" class="one-pick" accept="application/pdf,image/*" hidden>
      </label>` : ''}
      <div class="mrow-fields">
        <label class="field"><span>Desde</span><input class="f-start" type="date" value="${s.start ?? ''}"></label>
        <label class="field"><span>Hasta</span><input class="f-end" type="date" value="${s.end ?? ''}"></label>
      </div>
      <div class="mrow-fields">
        <label class="field"><span>Comercializadora</span><input class="f-company" value="${esc(s.company)}" placeholder="Opcional"></label>
        <label class="field"><span>Peaje</span><input class="f-tariff" value="${esc(s.tariff)}" placeholder="2.0TD"></label>
      </div>
      <p class="opt-label">Consumo (kWh)</p>
      <div class="mrow-fields three">
        <label class="field"><span>Punta P1</span><input class="f-k1" inputmode="decimal" value="${fmtKw(s.kwh.p1)}"></label>
        <label class="field"><span>Llano P2</span><input class="f-k2" inputmode="decimal" value="${fmtKw(s.kwh.p2)}"></label>
        <label class="field"><span>Valle P3</span><input class="f-k3" inputmode="decimal" value="${fmtKw(s.kwh.p3)}"></label>
      </div>
      <label class="field"><span>Consumo total (kWh)</span><input class="f-kt" inputmode="decimal" value="${fmtKw(s.kwhTotal)}" placeholder="Si lo dejas vacío, la suma de los periodos"></label>
      <p class="opt-label">Potencia contratada (kW)</p>
      <div class="mrow-fields">
        <label class="field"><span>P1 punta-llano</span><input class="f-p1" inputmode="decimal" value="${fmtKw(s.powerP1)}"></label>
        <label class="field"><span>P2 valle</span><input class="f-p2" inputmode="decimal" value="${fmtKw(s.powerP2)}"></label>
      </div>
      <p class="opt-label">Importes</p>
      <div class="mrow-fields">
        ${BILL_FIELDS.map(([k, l]) => `<label class="field"><span>${l}</span><input class="f-${k}" inputmode="decimal" value="${fmtN(s[k])}"></label>`).join('')}
      </div>
      <p class="muted small f-sum"></p>
      <p class="error f-err" role="alert"></p>
      <div class="body-actions">
        <button class="text-btn f-cancel" type="button">Cancelar</button>
        <button class="text-btn done-btn f-save" type="button">Guardar</button>
      </div>
    </div>`;
  const q = (sel) => back.querySelector(sel);
  const num = (sel) => { const v = q(sel)?.value.trim(); return v ? parseAmount(v) : null; };
  const updateSum = () => {
    const sum = round2(['power', 'energy', 'discount', 'tax', 'meter', 'other', 'vat'].reduce((a, k) => a + (num(`.f-${k}`) || 0), 0));
    const tot = num('.f-total');
    q('.f-sum').innerHTML = tot == null ? `Suma de los conceptos: ${money(sum)} (si no escribes el total, se usa esta suma)`
      : Math.abs(sum - tot) <= 0.05 ? `<span class="ok-line">${icon('check', 14)} Los conceptos suman el total</span>`
      : `<span class="warn-line">Los conceptos suman ${money(sum)}; el total es ${money(tot)}</span>`;
  };
  back.querySelectorAll('[class^="f-"]').forEach((i) => i.addEventListener('input', updateSum));
  updateSum();
  bindPicks(back, owner);
  q('.one-pick')?.addEventListener('change', (e) => {
    pickedFile = e.target.files[0] || null;
    if (pickedFile) q('.fp-name').textContent = pickedFile.name;
  });
  q('.f-cancel').addEventListener('click', () => { closeSheet(); finish(); });
  q('.f-save').addEventListener('click', async () => {
    const start = q('.f-start').value, end = q('.f-end').value;
    if (!start || !end || end < start) return void (q('.f-err').textContent = 'Revisa las fechas del periodo.');
    const span = Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1;
    if (span > 400) return void (q('.f-err').textContent = 'El periodo no puede pasar de 400 días.');
    s.days = s.start === start && s.end === end && Math.abs(s.days - span) <= 1 ? s.days : span;
    s.start = start; s.end = end;
    s.company = q('.f-company').value.trim();
    s.tariff = q('.f-tariff').value.trim().toUpperCase();
    s.kwh = { p1: num('.f-k1'), p2: num('.f-k2'), p3: num('.f-k3') };
    s.kwhTotal = num('.f-kt');
    s.powerP1 = num('.f-p1'); s.powerP2 = num('.f-p2');
    BILL_FIELDS.forEach(([k]) => { s[k] = num(`.f-${k}`); });
    if (s.discount != null) s.discount = -Math.abs(s.discount);
    if (!billKwh(s)) return void (q('.f-err').textContent = 'Escribe el consumo en kWh.');
    if (!billTotal(s)) return void (q('.f-err').textContent = 'Escribe el total o los importes.');
    const f = pickedFile;
    if (f) {
      const id = uid();
      try { await files.put(id, f); } catch { return void (q('.f-err').textContent = 'No se pudo guardar el archivo en este dispositivo.'); }
      s.file = fileRef(id, f);
    }
    s.demo = false;
    if (prefill) s.read = billCheck(s).ok;
    const target = existing ? data.profiles.find((p) => p.bills.some((x) => x.id === s.id)) : owner;
    change(() => {
      const nb = normBill(s);
      if (existing) target.bills = target.bills.map((x) => (x.id === nb.id ? nb : x));
      else {
        const dup = target.bills.find((x) => sameBill(x, nb));
        target.bills = target.bills.filter((x) => !x.demo && x !== dup);
        target.bills.push(nb);
      }
    });
    selYear = Number(s.end.slice(0, 4));
    openYears.add(String(selYear));
    closeSheet();
    showToast(existing ? 'Factura actualizada' : 'Factura guardada');
    if (!existing) { useEnv('energy'); go(`bill:${s.id}`, 'forward'); }
    else render();
    finish();
  });
}

// ---------- Gráficos ----------
// Consumo de todos los meses con datos, en barras; con muchos meses se desliza a los lados como el
// de precio (eje fijo a la izquierda). La raya de cada mes es el mismo mes del año anterior y los meses
// a medias (la primera o la última factura no los cubren enteros) van más claros.
function usageChart(months) {
  if (!months.length) return '<p class="muted small hist-empty">El gráfico aparecerá al subir facturas.</p>';
  const scroll = months.length > 14;
  const SP = 26;
  const H = scroll ? 210 : 160, TOP = 12, B = 34, AX = 34;
  const L = scroll ? 6 : 34, R = 6;
  const W = scroll ? L + R + SP * months.length : 320;
  const slot = (W - L - R) / months.length;
  const bw = Math.min(16, slot * 0.62);
  // Escala en números redondos (0, 75, 150… o 0, 100, 200…)
  const top = Math.max(...months.map((m) => Math.max(m.kwh, m.prevKwh || 0)), 1);
  const step = [5, 10, 20, 25, 50, 75, 100, 150, 200, 250, 500, 1000, 2000, 5000].find((v) => v * 4 >= top) ?? Math.ceil(top / 4);
  const max = step * 4;
  const y = (v) => TOP + (H - TOP - B) * (1 - v / max);
  const cx = (i) => L + slot * (i + 0.5);
  const tickVals = [0, 1, 2, 3, 4].map((k) => (max * k) / 4);
  const tickTxt = (tx) => tickVals.map((v) => `<text x="${tx}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" class="evo-lbl">${Math.round(v)}</text>`).join('');
  const grid = tickVals.map((v) => `<line x1="${scroll ? 0 : L}" x2="${W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="grid-line"/>`).join('');
  const bars = months.map((m, i) => {
    const x = cx(i);
    const mi = Number(m.ym.slice(5, 7)) - 1;
    const newYear = i === 0 || m.ym.slice(0, 4) !== months[i - 1].ym.slice(0, 4);
    const last = months.findLastIndex((q) => q.ym.slice(0, 4) === m.ym.slice(0, 4));
    return `${m.kwh ? `<rect x="${(x - bw / 2).toFixed(1)}" y="${y(m.kwh).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(m.kwh)).toFixed(1)}" rx="2.5" fill="url(#uc-cur)"${m.full ? '' : ' opacity=".4"'}/>` : ''}
      ${m.prevKwh ? `<line x1="${(x - bw / 2 - 2).toFixed(1)}" x2="${(x + bw / 2 + 2).toFixed(1)}" y1="${y(m.prevKwh).toFixed(1)}" y2="${y(m.prevKwh).toFixed(1)}" class="uc-prev"/>` : ''}
      <text x="${x.toFixed(1)}" y="${H - B + 14}" text-anchor="middle" class="evo-lbl">${scroll ? MONTHS_SHORT[mi] : MONTHS_SHORT[mi][0].toUpperCase()}</text>
      ${newYear ? `<text x="${((x + cx(last)) / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle" class="evo-lbl evo-year">${m.ym.slice(0, 4)}</text>${i ? `<line x1="${(x - slot / 2).toFixed(1)}" x2="${(x - slot / 2).toFixed(1)}" y1="${TOP - 6}" y2="${H - 2}" class="grid-line year-line"/>` : ''}` : ''}`;
  }).join('');
  const hits = months.map((m, i) => `<rect x="${(cx(i) - slot / 2).toFixed(1)}" y="0" width="${slot.toFixed(1)}" height="${H - B}" class="pc-hit" data-i="${i}"><title>${m.ym}: ${Math.round(m.kwh)} kWh</title></rect>`).join('');
  const plot = `<defs><linearGradient id="uc-cur" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#ca8a04" stop-opacity=".55"/></linearGradient></defs>${grid}${bars}<rect x="0" y="${TOP - 4}" width="${slot.toFixed(1)}" height="${H - B - TOP + 4}" rx="4" class="pc-sel" style="display:none"/>${hits}`;
  const chart = scroll
    ? `<div class="pc-wrap">
        <svg class="pc-axis" width="${AX}" height="${H}" viewBox="0 0 ${AX} ${H}" aria-hidden="true">${tickTxt(AX - 4)}</svg>
        <div class="pc-scroll"><svg class="pc-plot" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Consumo por meses">${plot}</svg></div>
      </div>`
    : `<svg class="evo-chart pc-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Consumo por meses">${tickTxt(L - 4)}${plot}</svg>`;
  return `
    <p class="pc-read small muted" aria-live="polite">${scroll ? 'Desliza a los lados para ver todos los meses · toca uno para ver su consumo' : 'Toca un mes para ver su consumo'}</p>
    ${chart}
    <div class="legend evo-legend"><span><i style="background:#facc15"></i>kWh del mes</span><span><i class="uc-prev-i"></i>Mismo mes del año anterior</span></div>`;
}
// Gráfico de consumo: arranca en el año elegido y, al tocar un mes, dice su consumo
function bindUsageChart(el, months) {
  scrollChartTo(el, months.findLastIndex((m) => m.ym.startsWith(`${selYear}-`)), months.length);
  const read = el.querySelector('.pc-read');
  const sel = el.querySelector('.pc-sel');
  el.querySelectorAll('.pc-hit').forEach((h) => h.addEventListener('click', () => {
    const m = months[Number(h.dataset.i)];
    if (sel) { sel.setAttribute('x', h.getAttribute('x')); sel.style.display = ''; }
    const [yy, mm] = m.ym.split('-').map(Number);
    const d = m.prevKwh ? deltaPct(m.kwh, m.prevKwh) : null;
    read.classList.remove('muted');
    read.innerHTML = `<b>${MONTHS[mm - 1]} ${yy}</b>${m.full ? '' : ' (a medias)'} · ${kwhText(m.kwh)} · ${kwhText(m.days ? m.kwh / m.days : 0, 1)}/día · ${money(m.total)}${m.prevKwh ? ` · ${yy - 1}: ${kwhText(m.prevKwh)}${d != null && m.full ? ` (<span class="${d > 0 ? 'neg' : 'pos'}">${d > 0 ? '+' : ''}${pctPlain(d, 0)}</span>)` : ''}` : ''}`;
  }));
}
// Deja a la vista, a la derecha, el punto i de n (el último del año elegido); si no hay, el final
function scrollChartTo(el, i, n) {
  const sc = el.querySelector('.pc-scroll');
  if (!sc) return;
  requestAnimationFrame(() => {
    const max = sc.scrollWidth - sc.clientWidth;
    sc.scrollLeft = i < 0 || !n ? max : Math.max(0, Math.min(max, (sc.scrollWidth * (i + 1)) / n - sc.clientWidth + 14));
  });
}
// Líneas de precio por factura: todo incluido y solo energía.
function priceChart(rows) {
  if (rows.length < 2) return '<p class="muted small hist-empty">El gráfico aparecerá con dos o más facturas.</p>';
  if (isPrivate()) return `<p class="muted small hist-empty">${MASK}</p>`;
  const vals = rows.flatMap((r) => [r.price, r.energyPrice]).filter((v) => v > 0);
  // Una factura casi sin consumo (casa vacía) da un €/kWh disparatado: el eje se corta a 2,5 veces
  // la mediana y esas facturas se marcan arriba, sin aplastar el resto de la línea
  const sorted = rows.map((r) => r.price).filter((v) => v > 0).sort((a, b) => a - b);
  const cap = (sorted[Math.floor(sorted.length / 2)] || 0) * 2.5;
  const capped = vals.filter((v) => v <= cap);
  const out = rows.filter((r) => r.price > cap);
  const base = capped.length ? capped : vals;
  const max = Math.max(...base) * 1.08, min = Math.max(0, Math.min(...base) * 0.85);
  const cl = (v) => Math.min(v, max);
  const fmt = (v, d = 2) => v.toLocaleString(LOCALE, { maximumFractionDigits: d, minimumFractionDigits: d });
  // Con muchas facturas el gráfico se desliza a los lados (un hueco fijo por factura) y el eje de
  // precios se queda quieto a la izquierda; empieza mostrando las últimas.
  const scroll = rows.length > 18;
  const SP = 26; // px por factura al deslizar
  const H = scroll ? 210 : 150, TOP = 12, B = scroll ? 34 : 20, AX = 34;
  const L = scroll ? 10 : 30, R = scroll ? 12 : 6;
  const W = scroll ? L + R + SP * (rows.length - 1) : 320;
  const x = (i) => L + ((W - L - R) * i) / (rows.length - 1);
  const y = (v) => TOP + (H - TOP - B) * (1 - (v - min) / (max - min || 1));
  const path = (k) => rows.map((r, i) => (r[k] > 0 ? `${i && rows[i - 1][k] > 0 ? 'L' : 'M'}${x(i).toFixed(1)} ${y(cl(r[k])).toFixed(1)}` : '')).join(' ');
  const tickVals = scroll ? [0, 1, 2, 3, 4].map((k) => min + ((max - min) * k) / 4) : [min, (min + max) / 2, max];
  const tickTxt = (tx) => tickVals.map((v) => `<text x="${tx}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" class="evo-lbl">${fmt(v)}</text>`).join('');
  const grid = tickVals.map((v) => `<line x1="${scroll ? 0 : L}" x2="${W - (scroll ? 0 : R)}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="grid-line"/>`).join('');
  const dotR = scroll ? 2.6 : 2.2;
  const dots = rows.map((r, i) => (r.price > max
    ? `<path d="M${(x(i) - 3.5).toFixed(1)} ${(TOP + 4).toFixed(1)} L${x(i).toFixed(1)} ${(TOP - 2).toFixed(1)} L${(x(i) + 3.5).toFixed(1)} ${(TOP + 4).toFixed(1)} Z" class="dot-a"/>`
    : `<circle cx="${x(i).toFixed(1)}" cy="${y(r.price).toFixed(1)}" r="${dotR}" class="dot-a"/>`)).join('');
  // Zonas para tocar cada factura (muestra su precio encima del gráfico)
  const hits = rows.map((r, i) => `<rect x="${(x(i) - (scroll ? SP : (W - L - R) / (rows.length - 1)) / 2).toFixed(1)}" y="0" width="${(scroll ? SP : (W - L - R) / (rows.length - 1)).toFixed(1)}" height="${H - B}" class="pc-hit" data-i="${i}"><title>${r.label}: ${r.price.toFixed(4)} €/kWh</title></rect>`).join('');
  let lbls = '';
  if (scroll) {
    // Mes de cada factura y, debajo, el año (en medio de sus facturas), con una raya donde empieza
    lbls = rows.map((r, i) => `<text x="${x(i).toFixed(1)}" y="${H - B + 14}" text-anchor="middle" class="evo-lbl">${r.label.split(' ')[0]}</text>${
      i === 0 || r.year !== rows[i - 1].year ? `<text x="${((x(i) + x(rows.findLastIndex((q) => q.year === r.year))) / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle" class="evo-lbl evo-year">${r.year}</text>${i ? `<line x1="${(x(i) - SP / 2).toFixed(1)}" x2="${(x(i) - SP / 2).toFixed(1)}" y1="${TOP - 6}" y2="${H - 2}" class="grid-line year-line"/>` : ''}` : ''}`).join('');
  } else {
    const step = Math.ceil(rows.length / 6);
    lbls = rows.map((r, i) => (i % step === 0 || i === rows.length - 1 ? `<text x="${x(i).toFixed(1)}" y="${H - 5}" text-anchor="middle" class="evo-lbl">${r.label}</text>` : '')).join('');
  }
  const plot = `<path d="${path('price')}" class="line-a"/><path d="${path('energyPrice')}" class="line-b"/>${dots}${lbls}<line x1="0" x2="0" y1="${TOP}" y2="${H - B}" class="pc-cursor" style="display:none"/>${hits}`;
  const chart = scroll
    ? `<div class="pc-wrap">
        <svg class="pc-axis" width="${AX}" height="${H}" viewBox="0 0 ${AX} ${H}" aria-hidden="true">${tickTxt(AX - 4)}</svg>
        <div class="pc-scroll"><svg class="pc-plot" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio por factura">${grid}${plot}</svg></div>
      </div>`
    : `<svg class="evo-chart pc-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio por factura">${tickTxt(L - 4)}${grid}${plot}</svg>`;
  return `
    <p class="pc-read small muted" aria-live="polite">${scroll ? 'Desliza a los lados para ver todas las facturas · toca un punto para ver su precio' : 'Toca un punto para ver su precio'}</p>
    ${chart}
    <div class="legend evo-legend"><span><i style="background:#facc15"></i>Todo incluido</span><span><i style="background:#38bdf8"></i>Solo energía</span><span class="muted">€/kWh</span></div>
    ${out.length ? `<p class="muted small hist-note">▲ ${out.length === 1 ? 'Una factura con muy poco consumo se sale' : `${out.length} facturas con muy poco consumo se salen`} del gráfico (${out.map((r) => `${r.label}: ${fmt(r.price)} €/kWh`).join(', ')}).</p>` : ''}`;
}
// Gráfico de precio: arranca en el año elegido y, al tocar una, dice su precio
function bindPriceChart(el, rows) {
  scrollChartTo(el, rows.findLastIndex((r) => r.year === String(selYear)), rows.length);
  const read = el.querySelector('.pc-read');
  const cur = el.querySelector('.pc-cursor');
  el.querySelectorAll('.pc-hit').forEach((h) => h.addEventListener('click', () => {
    const r = rows[Number(h.dataset.i)];
    const cx = Number(h.getAttribute('x')) + Number(h.getAttribute('width')) / 2;
    if (cur) { cur.setAttribute('x1', cx); cur.setAttribute('x2', cx); cur.style.display = ''; }
    const f = (v) => v.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    read.classList.remove('muted');
    read.innerHTML = `<b>${esc(billPeriod(r.b))}</b> · ${f(r.price)} €/kWh todo incluido${r.energy ? ` · ${f(r.energyPrice)} solo energía` : ''} · ${Math.round(r.kwh).toLocaleString(LOCALE)} kWh · ${money(r.total)}`;
  }));
}

// ---------- Consumo ----------
function renderUsage() {
  const profiles = viewProfiles();
  const mm = monthMap(allBills(profiles));
  const mv = (y, m, k = 'kwh') => mm.get(`${y}-${String(m).padStart(2, '0')}`)?.[k] ?? 0;
  const cur = Array.from({ length: 12 }, (_, i) => mv(selYear, i + 1));
  const prev = Array.from({ length: 12 }, (_, i) => mv(selYear - 1, i + 1));
  const t = yearAgg(selYear, profiles);
  // Comparación con el año anterior en los mismos meses con datos
  const both = cur.map((v, i) => (v && prev[i] ? i : -1)).filter((i) => i >= 0);
  const cSame = both.reduce((a, i) => a + cur[i], 0), pSame = both.reduce((a, i) => a + prev[i], 0);
  const dk = both.length ? deltaPct(cSame, pSame) : null;
  // Mes de más y de menos: solo meses completos (con facturas que cubren todos sus días)
  const full = cur.map((v, i) => v && mv(selYear, i + 1, 'days') >= new Date(Date.UTC(selYear, i + 1, 0)).getUTCDate() - 0.5);
  const maxI = cur.reduce((b, v, i) => (full[i] && (b < 0 || v > cur[b]) ? i : b), -1);
  const minI = cur.reduce((b, v, i) => (full[i] && (b < 0 || v < cur[b]) ? i : b), -1);
  const periodShare = t.withPeriods ? { p1: t.p1, p2: t.p2, p3: t.p3 } : null;
  // Todos los meses, del primero al último con facturas (los huecos sin factura, vacíos)
  const allMonths = [];
  const yms = [...mm.keys()].sort();
  if (yms.length) {
    let [yy, mo] = yms[0].split('-').map(Number);
    const [ly, lm] = yms.at(-1).split('-').map(Number);
    while (yy < ly || (yy === ly && mo <= lm)) {
      const ym = `${yy}-${String(mo).padStart(2, '0')}`;
      const a = mm.get(ym);
      allMonths.push({ ym, kwh: a?.kwh ?? 0, days: a?.days ?? 0, total: a?.total ?? 0, prevKwh: mv(yy - 1, mo),
        full: !!a && a.days >= new Date(Date.UTC(yy, mo, 0)).getUTCDate() - 0.5 });
      if (++mo > 12) { mo = 1; yy++; }
    }
  }
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact">
      <p class="label">Consumo ${selYear}</p>
      <p class="net">${kwhText(t.kwh)}</p>
      <p class="muted small">${t.days ? `${kwhText(t.kwhDay, 1)} al día de media` : 'Sin facturas de este año.'}${dk != null ? ` · <span class="${dk > 0 ? 'neg' : 'pos'}">${dk > 0 ? '+' : ''}${pctPlain(dk, 1)}</span> frente a ${selYear - 1} (mismos meses)` : ''}</p>
    </section>
    <section class="summary">
      <div class="pill"><span class="label">Mes de más consumo</span><span class="amount">${maxI >= 0 ? MONTHS[maxI] : '—'}</span><small class="muted">${maxI >= 0 ? kwhText(cur[maxI]) : ''}</small></div>
      <div class="pill"><span class="label">Mes de menos</span><span class="amount">${minI >= 0 ? MONTHS[minI] : '—'}</span><small class="muted">${minI >= 0 ? kwhText(cur[minI]) : ''}</small></div>
    </section>
    ${yearSelector()}
    <section class="group hist-chart-wrap"><div class="list hist-chart-box">${usageChart(allMonths)}</div></section>
    ${periodShare ? periodBar(periodShare) + (t.withPeriods < t.kwh - 1 ? '<p class="muted small amort-note">Solo con las facturas que traen el consumo por periodos.</p>' : '') : ''}
    <section class="group">
      <h2>Por meses de ${selYear}</h2>
      <ul class="movs amort hist-list">
        <li class="mv-year open"><div class="amort-rows">
          <div class="amort-cols usage-cols"><span>Mes</span><span>kWh</span><span>kWh/día</span><span>Año ant.</span><span>Gasto</span></div>
          ${cur.map((v, i) => (v || prev[i] ? `
          <div class="amort-row usage-cols"><span>${MONTHS_SHORT[i]}</span><span>${v ? Math.round(v).toLocaleString(LOCALE) : '—'}</span>
            <span>${v ? (v / mv(selYear, i + 1, 'days')).toLocaleString(LOCALE, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '—'}</span>
            <span class="muted">${prev[i] ? Math.round(prev[i]).toLocaleString(LOCALE) : '—'}</span><span>${v ? numStr2(mv(selYear, i + 1, 'total')) : '—'}</span></div>` : '')).join('')
          || '<div class="amort-row"><span class="muted">Sin datos</span></div>'}
        </div></li>
      </ul>
      <p class="muted small amort-note">Las facturas que abarcan dos meses se reparten entre ellos según sus días.</p>
    </section>`;
  bindYearSelector(el);
  bindUsageChart(el, allMonths);
  return el;
}

// ---------- Precio ----------
function renderPrice() {
  const profiles = viewProfiles();
  const t = yearAgg(selYear, profiles);
  const prev = yearAgg(selYear - 1, profiles);
  const bills = sortBills(allBills(profiles)).reverse().filter((b) => billKwh(b) > 0);
  const rows = bills.map((b) => { const a = finishAgg(addAgg(emptyAgg(), billParts(b))); const e = billEnd(b); return { ...a, label: `${MONTHS_SHORT[Number(e.slice(5, 7)) - 1]} ’${e.slice(2, 4)}`, year: e.slice(0, 4), b }; });
  const billYears = new Map();
  [...rows].reverse().forEach((r) => {
    if (!billYears.has(r.year)) billYears.set(r.year, []);
    billYears.get(r.year).push(r);
  });
  const years = yearsWithData(profiles).filter((y) => yearAgg(y, profiles).kwh > 0).sort((a, b) => b - a);
  const dp = deltaPct(t.price, prev.price);
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact">
      <p class="label">Precio medio ${selYear}</p>
      <p class="net">${t.kwh ? priceText(t.price) : '—'}</p>
      <p class="muted small">Todo incluido: potencia, energía, impuestos y alquiler${dp != null && !isPrivate() ? ` · <span class="${dp > 0 ? 'neg' : 'pos'}">${dp > 0 ? '+' : ''}${pctPlain(dp, 1)}</span> frente a ${selYear - 1}` : ''}</p>
    </section>
    <section class="summary">
      <div class="pill"><span class="label">Precio energía</span><span class="amount">${t.kwh ? priceText(t.energyPrice) : '—'}</span></div>
      <div class="pill"><span class="label">Potencia al día</span><span class="amount">${t.days ? money(t.power / t.days) : '—'}</span></div>
      <div class="pill"><span class="label">Impuestos</span><span class="amount">${t.total ? (isPrivate() ? MASK : pctPlain(t.taxes / t.total, 1)) : '—'}</span><small class="muted">de la factura</small></div>
      <div class="pill"><span class="label">Parte fija</span><span class="amount">${t.total ? (isPrivate() ? MASK : pctPlain((t.power + t.other) / t.total, 1)) : '—'}</span><small class="muted">potencia y alquiler</small></div>
    </section>
    ${yearSelector()}
    <section class="group hist-chart-wrap"><div class="list hist-chart-box">${priceChart(rows)}</div></section>
    <section class="group">
      <h2>Por años</h2>
      <ul class="movs amort hist-list">
        <li class="mv-year open"><div class="amort-rows">
          <div class="amort-cols price-cols"><span>Año</span><span>Gasto</span><span>kWh</span><span>€/kWh</span><span>Var.</span></div>
          ${years.map((y) => { const a = yearAgg(y, profiles), b = yearAgg(y - 1, profiles); const d = deltaPct(a.price, b.price); return `
          <div class="amort-row price-cols"><span>${y}</span><span>${numStr2(a.total)}</span><span>${Math.round(a.kwh).toLocaleString(LOCALE)}</span>
            <span>${isPrivate() ? MASK : a.price.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</span>
            <span class="${d == null || isPrivate() ? '' : d > 0 ? 'neg' : 'pos'}">${d == null ? '—' : isPrivate() ? MASK : `${d > 0 ? '+' : ''}${pctPlain(d, 1)}`}</span></div>`; }).join('')
          || '<div class="amort-row"><span class="muted">Sin datos</span></div>'}
        </div></li>
      </ul>
    </section>
    ${rows.length ? `
    <section class="group">
      <h2>Por factura</h2>
      <ul class="movs amort hist-list">
          ${[...billYears].map(([y, yearRows]) => {
            const total = sumBy(yearRows, (r) => r.total), kwh = sumBy(yearRows, (r) => r.kwh);
            const open = openYears.has(String(y));
            return `<li class="mv-year ${open ? 'open' : ''}" data-y="${y}">
              <button class="mv-year-head ay-head" type="button" aria-expanded="${open}">
                <span class="mv-type">${y}</span>
                <span class="mv-amt pf-amt">${money(total)}<small class="mv-date pf-sub">${isPrivate() ? MASK : `${Math.round(kwh).toLocaleString(LOCALE)} kWh · ${(total / kwh).toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €/kWh`}</small></span>
                <span class="sh-chev">${icon('down', 16)}</span>
              </button>
              ${open ? `<div class="amort-rows">
                <div class="amort-cols price-cols"><span>Factura</span><span>Total</span><span>kWh</span><span>€/kWh</span><span>Energía</span></div>
                ${yearRows.map((r) => `
                <div class="amort-row price-cols" data-bill="${r.b.id}" role="button" tabindex="0"><span>${r.label}</span><span>${numStr2(r.total)}</span><span>${Math.round(r.kwh).toLocaleString(LOCALE)}</span>
                  <span>${isPrivate() ? MASK : r.price.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</span>
                  <span>${isPrivate() || !r.energy ? (isPrivate() ? MASK : '—') : r.energyPrice.toLocaleString(LOCALE, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</span></div>`).join('')}
              </div>` : ''}
            </li>`;
          }).join('')}
      </ul>
    </section>` : ''}`;
  bindYearSelector(el);
  bindPriceChart(el, rows);
  el.querySelectorAll('.mv-year-head').forEach((b) => b.addEventListener('click', () => {
    const y = b.closest('.mv-year').dataset.y;
    if (openYears.has(y)) openYears.delete(y);
    else openYears.add(y);
    render();
  }));
  el.querySelectorAll('[data-bill]').forEach((r) => r.addEventListener('click', () => go(`bill:${r.dataset.bill}`, 'forward')));
  return el;
}

// ---------- Comparar ofertas ----------
// Cuánto habrías pagado con otra oferta en tus facturas de los últimos 12 meses: tus kWh por periodo,
// tus días y potencias, con los impuestos y el alquiler que llevaba cada factura.
const IE_RATE = 0.0511269632; // impuesto especial sobre la electricidad (tipo general)
const DEFAULT_SPLIT = { p1: 0.26, p2: 0.28, p3: 0.46 }; // reparto típico en 2.0TD si la factura no trae periodos
function lastYearBills(profiles) {
  const bills = sortBills(allBills(profiles)).filter((b) => billKwh(b) > 0);
  if (!bills.length) return [];
  const last = dayNo(billEnd(bills[0]));
  return bills.filter((b) => dayNo(billEnd(b)) > last - 365);
}
function periodSplit(bills) {
  const w = bills.filter(hasPeriods);
  const s = { p1: 0, p2: 0, p3: 0 };
  w.forEach((b) => { s.p1 += b.kwh.p1 || 0; s.p2 += b.kwh.p2 || 0; s.p3 += b.kwh.p3 || 0; });
  const tot = s.p1 + s.p2 + s.p3;
  return tot ? { p1: s.p1 / tot, p2: s.p2 / tot, p3: s.p3 / tot } : DEFAULT_SPLIT;
}
function offerCost(o, b, split) {
  const kwh = billKwh(b);
  const k = hasPeriods(b) ? { p1: b.kwh.p1 || 0, p2: b.kwh.p2 || 0, p3: b.kwh.p3 || 0 } : { p1: kwh * split.p1, p2: kwh * split.p2, p3: kwh * split.p3 };
  const e2 = o.e2 || o.e1, e3 = o.e3 || e2;
  const energy = k.p1 * o.e1 + k.p2 * e2 + k.p3 * e3;
  const kw1 = b.powerP1 ?? b.powerP2 ?? 3.45, kw2 = b.powerP2 ?? kw1;
  const power = b.days * (kw1 * o.p1 + kw2 * o.p2);
  const fixed = (o.fixed * b.days * 12) / 365;
  // Impuestos de esa factura: los tipos cambiaron entre 2021 y 2024
  const ieBase = (b.power || 0) + (b.energy || 0) + (b.discount || 0);
  const ie = b.tax != null && ieBase > 0 ? Math.min(0.06, b.tax / ieBase) : IE_RATE;
  const vatBase = billTotal(b) - (b.vat || 0);
  const vatRate = b.vatRate ?? (b.vat != null && vatBase > 0 ? b.vat / vatBase : 0.21);
  const meter = b.meter ?? 0.81 * (b.days / 30);
  const bono = b.other && b.other > 0 && b.other < 3 ? b.other : 0;
  const pre = energy + power + fixed + bono;
  const tax = pre * ie;
  return round2((pre + tax + meter) * (1 + vatRate));
}
// Precios de tu tarifa, deducidos de tus facturas (orientativos). La potencia, como suma de P1 y P2
// por kW contratado (lo que se paga al día por cada kW)
function currentPrices(bills) {
  let e = 0, kwh = 0, p = 0, kwd = 0;
  bills.forEach((b) => {
    if (b.energy != null) { e += (b.energy || 0) + (b.discount || 0); kwh += billKwh(b); }
    if (b.power != null && (b.powerP1 || b.powerP2)) { p += b.power; kwd += b.days * Math.max(b.powerP1 ?? 0, b.powerP2 ?? 0); }
  });
  return { energy: kwh ? e / kwh : null, power: kwd ? p / kwd : null };
}
function renderCompare() {
  const profiles = viewProfiles();
  const p = currentProfile();
  const bills = lastYearBills(profiles);
  const paid = sumBy(bills, (b) => billTotal(b));
  const days = bills.reduce((a, b) => a + b.days, 0);
  const split = periodSplit(bills);
  const offers = (p ? p.offers : data.profiles.flatMap((x) => x.offers)).map((o) => ({ o, cost: sumBy(bills, (b) => offerCost(o, b, split)) })).sort((a, b) => a.cost - b.cost);
  const cp = currentPrices(bills);
  const kwh = bills.reduce((a, b) => a + billKwh(b), 0);
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact">
      <p class="label">Pagado en los últimos 12 meses</p>
      <p class="net amount">${money(paid)}</p>
      <p class="muted small">${bills.length ? `${bills.length} ${bills.length === 1 ? 'factura' : 'facturas'} · ${days} días · ${kwhText(kwh)}` : 'Sube tus facturas para comparar ofertas con tu consumo real.'}</p>
    </section>
    <section class="summary">
      <div class="pill"><span class="label">Tu energía</span><span class="amount">${cp.energy != null ? priceText(cp.energy) : '—'}</span><small class="muted">media, con descuentos</small></div>
      <div class="pill"><span class="label">Tu potencia</span><span class="amount">${cp.power != null ? priceText(cp.power, '€/kW·día') : '—'}</span><small class="muted">P1 + P2, con tus kW</small></div>
    </section>
    <section class="group">
      <h2>Ofertas</h2>
      <div class="blocks">${offers.map(({ o, cost }) => {
        const d = round2(cost - paid);
        return `
        <button class="block" type="button" data-offer="${o.id}" style="--block-color:${d < 0 ? '#34d399' : '#fb7185'}">
          <span class="cat-icon" style="color:${d < 0 ? '#34d399' : '#fb7185'}">${icon('compare')}</span>
          <span class="cat-text"><span class="cat-name">${esc(o.name)}</span><span class="muted small">${bills.length ? `${money(cost)} · ${d < 0 ? 'ahorrarías' : 'pagarías'} ${money(Math.abs(d))}${paid ? ` (${isPrivate() ? MASK : pctPlain(Math.abs(d) / paid)})` : ''}` : 'Sin facturas para comparar'}</span></span>
          <span class="amount ${d < 0 ? 'pos' : 'neg'}">${bills.length ? money(d, true) : ''}</span>
          <span class="chev">${icon('chevron', 16)}</span>
        </button>`;
      }).join('') || '<p class="empty muted small">Aún no has añadido ninguna oferta.</p>'}</div>
      ${p ? `<button class="add-btn offer-add" type="button">${icon('plus', 18)} Añadir oferta</button>` : '<p class="muted small amort-note">Para añadir ofertas, elige abajo una vivienda.</p>'}
      <p class="muted small amort-note">Con tus kWh por periodo (${hasPeriods(bills[0] ?? { kwh: {} }) ? 'de tus facturas' : `reparto estimado ${Math.round(split.p1 * 100)}/${Math.round(split.p2 * 100)}/${Math.round(split.p3 * 100)} %`}), tus potencias y los impuestos y el alquiler de cada factura. Es una estimación: no cuenta servicios añadidos ni permanencias.</p>
    </section>`;
  el.querySelectorAll('[data-offer]').forEach((b) => b.addEventListener('click', () => {
    const owner = data.profiles.find((x) => x.offers.some((o) => o.id === b.dataset.offer));
    openOfferSheet(owner, owner.offers.find((o) => o.id === b.dataset.offer), bills, split, paid);
  }));
  el.querySelector('.offer-add')?.addEventListener('click', () => openOfferSheet(p, null, bills, split, paid));
  return el;
}
function openOfferSheet(owner, existing, bills, split, paid) {
  const o = existing ? { ...existing } : normOffer({ name: '' });
  const back = newSheet();
  const pf = (v, dec = 6) => (v ? v.toLocaleString(LOCALE, { maximumFractionDigits: dec }) : '');
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Oferta">
      <h2 class="sheet-title">${existing ? 'Editar oferta' : 'Nueva oferta'}</h2>
      <label class="field"><span>Nombre</span><input class="o-name" value="${esc(o.name)}" placeholder="Comercializadora y tarifa" maxlength="40"></label>
      <p class="opt-label">Energía (€/kWh)</p>
      <div class="mrow-fields three">
        <label class="field"><span>Punta P1</span><input class="o-e1" inputmode="decimal" value="${pf(o.e1)}"></label>
        <label class="field"><span>Llano P2</span><input class="o-e2" inputmode="decimal" value="${pf(o.e2)}" placeholder="= P1"></label>
        <label class="field"><span>Valle P3</span><input class="o-e3" inputmode="decimal" value="${pf(o.e3)}" placeholder="= P2"></label>
      </div>
      <p class="muted small">Precio único: escríbelo solo en P1.</p>
      <p class="opt-label">Potencia (€/kW·día)</p>
      <div class="mrow-fields">
        <label class="field"><span>P1 punta-llano</span><input class="o-p1" inputmode="decimal" value="${pf(o.p1)}"></label>
        <label class="field"><span>P2 valle</span><input class="o-p2" inputmode="decimal" value="${pf(o.p2)}"></label>
      </div>
      <p class="muted small">Si la oferta lo da en €/kW·año, divide entre 365.</p>
      <label class="field"><span>Cuota fija (€/mes, sin impuestos)</span><input class="o-fixed" inputmode="decimal" value="${pf(o.fixed, 2)}" placeholder="0"></label>
      <p class="o-result"></p>
      <p class="error o-err" role="alert"></p>
      <div class="body-actions">
        ${existing ? '<button class="text-btn o-del" type="button">Eliminar</button>' : '<button class="text-btn o-cancel" type="button">Cancelar</button>'}
        <button class="text-btn done-btn o-save" type="button">Guardar</button>
      </div>
    </div>`;
  const q = (sel) => back.querySelector(sel);
  const read = () => normOffer({ id: o.id, name: q('.o-name').value.trim() || 'Oferta', e1: parseAmount(q('.o-e1').value), e2: parseAmount(q('.o-e2').value),
    e3: parseAmount(q('.o-e3').value), p1: parseAmount(q('.o-p1').value), p2: parseAmount(q('.o-p2').value), fixed: parseAmount(q('.o-fixed').value) });
  const upd = () => {
    const x = read();
    if (!bills.length || !x.e1) { q('.o-result').innerHTML = ''; return; }
    const cost = sumBy(bills, (b) => offerCost(x, b, split));
    const d = round2(cost - paid);
    q('.o-result').innerHTML = `Con esta oferta: <b>${money(cost)}</b> en 12 meses · <span class="${d < 0 ? 'pos' : 'neg'}">${d < 0 ? 'ahorro' : 'sobrecoste'} ${money(Math.abs(d))}</span>`;
  };
  back.querySelectorAll('input').forEach((i) => i.addEventListener('input', upd));
  upd();
  q('.o-cancel')?.addEventListener('click', closeSheet);
  q('.o-del')?.addEventListener('click', () => {
    change(() => { owner.offers = owner.offers.filter((x) => x.id !== o.id); });
    closeSheet(); render();
    showToast('Oferta eliminada', { action: { label: 'Deshacer', run: undo } });
  });
  q('.o-save').addEventListener('click', () => {
    const x = read();
    if (!x.e1 || x.e1 > 2) return void (q('.o-err').textContent = 'Escribe el precio de la energía en €/kWh (por ejemplo 0,1299).');
    if (x.p1 > 1 || x.p2 > 1) return void (q('.o-err').textContent = 'La potencia va en €/kW·día (por ejemplo 0,0863). Si la tienes al año, divide entre 365.');
    change(() => {
      if (existing) owner.offers = owner.offers.map((y) => (y.id === x.id ? x : y));
      else owner.offers.push(x);
    });
    closeSheet(); render();
  });
}

// ---------- Documentos ----------
function renderDocuments() {
  const profiles = viewProfiles();
  const lights = sortBills(allBills(profiles).filter((b) => b.file)), phones = sortPhones(allPhones(profiles).filter((b) => b.file));
  const all = [...lights, ...phones], total = all.reduce((a, x) => a + x.file.size, 0);
  const el = document.createElement('div');
  const group = (title, list, attr, color, ic, name) => (list.length ? `
    <section class="group"><h2>${title} <span class="hint">· ${list.length}</span></h2>
      <div class="blocks">${list.map((b) => `
        <button class="block" type="button" ${attr}="${b.id}" style="--block-color:${color}">
          <span class="cat-icon" style="color:${color}">${icon(ic)}</span>
          <span class="cat-text"><span class="cat-name">${esc(name(b))}</span><span class="muted small">${esc(b.file.name)} · ${sizeText(b.file.size)}</span></span>
          <span class="chev">${icon('chevron', 16)}</span>
        </button>`).join('')}</div>
    </section>` : '');
  const parts = [group('Energía', lights, 'data-doc', '#f59e0b', 'bills', billPeriod), group('Telefonía', phones, 'data-tdoc', '#3b82f6', 'tbills', (b) => phTitle(b).replace('Factura de ', '').replace(/^./, (x) => x.toUpperCase()))];
  el.innerHTML = `
    <section class="hero compact">
      <p class="label">Documentos guardados</p>
      <p class="net">${all.length}</p>
      <p class="muted small">${all.length ? `${sizeText(total)} en este dispositivo` : 'Los PDF de tus facturas aparecerán aquí.'}</p>
    </section>
    ${(isPhone() ? parts.reverse() : parts).join('') || '<p class="empty muted">No hay documentos.</p>'}`;
  el.querySelectorAll('[data-doc]').forEach((btn) => btn.addEventListener('click', () => { const b = findBill(btn.dataset.doc).b; openFile(b.file, billTitle(b)); }));
  el.querySelectorAll('[data-tdoc]').forEach((btn) => btn.addEventListener('click', () => { const b = findPhone(btn.dataset.tdoc).b; openFile(b.file, phTitle(b)); }));
  return el;
}

// ---------- Datos de ejemplo ----------
// Una vivienda con peaje 2.0TD, 4,6 kW y consumo con más gasto en invierno y verano.
function loadDemo() {
  const p = currentProfile() ?? data.profiles[0];
  const now = new Date();
  const SEASON = [1.35, 1.2, 1.0, 0.85, 0.8, 0.95, 1.25, 1.3, 0.95, 0.85, 1.05, 1.3];
  const bills = [];
  for (let i = 18; i >= 1; i--) {
    const s = new Date(Date.UTC(now.getFullYear(), now.getMonth() - i, 1));
    const e = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + 1, 0));
    const days = e.getUTCDate();
    const m = s.getUTCMonth();
    const kwh = Math.round(9.2 * days * SEASON[m] * (0.95 + ((i * 37) % 10) / 100));
    const k = { p1: Math.round(kwh * 0.25), p2: Math.round(kwh * 0.29) };
    k.p3 = kwh - k.p1 - k.p2;
    const ePrice = s.getUTCFullYear() < now.getFullYear() ? 0.142 : 0.129;
    const energy = round2(k.p1 * (ePrice + 0.06) + k.p2 * ePrice + k.p3 * (ePrice - 0.035));
    const power = round2(days * 4.6 * (0.0863 + 0.0029));
    const bono = round2(days * 0.0127);
    const tax = round2((energy + power + bono) * IE_RATE);
    const meter = round2(days * 0.0267);
    const vat = round2((energy + power + bono + tax + meter) * 0.21);
    bills.push(normBill({ start: s.toISOString().slice(0, 10), end: e.toISOString().slice(0, 10), days, company: 'Eléctrica de ejemplo', tariff: '2.0TD',
      powerP1: 4.6, powerP2: 4.6, kwh: k, kwhTotal: kwh, power, energy, other: bono, tax, meter, vat, vatRate: 0.21,
      total: round2(energy + power + bono + tax + meter + vat), demo: true }));
  }
  change(() => {
    p.bills.push(...bills);
    if (!p.offers.length) p.offers.push(normOffer({ name: 'Oferta de ejemplo (precio único)', e1: 0.1149, p1: 0.0830, p2: 0.0035 }));
  });
  openYears.add(String(now.getFullYear()));
  render();
  showToast('Datos de ejemplo cargados');
}
function clearDemo() {
  change(() => { data.profiles.forEach((p) => { p.bills = p.bills.filter((b) => !b.demo); p.offers = p.offers.filter((o) => !/de ejemplo/.test(o.name)); p.phones = p.phones.filter((b) => !b.demo); p.phoneOffers = p.phoneOffers.filter((o) => !/de ejemplo/.test(o.name)); }); });
  render();
  showToast('Datos de ejemplo borrados', { action: { label: 'Deshacer', run: undo } });
}


// ---------- Importar/exportar copia ----------
// Un archivo con todas las nóminas y sus documentos (en base64) para pasarlo a otro dispositivo.
const BACKUP_MARKS = ['BillCTRL-copia', 'WattCTRL-copia']; // también las de cuando la app se llamaba WattCTRL
const blobToB64 = (blob) => new Promise((resolve) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1]);
  r.readAsDataURL(blob);
});
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
async function exportBackup() {
  const out = { mark: BACKUP_MARKS[0], version: APP_VERSION, at: new Date().toISOString(), data, files: {} };
  for (const f of fileRefs()) {
    const blob = await files.get(f.id).catch(() => null);
    if (blob) out.files[f.id] = { type: blob.type, b64: await blobToB64(blob) };
  }
  const name = `BillCTRL copia ${new Date().toISOString().slice(0, 10)}.txt`;
  const blob = new Blob([JSON.stringify(out)], { type: 'text/plain' });
  const file = new File([blob], name, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  downloadBlob(blob, name);
}
async function importBackup(file) {
  let obj;
  try { obj = JSON.parse(await file.text()); } catch {}
  if (!BACKUP_MARKS.includes(obj?.mark)) return showToast('Ese archivo no es una copia de BillCTRL.', { warn: true });
  if (!(await confirmSheet('Importar copia', 'Se sustituirán todas las facturas de este dispositivo por las de la copia.', 'Importar'))) return;
  await files.clear().catch(() => {});
  for (const [id, f] of Object.entries(obj.files || {})) {
    const bytes = b64.dec(f.b64);
    await files.put(id, new Blob([bytes], { type: f.type }));
  }
  trackUndo();
  data = normData(obj.data);
  persist();
  if (!validView(viewId)) viewId = data.profiles[0].id;
  go('summary');
  showToast('Copia importada');
}
function openBackupSheet() {
  const back = newSheet();
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Importar/exportar copia">
      <h2 class="sheet-title">Importar/exportar copia</h2>
      <p class="muted small">Guarda todas tus facturas, con sus documentos, en un archivo y cárgalo en otro dispositivo sin usar la nube. No se copian el nivel de seguridad ni la apariencia.</p>
      <button class="add-btn b-export" type="button">${icon('upload', 18)} Exportar copia</button>
      <label class="add-btn b-import">${icon('swap', 18)} Importar copia<input type="file" accept=".txt,text/plain" hidden></label>
      <div class="body-actions"><span></span><button class="text-btn done-btn b-close" type="button">Listo</button></div>
    </div>`;
  back.querySelector('.b-export').addEventListener('click', () => { closeSheet(); exportBackup(); });
  back.querySelector('.b-import input').addEventListener('change', (e) => { const f = e.target.files[0]; closeSheet(); if (f) importBackup(f); });
  back.querySelector('.b-close').addEventListener('click', closeSheet);
}

// ---------- Sincronización en la nube ----------
// Igual que en UnderCTRL: cuenta con usuario y contraseña (crearla pide la clave de registro, la
// misma de UnderCTRL) y cifrado de extremo a extremo: los datos y los PDF se cifran aquí
// (PBKDF2 + AES-256-GCM) antes de subirse; el servidor solo guarda bloques ilegibles.
// Las claves derivan con sal propia («watt-…»): mismo usuario que en otras apps, cuenta distinta.
const SYNC_KEY = 'watt:sync';
const SYNC_API = '/api/sync';
const SYNC_EVERY_MS = 3 * 60 * 1000; // sincronización periódica mientras la app está abierta
const PBKDF2_ITERATIONS = 310000;
const BACKUP_CHECK_MS = 6.5 * 24 * 3600e3; // copia de seguridad semanal en la nube
const utf8 = new TextEncoder();

let sync = load(SYNC_KEY, null); // { username, user, auth, key, rev, dirty, at, backupAt }
const saveSync = () => { if (sync) save(SYNC_KEY, sync); else { try { localStorage.removeItem(SYNC_KEY); } catch {} } };
let pushTimer = null;
let syncBusy = false;
let syncError = '';
let backupBusy = false;

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256hex = async (text) => hex(await crypto.subtle.digest('SHA-256', utf8.encode(text)));
// base64 por trozos (los datos pueden ser grandes para String.fromCharCode(...bytes))
const toB64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (str) => Uint8Array.from(atob(str), (ch) => ch.charCodeAt(0));

async function deriveAccount(username, password) {
  const u = username.trim().toLowerCase();
  const base = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = (salt) => crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: utf8.encode(salt), iterations: PBKDF2_ITERATIONS }, base, 256);
  // Dos claves independientes: una para identificarse y otra (que nunca sale de aquí) para cifrar.
  const [auth, key] = await Promise.all([bits(`watt-auth:${u}`), bits(`watt-enc:${u}`)]);
  return { username: u, user: await sha256hex(`watt-user:${u}`), auth: hex(auth), key: toB64(key) };
}

const aesKey = () => crypto.subtle.importKey('raw', fromB64(sync.key), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function encryptBytes(bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(), bytes);
  return `${toB64(iv)}.${toB64(ct)}`;
}
async function decryptBytes(blob) {
  const [iv, ct] = blob.split('.');
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) }, await aesKey(), fromB64(ct));
}
const encryptData = (obj) => encryptBytes(utf8.encode(JSON.stringify(obj)));
const decryptData = async (blob) => JSON.parse(new TextDecoder().decode(await decryptBytes(blob)));

async function syncCall(action, extra = {}, account = sync) {
  const body = JSON.stringify({ action, user: account.user, auth: account.auth, ...extra });
  const res = await fetch(SYNC_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    // Al salir de la app, que la subida termine aunque se cierre (Safari lo limita a 64 KB).
    keepalive: document.hidden && body.length < 60000,
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(out.error || `http ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return out;
}

const syncErrorText = (err) => ({
  auth: 'Usuario o contraseña incorrectos.',
  exists: 'Ese nombre de usuario ya existe. Elige otro o entra con tu cuenta.',
  'too-many': 'Demasiados intentos. Espera 15 minutos.',
  invite: 'La clave de registro no es correcta.',
  'not-configured': 'Falta conectar la base de datos en Vercel (Storage → Upstash Redis).',
}[err.message] || 'No se pudo conectar con la nube. Se reintentará.');

const hasAnyData = () => data.profiles.some((p) => [...p.bills, ...p.phones].some((b) => !b.demo) || p.offers.length || p.phoneOffers.length);
// Archivos a los que apuntan los datos (facturas)
const fileRefs = () => data.profiles.flatMap((p) => [...p.bills, ...p.phones]).map((x) => x.file).filter(Boolean);

function applyRemote(obj) {
  // Un dispositivo con la versión anterior (WattCTRL) guarda sin la parte de telefonía: se conserva la de aquí
  let healed = false;
  (obj?.profiles || []).forEach((p) => {
    const mine = 'phones' in p ? null : profileById(p.id);
    if (mine?.phones.length || mine?.phoneOffers.length) { p.phones = mine.phones; p.phoneOffers = mine.phoneOffers; healed = true; }
  });
  data = normData(obj);
  if (healed && sync) sync.dirty = true;
  save(STORAGE_KEY, data);
  undoStack.length = 0; // los cambios llegados de otro dispositivo no se deshacen desde aquí
  updateUndoBtn();
  if (!validView(viewId)) viewId = data.profiles[0].id;
  fixDetail();
  render();
}

// Marca cambios locales para subir (se agrupan unos segundos).
function markDirty() {
  if (!sync) return;
  sync.dirty = true;
  saveSync();
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => syncNow(), 1500);
}

// PDF: se suben los que falten en la nube y se bajan los que falten en este dispositivo.
async function syncFiles() {
  const refs = fileRefs();
  if (!refs.length) return;
  const remote = new Set((await syncCall('file-list')).ids);
  const here = new Set(await files.keys());
  for (const f of refs) {
    if (here.has(f.id) === remote.has(f.id)) continue; // en los dos sitios (o en ninguno)
    const local = here.has(f.id) ? await files.get(f.id).catch(() => null) : null;
    if (local && !remote.has(f.id)) {
      await syncCall('file-put', { id: f.id, blob: await encryptBytes(await local.arrayBuffer()) });
    } else if (!local && remote.has(f.id)) {
      const { blob } = await syncCall('file-get', { id: f.id });
      await files.put(f.id, new Blob([await decryptBytes(blob)], { type: f.type || 'application/pdf' }));
    }
  }
}

// Descarga cambios y sube los locales. Devuelve true si todo fue bien.
async function syncNow({ interactive = false } = {}) {
  if (!sync || syncBusy) return false;
  syncBusy = true;
  clearTimeout(pushTimer);
  try {
    const remote = await syncCall('pull');
    if (remote.rev > sync.rev && remote.blob) {
      if (sync.dirty) {
        // Cambios en los dos lados: se pregunta qué versión conservar.
        const keepCloud = await chooseSheet(
          'Cambios en dos dispositivos',
          'Hay cambios en la nube hechos desde otro dispositivo y también cambios en este que aún no se habían subido. ¿Qué versión quieres conservar?',
          [{ label: 'Los de la nube', value: true }, { label: 'Los de este dispositivo', value: false }],
        );
        if (keepCloud) {
          applyRemote(await decryptData(remote.blob));
          sync.dirty = false;
        }
      } else {
        applyRemote(await decryptData(remote.blob));
      }
      sync.rev = remote.rev;
    }
    if (sync.dirty) {
      const blob = await encryptData(data);
      try {
        const out = await syncCall('push', { blob, baseRev: sync.rev });
        sync.rev = out.rev;
        sync.dirty = false;
      } catch (err) {
        if (err.status !== 409) throw err;
        syncBusy = false;
        return syncNow({ interactive }); // alguien subió justo antes: se vuelve a comparar
      }
    }
    await syncFiles();
    sync.at = Date.now();
    syncError = '';
    saveSync();
    setTimeout(weeklyBackup, 0);
    setTimeout(checkInbox, 0);
    return true;
  } catch (err) {
    console.warn(err);
    syncError = syncErrorText(err);
    if (interactive) showToast(syncError, { warn: true });
    return false;
  } finally {
    syncBusy = false;
  }
}

// Copia de seguridad semanal de los datos (el servidor guarda las 12 últimas), cifrada igual.
async function weeklyBackup() {
  if (!sync || backupBusy || Date.now() - (sync.backupAt || 0) < BACKUP_CHECK_MS) return;
  backupBusy = true;
  try {
    const out = await syncCall('backup', { blob: await encryptData(data) });
    sync.backupAt = out.at;
    saveSync();
  } catch (err) {
    console.warn('copia de seguridad', err);
  } finally {
    backupBusy = false;
  }
}

async function pullFromCloud() {
  if (!sync) return false;
  for (let i = 0; syncBusy && i < 50; i++) await new Promise((r) => setTimeout(r, 100));
  syncBusy = true;
  clearTimeout(pushTimer);
  try {
    const remote = await syncCall('pull');
    if (remote.blob) applyRemote(await decryptData(remote.blob));
    sync.rev = remote.rev;
    sync.dirty = false;
    await syncFiles();
    sync.at = Date.now();
    syncError = '';
    saveSync();
    return true;
  } catch (err) {
    console.warn(err);
    syncError = syncErrorText(err);
    showToast(syncError, { warn: true });
    return false;
  } finally {
    syncBusy = false;
  }
}

function syncStatusText() {
  if (!sync) return 'Desactivada';
  if (syncError) return syncError;
  if (sync.dirty) return 'Cambios pendientes de subir';
  if (!sync.at) return 'Pendiente';
  const mins = Math.round((Date.now() - sync.at) / 60000);
  return `Al día · ${mins < 1 ? 'hace un momento' : mins < 60 ? `hace ${mins} min` : new Date(sync.at).toLocaleString(LOCALE, { dateStyle: 'short', timeStyle: 'short' })}`;
}

// Panel con dos o más opciones; resuelve con el `value` elegido.
function chooseSheet(title, text, options) {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'sheet-backdrop';
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <h2 class="sheet-title">${esc(title)}</h2>
        <p class="muted">${esc(text)}</p>
        <div class="choice-list">${options.map((o, i) => `<button class="text-btn ${i === 0 ? 'done-btn' : ''}" data-i="${i}" type="button">${esc(o.label)}</button>`).join('')}</div>
      </div>`;
    back.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      back.remove();
      resolve(options[b.dataset.i].value);
    }));
    document.body.append(back);
  });
}

// ---------- Facturas automáticas ----------
// El programa del Mac InboxCTRL (común a las apps CTRL; ficha en inbox.json) vigila la carpeta de facturas y deja las nuevas, cifradas con la
// clave de la cuenta, en una bandeja de la nube. Aquí se recogen tras cada sincronización: se leen, se
// guardan, se sube el resultado y solo entonces se quitan de la bandeja. Un turno en el servidor evita
// que dos dispositivos abiertos a la vez guarden la misma.
const PUSH_KEY = 'watt:push';
let pushState = load(PUSH_KEY, null); // { device, on, at }
const savePush = () => save(PUSH_KEY, pushState);
const deviceId = () => {
  if (!pushState?.device) { pushState = { on: false, at: 0, ...pushState, device: hex(crypto.getRandomValues(new Uint8Array(16))) }; savePush(); }
  return pushState.device;
};
let inboxBusy = false;
const INBOX_BATCH = 5; // facturas que se guardan en la nube y se quitan de la bandeja de cada vez
const INBOX_TRY_KEY = 'watt:inbox-try'; // la que se está leyendo (si la app se cierra, queda aquí)
const inboxLater = new Set(); // facturas que se dejaron sin revisar: se vuelven a ofrecer al abrir la app otra vez
const countBills = () => data.profiles.reduce((a, p) => a + p.bills.length + p.phones.length, 0);

async function checkInbox() {
  // Ni con la app bloqueada ni con una ventana abierta (se cerraría lo que se esté escribiendo)
  if (!sync || inboxBusy || !unlocked || document.hidden || document.querySelector('.sheet-backdrop')) return;
  inboxBusy = true;
  const account = sync;
  const done = [], review = [];
  let taken = false;
  try {
    const take = async () => (await syncCall('inbox-take', { device: deviceId() })).items.filter((x) => !inboxLater.has(x.id));
    const items = await take();
    taken = items.length > 0;
    // Si la app se cerró leyendo una factura, esa va la última: que no impida guardar las demás
    const stuck = load(INBOX_TRY_KEY, null);
    if (stuck) items.sort((a, b) => (a.id === stuck) - (b.id === stuck));
    const bad = [];
    let finished = [];
    // Primero la nube y después se vacía la bandeja: si algo falla, la factura sigue ahí
    const settle = async () => {
      if (sync !== account || !finished.length || !(await flushSync())) return;
      for (const id of finished) await syncCall('inbox-done', { id });
      finished = [];
    };
    for (const [n, it] of items.entries()) {
      // De pocas en pocas: si la app se cierra a medias, sigue donde estaba. Y se renueva el turno (2 min)
      if (n && n % INBOX_BATCH === 0) {
        await settle();
        if (sync !== account || finished.length || !(await take()).length) break;
      }
      if (document.hidden || !unlocked) break; // el resto, al volver a la app
      if (items.length > 1) showToast(`Leyendo facturas nuevas: ${n + 1} de ${items.length}…`);
      const got = await syncCall('inbox-get', { id: it.id }).catch((err) => { if (err.status === 404) return null; throw err; });
      if (!got) { finished.push(it.id); continue; }
      const name = new TextDecoder().decode(await decryptBytes(it.name));
      const f = new File([await decryptBytes(got.blob)], name, { type: 'application/pdf' });
      if (sync !== account) return;
      save(INBOX_TRY_KEY, it.id);
      const r = await storeBill(f, null);
      save(INBOX_TRY_KEY, null);
      if (r.status === 'review') { review.push({ ...r, id: it.id, file: f }); continue; }
      if (r.status === 'done') {
        done.push(r);
        // Lo que llega solo no se deshace (la bandeja ya se habrá vaciado): si sobra, se borra a mano
        undoStack.length = 0;
        updateUndoBtn();
      }
      if (r.status === 'bad') bad.push(name);
      finished.push(it.id);
    }
    await settle();
    if (sync !== account) return;
    if (bad.length) showToast(bad.length === 1 ? `«${bad[0]}» no parece una factura de luz ni de teléfono: no se ha guardado.` : `${bad.length} documentos no parecen facturas: no se han guardado.`, { warn: true });
    else if (items.length > 1 && !done.length) showToast('No había nada nuevo que guardar.');
    if (done.length) {
      done.forEach((x) => openYears.add(String(itemYear(x))));
      selYear = Math.max(...done.map(itemYear));
      render();
      showToast(done.length === 1 ? `Factura nueva guardada: ${itemText(done[0])}, ${money(itemTotal(done[0]))}${itemExtra(done[0])}` : `${done.length} facturas nuevas guardadas`,
        { action: { label: 'Ver', run: () => openItems(done) } });
    }
    for (const [i, item] of review.entries()) {
      if (document.hidden || !unlocked) break;
      const before = countBills();
      await new Promise((resolve) => reviewSheet(item, resolve, review.length > 1 ? `${i + 1} de ${review.length}` : ''));
      if (sync !== account) return;
      if (countBills() > before && await flushSync()) await syncCall('inbox-done', { id: item.id });
      else inboxLater.add(item.id);
    }
  } catch (err) {
    console.warn('bandeja de facturas', err);
  } finally {
    if (taken && sync) syncCall('inbox-free', { device: deviceId() }).catch(() => {});
    inboxBusy = false;
  }
}
// Sube los cambios pendientes ya (espera si hay otra sincronización en marcha). true si no queda nada por subir.
async function flushSync() {
  for (let i = 0; i < 3 && sync?.dirty; i++) {
    for (let k = 0; syncBusy && k < 300; k++) await new Promise((r) => setTimeout(r, 100));
    if (sync?.dirty) await syncNow();
  }
  return !!sync && !sync.dirty;
}

// Avisos: el push llega vacío y el texto lo pone sw.js. En el iPhone solo existen con la app instalada.
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function subscribePush() {
  const { publicKey } = await syncCall('push-key');
  const key = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  // Una suscripción hecha con otra clave no serviría: se rehace
  if (sub && toB64(sub.options.applicationServerKey) !== toB64(key)) { await sub.unsubscribe(); sub = null; }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await syncCall('push-sub', { device: deviceId(), sub: sub.toJSON() });
  pushState = { ...pushState, on: true, at: Date.now() };
  savePush();
}
function stopPush() {
  if (!pushState?.on) return;
  if (sync) syncCall('push-del', { device: pushState.device }).catch(() => {});
  pushState = { ...pushState, on: false };
  savePush();
}
// El sistema puede cambiar la suscripción: una vez al día se vuelve a mandar
function refreshPush() {
  if (!sync || !pushState?.on || !canPush() || Notification.permission !== 'granted' || Date.now() - pushState.at < 864e5) return;
  subscribePush().catch((err) => console.warn('avisos', err));
}

function openAutoSheet() {
  const back = newSheet();
  const agoText = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    return m < 2 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 48 * 60 ? `hace ${Math.round(m / 60)} h` : `el ${new Date(t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' })}`;
  };
  let info = null, note = '';
  const draw = () => {
    const on = !!pushState?.on && canPush() && Notification.permission === 'granted';
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Facturas automáticas">
        <h2 class="sheet-title">Facturas automáticas</h2>
        <p class="muted small"><b>InboxCTRL</b>, el programa de tu Mac, vigila las carpetas de facturas de la luz y del teléfono. Cuando aparece una nueva, la cifra y la manda aquí: se lee y se guarda sola al abrir la app.</p>
        ${!sync ? `<p>Para usarlo hace falta la sincronización en la nube.</p>
        <div class="choice-list"><button class="text-btn done-btn a-sync" type="button">Activar la nube</button>` : `
        <p class="small a-mac">${!info ? 'Consultando…' : !info.seenAt ? 'El Mac aún no se ha conectado con esta cuenta: añade la conexión en InboxCTRL.' : `Mac: última conexión ${agoText(info.seenAt)}${info.lastAt ? ` · última factura recibida ${agoText(info.lastAt)}` : ''}${info.pending ? ` · ${info.pending} por recoger` : ''}`}</p>
        <p class="small">Avisos en este dispositivo: <b>${on ? 'activados' : 'desactivados'}</b></p>
        <p class="small muted a-note" role="status">${esc(note || (!canPush() ? (ios ? 'Para recibir avisos, añade la app a la pantalla de inicio (Compartir › Añadir a pantalla de inicio) y ábrela desde allí.' : 'Este navegador no admite avisos.')
          : Notification.permission === 'denied' ? 'Las notificaciones están bloqueadas para BillCTRL: actívalas en los ajustes del dispositivo.' : ''))}</p>
        <div class="choice-list">
          ${on ? `<button class="text-btn done-btn a-test" type="button">Probar el aviso</button>
          <button class="text-btn a-off" type="button">Desactivar avisos</button>`
          : canPush() && Notification.permission !== 'denied' ? '<button class="text-btn done-btn a-on" type="button">Activar avisos</button>' : ''}
          <button class="text-btn a-check" type="button">Buscar facturas nuevas</button>`}
          <button class="text-btn a-close" type="button">Cerrar</button>
        </div>
      </div>`;
    const on$ = (sel, fn) => back.querySelector(sel)?.addEventListener('click', fn);
    on$('.a-close', closeSheet);
    on$('.a-sync', openSyncSheet);
    on$('.a-check', async () => { closeSheet(); showToast('Buscando facturas nuevas…'); inboxLater.clear(); if (!(await syncNow({ interactive: true }))) return; const { pending } = await syncCall('inbox-info').catch(() => ({})); if (pending === 0) showToast('No hay facturas nuevas.'); });
    on$('.a-off', () => { stopPush(); note = ''; draw(); });
    on$('.a-on', async (e) => {
      e.target.disabled = true;
      try {
        if (await Notification.requestPermission() === 'granted') { await subscribePush(); note = 'Listo: te avisaré cuando llegue una factura.'; }
        else note = 'No se ha dado permiso para las notificaciones.';
      } catch (err) { console.warn(err); note = 'No se han podido activar los avisos. Inténtalo de nuevo con conexión.'; }
      draw();
    });
    on$('.a-test', async () => {
      try { note = (await syncCall('push-test', { device: deviceId() })).sent ? 'Aviso enviado: debería llegar en unos segundos.' : 'No se ha podido enviar. Desactiva los avisos y vuelve a activarlos.'; }
      catch (err) { note = syncErrorText(err); }
      draw();
    });
  };
  draw();
  if (sync) syncCall('inbox-info').then((x) => { info = x; }).catch(() => { info = { seenAt: null }; note = 'No se pudo conectar con la nube.'; }).then(() => { if (back.isConnected) draw(); });
}

// Pantalla de la cuenta: crear, entrar o ver el estado.
function openSyncSheet() {
  const back = newSheet();

  const renderConnected = () => {
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Sincronización en la nube">
        <h2 class="sheet-title">Sincronización en la nube</h2>
        <p>Conectado como <b>${esc(sync.username)}</b></p>
        <p class="muted small s-status">${esc(syncStatusText())}</p>
        <p class="muted small">Las facturas y sus PDF se cifran en este dispositivo antes de subirse. Entra con el mismo usuario y contraseña en tu otro iPhone, iPad u ordenador para verlos.</p>
        <div class="choice-list">
          <button class="text-btn done-btn s-now" type="button">${icon('refresh', 16)} Sincronizar ahora</button>
          <button class="text-btn s-pull" type="button">Traer los datos de la nube</button>
          <button class="text-btn s-logout" type="button">Desconectar este dispositivo</button>
          <button class="text-btn s-close" type="button">Cerrar</button>
        </div>
      </div>`;
    back.querySelector('.s-close').addEventListener('click', closeSheet);
    back.querySelector('.s-now').addEventListener('click', async () => {
      back.querySelector('.s-status').textContent = 'Sincronizando…';
      await syncNow({ interactive: true });
      back.querySelector('.s-status').textContent = syncStatusText();
    });
    back.querySelector('.s-pull').addEventListener('click', async () => {
      if (!confirm('Se sustituirán los datos de este dispositivo por los guardados en la nube (los de tus otros dispositivos). Lo que no se haya subido desde aquí se perderá. ¿Continuar?')) return;
      back.querySelector('.s-status').textContent = 'Descargando…';
      const ok = await pullFromCloud();
      back.querySelector('.s-status').textContent = syncStatusText();
      if (ok) showToast('Datos traídos de la nube.');
    });
    back.querySelector('.s-logout').addEventListener('click', () => {
      if (!confirm('¿Desconectar este dispositivo? Los datos se quedan en él, pero dejarán de sincronizarse.')) return;
      stopPush(); // este dispositivo deja de recibir avisos de la cuenta
      sync = null;
      saveSync();
      closeSheet();
      showToast('Sincronización desactivada en este dispositivo.');
    });
  };

  const renderForm = (mode = hasAnyData() ? 'create' : 'login') => {
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Sincronización en la nube">
        <h2 class="sheet-title">Sincronización en la nube</h2>
        <p class="muted small">Tus datos se cifran en este dispositivo con tu contraseña antes de subirse: nadie más puede leerlos, ni siquiera el servidor. <b>Si olvidas la contraseña no se pueden recuperar.</b></p>
        <div class="seg s-mode" role="group" aria-label="Cuenta">
          <button type="button" data-mode="create">Crear cuenta</button><button type="button" data-mode="login">Ya tengo cuenta</button>
        </div>
        <label class="field"><span>Usuario</span><input class="s-user" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40"></label>
        <label class="field"><span>Contraseña</span><input class="s-pass" type="password" autocomplete="${mode === 'create' ? 'new-password' : 'current-password'}" maxlength="128"></label>
        ${mode === 'create' ? `<label class="field"><span>Repite la contraseña</span><input class="s-pass2" type="password" autocomplete="new-password" maxlength="128"></label>
        <label class="field"><span>Clave de registro</span><input class="s-invite" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" placeholder="Clave administrador"></label>` : ''}
        <p class="s-error error" role="alert"></p>
        <div class="body-actions">
          <button class="text-btn s-cancel" type="button">Cancelar</button>
          <button class="text-btn done-btn s-go" type="button">${mode === 'create' ? 'Crear cuenta' : 'Entrar'}</button>
        </div>
      </div>`;
    const q = (sel) => back.querySelector(sel);
    back.querySelectorAll('[data-mode]').forEach((b) => {
      b.classList.toggle('on', b.dataset.mode === mode);
      b.addEventListener('click', () => renderForm(b.dataset.mode));
    });
    q('.s-cancel').addEventListener('click', closeSheet);
    q('.s-user').focus();

    q('.s-go').addEventListener('click', async () => {
      const err = q('.s-error');
      const username = q('.s-user').value.trim();
      const password = q('.s-pass').value;
      if (username.length < 3) return void (err.textContent = 'El usuario debe tener al menos 3 caracteres.');
      if (password.length < 8) return void (err.textContent = 'La contraseña debe tener al menos 8 caracteres.');
      if (mode === 'create' && password !== q('.s-pass2').value) return void (err.textContent = 'Las contraseñas no coinciden.');
      if (mode === 'create' && !q('.s-invite').value.trim()) return void (err.textContent = 'Introduce la clave de registro.');

      const btn = q('.s-go');
      btn.disabled = true;
      btn.textContent = 'Un momento…';
      err.textContent = '';
      try {
        const account = await deriveAccount(username, password);
        if (mode === 'create') {
          await syncCall('register', { invite: q('.s-invite').value.trim() }, account);
          sync = { ...account, rev: 0, dirty: true, at: null };
          saveSync();
          await syncNow({ interactive: true });
          showToast('Cuenta creada. Tus facturas ya están en la nube, cifradas.');
        } else {
          const remote = await syncCall('pull', {}, account);
          sync = { ...account, rev: 0, dirty: false, at: null };
          if (remote.blob) {
            const cloud = await decryptData(remote.blob);
            const useCloud = !hasAnyData() || await chooseSheet(
              'Este dispositivo ya tiene datos',
              '¿Qué datos quieres conservar? Los otros se sustituirán.',
              [{ label: 'Los de la nube', value: true }, { label: 'Los de este dispositivo', value: false }],
            );
            if (useCloud) applyRemote(cloud);
            sync.rev = remote.rev;
            sync.dirty = !useCloud;
          } else {
            sync.dirty = true; // cuenta vacía: se suben los datos de aquí
          }
          saveSync();
          await syncNow({ interactive: true });
          showToast('Dispositivo conectado a tu cuenta.');
        }
        closeSheet();
      } catch (e) {
        console.warn(e);
        if (mode === 'login') sync = load(SYNC_KEY, null);
        err.textContent = syncErrorText(e);
        btn.disabled = false;
        btn.textContent = mode === 'create' ? 'Crear cuenta' : 'Entrar';
      }
    });
  };

  if (sync) renderConnected();
  else renderForm();
}

function openInfoSheet() {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop center';
  back.innerHTML = `
    <div class="sheet info-sheet" role="dialog" aria-modal="true" aria-label="Información">
      <span class="install-logo">${logoSVG(56)}</span>
      <h2 class="sheet-title">BillCTRL</h2>
      <p class="small muted">Versión ${APP_VERSION} · by OmT Finance</p>
      <p class="small">Guarda tus facturas de la luz y del teléfono e internet con su PDF: las lee solas, ordena sus datos y te dice qué pagas, cómo cambia y si te compensa otra oferta.</p>
      <p class="small muted">Tus facturas se guardan en este dispositivo. Con la sincronización en la nube activada, se cifran en tu dispositivo antes de subirse.</p>
      <div class="info-actions"><button type="button" class="done-btn" data-close>Cerrar</button></div>
    </div>`;
  document.body.append(back);
  back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
  back.querySelector('[data-close]').addEventListener('click', closeSheet);
}

// ---------- Opciones de visualización ----------
const WALLS = {
  voltio: { name: 'Voltio', c: ['202 138 4', '250 204 21', '234 88 12', '132 204 22'] },
  ocean: { name: 'Océano', c: ['2 132 199', '6 182 212', '29 78 216', '14 165 233'] },
  forest: { name: 'Bosque', c: ['22 163 74', '132 204 22', '5 150 105', '101 163 13'] },
  sunset: { name: 'Atardecer', c: ['234 88 12', '220 38 38', '245 158 11', '225 29 72'] },
};
const lightQuery = matchMedia('(prefers-color-scheme: light)');
// Tamaño de la letra: todos los textos se escalan igual (--fs en styles.css), como en Mi comunidad
const TEXT_SIZES = [['normal', 'Normal'], ['grande', 'Grande'], ['muy-grande', 'Muy grande']];
let display = { theme: 'auto', wall: 'voltio', ui: 'apple', text: 'normal', ...load(DISPLAY_KEY, {}) };
function applyDisplay() {
  const light = display.theme === 'light' || (display.theme === 'auto' && lightQuery.matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.documentElement.dataset.wall = WALLS[display.wall] ? display.wall : 'voltio';
  const apple = display.ui !== 'omt';
  document.documentElement.dataset.ui = apple ? 'apple' : 'omt';
  document.documentElement.dataset.text = TEXT_SIZES.some(([k]) => k === display.text) ? display.text : 'normal';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', apple ? (light ? '#f2f2f7' : '#000000') : light ? '#faf8ee' : '#0f0d05');
}
lightQuery.addEventListener?.('change', () => { if (display.theme === 'auto') applyDisplay(); });
function wallPreview(key) {
  const [c1, c2, c3, c4] = WALLS[key].c;
  const light = document.documentElement.dataset.theme === 'light';
  const a = light ? 0.3 : 0.45;
  const base = light ? '#faf8ee' : '#0f0d05';
  return `radial-gradient(70% 60% at 15% 10%, rgb(${c1} / ${a}), transparent 70%), radial-gradient(60% 55% at 90% 25%, rgb(${c2} / ${a * 0.8}), transparent 72%),
    radial-gradient(70% 60% at 75% 95%, rgb(${c3} / ${a * 0.85}), transparent 70%), radial-gradient(60% 55% at 5% 85%, rgb(${c4} / ${a * 0.8}), transparent 72%), ${base}`;
}
function openDisplaySheet() {
  const back = newSheet();
  const draw = () => {
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Opciones de visualización">
        <h2 class="sheet-title">Opciones de visualización</h2>
        <p class="opt-label">Modo</p>
        <div class="seg full" role="group" aria-label="Modo">
          ${[['dark', 'Oscuro'], ['light', 'Claro'], ['auto', 'Automático']].map(([v, l]) =>
            `<button type="button" data-theme-opt="${v}" class="${display.theme === v ? 'on' : ''}">${l}</button>`).join('')}
        </div>
        <p class="muted small">${display.theme === 'auto' ? 'Sigue el modo claro u oscuro del sistema.' : '&nbsp;'}</p>
        <p class="opt-label">Tamaño de la letra</p>
        <div class="seg full" role="group" aria-label="Tamaño de la letra">
          ${TEXT_SIZES.map(([v, l]) => `<button type="button" data-text-opt="${v}" class="${display.text === v ? 'on' : ''}" aria-pressed="${display.text === v}">${l}</button>`).join('')}
        </div>
        <p class="muted small">Agranda todos los textos de la app por igual.</p>
        <p class="opt-label">Estilo</p>
        <div class="seg full" role="group" aria-label="Estilo">
          ${[['apple', 'Apple'], ['omt', 'OmT']].map(([v, l]) =>
            `<button type="button" data-ui-opt="${v}" class="${(display.ui === 'omt' ? 'omt' : 'apple') === v ? 'on' : ''}">${l}</button>`).join('')}
        </div>
        <p class="muted small">${display.ui === 'omt' ? 'El estilo de siempre, con fondos de color.' : 'Como las apps de Apple: fondo liso, listas agrupadas y colores del sistema.'}</p>
        ${display.ui === 'omt' ? `<p class="opt-label">Fondo</p>
        <div class="walls">
          ${Object.entries(WALLS).map(([k, w]) =>
            `<button type="button" class="wall ${display.wall === k ? 'on' : ''}" data-wall-opt="${k}" style="background:${wallPreview(k)}" aria-pressed="${display.wall === k}">${w.name}</button>`).join('')}
        </div>` : ''}
        <div class="body-actions"><span></span><button class="text-btn done-btn d-close" type="button">Listo</button></div>
      </div>`;
    back.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => {
      display.theme = b.dataset.themeOpt; save(DISPLAY_KEY, display); applyDisplay(); draw();
    }));
    back.querySelectorAll('[data-text-opt]').forEach((b) => b.addEventListener('click', () => {
      display.text = b.dataset.textOpt; save(DISPLAY_KEY, display); applyDisplay(); draw(); render();
    }));
    back.querySelectorAll('[data-ui-opt]').forEach((b) => b.addEventListener('click', () => {
      display.ui = b.dataset.uiOpt; save(DISPLAY_KEY, display); applyDisplay(); draw();
    }));
    back.querySelectorAll('[data-wall-opt]').forEach((b) => b.addEventListener('click', () => {
      display.wall = b.dataset.wallOpt; save(DISPLAY_KEY, display); applyDisplay(); draw();
    }));
    back.querySelector('.d-close').addEventListener('click', closeSheet);
  };
  draw();
}

// ---------- Avisos ----------
let toastTimer = 0;
function showToast(msg, { warn = false, action = null } = {}) {
  const t = $('toast');
  t.replaceChildren(document.createTextNode(msg));
  if (action) {
    const b = document.createElement('button');
    b.className = 'toast-action';
    b.textContent = action.label;
    b.addEventListener('click', () => { t.hidden = true; action.run(); });
    t.append(b);
  }
  t.classList.toggle('warn', warn);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, action ? 15000 : warn ? 9000 : 4000);
}

// ---------- Inicio ----------
$('back-btn').addEventListener('click', back);
$('undo-btn').addEventListener('click', undo);
$('menu-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  if ($('menu').hidden) openMenu();
  else closeMenu();
});
['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) =>
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('click', (e) => { if (!e.target.closest('#menu')) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenu(); closeSheet(); closeViewer(); } });

// Difuminado del contenido bajo la barra superior (igual que en UnderCTRL).
const FADE_PX = 48;
let fadeFrame = 0;
function updateFade() {
  fadeFrame = 0;
  const bar = document.querySelector('.topbar');
  const view = $('view');
  if (!bar || document.body.classList.contains('locked')) {
    view.style.removeProperty('--fade-a');
    view.style.removeProperty('--fade-b');
    return;
  }
  const settle = (FADE_PX * (20 - Math.min(window.scrollY, 20))) / 20;
  const viewTop = view.getBoundingClientRect().top;
  const a = bar.getBoundingClientRect().bottom - viewTop - 14 - settle;
  view.style.setProperty('--fade-a', `${Math.round(a)}px`);
  const pbar = $('profilebar');
  if (pbar.hidden) view.style.removeProperty('--fade-b');
  else view.style.setProperty('--fade-b', `${Math.round(pbar.getBoundingClientRect().top - viewTop)}px`);
}
const scheduleFade = () => { if (!fadeFrame) fadeFrame = requestAnimationFrame(updateFade); };
window.addEventListener('scroll', () => { closeMenu(); scheduleFade(); }, { passive: true });
window.addEventListener('resize', scheduleFade, { passive: true });

const vv = window.visualViewport;
function fitToKeyboard() {
  if (!vv) return;
  const root = document.documentElement.style;
  root.setProperty('--vv-top', `${Math.round(vv.offsetTop)}px`);
  root.setProperty('--vv-h', `${Math.round(vv.height)}px`);
  document.body.classList.toggle('kb-open', window.innerHeight - vv.height > 120);
}
if (vv) {
  vv.addEventListener('resize', fitToKeyboard);
  vv.addEventListener('scroll', fitToKeyboard);
  fitToKeyboard();
}

applyDisplay();
buildTabbar();
updateUndoBtn();
// Sin botón de ocultar importes (no hace falta en esta app): se borra la preferencia antigua
try { localStorage.removeItem(PRIVACY_KEY); } catch (_) { /* sin almacenamiento */ }
go('lock');
// La espera cuenta desde que la animación del logo empieza de verdad (al pintarse la pantalla, que en
// un arranque lento puede ser tarde), así la transición siempre llega con el destello ya apagado.
// Si la animación no llega a arrancar (pestaña oculta…), se entra igualmente un poco después.
if (effectiveLevel() === 'none') {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ring = $('view').querySelector('.lockscreen .lg-tile');
  let started = false;
  const enter = () => { if (autoEntry) autoEnter(); };
  ring?.addEventListener('animationstart', () => { started = true; setTimeout(enter, reduced ? 800 : SPLASH_HOLD_MS - 50); }, { once: true });
  setTimeout(() => { if (!started) enter(); }, reduced ? 800 : SPLASH_HOLD_MS + 1000);
} else autoEntry = false;
// Con la nube activada: sincroniza al abrir y luego cada 3 minutos (solo con la app a la vista).
if (sync) syncNow();
refreshPush();
setInterval(() => { if (sync && !document.hidden) syncNow(); }, SYNC_EVERY_MS);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Al tocar un aviso con la app ya abierta: se recoge la factura
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.type === 'inbox') syncNow(); });
}
