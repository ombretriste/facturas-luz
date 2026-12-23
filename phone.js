'use strict';
// BillCTRL · entorno Telefonía: internet, móviles y televisión.
// Se carga antes que app.js y comparte con él las utilidades (money, icon, change, go…). Aquí solo hay
// funciones y constantes que no dependen de app.js al cargar; app.js usa normPhone al leer los datos.

// ---------- Modelo ----------
// Una factura de telefonía. Los importes van con IVA, como los del resumen impreso:
//   items: conceptos [{ kind, name, amount }]; kind: conn (fibra y móviles), tv, device, extra, other
//   lines: líneas con lo que consumieron fuera de la cuota [{ num, calls, sms, data, content }]
//   services / devices: lo contratado, tal como lo describe la factura
const PH_KINDS = {
  conn: ['Fibra y móviles', '#3b82f6', 'wifi'], tv: ['Televisión', '#a855f7', 'tv'], device: ['Dispositivos', '#14b8a6', 'phone'],
  other: ['Otras cuotas', '#94a3b8', 'payslips'], extra: ['Extras', '#f97316', 'alert'],
};
const PH_USES = [['calls', 'Llamadas'], ['sms', 'Mensajes'], ['data', 'Internet'], ['content', 'Contenidos']];
function normPhone(b) {
  const start = isoOrNull(b.start), end = isoOrNull(b.end), issued = isoOrNull(b.issued);
  const txt = (v, n) => String(v ?? '').slice(0, n);
  const list = (v) => (Array.isArray(v) ? v.slice(0, 40) : []);
  return {
    id: safeId(b.id), start, end, issued: issued ?? end ?? start,
    number: txt(b.number, 40), company: txt(b.company, 60), access: txt(b.access, 30).replace(/\D/g, ''),
    items: list(b.items).map((x) => ({ kind: PH_KINDS[x?.kind] ? x.kind : 'other', name: txt(x?.name, 60), amount: numOrNull(x?.amount) ?? 0 })),
    lines: list(b.lines).map((x) => ({ num: txt(x?.num, 20), ...Object.fromEntries(PH_USES.map(([k]) => [k, numOrNull(x?.[k]) ?? 0])) })),
    services: list(b.services).map((x) => txt(x, 200)),
    devices: list(b.devices).map((x) => ({ name: txt(x?.name, 80), until: isoOrNull(x?.until) })),
    base: numOrNull(b.base), vat: numOrNull(b.vat), vatRate: numOrNull(b.vatRate), total: numOrNull(b.total),
    read: !!b.read, file: safeFile(b.file, 'factura'), demo: !!b.demo,
  };
}
// Oferta para comparar: cuota con IVA, precio de promoción durante unos meses y alta.
function normPhOffer(o) {
  const n = (v) => Math.max(0, Number(v) || 0);
  return { id: safeId(o.id), name: String(o.name || 'Oferta').slice(0, 40), fee: n(o.fee), promo: n(o.promo), months: Math.min(60, Math.round(n(o.months))), setup: n(o.setup) };
}

// ---------- Lector ----------
const PH_COMPANIES = [
  ['Movistar', /movistar|telef[óo]nica de espa[ñn]a/i], ['Vodafone', /vodafone/i], ['Orange', /\borange\b/i], ['MásMóvil', /m[áa]sm[óo]vil/i], ['Yoigo', /yoigo/i],
  ['Digi', /\bdigi\b/i], ['Pepephone', /pepephone/i], ['Lowi', /\blowi\b/i], ['O2', /\bO2\b/], ['Jazztel', /jazztel/i], ['Simyo', /simyo/i],
  ['Finetwork', /finetwork/i], ['Euskaltel', /euskaltel/i], ['Telecable', /telecable/i], ['Adamo', /\badamo\b/i], ['Avatel', /avatel/i], ['Guuk', /\bguuk\b/i],
];
// ¿Es de telefonía? Una factura de luz o gas siempre lleva kWh o CUPS.
function isPhoneBill(lines) {
  const t = lines.join('\n');
  return !/\bkWh\b|\bCUPS\b/i.test(t) && /factura/i.test(t) && PH_COMPANIES.some(([, re]) => re.test(t))
    && /fibra|l[íi]neas?\b|m[óo]vil|llamadas|tarifa|roaming/i.test(t);
}
const PH_MON = 'ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic';
function parsePhoneLines(lines) {
  if (!isPhoneBill(lines)) return null;
  const text = lines.join('\n');
  const out = { company: PH_COMPANIES.find(([, re]) => re.test(text))[0], items: [], lines: [], services: [], devices: [] };
  // Emisión: la fecha etiquetada o la primera del documento
  out.issued = (datesIn(lines.find((l) => /fecha\s+(?:de\s+)?(?:la\s+)?(?:factura|emisi[óo]n|expedici[óo]n)/i.test(l) && datesIn(l).length) ?? '')[0]
    ?? datesIn(lines.slice(0, 40).join('\n'))[0])?.iso ?? null;
  // Periodo: «(18 Oct - 17 Nov)», sin año (se saca de la emisión), o dos fechas completas
  const p = text.match(new RegExp(`\\(\\s*(\\d{1,2})\\s+(${PH_MON})[a-z]*\\.?\\s*(?:-|al?)\\s*(\\d{1,2})\\s+(${PH_MON})[a-z]*\\.?\\s*\\)`, 'i'));
  if (p && out.issued) {
    const [iy, im] = out.issued.split('-').map(Number);
    const m1 = MES_N[p[2].toLowerCase()], m2 = MES_N[p[4].toLowerCase()];
    const y2 = m2 > im ? iy - 1 : iy, y1 = m1 > m2 ? y2 - 1 : y2;
    const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    out.start = iso(y1, m1, +p[1]); out.end = iso(y2, m2, +p[3]);
  } else {
    const l = lines.find((x) => /periodo|per[íi]odo|desde|facturaci[óo]n/i.test(x) && datesIn(x).length >= 2);
    if (l) { const d = datesIn(l); out.start = d[0].iso; out.end = d[1].iso; }
  }
  out.total = amountOf(lines, /total\s+(?:a\s+pagar|factura|de\s+la\s+factura)|importe\s+total/i);
  out.base = amountOf(lines, /^(?:total\s+)?base\s+imponible/i);
  const vl = lines.find((l) => /\bI\.?V\.?A\.?\b/.test(l) && eurosIn(l).length);
  if (vl) { out.vat = eurosIn(vl).at(-1); const r = vl.match(/(\d{1,2}(?:[.,]\d{1,2})?)\s*%/); out.vatRate = r ? parseAmount(r[1]) / 100 : null; }
  out.access = text.match(/identificador\s+[úu]nico\s+de\s+acceso:?\s*(\d{6,20})/i)?.[1] ?? '';
  out.number = text.match(/(?<!\d)(\d{6}-\d{3}-[A-Z]\d-\d{3}-\d{6})(?!-?\d)/)?.[1] ?? text.match(/n[ºo.]*\s*(?:de\s+)?factura:?\s*([A-Z0-9][A-Z0-9\-\/]{5,30})/i)?.[1] ?? '';

  // Conceptos con IVA: en Movistar, entre «Total a pagar» y «Base imponible»
  if (out.company === 'Movistar') {
    const a = lines.findIndex((l) => /^total\s+a\s+pagar/i.test(l)), z = lines.findIndex((l, i) => i > a && /^base\s+imponible/i.test(l));
    for (const l of a >= 0 && z > a ? lines.slice(a + 1, z) : []) {
      const m = l.match(/^([A-Za-zÁÉÍÓÚÑáéíóúñ][^\d€]*?)\s+(-?\d{1,3}(?:\.\d{3})*,\d{2})\s*€/);
      if (!m || /^(total|miMovistar$)/i.test(m[1])) continue;
      const amount = parseAmount(m[2]);
      const kind = /conectividad|fusi[óo]n/i.test(m[1]) ? 'conn' : /plus|televisi/i.test(m[1]) ? 'tv' : /dispositivo/i.test(m[1]) ? 'device' : /^consumos/i.test(m[1]) ? 'extra' : 'other';
      if (amount) out.items.push({ kind, name: { conn: 'Fibra y móviles', tv: 'Movistar Plus', device: 'Dispositivos', extra: 'Consumos fuera de la cuota' }[kind] ?? m[1], amount });
    }
  }
  // Servicios: el detalle de «miConectividad» (si hay dos tramos de precio, el último)
  const clean = (l) => l.replace(/^[\d*]{6,}-?\s+/, '');
  const d0 = lines.findIndex((l) => /^resumen\s+general/i.test(l));
  if (d0 >= 0) {
    const s0 = lines.findIndex((l, i) => i > d0 && /^miConectividad/i.test(l));
    let cur = [];
    for (let i = s0 + 1; s0 >= 0 && i < lines.length && !/^mi(s|Movistar)|^consumos/i.test(lines[i]); i++) {
      const l = clean(lines[i]);
      if (new RegExp(`\\(\\d{1,2}\\s+(?:${PH_MON})\\s+a\\s+\\d`, 'i').test(l)) { cur = []; continue; } // empieza un tramo
      if (/^(Fibra|L[íi]nea|Por ser|Roaming|Internet|M[óo]vil|Fijo|Tarifa)/i.test(l) || !cur.length) cur.push(l); else cur[cur.length - 1] += ` ${l}`;
    }
    out.services = cur.map((x) => x.replace(/\*+/g, '').replace(/\s*\|\s*/g, ' y ').replace(/\s+/g, ' ').trim());
  }
  const seen = new Set();
  for (const l of lines) {
    const m = l.match(/^(.+?)\s*\.\s*Dispositivo\s+nivel\s+\S+(?:\s*\.?\s*Hasta\s+el\s+(\d{2}-\d{2}-\d{4}))?/i);
    if (m && !seen.has(m[1])) { seen.add(m[1]); out.devices.push({ name: m[1], until: m[2] ? m[2].split('-').reverse().join('-') : null }); }
  }
  // Líneas y su consumo extra (la tabla va sin IVA: se le suma)
  const nums = [...new Set(text.match(/(?<![\d*])\d{4}\*{3}\d{2}(?![\d*])/g) ?? [])];
  const k = 1 + (out.vatRate ?? 0.21);
  out.lines = nums.map((num) => {
    const row = lines.find((l) => l.startsWith(`${num} `) && /€|\s-\s/.test(l) && /^[\d*]+(?:\s+(?:-?[\d.]+,\d+\s*€|-))+$/.test(l));
    const v = row ? [...row.slice(num.length).matchAll(/(-?[\d.]+,\d+)\s*€|(?<=\s)-(?=\s|$)/g)].map((m) => (m[1] ? round2(parseAmount(m[1]) * k) : 0)) : [];
    return { num, calls: v[0] ?? 0, sms: v[1] ?? 0, data: v[2] ?? 0, content: v[3] ?? 0 };
  });
  if (out.total == null) return null;
  return out;
}
// Conceptos = total, base + IVA = total y fechas: entonces se guarda sola. Si no, se revisa.
function phoneCheck(b) {
  const sum = round2((b.items ?? []).reduce((a, x) => a + (x.amount || 0), 0));
  const ok = b.total != null && !!b.items?.length && Math.abs(sum - b.total) <= 0.05
    && (b.base == null || b.vat == null || Math.abs(b.base + b.vat - b.total) <= 0.05) && !!b.start && !!b.end && !!b.issued;
  return { sum, ok };
}

// ---------- Cálculos ----------
// Una factura cuenta en el mes en que se emite (cuando se paga). Cuota = total − extras.
const phSum = (b, kind) => round2(b.items.reduce((a, x) => a + (x.kind === kind ? x.amount : 0), 0));
const phTotal = (b) => b.total ?? round2(b.items.reduce((a, x) => a + x.amount, 0));
const phExtra = (b) => phSum(b, 'extra');
const phFee = (b) => round2(phTotal(b) - phExtra(b));
const phYear = (b) => Number(b.issued.slice(0, 4));
const phMonth = (b) => Number(b.issued.slice(5, 7)) - 1;
const phTitle = (b) => `Factura de ${MONTHS[phMonth(b)]} ${phYear(b)}`;
const phShort = (b) => `${MONTHS_SHORT[phMonth(b)]} ’${b.issued.slice(2, 4)}`;
const phPeriod = (b) => (b.start && b.end ? `${fmtDay(b.start, b.start.slice(0, 4) !== b.end.slice(0, 4))} – ${fmtDay(b.end)}` : '');
const samePhone = (x, r) => (!!r.number && x.number === r.number) || (!!r.start && x.start === r.start && x.end === r.end && x.company === r.company);
const allPhones = (profiles = viewProfiles()) => profiles.flatMap((p) => p.phones.filter((b) => b.issued).map((b) => ({ ...b, owner: p })));
const sortPhones = (arr) => [...arr].sort((a, b) => b.issued.localeCompare(a.issued));
function findPhone(id) {
  for (const p of data.profiles) { const b = p.phones.find((x) => x.id === id); if (b) return { b, p }; }
  return null;
}
function phAgg(year, profiles = viewProfiles()) {
  const bills = allPhones(profiles).filter((b) => phYear(b) === year);
  const t = { bills, n: bills.length, months: new Set(bills.map((b) => b.issued.slice(0, 7))).size, total: sumBy(bills, phTotal), fee: sumBy(bills, phFee) };
  Object.keys(PH_KINDS).forEach((k) => { t[k] = sumBy(bills, (b) => phSum(b, k)); });
  t.avg = t.months ? t.total / t.months : 0;
  return t;
}
// Última factura de cada contrato (vivienda + compañía + acceso): la cuota de ahora es su suma
function phCurrent(profiles = viewProfiles()) {
  const last = new Map();
  for (const b of sortPhones(allPhones(profiles))) { const k = `${b.owner.id}|${b.access || b.company}`; if (!last.has(k)) last.set(k, b); }
  const newest = Math.max(...[...last.values()].map((b) => dayNo(b.issued)), 0);
  return [...last.values()].filter((b) => newest - dayNo(b.issued) < 40); // un contrato dado de baja (o la compañía anterior) deja de contar
}
const phNow = (profiles) => sumBy(phCurrent(profiles), phFee);
const phYears = (profiles = viewProfiles()) => [...new Set(allPhones(profiles).map(phYear))].sort((a, b) => b - a);
// Lo que cuesta la casa al mes: media de luz (por días) más media de telefonía (por facturas) del año
function houseMonth(year = selYear, profiles = viewProfiles()) {
  const e = yearAgg(year, profiles), t = phAgg(year, profiles);
  return { energy: e.days ? e.total / Math.max(1, e.days / 30.44) : 0, phone: t.avg };
}
function houseRow() {
  const h = houseMonth();
  if (!h.energy || !h.phone) return '';
  return `<section class="house-row" aria-label="Gasto de la casa">
    <span class="hr-ic">${icon('home', 20)}</span>
    <span class="hr-text"><b>Toda la casa</b><small>Luz ${euro0(Math.round(h.energy))} + teléfono ${euro0(Math.round(h.phone))}</small></span>
    <span class="hr-amt">${money(h.energy + h.phone)}<small>al mes en ${selYear}</small></span></section>`;
}

// ---------- Resumen ----------
function phRing(t, size = 76) {
  const r = 32, c = 2 * Math.PI * r, op = { conn: 1, tv: .7, device: .5, other: .4, extra: .3 };
  const parts = Object.keys(op).map((k) => [k, Math.max(0, t[k])]), sum = parts.reduce((a, [, v]) => a + v, 0);
  let off = 0;
  const segs = parts.map(([k, v]) => {
    const len = sum ? (v / sum) * c : 0;
    const s = len > 0.5 ? `<circle cx="38" cy="38" r="${r}" fill="none" stroke="#fff" stroke-opacity="${op[k]}" stroke-width="8" stroke-dasharray="${Math.max(0, len - 2).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>` : '';
    off += len;
    return s;
  }).join('');
  return `<svg viewBox="0 0 76 76" width="${size}" height="${size}" aria-hidden="true"><circle cx="38" cy="38" r="${r}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="8"/>${segs}</svg>`;
}
const euro0 = (n) => (isPrivate() ? MASK : `${n.toLocaleString(LOCALE, { maximumFractionDigits: n % 1 && n < 100 ? 2 : 0, minimumFractionDigits: 0 })} €`);
function renderPhoneSummary() {
  const profiles = viewProfiles();
  const t = phAgg(selYear, profiles), now = phNow(profiles), cur = phCurrent(profiles);
  const nLines = new Set(cur.flatMap((b) => b.lines.map((l) => `${b.id}${l.num}`))).size;
  const has = allPhones(profiles).length > 0;
  const val = { tbills: t.n ? `${t.n}` : '', tfee: now ? `${money(now)}/mes` : '', textra: t.extra ? money(t.extra) : '', tplan: cur.length === 1 ? esc(cur[0].company) : '', tcompare: '' };
  const el = document.createElement('div');
  el.innerHTML = `
    ${envBar()}
    <div class="summary-grid"><div class="sum-left">
    <button class="sum-card" type="button" aria-label="Ver el resumen de ${selYear}">
      <span class="sc-shine"></span>
      <span class="sc-top"><span class="sc-pill">${icon('wifi', 14)} ${selYear}</span><span class="sc-pct">${t.extra >= 0.5 ? `${money(t.extra)} de extras` : `${t.n} ${t.n === 1 ? 'factura' : 'facturas'}`}</span></span>
      <span class="sc-body"><span class="sc-ring">${phRing(t)}<b>${now ? euro0(now) : '—'}<small>al mes</small></b></span>
        <span class="sc-text"><span class="sc-big">${money(t.total)}</span><span class="sc-label">en teléfono e internet</span><span class="sc-sub">${t.n ? `${t.n} ${t.n === 1 ? 'factura' : 'facturas'} · ${money(t.avg)} al mes` : 'Aún no hay facturas de este año'}</span></span></span>
      <span class="sc-chips">
        <span class="sc-chip"><b>${t.n ? euro0(round2(t.conn)) : '—'}</b><small>fibra y móvil</small></span>
        <span class="sc-chip"><b>${t.n ? euro0(round2(t.tv)) : '—'}</b><small>televisión</small></span>
        <span class="sc-chip"><b>${t.n ? euro0(t.extra) : '—'}</b><small>extras</small></span>
        <span class="sc-chip"><b>${nLines || '—'}</b><small>líneas</small></span>
      </span>
      <span class="sc-foot"><span>${cur.length ? esc([...new Set(cur.map((b) => b.company))].join(' y ')) || 'Telefonía' : 'Sin facturas'}</span><span class="sc-tap">Ver resumen ${icon('chevron', 14)}</span></span>
    </button>
    ${yearSelector()}
    ${houseRow()}
    ${has ? '' : `
    <section class="group demo-box"><div class="list demo-card">
      <p class="muted small">Todavía no has subido ninguna factura de teléfono o internet. Pulsa «Subir facturas» para añadir la primera o mira cómo queda con datos de ejemplo.</p>
      <button class="add-btn demo-load" type="button">${icon('sparkle', 18)} Ver con datos de ejemplo</button>
    </div></section>`}
    </div><div class="sum-right">
    <section class="group">
      <h2>Bloques</h2>
      <div class="blocks">
        ${isTotal() ? '' : `<button class="block add-bill-btn" type="button" style="--block-color:#0ea5e9">
          <span class="cat-icon" style="color:#0ea5e9">${icon('upload')}</span><span class="cat-text"><span class="cat-name">Subir facturas</span></span>
          <span class="amount"></span><span class="chev">${icon('chevron', 16)}</span></button>`}${PHONE_SCREENS.map((b) => `
        <button class="block" type="button" data-go="${b.key}" style="--block-color:${b.color}">
          <span class="cat-icon" style="color:${b.color}">${icon(b.key)}</span><span class="cat-text"><span class="cat-name">${b.label}</span></span>
          <span class="amount">${val[b.key]}</span><span class="chev">${icon('chevron', 16)}</span></button>`).join('')}</div>
      ${allPhones(profiles).some((b) => b.demo) ? '<button class="link-btn-text demo-clear" type="button">Borrar los datos de ejemplo</button>' : ''}
    </section></div></div>`;
  bindEnvBar(el);
  bindYearSelector(el);
  el.querySelector('.sum-card').addEventListener('click', () => { track('/resumen-telefonia'); openPhonePop(); });
  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go, 'forward')));
  el.querySelector('.add-bill-btn')?.addEventListener('click', () => openPhoneSheet());
  el.querySelector('.demo-load')?.addEventListener('click', loadPhoneDemo);
  el.querySelector('.demo-clear')?.addEventListener('click', clearDemo);
  return el;
}
function openPhonePop() {
  const t = phAgg(selYear), now = phNow(), h = houseMonth();
  const parts = Object.entries(PH_KINDS).map(([k, [l, c]]) => [l, c, t[k]]).filter((p) => p[2] > 0.005), sum = parts.reduce((a, p) => a + p[2], 0);
  const worst = [...t.bills].sort((a, b) => phExtra(b) - phExtra(a))[0];
  const ch = phChanges().filter((c) => phYear(c.b) === selYear), last = ch[0];
  const row = (ic, color, label, sub, val) => `<div class="sp2-row"><span class="sp2-ic" style="background:${color}">${icon(ic, 18)}</span><span>${label}<small>${sub}</small></span><b>${val}</b></div>`;
  const back = newSheet();
  back.className = 'sheet-backdrop blur center';
  back.innerHTML = `<div class="sheet sum-pop" role="dialog" aria-modal="true" aria-label="Resumen de telefonía de ${selYear}">
    <div class="sp2-hero"><span class="sc-ring">${phRing(t, 96)}<b>${now ? euro0(now) : '—'}<small>al mes</small></b></span>
      <span class="sc-text"><h2>${selYear} · ${esc(viewName())}</h2><span class="sc-big">${money(t.total)}</span><span class="sc-label">en teléfono e internet</span><span class="sc-sub">${t.n ? `${t.n} ${t.n === 1 ? 'factura' : 'facturas'} · ${money(t.avg)}/mes` : 'Sin facturas de este año'}</span></span></div>
    ${sum > 0 && !isPrivate() ? `<div class="sp2-sec"><p>A qué se va el dinero</p>
      <div class="sp2-bar">${parts.map(([, c, v]) => `<i style="width:${(v / sum) * 100}%;background:${c}"></i>`).join('')}</div>
      <div class="sp2-legend">${parts.map(([l, c, v]) => `<span style="--dot:${c}">${l} ${money(v)}</span>`).join('')}</div></div>` : ''}
    <div class="sp2-sec"><p>Cuota y extras</p><div class="sp2-list">
      ${row('tfee', '#3b82f6', 'Cuota de ahora', last ? `cambió en ${MONTHS[phMonth(last.b)]}: ${money(last.d, true)}` : 'sin cambios este año', now ? money(now) : '—')}
      ${row('alert', '#f97316', 'Extras del año', t.extra >= 0.005 && worst ? `el mayor, en ${MONTHS[phMonth(worst)]}` : 'nada fuera de la cuota', money(t.extra))}
      ${row('price', '#0ea5e9', 'En 12 meses', 'con la cuota de ahora', now ? money(now * 12) : '—')}
    </div></div>
    ${h.energy && h.phone ? `<div class="sp2-sec"><p>Toda la casa</p><div class="sp2-list">${row('home', '#f59e0b', 'Al mes', `energía ${money(h.energy)}`, money(h.energy + h.phone))}</div></div>` : ''}
    <button class="done-btn" type="button">Cerrar</button></div>`;
  back.addEventListener('click', (e) => { if (e.target.closest('.done-btn')) closeSheet(); });
  fitPop(back.querySelector('.sum-pop'));
}

// ---------- Facturas ----------
function renderPhBills() {
  const bills = sortPhones(allPhones()), t = phAgg(selYear);
  const years = new Map();
  bills.forEach((b) => years.set(phYear(b), [...(years.get(phYear(b)) ?? []), b]));
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero"><p class="label">Gasto ${selYear}</p><p class="net amount">${money(t.total)}</p></section>
    <section class="summary">
      <div class="pill"><span class="label">Media al mes</span><span class="amount">${t.n ? money(t.avg) : '—'}</span></div>
      <div class="pill"><span class="label">Extras ${selYear}</span><span class="amount">${t.n ? money(t.extra) : '—'}</span></div>
    </section>
    ${yearSelector()}
    <section class="group"><h2>Facturas <span class="hint">· ${bills.length}</span></h2>
      <ul class="movs amort hist-list" id="bill-list"></ul>
      ${isTotal() ? '<p class="muted small amort-note">Para subir una factura, elige abajo la vivienda.</p>' : `<button class="add-btn bill-add" type="button">${icon('upload', 18)} Subir facturas</button>`}
    </section>`;
  bindYearSelector(el);
  const list = el.querySelector('#bill-list');
  const draw = () => {
    list.innerHTML = [...years].map(([y, rows]) => {
      const open = openYears.has(String(y));
      return `<li class="mv-year ${open ? 'open' : ''}" data-y="${y}">
        <button class="mv-year-head ay-head" type="button" aria-expanded="${open}"><span class="mv-type">${y}</span><span class="mv-amt">${money(sumBy(rows, phTotal))}</span><span class="sh-chev">${icon('down', 16)}</span></button>
        ${open ? `<div class="amort-rows"><div class="amort-cols bill-cols"><span>Factura</span><span>Cuota</span><span>Extras</span><span>Total</span></div>
          ${rows.map((b) => `<div class="amort-row bill-cols" data-bill="${b.id}" role="button" tabindex="0">
            <span>${MONTHS_SHORT[phMonth(b)]} <small class="muted">${esc(b.company)}</small>${b.file ? ' <small class="muted">📎</small>' : ''}${isTotal() ? ` <small class="muted">${esc(b.owner.name)}</small>` : ''}</span>
            <span>${numStr2(phFee(b))}</span><span class="${phExtra(b) >= 0.5 ? 'neg' : ''}">${phExtra(b) ? numStr2(phExtra(b)) : '—'}</span><span>${numStr2(phTotal(b))}</span></div>`).join('')}
        </div>` : ''}</li>`;
    }).join('') || '<li class="mv-empty muted">Aún no hay facturas. Pulsa «Subir facturas» para añadir la primera.</li>';
    list.querySelectorAll('.mv-year-head').forEach((b) => b.addEventListener('click', () => {
      const y = b.closest('.mv-year').dataset.y;
      if (openYears.has(y)) openYears.delete(y); else openYears.add(y);
      draw();
    }));
    bindPhRows(list);
  };
  draw();
  el.querySelector('.bill-add')?.addEventListener('click', () => openPhoneSheet());
  return el;
}
function bindPhRows(el) {
  el.querySelectorAll('[data-bill]').forEach((r) => {
    const open = () => go(`tbill:${r.dataset.bill}`, 'forward');
    r.addEventListener('click', open);
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
  });
}
const phLineName = (n) => `${/^[89]/.test(n) ? 'Fijo' : 'Móvil'} ···${n.slice(-2)}`;
function phDeviceText(d) {
  if (!d.until) return '';
  const days = dayNo(d.until) - dayNo(new Date().toISOString().slice(0, 10));
  if (days < 0) return `terminó el ${fmtDay(d.until)}`;
  const m = Math.round(days / 30.44), y = Math.floor(m / 12), r = m % 12;
  const left = days < 45 ? `${days} días` : [y ? `${y} ${y === 1 ? 'año' : 'años'}` : '', r ? `${r} ${r === 1 ? 'mes' : 'meses'}` : ''].filter(Boolean).join(' y ');
  return `hasta el ${fmtDay(d.until)} · quedan ${left}`;
}
function renderPhBill(b, p) {
  const c = phoneCheck(b), used = b.lines.filter((l) => PH_USES.some(([k]) => l[k]));
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero">
      <p class="label">${esc(phTitle(b).replace('Factura de ', '').replace(/^./, (x) => x.toUpperCase()))}${data.profiles.length > 1 ? ` · ${esc(p.name)}` : ''}</p>
      <div class="net-row"><p class="net amount">${money(phTotal(b))}</p>
        <button class="icon-btn bill-edit" type="button" aria-label="Editar factura" title="Editar factura">${icon('pencil', 20)}</button></div>
      <p class="muted small">${[esc(b.company), esc(phPeriod(b))].filter(Boolean).join(' · ')}</p>
      ${c.ok ? `<p class="muted small ok-line">${icon('check', 14)} Los conceptos suman el total de la factura</p>` : b.items.length && Math.abs(c.sum - phTotal(b)) > 0.05 ? `<p class="small warn-line">Los conceptos suman ${money(c.sum)} y el total es ${money(phTotal(b))}.</p>` : ''}
    </section>
    <section class="summary">
      <div class="pill"><span class="label">Cuota</span><span class="amount">${money(phFee(b))}</span></div>
      <div class="pill"><span class="label">Extras</span><span class="amount ${phExtra(b) >= 0.5 ? 'neg' : ''}">${money(phExtra(b))}</span></div>
    </section>
    <section class="group"><h2>Importes <span class="hint">· con IVA</span></h2><div class="list ts-list">
      ${b.items.map((x) => rowLine(esc(x.name || PH_KINDS[x.kind][0]), money(x.amount), x.amount < 0 ? 'pos' : x.kind === 'extra' ? 'neg' : '')).join('')}
      ${rowLine('<b>Total</b>', `<b>${money(phTotal(b))}</b>`, '', b.base != null && b.vat != null ? `${money(b.base)} + ${money(b.vat)} de IVA${b.vatRate ? ` (${pctPlain(b.vatRate)})` : ''}` : '')}
    </div></section>
    ${used.length ? `<section class="group"><h2>De dónde salen los extras</h2><div class="list ts-list">${used.map((l) => rowLine(esc(phLineName(l.num)), money(PH_USES.reduce((a, [k]) => a + l[k], 0)), '', PH_USES.filter(([k]) => l[k]).map(([k, n]) => `${n} ${money(l[k])}`).join(' · '))).join('')}</div></section>` : ''}
    <section class="group"><h2>Datos</h2><div class="list ts-list">
      ${rowLine('Fecha de emisión', fmtDay(b.issued))}
      ${b.number ? rowLine('Nº de factura', esc(b.number)) : ''}
      ${b.lines.length ? rowLine('Líneas', b.lines.length, '', esc(b.lines.map((l) => phLineName(l.num)).join(' · '))) : ''}
    </div></section>
    <section class="group"><h2>Documento</h2>
      ${b.file ? `<button class="block" type="button" data-file style="--block-color:#3b82f6"><span class="cat-icon" style="color:#3b82f6">${icon('documents')}</span>
        <span class="cat-text"><span class="cat-name">${esc(b.file.name)}</span><span class="muted small">${sizeText(b.file.size)}</span></span><span class="chev">${icon('chevron', 16)}</span></button>`
      : '<p class="empty muted small">No hay archivo adjunto. Pulsa el lápiz para añadir el PDF.</p>'}
    </section>
    <button class="link-btn-text danger slip-del bill-del" type="button">Eliminar esta factura</button>`;
  el.querySelector('.bill-edit').addEventListener('click', () => openPhoneSheet(b, p));
  el.querySelector('[data-file]')?.addEventListener('click', () => openFile(b.file, phTitle(b)));
  el.querySelector('.bill-del').addEventListener('click', async () => {
    if (!(await confirmSheet('Eliminar factura', `Se borrará la ${esc(phTitle(b).toLowerCase())}. Se puede deshacer.`))) return;
    change(() => { p.phones = p.phones.filter((x) => x.id !== b.id); });
    go('tbills', 'back');
  });
  return el;
}

// ---------- Subir o editar ----------
const PH_FIELDS = [['conn', 'Fibra y móviles (€)'], ['tv', 'Televisión (€)'], ['device', 'Dispositivos (€)'], ['other', 'Otras cuotas (€)'], ['extra', 'Extras (€)'], ['total', 'Total factura (€)']];
function openPhoneSheet(existing = null, owner = currentProfile(), pendingFile = null, prefill = null, onClose = null, counter = '') {
  owner ??= data.profiles[0];
  let closed = false;
  const finish = () => { if (closed) return; closed = true; onClose?.(); };
  const s = normPhone(existing ?? { ...(prefill ?? { issued: new Date().toISOString().slice(0, 10) }) });
  let pickedFile = pendingFile;
  const back = newSheet();
  back.addEventListener('click', (e) => { if (e.target === back) finish(); });
  const v0 = (k) => (k === 'total' ? s.total : s.items.some((x) => x.kind === k) ? phSum(s, k) : null);
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${existing ? 'Editar factura' : 'Subir facturas'}">
      <h2 class="sheet-title">${existing ? 'Editar factura' : prefill ? 'Revisa la factura' : pendingFile ? 'Factura a mano' : 'Subir facturas'}${counter ? ` <small class="muted">· ${counter}</small>` : ''}</h2>
      ${existing || pendingFile ? '' : pickHTML()}
      ${pendingFile ? `<p class="muted small">${prefill ? `«${esc(pendingFile.name)}» se ha leído en parte: ${prefill.company === 'Movistar' ? 'sus conceptos no suman el total o falta el periodo' : 'de esta compañía la app solo reconoce el total y las fechas'}. Revísala con el PDF antes de guardar.` : `No se ha podido leer «${esc(pendingFile.name)}». Rellena los datos y se guardará con el archivo.`}</p>` : ''}
      ${existing ? `<label class="add-btn file-pick">${icon('upload', 18)} <span class="fp-name">${s.file ? esc(s.file.name) : 'Adjuntar PDF o foto'}</span><input type="file" class="one-pick" accept="application/pdf,image/*" hidden></label>` : ''}
      <div class="mrow-fields">
        <label class="field"><span>Compañía</span><input class="f-company" value="${esc(s.company)}" placeholder="Movistar, Digi…"></label>
        <label class="field"><span>Fecha de la factura</span><input class="f-issued" type="date" value="${s.issued ?? ''}"></label>
      </div>
      <div class="mrow-fields">
        <label class="field"><span>Desde (opcional)</span><input class="f-start" type="date" value="${s.start ?? ''}"></label>
        <label class="field"><span>Hasta (opcional)</span><input class="f-end" type="date" value="${s.end ?? ''}"></label>
      </div>
      <p class="opt-label">Importes, con IVA</p>
      <div class="mrow-fields two-col">${PH_FIELDS.map(([k, l]) => `<label class="field"><span>${l}</span><input class="f-${k}" inputmode="text" value="${fmtN(v0(k))}"></label>`).join('')}</div>
      <p class="muted small">Con el total basta. Los extras son lo que se cobra fuera de la cuota: llamadas, datos o mensajes. Un descuento se escribe en negativo.</p>
      <p class="f-sum small" role="status"></p><p class="error f-err" role="alert"></p>
      <div class="body-actions"><button class="text-btn f-cancel" type="button">Cancelar</button><button class="text-btn done-btn f-save" type="button">Guardar</button></div>
    </div>`;
  const q = (x) => back.querySelector(x);
  const num = (k) => (q(`.f-${k}`).value.trim() ? parseAmount(q(`.f-${k}`).value) : null);
  const kinds = PH_FIELDS.slice(0, -1).map(([k]) => k);
  const upd = () => {
    const sum = round2(kinds.reduce((a, k) => a + (num(k) ?? 0), 0)), tot = num('total');
    q('.f-sum').innerHTML = tot == null || !sum || Math.abs(sum - tot) <= 0.05 || kinds.every((k) => k === 'extra' || num(k) == null) ? '' : `<span class="warn-line">Los conceptos suman ${money(sum)}; el total es ${money(tot)}</span>`;
  };
  back.querySelectorAll('input[class^="f-"]').forEach((i) => i.addEventListener('input', upd));
  upd();
  bindPicks(back, owner);
  q('.one-pick')?.addEventListener('change', (e) => { pickedFile = e.target.files[0] || null; if (pickedFile) q('.fp-name').textContent = pickedFile.name; });
  q('.f-cancel').addEventListener('click', () => { closeSheet(); finish(); });
  q('.f-save').addEventListener('click', async () => {
    const issued = q('.f-issued').value, start = q('.f-start').value || null, end = q('.f-end').value || null, err = (m) => { q('.f-err').textContent = m; };
    if (!issued) return err('Pon la fecha de la factura.');
    if (start && end && end < start) return err('Revisa las fechas del periodo.');
    const given = kinds.filter((k) => num(k)), sum = round2(given.reduce((a, k) => a + num(k), 0)), total = num('total') ?? sum;
    if (!(total > 0)) return err('Escribe el total de la factura.');
    // Se conservan los conceptos leídos si no se han tocado; si solo hay total (y extras), el resto es la cuota
    if (kinds.some((k) => Math.abs((num(k) ?? 0) - (v0(k) ?? 0)) > 0.004) || !s.items.length) {
      s.items = given.map((k) => ({ kind: k, name: k === 'extra' ? 'Consumos fuera de la cuota' : PH_KINDS[k][0], amount: num(k) }));
      if (given.every((k) => k === 'extra') && total - sum > 0.004) s.items.unshift({ kind: 'conn', name: 'Cuota', amount: round2(total - sum) });
    }
    if (total !== s.total) { s.base = null; s.vat = null; }
    Object.assign(s, { issued, start, end, total, company: q('.f-company').value.trim() || 'Telefonía', demo: false });
    if (pickedFile) {
      const id = uid();
      try { await files.put(id, pickedFile); } catch { return err('No se pudo guardar el archivo en este dispositivo.'); }
      s.file = fileRef(id, pickedFile);
    }
    s.read = !!prefill && phoneCheck(s).ok;
    const target = (existing ? data.profiles.find((p) => p.phones.some((x) => x.id === s.id)) : profileById(owner.id)) ?? data.profiles[0];
    change(() => {
      const nb = normPhone(s);
      if (existing) target.phones = target.phones.map((x) => (x.id === nb.id ? nb : x));
      else target.phones = [...target.phones.filter((x) => !x.demo && !samePhone(x, nb)), nb];
    });
    selYear = Number(issued.slice(0, 4));
    openYears.add(String(selYear));
    closeSheet();
    showToast(existing ? 'Factura actualizada' : 'Factura guardada');
    if (existing) render(); else { useEnv('phone'); go(`tbill:${s.id}`, 'forward'); }
    finish();
  });
}

// ---------- Evolución de la cuota ----------
// Cambios de cuota entre facturas seguidas del mismo contrato, con lo que los explica
function phChanges(profiles = viewProfiles()) {
  const out = [], last = new Map();
  for (const b of sortPhones(allPhones(profiles)).reverse()) {
    const k = `${b.owner.id}|${b.access || b.company}`, a = last.get(k);
    if (a && Math.abs(phFee(b) - phFee(a)) >= 0.5) {
      const why = ['conn', 'tv', 'device', 'other'].map((x) => [x, round2(phSum(b, x) - phSum(a, x))]).filter(([, d]) => Math.abs(d) >= 0.2)
        .map(([x, d]) => (x === 'device' && d > 0 && phSum(a, x) < 0 ? `termina un descuento de dispositivos (${money(d, true)})` : `${PH_KINDS[x][0].toLowerCase()} ${money(d, true)}`));
      out.unshift({ b, d: round2(phFee(b) - phFee(a)), why });
    }
    last.set(k, b);
  }
  return out;
}
function phChart(rows) {
  if (!rows.length) return '<p class="muted small hist-empty">El gráfico aparecerá al subir facturas.</p>';
  const scroll = rows.length > 11, SP = 30, H = scroll ? 210 : 170, TOP = 12, B = 34, AX = 34, L = scroll ? 6 : 34, R = 6;
  const W = scroll ? L + R + SP * rows.length : 320, slot = (W - L - R) / rows.length, bw = Math.min(18, slot * 0.62);
  const top = Math.max(...rows.map((r) => r.total), 1), step = [5, 10, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250, 500].find((v) => v * 4 >= top) ?? Math.ceil(top / 4), max = step * 4;
  const y = (v) => TOP + (H - TOP - B) * (1 - Math.max(0, v) / max), cx = (i) => L + slot * (i + 0.5);
  const ticks = [0, 1, 2, 3, 4].map((k) => k * step);
  const axis = (tx) => ticks.map((v) => `<text x="${tx}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" class="evo-lbl">${isPrivate() ? '' : v}</text>`).join('');
  const bars = rows.map((r, i) => {
    const x = cx(i), newYear = i === 0 || r.year !== rows[i - 1].year, last = rows.findLastIndex((q) => q.year === r.year);
    return `<rect x="${(x - bw / 2).toFixed(1)}" y="${y(r.fee).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(r.fee)).toFixed(1)}" rx="2.5" fill="url(#ph-cur)"/>
      ${r.extra > 0 ? `<rect x="${(x - bw / 2).toFixed(1)}" y="${y(r.total).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1.5, y(r.fee) - y(r.total)).toFixed(1)}" rx="2" fill="#f97316"/>` : ''}
      <text x="${x.toFixed(1)}" y="${H - B + 14}" text-anchor="middle" class="evo-lbl">${MONTHS_SHORT[r.month]}</text>
      ${newYear ? `<text x="${((x + cx(last)) / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle" class="evo-lbl evo-year">${r.year}</text>${i ? `<line x1="${(x - slot / 2).toFixed(1)}" x2="${(x - slot / 2).toFixed(1)}" y1="${TOP - 6}" y2="${H - 2}" class="grid-line year-line"/>` : ''}` : ''}`;
  }).join('');
  const plot = `<defs><linearGradient id="ph-cur" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#4f46e5" stop-opacity=".6"/></linearGradient></defs>
    ${ticks.map((v) => `<line x1="${scroll ? 0 : L}" x2="${W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="grid-line"/>`).join('')}${bars}
    <rect x="0" y="${TOP - 4}" width="${slot.toFixed(1)}" height="${H - B - TOP + 4}" rx="4" class="pc-sel" style="display:none"/>
    ${rows.map((r, i) => `<rect x="${(cx(i) - slot / 2).toFixed(1)}" y="0" width="${slot.toFixed(1)}" height="${H - B}" class="pc-hit" data-i="${i}"/>`).join('')}`;
  return `<p class="pc-read small muted" aria-live="polite">${scroll ? 'Desliza a los lados para ver todas · toca una para ver su detalle' : 'Toca una factura para ver su detalle'}</p>
    ${scroll ? `<div class="pc-wrap"><svg class="pc-axis" width="${AX}" height="${H}" viewBox="0 0 ${AX} ${H}" aria-hidden="true">${axis(AX - 4)}</svg><div class="pc-scroll"><svg class="pc-plot" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Factura por meses">${plot}</svg></div></div>`
    : `<svg class="evo-chart pc-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Factura por meses">${axis(L - 4)}${plot}</svg>`}
    <div class="legend evo-legend"><span><i style="background:#3b82f6"></i>Cuota</span><span><i style="background:#f97316"></i>Extras</span><span class="muted">€ con IVA</span></div>`;
}
function renderPhFee() {
  const profiles = viewProfiles(), now = phNow(profiles), changes = phChanges(profiles), t = phAgg(selYear, profiles);
  const m = new Map(); // una barra por mes: si hay varios contratos, se suman
  sortPhones(allPhones(profiles)).reverse().forEach((b) => { const k = b.issued.slice(0, 7), r = m.get(k) ?? { ym: k, year: phYear(b), month: phMonth(b), fee: 0, extra: 0, total: 0 }; r.fee += phFee(b); r.extra += phExtra(b); r.total += phTotal(b); m.set(k, r); });
  const rows = [...m.values()], fees = t.bills.map(phFee);
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact"><p class="label">Cuota de ahora</p><p class="net amount">${now ? money(now) : '—'}</p>
      <p class="muted small">${now ? `${money(now * 12)} en 12 meses si no cambia` : 'Sube tus facturas para ver cómo cambia.'}</p></section>
    <section class="summary">
      <div class="pill"><span class="label">Cuota más baja ${selYear}</span><span class="amount">${fees.length ? money(Math.min(...fees)) : '—'}</span></div>
      <div class="pill"><span class="label">Cuota más alta ${selYear}</span><span class="amount">${fees.length ? money(Math.max(...fees)) : '—'}</span></div>
    </section>
    ${yearSelector()}
    <section class="group hist-chart-wrap"><div class="list hist-chart-box">${phChart(rows)}</div></section>
    <section class="group"><h2>Cambios de cuota</h2><div class="list ts-list">${changes.slice(0, 12).map((c) => `<div class="cat-row" data-bill="${c.b.id}" role="button" tabindex="0"><span class="cat-name">${MONTHS_SHORT[phMonth(c.b)]} ${phYear(c.b)}<small class="muted">${esc(c.why.join(' · ') || 'cambio en la factura')}</small></span><span class="amount ${c.d > 0 ? 'neg' : 'pos'}">${money(c.d, true)}</span></div>`).join('') || '<p class="empty muted small">Tu cuota no ha cambiado.</p>'}</div>
      ${changes.length ? '<p class="muted small amort-note">Si el precio cambió a mitad de periodo, la subida se reparte entre dos facturas.</p>' : ''}</section>
    <section class="group"><h2>Por años</h2><ul class="movs amort hist-list"><li class="mv-year open"><div class="amort-rows">
      <div class="amort-cols bill-cols"><span>Año</span><span>Media/mes</span><span>Extras</span><span>Gasto</span></div>
      ${phYears(profiles).map((y) => { const a = phAgg(y, profiles); return `<div class="amort-row bill-cols"><span>${y} <small class="muted">${a.n} fact.</small></span><span>${numStr2(a.avg)}</span><span>${numStr2(a.extra)}</span><span>${numStr2(a.total)}</span></div>`; }).join('') || '<div class="amort-row"><span class="muted">Sin datos</span></div>'}
    </div></li></ul></section>`;
  bindYearSelector(el);
  bindPhRows(el);
  scrollChartTo(el, rows.findLastIndex((r) => r.year === selYear), rows.length);
  const read = el.querySelector('.pc-read'), sel = el.querySelector('.pc-sel');
  el.querySelectorAll('.pc-hit').forEach((h) => h.addEventListener('click', () => {
    const r = rows[Number(h.dataset.i)];
    sel.setAttribute('x', h.getAttribute('x')); sel.style.display = '';
    read.classList.remove('muted');
    read.innerHTML = `<b>${MONTHS[r.month]} ${r.year}</b> · ${money(r.total)} · cuota ${money(r.fee)}${r.extra ? ` · <span class="neg">extras ${money(r.extra)}</span>` : ''}`;
  }));
  return el;
}

// ---------- Extras ----------
function renderPhExtras() {
  const t = phAgg(selYear), rows = sortPhones(t.bills.filter((b) => phExtra(b) > 0));
  const by = new Map();
  t.bills.forEach((b) => b.lines.forEach((l) => { const a = by.get(l.num) ?? { calls: 0, sms: 0, data: 0, content: 0 }; PH_USES.forEach(([k]) => { a[k] += l[k]; }); by.set(l.num, a); }));
  const tot = (a) => PH_USES.reduce((x, [k]) => x + a[k], 0);
  const lines = [...by].filter(([, a]) => tot(a) > 0.004).sort((a, b) => tot(b[1]) - tot(a[1]));
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact"><p class="label">Extras ${selYear}</p><p class="net amount ${t.extra >= 0.5 ? 'neg' : ''}">${money(t.extra)}</p>
      <p class="muted small">${t.n ? (rows.length ? `Lo cobrado fuera de la cuota, en ${rows.length} de ${t.n} facturas${t.total && !isPrivate() ? ` (${pctPlain(t.extra / t.total, 1)} del gasto)` : ''}` : 'Nada cobrado fuera de la cuota') : 'Sin facturas de este año.'}</p></section>
    ${yearSelector()}
    <section class="group"><h2>Por línea</h2><div class="list ts-list">${lines.map(([n, a]) => rowLine(esc(phLineName(n)), money(tot(a)), 'neg', PH_USES.filter(([k]) => a[k] > 0.004).map(([k, l]) => `${l} ${money(a[k])}`).join(' · '))).join('') || '<p class="empty muted small">Ninguna línea ha gastado de más.</p>'}</div></section>
    ${rows.length ? `<section class="group"><h2>Facturas con extras</h2><div class="list ts-list">${rows.map((b) => `<div class="cat-row" data-bill="${b.id}" role="button" tabindex="0"><span class="cat-name">${MONTHS[phMonth(b)].replace(/^./, (x) => x.toUpperCase())}<small class="muted">total ${money(phTotal(b))}</small></span><span class="amount neg">${money(phExtra(b))}</span></div>`).join('')}</div></section>` : ''}
    <p class="muted small amort-note">Las facturas no dicen cuántos GB o minutos gastas, solo lo que se cobra aparte.</p>`;
  bindYearSelector(el);
  bindPhRows(el);
  return el;
}

// ---------- Mi contrato ----------
function renderPhPlan() {
  const cur = phCurrent();
  const el = document.createElement('div');
  el.innerHTML = cur.map((b) => {
    const parts = b.items.filter((x) => x.kind !== 'extra');
    return `
    <section class="hero compact"><p class="label">${esc(b.company)}${isTotal() ? ` · ${esc(b.owner.name)}` : ''}</p><p class="net amount">${money(phFee(b))}</p><p class="muted small">al mes, con IVA · según la factura de ${MONTHS[phMonth(b)]} ${phYear(b)}</p></section>
    <section class="group"><h2>Lo que pagas</h2><div class="list ts-list">${parts.map((x) => rowLine(`<i class="dot" style="background:${PH_KINDS[x.kind][1]}"></i>${esc(x.name || PH_KINDS[x.kind][0])}`, money(x.amount), x.amount < 0 ? 'pos' : '')).join('')}</div></section>
    ${b.services.length ? `<section class="group"><h2>Lo que incluye</h2><div class="list ts-list">${b.services.map((x) => `<div class="cat-row plan-row"><span class="plan-ic">${icon(/^fibra|internet/i.test(x) ? 'wifi' : /^l[íi]nea|m[óo]vil/i.test(x) ? 'phone' : /^roaming/i.test(x) ? 'swap' : 'check', 18)}</span><span class="cat-name">${esc(x)}</span></div>`).join('')}</div></section>` : ''}
    ${b.lines.length ? `<section class="group"><h2>Líneas</h2><div class="list ts-list">${b.lines.map((l) => rowLine(esc(phLineName(l.num)), `<span class="mono">${esc(l.num)}</span>`)).join('')}</div></section>` : ''}
    ${b.devices.length ? `<section class="group"><h2>Dispositivos</h2><div class="list ts-list">${b.devices.map((d) => `<div class="cat-row plan-row"><span class="plan-ic">${icon('phone', 18)}</span><span class="cat-name">${esc(d.name)}<small class="muted">${esc(phDeviceText(d)) || 'sin fecha en la factura'}</small></span></div>`).join('')}</div>
      <p class="muted small amort-note">Es la fecha que pone la factura. Mira con tu compañía qué pasa si te das de baja antes.</p></section>` : ''}`;
  }).join('') || '<p class="empty muted">Sube una factura para ver tu contrato.</p>';
  return el;
}

// ---------- Comparar ----------
// Primer año con la oferta: meses de promoción, el resto a su precio y el alta
const phOfferCost = (o) => { const m = o.promo ? Math.min(12, o.months) : 0; return round2(o.promo * m + o.fee * (12 - m) + o.setup); };
function renderPhCompare() {
  const p = currentProfile(), now = phNow(), year = round2(now * 12);
  const offers = (p ? p.phoneOffers : data.profiles.flatMap((x) => x.phoneOffers)).map((o) => ({ o, cost: phOfferCost(o) })).sort((a, b) => a.cost - b.cost);
  const el = document.createElement('div');
  el.innerHTML = `
    <section class="hero compact"><p class="label">Lo que pagarías en 12 meses</p><p class="net amount">${now ? money(year) : '—'}</p><p class="muted small">${now ? `con tu cuota de ahora, ${money(now)} al mes, sin extras` : 'Sube tus facturas para comparar con tu cuota.'}</p></section>
    <section class="group"><h2>Ofertas</h2><div class="blocks">${offers.map(({ o, cost }) => {
      const d = round2(cost - year), c = d < 0 ? '#34d399' : '#fb7185';
      return `<button class="block" type="button" data-offer="${o.id}" style="--block-color:${c}"><span class="cat-icon" style="color:${c}">${icon('compare')}</span>
        <span class="cat-text"><span class="cat-name">${esc(o.name)}</span><span class="muted small">${o.promo && o.months ? `${money(o.promo)} ${o.months} ${o.months === 1 ? 'mes' : 'meses'}, luego ${money(o.fee)}` : `${money(o.fee)} al mes`}${now ? ` · ${d < 0 ? 'ahorrarías' : 'pagarías'} ${money(Math.abs(d))}${d < 0 ? '' : ' más'}` : ''}</span></span>
        <span class="amount ${d < 0 ? 'pos' : 'neg'}">${now ? money(d, true) : ''}</span><span class="chev">${icon('chevron', 16)}</span></button>`;
    }).join('') || '<p class="empty muted small">Aún no has añadido ninguna oferta.</p>'}</div>
      ${p ? `<button class="add-btn offer-add" type="button">${icon('plus', 18)} Añadir oferta</button>` : '<p class="muted small amort-note">Para añadir ofertas, elige abajo una vivienda.</p>'}
      <p class="muted small amort-note">Compara el primer año, con la promoción y el alta. No cuenta permanencias ni lo que falte por pagar de tus dispositivos, y mira que incluya lo mismo que tienes ahora.</p></section>`;
  el.querySelectorAll('[data-offer]').forEach((b) => b.addEventListener('click', () => { const w = data.profiles.find((x) => x.phoneOffers.some((o) => o.id === b.dataset.offer)); openPhOfferSheet(w, w.phoneOffers.find((o) => o.id === b.dataset.offer), year); }));
  el.querySelector('.offer-add')?.addEventListener('click', () => openPhOfferSheet(p, null, year));
  return el;
}
function openPhOfferSheet(owner, existing, year) {
  const o = existing ? { ...existing } : normPhOffer({});
  const back = newSheet(), val = (v) => (v ? fmtN(v) : '');
  back.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="Oferta"><h2 class="sheet-title">${existing ? 'Editar oferta' : 'Nueva oferta'}</h2>
      <label class="field"><span>Nombre</span><input class="o-name" value="${existing ? esc(o.name) : ''}" placeholder="Compañía y tarifa" maxlength="40"></label>
      <label class="field"><span>Cuota al mes, con IVA (€)</span><input class="o-fee" inputmode="decimal" value="${val(o.fee)}"></label>
      <p class="opt-label">Promoción (opcional)</p>
      <div class="mrow-fields"><label class="field"><span>Precio rebajado (€/mes)</span><input class="o-promo" inputmode="decimal" value="${val(o.promo)}"></label><label class="field"><span>Durante (meses)</span><input class="o-months" inputmode="numeric" value="${o.months || ''}"></label></div>
      <label class="field"><span>Alta o instalación (€)</span><input class="o-setup" inputmode="decimal" value="${val(o.setup)}" placeholder="0"></label>
      <p class="o-result"></p><p class="error o-err" role="alert"></p>
      <div class="body-actions">${existing ? '<button class="text-btn o-del" type="button">Eliminar</button>' : '<button class="text-btn o-cancel" type="button">Cancelar</button>'}<button class="text-btn done-btn o-save" type="button">Guardar</button></div></div>`;
  const q = (x) => back.querySelector(x), n = (x) => parseAmount(q(x).value);
  const read = () => normPhOffer({ id: o.id, name: q('.o-name').value.trim() || 'Oferta', fee: n('.o-fee'), promo: n('.o-promo'), months: n('.o-months'), setup: n('.o-setup') });
  const upd = () => { const x = read(), c = phOfferCost(x), d = round2(c - year); q('.o-result').innerHTML = x.fee ? `Primer año: <b>${money(c)}</b>${year ? ` · <span class="${d < 0 ? 'pos' : 'neg'}">${d < 0 ? 'ahorro' : 'sobrecoste'} ${money(Math.abs(d))}</span>` : ''}` : ''; };
  back.querySelectorAll('input').forEach((i) => i.addEventListener('input', upd));
  upd();
  q('.o-cancel')?.addEventListener('click', closeSheet);
  q('.o-del')?.addEventListener('click', () => { change(() => { owner.phoneOffers = owner.phoneOffers.filter((x) => x.id !== o.id); }); closeSheet(); render(); showToast('Oferta eliminada', { action: { label: 'Deshacer', run: undo } }); });
  q('.o-save').addEventListener('click', () => {
    const x = read();
    if (!x.fee) return void (q('.o-err').textContent = 'Escribe la cuota al mes.');
    if (!!x.promo !== !!x.months) return void (q('.o-err').textContent = 'Para la promoción hacen falta el precio y los meses.');
    change(() => { owner.phoneOffers = existing ? owner.phoneOffers.map((y) => (y.id === x.id ? x : y)) : [...owner.phoneOffers, x]; });
    closeSheet(); render();
  });
}

// ---------- Datos de ejemplo ----------
function loadPhoneDemo() {
  const p = currentProfile() ?? data.profiles[0], now = new Date(), bills = [];
  for (let i = 14; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - i, 4)), iso = (x) => x.toISOString().slice(0, 10);
    const conn = i > 9 ? 57 : 60, dev = i > 4 ? -3 : 0, extra = i === 6 ? 24.2 : i === 11 ? 3.63 : 0, total = round2(conn + 12 + dev + extra);
    bills.push(normPhone({ issued: iso(d), start: iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 2, 18))), end: iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 17))), company: 'Teleco de ejemplo',
      items: [['conn', 'Fibra y móviles', conn], ['tv', 'Televisión', 12], ['device', 'Dispositivos', dev], ['extra', 'Consumos fuera de la cuota', extra]].filter((x) => x[2]).map(([kind, name, amount]) => ({ kind, name, amount })),
      lines: [{ num: '9100***01' }, { num: '6000***02', data: extra > 10 ? extra : 0 }, { num: '6000***03', calls: extra < 10 ? extra : 0 }], services: ['Fibra 600 Mb', 'Línea 5G con llamadas y 100 GB', 'Línea 5G con llamadas y 20 GB'],
      devices: [{ name: 'Móvil de ejemplo', until: iso(new Date(Date.UTC(now.getFullYear() + 1, 5, 9))) }], vatRate: 0.21, vat: round2(total - total / 1.21), base: round2(total / 1.21), total, demo: true }));
  }
  change(() => { p.phones.push(...bills); if (!p.phoneOffers.length) p.phoneOffers.push(normPhOffer({ name: 'Oferta de ejemplo', fee: 58, promo: 45, months: 6 })); });
  render();
  showToast('Datos de ejemplo cargados');
}
