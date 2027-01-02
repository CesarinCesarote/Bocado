'use strict';
{
/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf0 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const n0 = v => nf0.format(Math.round(v || 0) || 0);
const n1 = v => nf1.format(Math.round((v || 0) * 10) / 10 || 0);
const inv = x => String(Math.round((+x || 0) * 10) / 10).replace('.', ',');
const num = v => parseFloat(String(v ?? '').replace(',', '.'));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const MEALS = [['desayuno', 'Desayuno'], ['comida', 'Comida'], ['merienda', 'Merienda'], ['cena', 'Cena'], ['snacks', 'Snacks']];
const MEAL = Object.fromEntries(MEALS);
MEAL.ajuste = 'Ajustes';
const IC = {
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  barcode: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M16.5 8v8"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  starOn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

/* ---------- fechas ---------- */
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => iso(new Date());
const addD = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const dms = s => new Date(s + 'T12:00:00').getTime();
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const dShort = s => { const d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + MES[d.getMonth()]; };
const dLabel = s => {
  const t = today();
  if (s === t) return 'Hoy';
  if (s === addD(t, -1)) return 'Ayer';
  if (s === addD(t, 1)) return 'Mañana';
  const w = DOW[new Date(s + 'T12:00:00').getDay()];
  return w[0].toUpperCase() + w.slice(1, 3) + ', ' + dShort(s);
};

/* ---------- estado ---------- */
const KEY = 'bocado.v1';
const DEF = () => ({
  v: 1,
  profile: { sex: 'm', age: 18, height: 167, activity: 1.55, phase: 'cut', adjCut: -15, adjBulk: 10, protKg: 2, fatPct: 25 },
  phaseSet: false,
  manual: { on: false, k: 2000, p: 120, c: 240, f: 60 },
  weights: [], measures: [], days: {}, foods: [], off: {}, recents: [], favs: [], recipes: [], chat: [], inboxDone: [], learn: null, lastCheck: null, lastBackup: null
});
let S, heirMemo = null;
function load() {
  heirMemo = null;
  let d = null;
  try { const raw = localStorage.getItem(KEY); if (raw) d = JSON.parse(raw); } catch (e) { d = null; }
  if (d && d.v) {
    S = Object.assign(DEF(), d);
    S.profile = Object.assign(DEF().profile, d.profile || {});
    S.manual = Object.assign(DEF().manual, d.manual || {});
  } else {
    S = DEF();
    S.weights = [{ d: today(), kg: 60.5 }];
    save();
  }
}
function save() {
  heirMemo = null;
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('No se ha podido guardar. Exporta una copia en Ajustes.'); }
}

/* ---------- objetivos ---------- */
const sortedW = () => [...S.weights].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
const weightNow = () => { const w = sortedW(); return w.length ? w[w.length - 1].kg : 70; };
const bmr = () => { const p = S.profile; return 10 * weightNow() + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161); };
const phaseAdj = () => { const p = S.profile; return p.phase === 'cut' ? p.adjCut : p.phase === 'bulk' ? p.adjBulk : 0; };
function macrosFor(k) {
  const p = S.profile, w = weightNow();
  const P = p.protKg * w;
  const F = Math.max(k * p.fatPct / 100 / 9, 0.6 * w);
  const C = Math.max(0, (k - P * 4 - F * 9) / 4);
  return { k: Math.round(k), p: Math.round(P), c: Math.round(C), f: Math.round(F) };
}
// Gasto: fórmula × actividad hasta que la revisión semanal aprende el factor real (S.learn.pal = gasto / metabolismo basal)
const formulaTDEE = () => bmr() * S.profile.activity;
const curTDEE = () => S.learn ? bmr() * S.learn.pal : formulaTDEE();
// con gasto aprendido, el objetivo nunca baja del metabolismo basal
const goalFor = (tdee, learned) => { const k = tdee * (1 + phaseAdj() / 100); return learned ? Math.max(k, bmr()) : k; };
function calcTargets() {
  const tdee = curTDEE();
  return Object.assign(macrosFor(goalFor(tdee, !!S.learn)), { tdee: Math.round(tdee), bmr: Math.round(bmr()) });
}
const targets = () => S.manual.on ? { k: S.manual.k, p: S.manual.p, c: S.manual.c, f: S.manual.f } : calcTargets();
const dayTarget = d => d >= today() ? targets() : (S.days[d] && S.days[d].t) || targets();
function stampTarget(d) { const o = S.days[d]; if (!o) return; if (d >= today() || !o.t) { const t = targets(); o.t = { k: t.k, p: t.p, c: t.c, f: t.f }; } }

/* ---------- alimentos ---------- */
const BASE = (window.BOCADO_FOODS || []).map(a => ({ key: 'b:' + a[0], n: a[0], b: '', k: a[1], p: a[2], c: a[3], f: a[4], u: a[5] || [], src: 'base' }));
const BASE_MAP = new Map(BASE.map(f => [f.key, f]));
// alimentos de la base que están en crudo y cocinado («Arroz blanco (crudo)» y «(cocido)»): el mismo peso cambia hasta 3 veces las kcal
const TWINS = new Map();
{
  const by = new Map();
  for (const f of BASE) {
    const m = f.n.match(/^(.*?) \(((?:crud|sec)[oa]s?|cocid[oa]s?|a la plancha)\)$/); if (!m) continue;
    const o = by.get(m[1]) || {}; o[/^(crud|sec)/.test(m[2]) ? 'raw' : 'done'] = { key: f.key, l: m[2][0].toUpperCase() + m[2].slice(1) }; by.set(m[1], o);
  }
  for (const o of by.values()) if (o.raw && o.done) { TWINS.set(o.raw.key, o); TWINS.set(o.done.key, o); }
}
const RAWW = /\b(crud|sec)[oa]s?\b|\ben seco\b/, DONEW = /\b(cocid|hervid|cocinad|asad|escurrid)[oa]s?\b|\bplancha\b|\bhorno\b|\bal vapor\b|\bde (bote|tarro)\b/;
const saidState = t => { const n = norm(t), a = RAWW.test(n), b = DONEW.test(n); return a === b ? (a ? 'both' : null) : a ? 'raw' : 'done'; };
const twinKey = key => { const o = TWINS.get(key); return o ? (o.raw.key === key ? o.done.key : o.raw.key) : null; };
// hay que preguntar si lo pesó crudo o cocinado: no lo ha dicho y sus recientes no lo aclaran
const askState = (key, said) => TWINS.has(key) && !saidState(said) && !(lastUse(key) && !lastUse(twinKey(key)));
const stateSeg = (key, attr) => { const o = TWINS.get(key); return [o.raw, o.done].map(x => `<button ${attr} data-st="${esc(x.key)}" class="${x.key === key ? 'on' : ''}" aria-pressed="${x.key === key}">${esc(x.l)}</button>`).join(''); };
const snap = f => ({ key: f.key, n: f.n, b: f.b || '', k: +f.k || 0, p: +f.p || 0, c: +f.c || 0, f: +f.f || 0, u: f.u || [], src: f.src, bc: f.bc || '', inc: !!f.inc, fix: f.fix || null, ...(f.cv ? { cv: f.cv } : {}) });
function recipeFood(r) {
  let g = 0, K = 0, P = 0, C = 0, F = 0;
  for (const it of r.items) { g += it.g; K += it.g * it.k / 100; P += it.g * it.p / 100; C += it.g * it.c / 100; F += it.g * it.f / 100; }
  const w = (r.total > 0 ? r.total : g) || 1, sv = r.serv > 0 ? r.serv : 1;
  const u = [['ración', w / sv]];
  if (sv !== 1) u.push(['receta entera', w]);
  return { key: 'r:' + r.id, n: r.n || 'Receta', b: '', k: K / w * 100, p: P / w * 100, c: C / w * 100, f: F / w * 100, u, src: 'receta', rid: r.id, ni: r.items.length };
}
function getFood(key) {
  if (!key) return null;
  const t = key.slice(0, 2);
  if (t === 'b:') return BASE_MAP.get(key) || null;
  if (t === 'm:') return S.foods.find(f => f.key === key) || null;
  if (t === 'o:') return S.off[key.slice(2)] || null;
  if (t === 'r:') { const r = S.recipes.find(x => 'r:' + x.id === key); return r ? recipeFood(r) : null; }
  return null;
}
// Un alimento tuyo que corrige a otro (`of`, o el mismo código de barras) ocupa su sitio en recientes, habituales, favoritos,
// búsquedas y chat. Se calcula al vuelo: si borras el tuyo, vuelve el original
const heirs = () => heirMemo || (heirMemo = new Map(S.foods.flatMap(f => [f.of, f.bc && 'o:' + f.bc].filter(Boolean).map(k => [k, f.key]))));
const live = key => heirs().get(key) || key;
const liveFood = f => { const k = live(f.key); return k === f.key ? f : getFood(k) || f; };
const liveList = fs => [...new Map(fs.map(f => liveFood(getFood(f.key) || f)).map(f => [f.key, f])).values()];
const isFav = key => S.favs.some(f => live(f.key) === live(key));
function toggleFav(food) {
  if (isFav(food.key)) S.favs = S.favs.filter(f => live(f.key) !== live(food.key));
  else S.favs.unshift(snap(food));
  save();
}
function pushRecent(food, unit, qty) {
  S.recents = S.recents.filter(r => r.key !== food.key);
  S.recents.unshift({ key: food.key, food: snap(food), unit, qty });
  if (S.recents.length > 60) S.recents.length = 60;
}
const lastUse = key => S.recents.find(r => r.key === key) || S.recents.find(r => live(r.key) === key);
// cantidad guardada -> { unit, qty, g } con el peso actual de la unidad; si esa unidad ya no existe, null
function useNow(food, unit, qty) {
  if (unit === 'g') return { unit, qty, g: qty };
  const u = unitsOf(food).find(x => x[0] === unit);
  return u ? { unit, qty, g: qty * u[1] } : null;
}
// lo que sueles tomar en una comida: alimentos apuntados en ella 2 días o más de los últimos 60.
// Lo reciente pesa más, y cada uno lleva la última cantidad usada en esa misma comida
function mealHabits(m, date) {
  const from = addD(date, -60), by = new Map();
  for (const d of Object.keys(S.days).filter(x => x > from && x <= date).sort()) {
    const w = 0.5 ** ((dms(date) - dms(d)) / 864e5 / 14), seen = new Set();
    for (const e of S.days[d].e) {
      if (e.m !== m || !e.key || e.src === 'macro' || !(e.g > 0)) continue;
      const key = live(e.key), h = by.get(key) || { n: 0, sc: 0 };
      if (!seen.has(key)) { h.n++; h.sc += w; seen.add(key); }
      h.e = e; h.key = key; by.set(key, h);
    }
  }
  return [...by.values()].filter(h => h.n >= 2).sort((a, b) => b.sc - a.sc).slice(0, 6).map(({ e, key }) => {
    const lu = lastUse(key), food = getFood(key) || (lu && lu.food) || { key: e.key, n: e.n, b: e.b || '', k: e.k, p: e.p, c: e.c, f: e.f, u: [], src: e.src };
    return { food, use: useNow(food, e.unit || 'g', e.qty != null ? e.qty : e.g) || { unit: 'g', qty: Math.round(e.g * 10) / 10, g: e.g } };
  });
}
// unidades del alimento con los pesos que haya guardado el usuario («mi plátano pesa 135 g»)
const unitsOf = food => (food.u || []).map(([l, g]) => [l, (S.unitW && S.unitW[food.key] && S.unitW[food.key][l]) || g]);
function setUnitW(key, label, g) { S.unitW = S.unitW || {}; (S.unitW[key] = S.unitW[key] || {})[label] = g; save(); }
// singular y plural de una palabra ya normalizada: «huevos» -> huevo, «tomates» -> tomate, «nuez» <-> «nueces»
function wordForms(w) {
  const o = [w];
  if (w.length > 3 && w.endsWith('s')) o.push(w.slice(0, -1));
  if (w.length > 4 && w.endsWith('es')) o.push(w.slice(0, -2));
  if (w.length > 4 && w.endsWith('ces')) o.push(w.slice(0, -3) + 'z');
  if (w.length > 3 && w.endsWith('z')) o.push(w.slice(0, -1) + 'ces');
  return o;
}
// ¿se escribe `w` como el principio de `t` salvo una errata (letra de más, de menos, cambiada o dos bailadas)?
function nearWord(w, t) {
  if (w.length < 5 || t.length < 4) return false;
  let i = 0; while (i < w.length && w[i] === t[i]) i++;
  const a = w.slice(i), b = t.slice(i);
  return b.startsWith(a.slice(1)) || b.slice(1).startsWith(a) || b.slice(1).startsWith(a.slice(1)) || (a.length > 1 && b.startsWith(a[1] + a[0] + a.slice(2)));
}
// Primero busca lo escrito, en singular o plural. Solo si no hay nada, admite una errata por palabra
// (o la marca escrita junta, «cocacola») y lo avisa con out.fuzzy
function localSearch(q, noRecipes) {
  const all = norm(q).split(/\s+/).filter(Boolean), main = all.filter(w => !STOP.has(w)), words = (main.length ? main : all).map(wordForms);
  if (!words.length) return [];
  const pool = [...(noRecipes ? [] : S.recipes.map(recipeFood)), ...S.foods, ...Object.values(S.off), ...BASE].filter(f => live(f.key) === f.key);
  const toks = s => s.split(/[^a-z0-9]+/).filter(Boolean);
  // lo escrito vale en cualquier parte del nombre; las otras formas, solo a principio de palabra (y entera si es corta: «sal» no es salmón)
  const formIn = (ts, v) => ts.some(t => v.length > 3 ? t.startsWith(v) : t === v);
  const hits = (hay, ts, vs) => hay.includes(vs[0]) || vs.slice(1).some(v => formIn(ts, v));
  const near = (hay, ts, vs) => hits(hay, ts, vs) || (vs[0].length > 4 && ts.join('').includes(vs[0])) || vs.some(v => ts.some(t => nearWord(v, t)));
  const run = test => {
    const seen = new Set(), out = [];
    for (const f of pool) {
      if (seen.has(f.key)) continue;
      const hay = norm(f.n + ' ' + (f.b || '')), ts = toks(hay);
      if (!words.every(vs => test(hay, ts, vs))) continue;
      seen.add(f.key);
      let sc = 0;
      if (words[0].some(v => ts.length && (v.length > 3 || v === words[0][0] ? norm(f.n).startsWith(v) : ts[0] === v))) sc -= 2;
      if (f.src !== 'base') sc -= 1;
      if (lastUse(f.key)) sc -= 3;
      out.push([sc, out.length, f]);
    }
    return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 40).map(x => x[2]);
  };
  const out = run(hits);
  if (out.length) return out;
  const alt = run(near).slice(0, 8);
  alt.fuzzy = alt.length > 0;
  return alt;
}

/* ---------- control de calidad de los datos ---------- */
// Ningún alimento puede pasar de ~900 kcal/100 g (grasa pura). Si las kcal no cuadran con los macros,
// lo normal es que alguien haya puesto kJ en el campo de kcal.
// Excepción: el alcohol (7 kcal/g) no sale en los macros y los polialcoholes (0-2,4 kcal/g) cuentan como carbohidratos.
// ev = { alc: g de alcohol, pol: g de polialcoholes, al: bebida alcohólica, sw: edulcorante } (ver energyHints)
function checkEnergy(k, P, C, F, fib, kj, ev = {}) {
  const ok = [P, C, F].every(x => x != null && isFinite(x) && x >= 0) && P + C + F <= 105;
  const alc = ev.alc > 0 ? ev.alc : 0, pol = Math.min(ev.pol > 0 ? ev.pol : 0, C || 0);
  const est = ok ? 4 * P + 4 * C + 9 * F + 2 * (fib || 0) + 7 * alc - 1.6 * pol : null;
  const near = (a, b) => b > 0 && Math.abs(a - b) / b < 0.25;
  // margen de kcal posibles: solo se abre si hay indicios de alcohol o de polialcoholes sin cantidad conocida
  const lo = ok ? est - (pol ? 2.4 * pol : ev.sw ? 4 * C : 0) : 0;
  const hi = ok ? est + (pol ? 1.6 * pol : 0) + (ev.al && !alc ? 7 * 40 : 0) : 0;
  const open = hi - lo > 1, fits = x => x <= 1.6 * hi && x >= 0.6 * lo;
  if (k != null && k <= 900 && (!est || (est < 30 && !alc) || fits(k))) return { k, fix: null };
  const isKj = x => open ? fits(x) : near(x, est);
  if (kj != null && est && isKj(kj / 4.184)) return { k: kj / 4.184, fix: 'kj' };
  if (k != null && est && isKj(k / 4.184)) return { k: k / 4.184, fix: 'kj' };
  if (est && est > 0 && !(ev.al && !alc)) return { k: est, fix: 'macros' };
  return { k, fix: 'dudoso' };
}
// indicios de alcohol o edulcorantes en el nombre, las categorías y los nutrientes de Open Food Facts
const RX_ALC = /^(vino|cava|champan|champagne|prosecco|sidra|cerveza|vermut|vermu|vermouth|martini|moscatel|mistela|jerez|oporto|sangria|tinto de verano|licor|crema de (orujo|whisky)|orujo|ron|ginebra|gin|vodka|whisky|whiskey|brandy|conac|tequila|anis|pacharan|aperol|campari|baileys|jagermeister|limoncello)(?![a-z])/;
const RX_NOALC = /sin alcohol|(^|[^0-9])0[.,]0|non-alcoholic|alcohol-free/;
const RX_SW = /(^|[^a-z])(eritritol|xilitol|maltitol|sorbitol|isomalt|estevia|stevia|edulcorante|sucralosa|sacarina|polialcohol|chicles?)/;
function energyHints(name, tags, n) {
  const nm = norm(name).trim(), ct = (tags || []).join(' '), v = x => { const y = parseFloat(x); return isFinite(y) ? y : null; };
  const vol = v(n && n.alcohol_100g), pol = v(n && n.polyols_100g);
  return {
    alc: vol > 0 && vol <= 80 ? vol * 0.789 : 0, // Open Food Facts da % vol; 1 ml de alcohol pesa 0,789 g
    pol: pol > 0 ? pol : 0,
    al: vol !== 0 && !RX_NOALC.test(nm + ' ' + ct) && (RX_ALC.test(nm) || /en:(alcoholic-beverages|wines|beers|liqueurs)( |$)/.test(ct)),
    sw: RX_SW.test(nm) || /en:(sugar-substitutes|artificial-sweeteners|chewing-gum)/.test(ct)
  };
}
const fixNote = f => f.fix === 'kj' ? 'Las kcal de este producto en Open Food Facts estaban en kJ; las he corregido.' : f.fix === 'macros' ? 'Las kcal de este producto en Open Food Facts no cuadraban con sus macros; uso las calculadas con los macros.' : f.fix === 'dudoso' ? 'Los datos de este producto parecen erróneos: compruébalos con la etiqueta y usa «Corregir valores».' : '';
// repara productos y registros guardados antes de este control
function repairStored() {
  let nf = 0, ne = 0;
  const fixFood = f => { if (!f || f.src !== 'off' || f.cv) return; const r = checkEnergy(+f.k, +f.p, +f.c, +f.f, f.mi && f.mi.fib, null, energyHints(f.n)); if (r.fix && r.fix !== 'dudoso' && Math.abs(r.k - f.k) > 1) { f.k = r.k; f.fix = r.fix; nf++; } };
  Object.values(S.off || {}).forEach(fixFood);
  (S.recents || []).forEach(r => fixFood(r.food));
  (S.favs || []).forEach(fixFood);
  Object.values(S.days || {}).forEach(o => (o.e || []).forEach(e => {
    if (e.src === 'macro' || !(e.k > 900)) return;
    const r = checkEnergy(+e.k, +e.p, +e.c, +e.f, null, null, energyHints(e.n));
    if (r.fix && r.fix !== 'dudoso') { e.k = r.k; ne++; }
  }));
  if (nf || ne) { save(); setTimeout(() => toast(`He corregido ${nf + ne} dato${nf + ne === 1 ? '' : 's'} con kcal imposibles`), 1200); }
}

/* ---------- Open Food Facts ---------- */
function offFood(p, code) {
  const n = p.nutriments || {};
  const v = x => { const y = parseFloat(x); return isFinite(y) ? y : null; };
  let k = v(n['energy-kcal_100g']);
  if (k == null) { const kj = v(n['energy-kj_100g']) ?? v(n['energy_100g']); if (kj != null) k = kj / 4.184; }
  if (k == null) return null;
  const P = v(n.proteins_100g), C = v(n.carbohydrates_100g), F = v(n.fat_100g);
  const chk = checkEnergy(k, P, C, F, v(n.fiber_100g), v(n['energy-kj_100g']) ?? v(n['energy_100g']), energyHints(p.product_name_es || p.product_name, p.categories_tags, n));
  k = chk.k;
  const u = [];
  const sq = v(p.serving_quantity);
  if (sq > 0 && sq < 3000) u.push(['ración', sq]);
  const pq = v(p.product_quantity);
  if (pq > 0 && pq < 5000 && pq !== sq) u.push(['envase', pq]);
  return {
    key: 'o:' + code, bc: String(code), n: String(p.product_name_es || p.product_name || ('Producto ' + code)).trim(),
    b: String(p.brands || '').split(',')[0].trim(), k, p: P ?? 0, c: C ?? 0, f: F ?? 0, u, src: 'off', fix: chk.fix, cv: 2, inc: P == null || C == null || F == null || chk.fix === 'dudoso'
  };
}
const OFF_FIELDS = 'code,product_name,product_name_es,brands,nutriments,serving_quantity,product_quantity,categories_tags';
async function lookupBarcode(code) {
  const mine = live('o:' + code);
  if (mine !== 'o:' + code) return getFood(mine);
  if (S.off[code]) return S.off[code];
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`);
  if (!r.ok && r.status !== 404) throw new Error('net');
  const j = await r.json();
  if (j.status !== 1 || !j.product) return { missing: true };
  const f = offFood(j.product, code);
  if (!f) return { missing: true, n: j.product.product_name_es || j.product.product_name || '' };
  S.off[code] = snap(f); save();
  return S.off[code];
}
// El control anterior (sin cv) cambió por error las kcal de bebidas alcohólicas y edulcorantes, y el valor original no se guardó:
// vuelve a pedir una vez a Open Food Facts los productos que tocó y corrige también el diario y las recetas
let recheckBusy = false;
async function recheckFixed() {
  if (recheckBusy || !navigator.onLine) return;
  recheckBusy = true;
  let changed = 0;
  try {
    const old = f => f && f.src === 'off' && f.bc && !f.cv && (f.fix === 'macros' || f.fix === 'kj');
    const codes = new Set([...Object.values(S.off), ...S.favs, ...S.recents.map(r => r.food)].filter(old).map(f => f.bc));
    for (const code of codes) {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`);
      if (!r.ok && r.status !== 404) break;
      const j = await r.json(), nf = j.status === 1 && j.product ? offFood(j.product, code) : null, key = 'o:' + code;
      const all = [S.off[code], ...S.favs.filter(f => f.key === key), ...S.recents.filter(x => x.key === key).map(x => x.food)].filter(old);
      const near = (a, b) => Math.abs(a - b) < 0.5;
      let hit = false;
      for (const f of all) {
        f.cv = 2;
        // solo si es el mismo producto: si los macros han cambiado, no se toca lo ya guardado
        if (!nf || nf.fix === 'macros' || nf.fix === 'dudoso' || near(nf.k, f.k) || !['p', 'c', 'f'].every(x => near(nf[x], f[x]))) continue;
        const was = f.k, fix = e => { if (e.key === key && near(e.k, was) && ['p', 'c', 'f'].every(x => near(nf[x], e[x]))) e.k = nf.k; };
        Object.values(S.days).forEach(o => (o.e || []).forEach(fix));
        S.recipes.forEach(x => x.items.forEach(fix));
        f.k = nf.k; f.fix = nf.fix; hit = true;
      }
      if (hit) changed++;
      save();
    }
  } catch (e) { /* sin conexión: se reintenta al volver a abrir */ }
  finally { recheckBusy = false; }
  if (changed) { if (!$('.sheet')) render(); toast(`He recuperado las kcal de la etiqueta de ${changed} producto${changed === 1 ? '' : 's'}`); }
}
let offCtl = null;
async function searchOFF(q) {
  if (offCtl) offCtl.abort();
  offCtl = new AbortController();
  const url = `https://es.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=25&sort_by=unique_scans_n&fields=${OFF_FIELDS}`;
  const r = await fetch(url, { signal: offCtl.signal });
  if (!r.ok) throw new Error('net');
  const j = await r.json();
  return (j.products || []).filter(p => p.code).map(p => offFood(p, p.code)).filter(Boolean);
}

/* ---------- diario: datos ---------- */
const dayObj = (d, create) => { if (!S.days[d] && create) S.days[d] = { e: [], note: '' }; return S.days[d]; };
const eT = e => ({ k: e.g * e.k / 100, p: e.g * e.p / 100, c: e.g * e.c / 100, f: e.g * e.f / 100 });
function sumE(es) { const t = { k: 0, p: 0, c: 0, f: 0 }; for (const e of es) { const x = eT(e); t.k += x.k; t.p += x.p; t.c += x.c; t.f += x.f; } return t; }
const qtyLabel = e => e.unit && e.unit !== 'g' ? `${n1(e.qty)} ${e.unit} · ${n0(e.g)} g` : `${n0(e.g)} g`;
function addEntry(d, m, food, g, unit, qty) {
  const o = dayObj(d, true);
  if (food.src === 'off' && food.bc) S.off[food.bc] = snap(food);
  o.e.push({ id: uid(), m, n: food.n, b: food.b || '', g, k: food.k, p: food.p, c: food.c, f: food.f, key: food.key, unit, qty, src: food.src });
  pushRecent(food, unit, qty);
  stampTarget(d); save();
}

/* ---------- UI genérica ---------- */
let toastT;
function toast(msg, action, fn) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action)}</button>` : ''}`;
  t.classList.add('on');
  if (action) $('button', t).onclick = () => { t.classList.remove('on'); fn(); };
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), action ? 5000 : 2400);
}
function ask(title, msg, ok = 'Aceptar', danger = false, no = 'Cancelar') {
  return new Promise(res => {
    const el = document.createElement('div');
    el.className = 'dlg';
    el.innerHTML = `<div class="dlg-b" role="alertdialog" aria-modal="true"><h3>${esc(title)}</h3><p>${esc(msg)}</p><div class="dlg-a"><button class="no">${esc(no)}</button><button class="yes ${danger ? 'dz' : ''}">${esc(ok)}</button></div></div>`;
    document.body.appendChild(el);
    const done = v => { el.remove(); res(v); };
    $('.no', el).onclick = () => done(false);
    $('.yes', el).onclick = () => done(true);
  });
}
function actions(title, items) {
  const el = document.createElement('div');
  el.className = 'dlg as';
  el.innerHTML = `<div class="as-b"><div class="as-g">${title ? `<p class="as-t">${esc(title)}</p>` : ''}${items.map((it, i) => `<button data-i="${i}" class="${it[2] ? 'dz' : ''}">${esc(it[0])}</button>`).join('')}</div><button class="as-c">Cancelar</button></div>`;
  document.body.appendChild(el);
  el.onclick = e => {
    const b = e.target.closest('button');
    if (e.target === el || (b && b.classList.contains('as-c'))) { el.remove(); return; }
    if (b && b.dataset.i != null) { el.remove(); items[+b.dataset.i][1](); }
  };
}
let sheetZ = 50;
function sheet({ title = '', left = 'Cancelar', right = null, body = '', onRight, onClose }) {
  const el = document.createElement('section');
  el.className = 'sheet';
  el.style.zIndex = ++sheetZ;
  el.setAttribute('role', 'dialog');
  el.innerHTML = `<header class="sh-h"><div class="sh-l"><button class="lnk sh-lb">${esc(left)}</button></div><h2>${esc(title)}</h2><div class="sh-rw">${right ? `<button class="lnk b sh-r">${esc(right)}</button>` : ''}</div></header><div class="sh-b">${body}</div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  let closed = false;
  const close = () => { if (closed) return; closed = true; el.classList.remove('on'); if (onClose) onClose(); setTimeout(() => el.remove(), 360); };
  el._close = close;
  $('.sh-lb', el).onclick = close;
  if (right) $('.sh-r', el).onclick = () => onRight && onRight(close);
  return el;
}
const srcBadge = f => f.src === 'claude' ? '<span class="badge cl">Claude</span>' : f.src === 'ia' ? '<span class="badge ia">IA · estimado</span>' : f.src === 'off' ? '<span class="badge off">OFF</span>' : f.src === 'mio' ? '<span class="badge mio">Mío</span>' : f.src === 'receta' ? '<span class="badge rc">Receta</span>' : '<span class="badge">Ref.</span>';

/* ---------- navegación ---------- */
let view = 'diario';
function show(v) {
  view = v;
  $$('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  document.body.classList.toggle('chatv', v === 'chat');
  if (v !== 'chat' && recOn && rec) rec.stop();
  render();
  if (v !== 'chat') window.scrollTo(0, 0);
}
function render() {
  if (view === 'diario') renderDiary();
  else if (view === 'chat') renderChat();
  else if (view === 'progreso') renderProgress();
  else if (view === 'comidas') renderMeals();
  else renderSettings();
}

/* ---------- DIARIO ---------- */
let curDay = today();
function macroBars(T, G) {
  return `<div class="mb">${[['p', 'Proteína', 'P'], ['c', 'Carbohidratos', 'C'], ['f', 'Grasa', 'F']].map(([k, l, v]) => {
    const pc = G[k] > 0 ? Math.min(T[k] / G[k] * 100, 100) : 0;
    return `<div><div class="mbl"><span>${l}</span><span><b>${n0(T[k])}</b> / ${n0(G[k])} g</span></div><div class="bar"><i style="width:${pc}%;background:var(--${v})"></i></div></div>`;
  }).join('')}</div>`;
}
function entryRow(e) {
  const t = eT(e);
  return `<button class="it" data-e="${esc(e.id)}"><div class="grow"><div class="nm">${esc(e.n)}</div><div class="sub">${esc(qtyLabel(e))}${e.b ? ' · ' + esc(e.b) : ''}</div></div><div class="kc"><b>${n0(t.k)}</b><span class="sub">P ${n0(t.p)} · C ${n0(t.c)} · G ${n0(t.f)}</span></div></button>`;
}
// copiar un día entero: los ajustes manuales no se copian, solo la comida
const copyable = d => (S.days[d] ? S.days[d].e : []).filter(e => e.m !== 'ajuste');
function lastLogged(d) { for (let i = 1; i <= 7; i++) { const x = addD(d, -i); if (copyable(x).length) return x; } return null; }
function copyDay(from, to) {
  const list = copyable(from).map(e => Object.assign({}, e, { id: uid() })), ids = new Set(list.map(e => e.id));
  dayObj(to, true).e.push(...list); stampTarget(to); save(); renderDiary();
  toast(list.length + (list.length === 1 ? ' alimento copiado' : ' alimentos copiados'), 'Deshacer', () => { S.days[to].e = S.days[to].e.filter(e => !ids.has(e.id)); save(); render(); });
}
function renderDiary() {
  const d = curDay, o = S.days[d], es = o ? o.e : [], T = sumE(es), G = dayTarget(d);
  const rem = G.k - T.k, pct = G.k > 0 ? Math.min(T.k / G.k, 1) : 0, C = 2 * Math.PI * 52;
  let h = `<div class="dnav"><button class="ib" id="dPrev" aria-label="Día anterior">${IC.chevL}</button><button class="dtitle" id="dToday">${esc(dLabel(d))}</button><button class="ib" id="dNext" aria-label="Día siguiente">${IC.chevR}</button></div>`;
  if (!S.phaseSet) h += `<div class="card onb"><h3>¿En qué fase estás ahora?</h3><p class="mut">Con esto ajusto tus calorías objetivo. Puedes cambiarlo cuando quieras en Ajustes.</p><div class="seg" id="onb"><button data-p="cut">Definición</button><button data-p="mant">Mantenimiento</button><button data-p="bulk">Volumen</button></div></div>`;
  h += `<div class="card sum"><div class="ringw"><svg viewBox="0 0 120 120" class="ring" aria-hidden="true"><circle cx="60" cy="60" r="52" class="rt"/><circle cx="60" cy="60" r="52" class="rv${rem < 0 ? ' over' : ''}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 60 60)"/></svg><div class="ringc"><b>${n0(Math.abs(rem))}</b><span>${rem >= 0 ? 'kcal restantes' : 'kcal de más'}</span></div></div>
    <div class="sumr"><div><span class="mut">Consumidas</span><b>${n0(T.k)}</b></div><div><span class="mut">Objetivo</span><b>${n0(G.k)}</b></div></div>${macroBars(T, G)}</div>`;
  h += inboxCard();
  if (d === today()) { const ad = adaptiveTDEE(); if (checkDue(ad)) h += checkCard(ad); }
  for (const [m, lab] of MEALS) {
    const me = es.filter(e => e.m === m), t = sumE(me);
    h += `<div class="card meal"><div class="mh"><h3>${lab}</h3><span class="mut">${me.length ? n0(t.k) + ' kcal' : ''}</span><button class="ib sm" data-more="${m}" aria-label="Opciones de ${lab}">${IC.more}</button><button class="ib add" data-add="${m}" aria-label="Añadir a ${lab}">${IC.plus}</button></div>`;
    if (me.length) h += `<div class="list">${me.map(entryRow).join('')}</div><div class="mmac mut">P ${n0(t.p)} g · C ${n0(t.c)} g · G ${n0(t.f)} g</div>`;
    h += '</div>';
  }
  if (!es.length) {
    const src = lastLogged(d);
    if (src) h += `<div class="card"><p class="mut" style="margin:0 0 10px;font-size:15px">¿Has comido lo mismo? El ${esc(dLabel(src).toLowerCase())} apuntaste ${n0(sumE(copyable(src)).k)} kcal.</p><button class="btn sec" data-cpd="${src}">Copiar todo ese día</button></div>`.replace('El ayer', 'Ayer');
  }
  const aj = es.filter(e => e.m === 'ajuste');
  if (aj.length) { const t = sumE(aj); h += `<div class="card meal"><div class="mh"><h3>Ajustes</h3><span class="mut">${(t.k > 0 ? '+' : '') + n0(t.k)} kcal</span></div><div class="list">${aj.map(entryRow).join('')}</div></div>`; }
  if (d < today() && es.length) {
    const full = dayFull(d);
    h += `<div class="card"><label class="lbl" style="margin-top:0">¿Apuntaste todo lo que comiste este día?</label><div class="seg"><button data-full="1" class="${full ? 'on' : ''}">Sí, completo</button><button data-full="0" class="${full ? '' : 'on'}">No, falta algo</button></div><p class="hint">Los días incompletos no cuentan para tus medias ni para calcular tu gasto.</p></div>`;
  }
  h += `<div class="card"><label class="lbl" for="note" style="margin-top:0">Notas del día</label><textarea id="note" rows="3" placeholder="Entreno, hambre, cómo te has sentido…">${esc(o ? o.note : '')}</textarea></div>`;
  $('#v-diario').innerHTML = h;
}
let noteT;
function bindDiary() {
  const v = $('#v-diario');
  v.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.id === 'dPrev') { curDay = addD(curDay, -1); renderDiary(); }
    else if (t.id === 'dNext') { curDay = addD(curDay, 1); renderDiary(); }
    else if (t.id === 'dToday') { curDay = today(); renderDiary(); }
    else if (t.dataset.p) { S.profile.phase = t.dataset.p; S.phaseSet = true; save(); renderDiary(); toast('Objetivo: ' + n0(targets().k) + ' kcal'); }
    else if (t.dataset.add) openPicker({ meal: t.dataset.add, date: curDay });
    else if (t.dataset.more) mealMenu(t.dataset.more);
    else if (t.dataset.e) editEntry(curDay, t.dataset.e);
    else if (t.dataset.ck) checkAction(t);
    else if (t.id === 'ibSaveD') saveInboxPw($('#ibPwD'));
    else if (t.dataset.cpd) copyDay(t.dataset.cpd, curDay);
    else if (t.dataset.full) { dayObj(curDay, true).full = t.dataset.full === '1'; save(); renderDiary(); }
  });
  v.addEventListener('input', e => {
    if (e.target.id !== 'note') return;
    const d = curDay, val = e.target.value;
    clearTimeout(noteT);
    noteT = setTimeout(() => { dayObj(d, true).note = val; save(); }, 400);
  });
}
const mealOf = (d, m) => (S.days[d] ? S.days[d].e : []).filter(e => e.m === m);
// comidas distintas apuntadas en `from` en los últimos 60 días, de la más reciente a la más antigua.
// Las repetidas (mismos alimentos, gramos y valores) salen una sola vez; la propia comida de destino no sale
function pastMeals(from, d, to) {
  const seen = new Set(), out = [];
  for (let i = 0; i < 60 && out.length < 20; i++) {
    const x = addD(d, -i);
    if (i === 0 && from === to) continue;
    const es = mealOf(x, from);
    if (!es.length) continue;
    const sig = es.map(e => [e.key, e.n, r1(e.g), r1(e.k), r1(e.p), r1(e.c), r1(e.f)].join('|')).sort().join('\n');
    if (seen.has(sig)) continue;
    seen.add(sig); out.push({ d: x, es });
  }
  return out;
}
function copyMeal(list, d, m) {
  const add = list.map(e => Object.assign({}, e, { id: uid(), m })), ids = new Set(add.map(e => e.id));
  dayObj(d, true).e.push(...add); stampTarget(d); save(); renderDiary();
  toast(`${n0(sumE(add).k)} kcal en ${MEAL[m]}`, 'Deshacer', () => { S.days[d].e = S.days[d].e.filter(e => !ids.has(e.id)); save(); render(); });
}
// repetir una comida de otro día o de otro momento (la cena de ayer que hoy es la comida)
function openCopyMeal(d, m) {
  let from = pastMeals(m, d, m).length ? m : MEALS.find(([k]) => pastMeals(k, d, m).length)[0], cur = [];
  const el = sheet({
    title: 'Copiar en ' + MEAL[m],
    body: `<div class="seg sm" id="cmF">${MEALS.map(([k, l]) => `<button data-m="${k}">${l}</button>`).join('')}</div><div id="cmL" style="margin-top:14px"></div><p class="hint">Se copia con las mismas cantidades. Después puedes tocar cada alimento para ajustarlas.</p>`
  });
  // nombre corto con los gramos, para distinguir dos comidas parecidas
  const short = e => (e.n.replace(/\s*\([^)]*\)/g, '').trim() || e.n) + (e.src === 'macro' ? '' : ` ${n0(e.g)}\u00a0g`);
  function draw() {
    $$('#cmF button', el).forEach(x => x.classList.toggle('on', x.dataset.m === from));
    cur = pastMeals(from, d, m);
    $('#cmL', el).innerHTML = cur.length ? `<div class="card list" style="padding-block:2px">${cur.map(({ d: x, es }, i) => {
      const t = sumE(es);
      return `<button class="it" data-i="${i}"><div class="grow"><div class="sub">${esc(dLabel(x))}</div><div class="nm" style="font-size:15px;-webkit-line-clamp:4">${esc(es.map(short).join(', '))}</div></div><div class="kc"><b>${n0(t.k)} kcal</b><span class="sub">P ${n0(t.p)} · C ${n0(t.c)} · G ${n0(t.f)}</span></div></button>`;
    }).join('')}</div>` : `<p class="empty">Nada apuntado en ${MEAL[from]} en los últimos 60 días.</p>`;
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b.dataset.m) { from = b.dataset.m; draw(); }
    else if (b.dataset.i != null) { el._close(); copyMeal(cur[+b.dataset.i].es, d, m); }
  });
  draw();
}
function mealMenu(m) {
  const d = curDay, es = (S.days[d] ? S.days[d].e : []).filter(e => e.m === m);
  const items = [['Añadir macros rápidas', () => openMacroForm({ date: d, meal: m })]];
  const y = addD(d, -1), prev = mealOf(y, m);
  if (prev.length) items.push([`Copiar de ${d === today() ? 'ayer' : 'el día anterior'} · ${n0(sumE(prev).k)} kcal`, () => copyMeal(prev, d, m)]);
  if (MEALS.some(([k]) => pastMeals(k, d, m).length)) items.push(['Copiar otra comida…', () => openCopyMeal(d, m)]);
  if (es.length) {
    items.push(['Guardar como receta', () => openRecipe(null, { n: MEAL[m] + ' habitual', items: es.map(e => ({ key: e.key, n: e.n, g: e.g, k: e.k, p: e.p, c: e.c, f: e.f })) })]);
    items.push(['Vaciar ' + MEAL[m].toLowerCase(), () => {
      const o = S.days[d], before = o.e.slice();
      o.e = o.e.filter(e => e.m !== m); save(); renderDiary();
      toast(MEAL[m] + ' vaciada', 'Deshacer', () => { o.e = before; save(); renderDiary(); });
    }, true]);
  }
  actions(MEAL[m], items);
}
function editEntry(d, id) {
  const o = S.days[d]; const e = o && o.e.find(x => x.id === id);
  if (!e) return;
  if (e.src === 'macro') { openMacroForm({ date: d, entry: e }); return; }
  const food = getFood(e.key) || { key: e.key, n: e.n, b: e.b, k: e.k, p: e.p, c: e.c, f: e.f, u: [], src: e.src };
  // la entrada conserva sus valores guardados aunque el alimento cambie después
  const f = Object.assign({}, food, { k: e.k, p: e.p, c: e.c, f: e.f });
  openQty({ food: f, meal: e.m, date: d, entry: e, onDone: renderDiary });
}

/* ---------- MACROS DIRECTAS Y AJUSTES ---------- */
const dayTotals = d => sumE((S.days[d] || { e: [] }).e);
const r1 = x => Math.round(x * 10) / 10;
function addMacroEntry(d, m, v, name) {
  dayObj(d, true).e.push({ id: uid(), m, n: name, b: '', g: 100, k: r1(v.k), p: r1(v.p), c: r1(v.c), f: r1(v.f), key: 'macro', unit: 'g', qty: 100, src: 'macro' });
  stampTarget(d); save();
}
// op: { act: 'sumar' | 'restar' | 'fijar', d, m, k?, p?, c?, f? } -> cambio que hay que aplicar
function opDelta(op) {
  const has = x => op[x] != null && isFinite(op[x]);
  const D = { k: 0, p: 0, c: 0, f: 0 };
  if (op.act === 'fijar') {
    const T = dayTotals(op.d);
    ['p', 'c', 'f'].forEach(x => { if (has(x)) D[x] = op[x] - T[x]; });
    D.k = has('k') ? op.k - T.k : 4 * D.p + 4 * D.c + 9 * D.f;
  } else {
    const sg = op.act === 'restar' ? -1 : 1, T = op.act === 'restar' ? dayTotals(op.d) : null;
    // al restar, nunca deja un total por debajo de 0
    const amt = x => op.act === 'restar' ? Math.min(Math.abs(op[x]), Math.max(0, T[x])) : Math.abs(op[x]);
    ['p', 'c', 'f'].forEach(x => { if (has(x)) D[x] = sg * amt(x); });
    D.k = has('k') ? sg * amt('k') : 4 * D.p + 4 * D.c + 9 * D.f;
    if (op.act === 'restar' && !has('k')) D.k = Math.max(D.k, -Math.max(0, T.k));
  }
  return D;
}
function applyOp(op) {
  const D = opDelta(op);
  if (!['k', 'p', 'c', 'f'].some(x => Math.abs(D[x]) >= 0.05)) return false;
  if (op.act === 'sumar') addMacroEntry(op.d, op.m && MEAL[op.m] && op.m !== 'ajuste' ? op.m : autoMeal(), D, 'Macros rápidas');
  else addMacroEntry(op.d, 'ajuste', D, op.act === 'restar' ? 'Ajuste (resta)' : 'Ajuste manual');
  return true;
}
function openMacroForm({ date = curDay, meal = 'snacks', entry = null } = {}) {
  const e = entry || { n: 'Macros rápidas', k: '', p: '', c: '', f: '' };
  const v = x => x === '' || x == null ? '' : inv(x * (entry ? entry.g / 100 : 1));
  const el = sheet({
    title: entry ? 'Editar macros' : 'Macros rápidas', right: 'Guardar', onRight: c => submit(c),
    body: `<label class="lbl" for="mqN" style="margin-top:0">Nombre</label><input id="mqN" value="${esc(e.n)}">
      <div class="grid4" style="margin-top:4px"><div><label class="lbl" for="mqK">kcal</label><input id="mqK" inputmode="text" value="${v(e.k)}"></div><div><label class="lbl" for="mqP">Prot. g</label><input id="mqP" inputmode="text" value="${v(e.p)}"></div><div><label class="lbl" for="mqC">Carb. g</label><input id="mqC" inputmode="text" value="${v(e.c)}"></div><div><label class="lbl" for="mqF">Grasa g</label><input id="mqF" inputmode="text" value="${v(e.f)}"></div></div>
      <p class="hint" id="mqH">Si dejas las kcal vacías, las calculo con 4·P + 4·C + 9·G. Usa números negativos para restar.</p>
      ${entry && entry.m !== 'ajuste' || !entry ? `<label class="lbl">Comida</label><div class="seg sm" id="mqM">${MEALS.map(([k, l]) => `<button data-m="${k}" class="${k === (entry ? entry.m : meal) ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
      <button class="btn" id="mqOk" style="margin-top:18px">Guardar</button>${entry ? '<button class="btn danger" id="mqDel">Eliminar</button>' : ''}`
  });
  let m = entry ? entry.m : meal;
  const val = id => { const x = num($(id, el).value); return isFinite(x) ? x : null; };
  function submit(close) {
    const p = val('#mqP') || 0, c = val('#mqC') || 0, f = val('#mqF') || 0, kk = val('#mqK');
    const k = kk != null ? kk : 4 * p + 4 * c + 9 * f;
    if (!k && !p && !c && !f) { toast('Pon al menos un valor'); return; }
    const n = $('#mqN', el).value.trim() || 'Macros rápidas';
    if (entry) Object.assign(entry, { n, m, g: 100, qty: 100, unit: 'g', k: r1(k), p: r1(p), c: r1(c), f: r1(f) });
    else dayObj(date, true).e.push({ id: uid(), m, n, b: '', g: 100, k: r1(k), p: r1(p), c: r1(c), f: r1(f), key: 'macro', unit: 'g', qty: 100, src: 'macro' });
    stampTarget(date); save(); close(); render(); toast('Guardado');
  }
  el.addEventListener('click', e2 => {
    const b = e2.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b.dataset.m) { m = b.dataset.m; $$('#mqM button', el).forEach(x => x.classList.toggle('on', x === b)); }
    else if (b.id === 'mqOk') submit(el._close);
    else if (b.id === 'mqDel') { const o = S.days[date], i = o.e.indexOf(entry); o.e.splice(i, 1); save(); el._close(); render(); toast('Eliminado', 'Deshacer', () => { o.e.splice(i, 0, entry); save(); render(); }); }
  });
}

/* ---------- SELECTOR DE ALIMENTOS ---------- */
function openPicker({ meal = 'desayuno', date = curDay, mode = 'diary', onPick } = {}) {
  let tab = S.recents.length ? 'rec' : 'base', cur = [], use = [], added = 0, q = '', offT = null;
  const diary = mode === 'diary';
  const el = sheet({
    title: diary ? 'Añadir alimento' : mode === 'pick' ? 'Elegir alimento' : 'Añadir ingrediente', left: diary ? 'Cerrar' : 'Cancelar', right: diary ? 'Listo' : null,
    onRight: c => c(), onClose: () => { if (offCtl) offCtl.abort(); clearTimeout(offT); if (diary) renderDiary(); },
    body: `${diary ? `<div class="seg sm" id="pMeal">${MEALS.map(([k, l]) => `<button data-m="${k}" class="${k === meal ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
      <div class="srch"><input type="search" id="pq" placeholder="Buscar alimento o marca" autocomplete="off" autocorrect="off" enterkeyhint="search" aria-label="Buscar alimento"><button class="ib scan" id="pScan" aria-label="Escanear código de barras">${IC.barcode}</button></div>
      <div class="chips" id="pChips">${[['rec', 'Recientes'], ['fav', 'Favoritos'], ['mine', 'Mis alimentos'], ...(mode !== 'recipe' ? [['rcp', 'Recetas']] : []), ['base', 'Básicos']].map(([k, l]) => `<button class="chip" data-t="${k}">${l}</button>`).join('')}${diary ? '<label class="chip add" id="pPhotoL">Foto del plato<input type="file" accept="image/*" id="pPhoto" hidden></label>' : ''}<button class="chip add" id="pManual">+ Manual</button></div>
      <div id="pRes"></div>`
  });
  const res = $('#pRes', el);
  const useAt = i => { if (use[i]) return use[i]; const r = lastUse(cur[i].key); return r ? useNow(cur[i], r.unit, r.qty) : null; };
  const row = (f, i, quick) => {
    const lu = useAt(i);
    const portion = lu ? (lu.unit !== 'g' ? `${n1(lu.qty)} ${lu.unit}` : `${n0(lu.qty)} g`) : '';
    return `<div class="fr"><button class="it grow" data-i="${i}"><div class="grow"><div class="nm">${esc(f.n)}</div><div class="sub">${srcBadge(f)} ${f.b ? esc(f.b) + ' · ' : ''}${n0(f.k)} kcal/100 g${portion ? ' · última: ' + esc(portion) : ''}${f.fix === 'kj' || f.fix === 'macros' ? ' <span class="badge warn">kcal corregidas</span>' : f.inc ? ' <span class="badge warn">revisar</span>' : ''}</div></div></button>${quick && lu ? `<button class="qa" data-q="${i}" aria-label="Añadir ${esc(f.n)} con la última cantidad">${IC.plus}</button>` : ''}</div>`;
  };
  const listHTML = (arr, quick, start = 0) => arr.map((f, i) => row(f, i + start, quick)).join('');
  function drawTab() {
    $$('#pChips .chip[data-t]', el).forEach(b => b.classList.toggle('on', b.dataset.t === tab && !q));
    let arr = [], empty = '';
    if (tab === 'rec') { arr = liveList(S.recents.map(r => r.food)); empty = 'Aquí aparecerá lo que añadas, con la última cantidad que usaste.'; }
    else if (tab === 'fav') { arr = liveList(S.favs); empty = 'Marca alimentos con la estrella para tenerlos aquí.'; }
    else if (tab === 'mine') { arr = S.foods.slice().sort((a, b) => a.n.localeCompare(b.n)); empty = 'Crea tus propios alimentos con «+ Manual».'; }
    else if (tab === 'rcp') { arr = S.recipes.map(recipeFood); empty = 'Crea recetas en la pestaña Mis comidas.'; }
    else { arr = liveList(BASE); }
    if (mode === 'recipe') arr = arr.filter(f => f.src !== 'receta');
    const hab = diary && tab === 'rec' ? mealHabits(meal, date) : [];
    if (hab.length) {
      const ks = new Set(hab.map(h => h.food.key)), rest = arr.filter(f => !ks.has(f.key));
      cur = hab.map(h => h.food).concat(rest); use = hab.map(h => h.use);
      res.innerHTML = `<div class="sect" style="margin-top:4px">Habitual en ${MEAL[meal]}</div><div class="card list" style="padding-block:2px">${listHTML(cur.slice(0, hab.length), true)}</div>${rest.length ? `<div class="sect">Recientes</div><div class="card list" style="padding-block:2px">${listHTML(rest, true, hab.length)}</div>` : ''}`;
      return;
    }
    cur = arr; use = [];
    res.innerHTML = arr.length ? `<div class="card list" style="padding-block:2px">${listHTML(arr, true)}</div>` : `<p class="empty">${empty}</p>`;
  }
  function drawSearch(online, state) {
    const loc = localSearch(q, mode === 'recipe');
    // lo que ya has corregido no vuelve a salir con los valores originales
    const none = online && !online.length;
    if (online) online = online.filter(f => live(f.key) === f.key || !loc.some(x => x.key === live(f.key))).map(liveFood);
    cur = loc.concat(online || []); use = [];
    let h = loc.length ? `${loc.fuzzy ? '<div class="sect" style="margin-top:4px">Quizá buscabas</div>' : ''}<div class="card list" style="padding-block:2px">${listHTML(loc, true)}</div>` : '';
    h += `<div class="sect">Open Food Facts · productos en España ${state === 'load' ? '<i class="spin"></i>' : ''}</div>`;
    if (state === 'err') h += '<p class="empty">Sin conexión con Open Food Facts. Prueba a escanear el código o añádelo a mano.</p>';
    else if (state === 'short') h += '<p class="empty">Escribe al menos 3 letras para buscar productos.</p>';
    else if (online && online.length) h += `<div class="card list" style="padding-block:2px">${listHTML(online, false, loc.length)}</div>`;
    else if (state === 'done') h += !none ? '<p class="empty">Ya lo tienes arriba.</p>' : '<p class="empty">Sin resultados. Prueba con la marca o escanea el código.</p>';
    res.innerHTML = h;
  }
  function onQuery() {
    q = $('#pq', el).value.trim();
    clearTimeout(offT);
    if (!q) { if (offCtl) offCtl.abort(); drawTab(); return; }
    if (q.length < 3) { drawSearch(null, 'short'); return; }
    drawSearch(null, 'load');
    const mine = q;
    offT = setTimeout(async () => {
      try { const r = await searchOFF(mine); if (mine === q) drawSearch(r, 'done'); }
      catch (e) { if (e.name !== 'AbortError' && mine === q) drawSearch(null, 'err'); }
    }, 650);
  }
  const choose = (food, init) => openQty({
    food, meal, date, mode, init: init || null,
    onDone: (r) => {
      if (diary) { added++; toast(`Añadido a ${MEAL[r.meal]}${r.oil ? ` con ${inv(Math.round(r.oil * 10) / 10)} g de aceite` : ''}`); }
      else { el._close(); onPick && onPick(r); }
    }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.m) { meal = b.dataset.m; $$('#pMeal button', el).forEach(x => x.classList.toggle('on', x === b)); if (tab === 'rec' && !q) drawTab(); }
    else if (b.dataset.t) { tab = b.dataset.t; $('#pq', el).value = ''; q = ''; drawTab(); }
    else if (b.dataset.q != null) {
      const f = cur[+b.dataset.q], lu = useAt(+b.dataset.q);
      if (!lu) return;
      if (diary) { addEntry(date, meal, f, lu.g, lu.unit, lu.qty); added++; toast(`${f.n} · ${n0(lu.g * f.k / 100)} kcal en ${MEAL[meal]}`); }
      else { el._close(); onPick && onPick({ food: f, g: lu.g, unit: lu.unit, qty: lu.qty }); }
    }
    else if (b.dataset.i != null) choose(cur[+b.dataset.i], use[+b.dataset.i]);
    else if (b.id === 'pScan') openScanner({ onFood: choose });
    else if (b.id === 'pManual') openFoodForm({ onSaved: choose });
  });
  $('#pq', el).addEventListener('input', onQuery);
  if (diary) $('#pPhoto', el).addEventListener('change', e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!getKey()) { toast('Para reconocer fotos hace falta activar la IA en Ajustes'); return; }
    el._close(); show('chat');
    sendPhoto(f, `Es mi ${MEAL[meal].toLowerCase()}${date !== today() ? ' del ' + date : ''}.`);
  });
  $('#pq', el).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  drawTab();
  return el;
}

/* ---------- RESTAR PLATO O SOBRAS ---------- */
// Peso neto = lo que marca la báscula − plato, olla, hueso o lo que ha sobrado. Solo ayuda a rellenar los gramos: no se guarda.
// `open()` da el peso de partida (o 0) y `set(g)` recibe el neto, o null si la resta no sale
const tareHTML = (label, ph) => `<button class="lnk b tareb" aria-expanded="false">${label}</button><div class="tare" hidden><div class="grid2"><div><label class="lbl" for="trA">Peso total (g)</label><input id="trA" inputmode="decimal"></div><div><label class="lbl" for="trB">${ph} (g)</label><input id="trB" inputmode="decimal"></div></div><p class="hint" aria-live="polite"></p></div>`;
function bindTare(root, open, set) {
  const btn = $('.tareb', root), box = $('.tare', root), a = $('#trA', root), b = $('#trB', root), msg = $('.hint', box);
  const hide = () => { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    if (!box.hidden) { hide(); return; }
    const g = open();
    a.value = g > 0 ? inv(g) : ''; b.value = ''; msg.className = 'hint'; msg.textContent = 'Escribe los dos pesos y calculo la diferencia.';
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); (g > 0 ? b : a).focus();
  });
  const calc = () => {
    const x = num(a.value), y = num(b.value);
    if (!(x > 0) || !(y >= 0)) { msg.className = 'hint'; msg.textContent = 'Escribe los dos pesos y calculo la diferencia.'; if (x > 0) set(x); return; }
    const net = Math.round((x - y) * 10) / 10, ok = net > 0;
    msg.className = ok ? 'hint' : 'hint w';
    msg.textContent = ok ? `${inv(x)} − ${inv(y)} = ${inv(net)} g` : 'Lo que restas pesa igual o más que el total: revisa los números.';
    set(ok ? net : null);
  };
  a.addEventListener('input', calc); b.addEventListener('input', calc);
  return hide;
}

/* ---------- ACEITE ---------- */
// Alimentos que se suelen cocinar o aliñar con aceite: al añadirlos se puede apuntar en el mismo paso.
// Nunca se suma solo, y queda como un alimento aparte que se edita o se borra como cualquier otro
const OIL = BASE_MAP.get('b:Aceite de oliva');
const OILY = /^(huevos?|claras?|pechuga|contramuslo|muslo|alitas|pollo|pavo|carne picada|filete|ternera|lomo de cerdo|solomillo|pierna de cordero|salmon|bacalao|gambas|langostinos|merluza|boquerones|atun fresco|lubina|dorada|trucha|caballa|calamar(es)?|sepia|pulpo|tofu|arroz|pasta|quinoa|cuscus|patatas?|boniato|garbanzos|lentejas|alubias|guisantes|pan (blanco|integral|de (barra|centeno|molde))|tomates?|lechuga|espinacas|brocoli|coliflor|zanahoria|cebolla|pimientos?|calabacin|berenjena|champinones|judias verdes|calabaza|puerro|repollo|rucula|esparragos|alcachofas?)\b/;
const NOOIL = /fiambre|york|ahumad|frit|en aceite|rebozad|empanad|con aceite|con leche/;
const takesOil = f => !!OIL && (f.src === 'base' || f.src === 'mio') && OILY.test(norm(f.n)) && !NOOIL.test(norm(f.n));
const isOil = e => /^aceite\b/.test(norm(e.n));

/* ---------- CANTIDAD ---------- */
function openQty({ food, meal = 'desayuno', date = curDay, mode = 'diary', entry = null, init = null, onDone }) {
  const units = [['g', 1], ...unitsOf(food)];
  const lu = lastUse(food.key);
  let unit, qty;
  if (init) { unit = init.unit; qty = init.qty; }
  else if (entry) { unit = entry.unit || 'g'; qty = entry.qty != null ? entry.qty : entry.g; }
  else if (lu && units.some(u => u[0] === lu.unit)) { unit = lu.unit; qty = lu.qty; }
  else if (food.u && food.u.length) { unit = food.u[0][0]; qty = 1; }
  else { unit = 'g'; qty = 100; }
  if (!units.some(u => u[0] === unit)) { unit = 'g'; qty = entry ? entry.g : init ? init.g : 100; }
  const diary = mode === 'diary';
  const canFix = food.src !== 'receta';
  const oilOn = diary && !entry && takesOil(food), oilU = oilOn ? unitsOf(OIL) : [];
  let oil = ''; // '' = nada, nombre de la unidad, o 'g' = gramos escritos
  const per = () => `Por 100 g: ${n0(food.k)} kcal · P ${n1(food.p)} · C ${n1(food.c)} · G ${n1(food.f)}`;
  const orig = food; // al volver al estado de partida se conservan los valores con los que se guardó
  const el = sheet({
    title: entry ? 'Editar' : 'Cantidad', left: 'Cancelar', right: entry ? 'Guardar' : 'Añadir',
    onRight: close => submit(close),
    body: `<div class="qhead"><h3 id="qN">${esc(food.n)}</h3><div class="sub">${srcBadge(food)} ${food.b ? esc(food.b) : ''}${food.bc ? ' · ' + esc(food.bc) : ''}${food.inc ? ' <span class="badge warn">macros incompletos</span>' : ''}</div></div>
      ${TWINS.has(food.key) ? `<label class="lbl">¿Cómo estaba al pesarlo?</label><div class="seg" id="qSt">${stateSeg(food.key, '')}</div>` : ''}
      <div class="qbig"><b id="qK">0</b><span class="mut">kcal</span></div>
      <div class="pills"><div class="pill"><span>Proteína</span><b id="qP" style="color:var(--P)">0</b> g</div><div class="pill"><span>Carbohidratos</span><b id="qC" style="color:var(--C)">0</b> g</div><div class="pill"><span>Grasa</span><b id="qF" style="color:var(--F)">0</b> g</div></div>
      <div class="qin"><input id="qQ" inputmode="decimal" value="${inv(qty)}" aria-label="Cantidad"><select id="qU" aria-label="Unidad">${units.map(([l, g]) => `<option value="${esc(l)}"${l === unit ? ' selected' : ''}>${l === 'g' ? 'gramos' : esc(l) + ' (' + n0(g) + ' g)'}</option>`).join('')}</select></div>
      <div class="wrow"><label for="qG">o pon el peso exacto:</label><input id="qG" inputmode="decimal" aria-label="Peso en gramos"><span class="mut">g</span></div>
      <button class="lnk b" id="qUW" hidden style="padding:6px 0;text-align:left"></button>
      ${tareHTML('Restar plato, hueso o sobras', 'Plato o sobras')}
      <div class="qchips" id="qCh"></div>
      ${oilOn ? `<label class="lbl">¿Con aceite de oliva?</label><div class="seg sm" id="qOil"><button data-oil="" class="on" aria-pressed="true">Nada</button>${[...oilU].sort((a, b) => a[1] - b[1]).map(([l]) => `<button data-oil="${esc(l)}" aria-pressed="false">${esc(l[0].toUpperCase() + l.slice(1))}</button>`).join('')}<button data-oil="g" aria-pressed="false">Gramos</button></div><input id="qOilG" inputmode="decimal" placeholder="Gramos de aceite" aria-label="Gramos de aceite" hidden style="margin-top:8px"><p class="hint" id="qOilH" aria-live="polite" hidden></p>` : ''}
      ${diary ? `<label class="lbl">Comida</label><div class="seg sm" id="qM">${MEALS.map(([k, l]) => `<button data-m="${k}" class="${k === meal ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
      <p class="per" id="qPer">${per()}</p>
      ${food.fix ? `<p class="hint w">${fixNote(food)}</p>` : ''}
      <div class="qrow"><button class="btn sec" id="qFav">${isFav(food.key) ? IC.starOn + ' Favorito' : IC.star + ' Favorito'}</button>${canFix ? `<button class="btn sec" id="qFix">${food.src === 'mio' ? 'Editar valores' : 'Corregir valores'}</button>` : ''}</div>
      <button class="btn" id="qOk">${entry ? 'Guardar cambios' : diary ? 'Añadir a ' + MEAL[meal] : mode === 'pick' ? 'Usar esta cantidad' : 'Añadir ingrediente'}</button>
      ${entry ? '<button class="btn danger" id="qDel">Eliminar</button>' : ''}`
  });
  const grams = () => { const q = num($('#qQ', el).value); const u = units.find(x => x[0] === $('#qU', el).value) || units[0]; return isFinite(q) && q > 0 ? q * u[1] : 0; };
  let prevU = null, prevQ = null;
  // aceite elegido: null si nada; g = 0 si falta escribir los gramos
  const oilPick = () => {
    if (!oil) return null;
    if (oil === 'g') { const g = num($('#qOilG', el).value); return { unit: 'g', qty: g, g: g > 0 && isFinite(g) ? g : 0 }; }
    return { unit: oil, qty: 1, g: oilU.find(u => u[0] === oil)[1] };
  };
  function updOil() {
    if (!oilOn) return;
    const o = oilPick(), had = mealOf(date, meal).filter(isOil).reduce((a, e) => a + e.g, 0), h = $('#qOilH', el), t = [];
    if (o && o.g) t.push(`+${n0(o.g * OIL.k / 100)} kcal (${inv(Math.round(o.g * 10) / 10)} g). Se apunta aparte.`);
    if (had) t.push(`Ya tienes ${inv(Math.round(had * 10) / 10)} g de aceite en ${MEAL[meal]}.`);
    h.textContent = t.join(' '); h.hidden = !t.length;
  }
  function upd() {
    const g = grams();
    if (document.activeElement !== $('#qG', el)) $('#qG', el).value = g ? inv(Math.round(g * 10) / 10) : '';
    $('#qK', el).textContent = n0(g * food.k / 100);
    $('#qP', el).textContent = n1(g * food.p / 100);
    $('#qC', el).textContent = n1(g * food.c / 100);
    $('#qF', el).textContent = n1(g * food.f / 100);
    const isG = $('#qU', el).value === 'g';
    $('#qCh', el).innerHTML = (isG ? [50, 100, 150, 200, 250] : [0.5, 1, 1.5, 2, 3]).map(v => `<button class="chip" data-v="${v}">${isG ? v + ' g' : n1(v)}</button>`).join('');
  }
  function submit(close) {
    const g = grams();
    if (!(g > 0)) { toast('Indica una cantidad'); return; }
    const u = $('#qU', el).value, q = num($('#qQ', el).value);
    let oilG = 0;
    if (!diary) { close(); onDone && onDone({ food, g, unit: u, qty: q }); return; }
    if (entry) {
      Object.assign(entry, { g, unit: u, qty: q, m: meal });
      if (food.key !== entry.key) Object.assign(entry, { key: food.key, n: food.n, b: food.b || '', k: food.k, p: food.p, c: food.c, f: food.f, src: food.src });
      pushRecent(food, u, q); stampTarget(date); save();
    } else {
      const o = oilPick();
      if (o && !o.g) { toast('Indica los gramos de aceite'); return; }
      addEntry(date, meal, food, g, u, q);
      if (o) { addEntry(date, meal, OIL, o.g, o.unit, o.qty); pushRecent(food, u, q); save(); } // el alimento queda el primero en recientes
      oilG = o ? o.g : 0;
    }
    close(); onDone && onDone({ meal, g, oil: oilG });
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.v) { hideTare(); $('#qQ', el).value = inv(+b.dataset.v); upd(); }
    else if (b.dataset.st) {
      food = b.dataset.st === orig.key ? orig : liveFood(getFood(b.dataset.st));
      $$('#qSt button', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      $('#qN', el).textContent = food.n; $('#qPer', el).textContent = per();
      $('#qFav', el).innerHTML = (isFav(food.key) ? IC.starOn : IC.star) + ' Favorito';
      upd();
    }
    else if (b.dataset.oil != null) {
      oil = b.dataset.oil;
      $$('#qOil button', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      const i = $('#qOilG', el); i.hidden = oil !== 'g'; updOil(); if (oil === 'g') i.focus();
    }
    else if (b.dataset.m) { meal = b.dataset.m; updOil(); $$('#qM button', el).forEach(x => x.classList.toggle('on', x === b)); if (!entry) $('#qOk', el).textContent = 'Añadir a ' + MEAL[meal]; }
    else if (b.id === 'qOk') submit(el._close);
    else if (b.id === 'qFav') { toggleFav(food); b.innerHTML = isFav(food.key) ? IC.starOn + ' Favorito' : IC.star + ' Favorito'; }
    else if (b.id === 'qFix') openFoodForm({
      food, onSaved: nf => {
        el._close();
        if (entry) { Object.assign(entry, { key: nf.key, n: nf.n, b: nf.b, k: nf.k, p: nf.p, c: nf.c, f: nf.f, src: nf.src }); save(); }
        openQty({ food: nf, meal, date, mode, entry, onDone });
      }
    });
    else if (b.id === 'qDel') {
      const o = S.days[date], idx = o.e.indexOf(entry);
      o.e.splice(idx, 1); save(); el._close(); onDone && onDone({});
      toast('Eliminado', 'Deshacer', () => { o.e.splice(idx, 0, entry); save(); render(); });
    }
  });
  $('#qQ', el).addEventListener('input', () => { hideTare(); prevU = null; $('#qUW', el).hidden = true; upd(); });
  $('#qG', el).addEventListener('focus', e => e.target.select());
  // pasa a gramos; si venía de otra unidad («1 pieza»), ofrece guardar lo que pesa
  const setG = g => {
    const sel = $('#qU', el);
    if (sel.value !== 'g') { prevU = sel.value; prevQ = num($('#qQ', el).value) || 1; sel.value = 'g'; }
    $('#qQ', el).value = isFinite(g) && g > 0 ? inv(g) : '';
    const b = $('#qUW', el);
    if (prevU && g > 0) { b.hidden = false; b.textContent = `Guardar ${inv(Math.round(g / prevQ))} g como peso de 1 ${prevU}`; }
    else b.hidden = true;
    upd();
  };
  $('#qG', el).addEventListener('input', e => { hideTare(); setG(num(e.target.value)); });
  const hideTare = bindTare(el, () => $('#qU', el).value === 'g' ? Math.round(grams() * 10) / 10 : 0, setG); // «1 pieza» es un peso estimado, no de báscula
  $('#qUW', el).addEventListener('click', () => {
    const g = num($('#qG', el).value); if (!(g > 0) || !prevU) return;
    const per = Math.round(g / prevQ);
    setUnitW(food.key, prevU, per);
    const u = units.find(x => x[0] === prevU); if (u) u[1] = per;
    const opt = [...$('#qU', el).options].find(o => o.value === prevU); if (opt) opt.textContent = `${prevU} (${per} g)`;
    $('#qUW', el).hidden = true; toast(`Guardado: 1 ${prevU} = ${per} g`); prevU = null;
  });
  if (oilOn) $('#qOilG', el).addEventListener('input', updOil);
  $('#qQ', el).addEventListener('focus', e => e.target.select());
  $('#qU', el).addEventListener('change', e => {
    hideTare();
    const g = grams.call(null);
    const nu = units.find(x => x[0] === e.target.value);
    // mantiene los gramos al cambiar de unidad cuando tiene sentido
    $('#qQ', el).value = nu[0] === 'g' ? inv(Math.round(g || 100)) : '1';
    upd();
  });
  upd(); updOil();
}

/* ---------- ALIMENTO PROPIO ---------- */
// Al corregir un alimento, lo ya apuntado conserva los valores malos. Si hay registros o recetas con ellos, ofrece corregirlos
// también (los gramos no cambian). Solo toca los que tienen justo los valores anteriores
async function offerPast(key, was, nf) {
  const V = ['k', 'p', 'c', 'f'], same = (a, b) => V.every(x => Math.abs((+a[x] || 0) - (+b[x] || 0)) < 0.05);
  const olds = was.filter(o => !same(o, nf)); if (!olds.length) return;
  const hit = e => e.key === key && olds.some(o => same(o, e));
  const es = Object.values(S.days).flatMap(o => (o.e || []).filter(hit)), rs = S.recipes.filter(r => r.items.some(hit)), its = rs.flatMap(r => r.items.filter(hit));
  if (!es.length && !its.length) return;
  const cnt = (n, a, b) => n ? `${n} ${n === 1 ? a : b}` : '', what = [cnt(es.length, 'registro', 'registros'), cnt(rs.length, 'receta', 'recetas')].filter(Boolean).join(' y ');
  const o = (es[0] || its[0]), val = x => `${n0(x.k)} kcal · P ${n1(x.p)} · C ${n1(x.c)} · G ${n1(x.f)}`;
  if (!await ask('¿Corregir también lo anterior?', `Tienes ${what} con los valores de antes.\n\nAntes: ${val(o)}\nAhora: ${val(nf)}\n(por 100 g)\n\nDéjalo como está si el producto ha cambiado y antes estaba bien.`, 'Corregir', false, 'Dejarlo')) return;
  const { k, p, c, f } = nf, back = [];
  const put = (e, v) => { back.push([e, Object.assign({}, e)]); Object.assign(e, v); };
  es.forEach(e => put(e, { key: nf.key, n: nf.n, b: nf.b || '', src: nf.src, k, p, c, f }));
  its.forEach(e => put(e, { key: nf.key, n: nf.n, k, p, c, f }));
  save(); render();
  toast(`Corregido en ${what}`, 'Deshacer', () => { back.forEach(([e, v]) => Object.assign(e, v)); save(); render(); });
}
function openFoodForm({ food = null, prefill = {}, onSaved } = {}) {
  const editing = food && food.src === 'mio';
  const f = Object.assign({ n: '', b: '', bc: '', k: '', p: '', c: '', f: '' }, food ? snap(food) : {}, prefill);
  const ser = (f.u || []).find(u => u[0] === 'ración');
  // Cada valor recuerda la cifra exacta y la base en que está escrita ('100' o 'rac'); al cambiar de base se convierte.
  // En un alimento nuevo no: lo que se teclea es la etiqueta tal cual y el botón solo dice cómo leerla
  const NF = { k: '#fK', p: '#fP', c: '#fC', f: '#fF' }, loaded = !!food || f.k !== '';
  const src = Object.fromEntries(Object.keys(NF).map(x => [x, { v: f[x] === '' || f[x] == null ? null : +f[x], b: '100' }]));
  const el = sheet({
    title: editing ? 'Editar alimento' : food ? 'Corregir valores' : 'Nuevo alimento', right: 'Guardar', onRight: close => submit(close),
    body: `${food && !editing ? '<p class="hint" style="margin-top:0">Se guardará como alimento tuyo y tendrá prioridad sobre el original al buscar o escanear.</p>' : ''}
      <label class="lbl" for="fN">Nombre</label><input id="fN" value="${esc(f.n)}" placeholder="Ej.: Pan de pita Mercadona">
      <div class="grid2"><div><label class="lbl" for="fB">Marca (opcional)</label><input id="fB" value="${esc(f.b)}"></div><div><label class="lbl" for="fBc">Código de barras</label><input id="fBc" inputmode="numeric" value="${esc(f.bc)}"></div></div>
      <label class="lbl">Valores nutricionales</label>
      <div class="seg" id="fBase"><button data-b="100" class="on">Por 100 g / ml</button><button data-b="rac">Por ración</button></div>
      <div id="fRacW" hidden><label class="lbl" for="fRac">Gramos de una ración</label><input id="fRac" inputmode="decimal" value="${ser ? inv(ser[1]) : ''}" placeholder="Ej.: 30"></div>
      <div class="grid4" style="margin-top:12px"><div><label class="lbl" for="fK">kcal</label><input id="fK" inputmode="decimal"></div><div><label class="lbl" for="fP">Prot.</label><input id="fP" inputmode="decimal"></div><div><label class="lbl" for="fC">Carb.</label><input id="fC" inputmode="decimal"></div><div><label class="lbl" for="fF">Grasa</label><input id="fF" inputmode="decimal"></div></div>
      <p class="hint" id="fEq" hidden></p>
      <p class="hint" id="fHint" aria-live="polite"></p>
      <button class="lnk b tareb" id="fKj" hidden></button>
      <div style="margin-top:18px"><button class="btn" id="fOk">Guardar</button>${editing ? '<button class="btn danger" id="fDel">Eliminar alimento</button>' : ''}</div>`
  });
  let basis = '100';
  const racG = () => { const x = num($('#fRac', el).value); return x > 0 ? x : null; };
  // cifra de un campo en la base `to`; null si está vacío o si falta el peso de la ración
  const valIn = (x, to) => {
    const { v, b } = src[x], g = racG();
    if (v == null || b === to) return v;
    return g ? (to === 'rac' ? v * g / 100 : v * 100 / g) : null;
  };
  const paint = skip => { for (const x in NF) if (x !== skip) { const v = valIn(x, basis); $(NF[x], el).value = v == null ? '' : inv(v); } };
  function hint() {
    const [k, p, c, fa] = Object.keys(NF).map(x => valIn(x, basis) || 0), est = 4 * p + 4 * c + 9 * fa;
    const per = basis === 'rac' ? (racG() ? 100 / racG() : null) : 1, k100 = per ? k * per : null;
    const h = $('#fHint', el), eq = $('#fEq', el), kj = $('#fKj', el);
    // los kJ son 4,184 veces las kcal: se nota porque multiplican por ~4 lo que suman los macros o porque pasan del máximo posible
    const all = ['p', 'c', 'f'].every(x => src[x].v != null);
    const isKj = k > 0 && (k100 > 900 || (all && k100 > 100 && k / est > 3.4 && k / est < 5));
    kj.hidden = !isKj; if (isKj) kj.textContent = `Pasar ${n0(k)} kJ a ${n0(k / 4.184)} kcal`;
    const o = basis === 'rac' ? '100' : 'rac', other = x => n1(valIn(x, o) || 0);
    eq.hidden = !(k > 0 && racG());
    if (!eq.hidden) eq.textContent = `${o === '100' ? 'Por 100 g' : `Por ración (${n1(racG())} g)`}: ${n0(valIn('k', o))} kcal · P ${other('p')} · C ${other('c')} · G ${other('f')}`;
    let w = '';
    if (isKj) w = 'Ese número parece estar en kJ, no en kcal.';
    else if (per && (p + c + fa) * per > 105) w = `Los macros suman ${n0((p + c + fa) * per)} g por cada 100 g. Revisa si los valores son por ración o por 100 g.`;
    else if (k > 0 && est > 0 && Math.abs(est - k) / k > 0.15) w = `Ojo: los macros suman ${n0(est)} kcal y has puesto ${n0(k)}. Revisa la etiqueta (la fibra o el alcohol explican pequeñas diferencias).`;
    h.className = w ? 'hint w' : 'hint';
    h.textContent = w || 'Copia los valores de la etiqueta. Si solo viene en kJ, escríbelos con los macros y te ofrezco pasarlos a kcal.';
  }
  function setBasis(to) {
    if (to === basis) return;
    if (loaded && to === '100' && !racG() && Object.values(src).some(x => x.b === 'rac' && x.v != null)) { toast('Indica antes cuántos gramos tiene la ración'); return; }
    // las cifras ya guardadas se convierten; las tecleadas en un alimento nuevo se quedan como están
    if (!loaded) for (const x in src) src[x].b = to;
    basis = to;
    $$('#fBase button', el).forEach(x => x.classList.toggle('on', x.dataset.b === to));
    $('#fRacW', el).hidden = to !== 'rac';
    paint(); hint();
  }
  function submit(close) {
    const n = $('#fN', el).value.trim(), rac = racG();
    if (!n) { toast('Ponle un nombre'); return; }
    if (basis === 'rac' && !rac) { toast('Indica cuántos gramos tiene la ración'); return; }
    const k = valIn('k', '100'), x100 = x => valIn(x, '100') || 0;
    if (k == null || k < 0) { toast('Indica las kcal'); return; }
    if (k > 900) { toast(`Eso serían ${n0(k)} kcal por 100 g, imposible: revisa si son kJ o si es por ración`); return; }
    const u = (food && food.u ? food.u.filter(x => x[0] !== 'ración') : []);
    if (rac > 0) u.unshift(['ración', rac]);
    const obj = { key: editing ? food.key : 'm:' + uid(), n, b: $('#fB', el).value.trim(), bc: $('#fBc', el).value.replace(/\D/g, ''), k, p: x100('p'), c: x100('c'), f: x100('f'), u, src: 'mio' };
    const i = S.foods.findIndex(x => x.key === obj.key), was = food ? [food, getFood(food.key)].filter(Boolean).map(({ k, p, c, f }) => ({ k, p, c, f })) : [];
    // con otro nombre y sin el mismo código es un alimento nuevo, no una corrección
    if (editing) { if (i >= 0 && S.foods[i].of) obj.of = S.foods[i].of; }
    else if (food && ((food.bc && food.bc === obj.bc) || norm(food.n).trim() === norm(n))) {
      obj.of = food.key;
      if (S.unitW && S.unitW[food.key]) S.unitW[obj.key] = Object.assign({}, S.unitW[food.key]);
    }
    if (i >= 0) S.foods[i] = obj; else S.foods.push(obj);
    S.favs = S.favs.map(x => x.key === obj.key ? snap(obj) : x);
    save(); close(); toast('Alimento guardado');
    onSaved && onSaved(obj);
    if (view === 'comidas') renderMeals();
    if (editing || obj.of) offerPast(food.key, was, obj);
  }
  el.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.b) setBasis(b.dataset.b);
    else if (b.id === 'fKj') { const x = valIn('k', basis); src.k = { v: x / 4.184, b: basis }; paint(); hint(); }
    else if (b.id === 'fOk') submit(el._close);
    else if (b.id === 'fDel') {
      if (!await ask('Eliminar alimento', 'Los registros que ya tengas en el diario se mantienen.', 'Eliminar', true)) return;
      S.foods = S.foods.filter(x => x.key !== food.key); S.favs = S.favs.filter(x => x.key !== food.key);
      save(); el._close(); renderMeals();
    }
  });
  el.addEventListener('input', e => {
    const x = Object.keys(NF).find(y => NF[y] === '#' + e.target.id);
    if (x) { const v = num(e.target.value); src[x] = { v: isFinite(v) ? v : null, b: basis }; }
    else if (e.target.id === 'fRac') paint();
    hint();
  });
  paint(); hint();
}

/* ---------- ESCÁNER ---------- */
let scanStream = null, scanReader = null, scanLoop = 0;
function ensureZX() {
  if (window.ZXing) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'zxing.min.js'; s.onload = res; s.onerror = () => rej(new Error('zx')); document.head.appendChild(s); });
}
const zxHints = () => { const h = new Map(); h.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E]); h.set(ZXing.DecodeHintType.TRY_HARDER, true); return h; };
async function startScan(video, onCode) {
  let fired = false;
  const fire = c => { if (fired) return; fired = true; onCode(c); };
  if ('BarcodeDetector' in window) {
    try {
      const fm = await BarcodeDetector.getSupportedFormats();
      if (fm.includes('ean_13')) {
        const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
        scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        video.srcObject = scanStream; await video.play();
        const tick = async () => { if (!scanStream) return; try { const r = await det.detect(video); if (r[0]) return fire(r[0].rawValue); } catch (e) { /* sigue */ } scanLoop = setTimeout(tick, 180); };
        tick(); return;
      }
    } catch (e) { stopScan(); }
  }
  await ensureZX();
  scanReader = new ZXing.BrowserMultiFormatReader(zxHints(), 200);
  await scanReader.decodeFromConstraints({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }, video, res => { if (res) fire(res.getText()); });
}
function stopScan() {
  clearTimeout(scanLoop);
  try { if (scanReader) scanReader.reset(); } catch (e) { /* nada */ }
  scanReader = null;
  if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; }
}
function openScanner({ onFood }) {
  const el = sheet({
    title: 'Escanear', onClose: stopScan,
    body: `<div class="cam"><video id="scV" playsinline muted autoplay></video><div class="frame"></div></div>
      <p class="mut ctr" id="scS">Apunta al código de barras del envase</p>
      <div id="scX"></div>
      <div class="srch"><input id="scIn" inputmode="numeric" placeholder="O escribe el código (EAN)" aria-label="Código de barras"><button class="btn sml" id="scGo">Buscar</button></div>
      <label class="btn sec file">Leer el código desde una foto<input type="file" accept="image/*" id="scF" hidden></label>`
  });
  const st = (t, extra = '') => { $('#scS', el).textContent = t; $('#scX', el).innerHTML = extra; };
  let busy = false;
  async function handle(code) {
    code = String(code).replace(/\D/g, '');
    if (!code || busy) return;
    busy = true; stopScan(); st('Buscando ' + code + '…');
    try {
      const f = await lookupBarcode(code);
      if (f && !f.missing) { el._close(); onFood(f); return; }
      st(f && f.n ? `«${f.n}» está en Open Food Facts pero sin valores nutricionales.` : 'Este producto no está en Open Food Facts.', `<button class="btn" id="scNew">Crear alimento con este código</button><button class="btn sec" id="scAgain">Escanear otro</button>`);
      $('#scNew', el).onclick = () => { el._close(); openFoodForm({ prefill: { bc: code, n: (f && f.n) || '' }, onSaved: onFood }); };
    } catch (e) {
      st('Sin conexión. Puedes crear el alimento a mano con este código.', `<button class="btn" id="scNew">Crear alimento con este código</button><button class="btn sec" id="scAgain">Escanear otro</button>`);
      $('#scNew', el).onclick = () => { el._close(); openFoodForm({ prefill: { bc: code }, onSaved: onFood }); };
    }
    $('#scAgain', el).onclick = () => { busy = false; st('Apunta al código de barras del envase'); go(); };
    busy = false;
  }
  async function go() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { st('La cámara no está disponible aquí. Escribe el código o usa una foto.'); return; }
    try { await startScan($('#scV', el), handle); }
    catch (e) { st('No se pudo abrir la cámara. Activa el permiso de cámara para Safari (Ajustes › Safari › Cámara) o usa una foto.'); }
  }
  $('#scGo', el).onclick = () => handle($('#scIn', el).value);
  $('#scIn', el).addEventListener('keydown', e => { if (e.key === 'Enter') handle(e.target.value); });
  $('#scF', el).addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    stopScan(); st('Leyendo la foto…');
    try {
      await ensureZX();
      const url = URL.createObjectURL(file);
      const r = await new ZXing.BrowserMultiFormatReader(zxHints()).decodeFromImageUrl(url);
      URL.revokeObjectURL(url); handle(r.getText());
    } catch (err) { st('No encuentro un código en la foto. Prueba más cerca y con buena luz.'); }
    e.target.value = '';
  });
  setTimeout(go, 350);
}

/* ---------- MIS COMIDAS (recetas y alimentos propios) ---------- */
function renderMeals() {
  const rs = S.recipes.map(r => [r, recipeFood(r)]);
  let h = '<h1>Mis comidas</h1>';
  h += `<div class="card"><div class="ch-h"><h3>Recetas</h3><button class="lnk b" id="mNewR">+ Nueva</button></div>`;
  h += rs.length ? `<div class="list">${rs.map(([r, f]) => `<button class="it" data-r="${esc(r.id)}"><div class="grow"><div class="nm">${esc(r.n)}</div><div class="sub">${r.items.length} ingredientes · ${r.serv > 1 ? n1(r.serv) + ' raciones' : '1 ración'}</div></div><div class="kc"><b>${n0(f.k * f.u[0][1] / 100)} kcal</b><span class="sub">por ración</span></div></button>`).join('')}</div>` : '<p class="mut" style="font-size:15px;margin:0 0 6px">Guarda lo que comes a menudo (tu desayuno de siempre, un táper, unas tortitas) y añádelo con un toque.</p>';
  h += '</div>';
  h += `<div class="card"><div class="ch-h"><h3>Mis alimentos</h3><button class="lnk b" id="mNewF">+ Nuevo</button></div>`;
  h += S.foods.length ? `<div class="list">${S.foods.slice().sort((a, b) => a.n.localeCompare(b.n)).map(f => `<button class="it" data-f="${esc(f.key)}"><div class="grow"><div class="nm">${esc(f.n)}</div><div class="sub">${f.b ? esc(f.b) + ' · ' : ''}${f.bc ? 'EAN ' + esc(f.bc) : 'sin código'}</div></div><div class="kc"><b>${n0(f.k)}</b><span class="sub">kcal/100 g</span></div></button>`).join('')}</div>` : '<p class="mut" style="font-size:15px;margin:0 0 6px">Productos que no están en la base o cuyos valores has corregido.</p>';
  h += '</div>';
  if (S.favs.length) h += `<div class="card"><div class="ch-h"><h3>Favoritos</h3></div><div class="list">${S.favs.map(f => [f.key, liveFood(f)]).map(([key, f]) => `<div class="it"><div class="grow"><div class="nm">${esc(f.n)}</div><div class="sub">${n0(f.k)} kcal/100 g</div></div><button class="ib xb" data-uf="${esc(key)}" aria-label="Quitar de favoritos">${IC.x}</button></div>`).join('')}</div></div>`;
  $('#v-comidas').innerHTML = h;
}
function bindMeals() {
  $('#v-comidas').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'mNewR') openRecipe();
    else if (b.id === 'mNewF') openFoodForm({});
    else if (b.dataset.r) openRecipe(S.recipes.find(r => r.id === b.dataset.r));
    else if (b.dataset.f) openFoodForm({ food: S.foods.find(f => f.key === b.dataset.f) });
    else if (b.dataset.uf) { S.favs = S.favs.filter(f => f.key !== b.dataset.uf); save(); renderMeals(); }
  });
}
function openRecipe(r, seed) {
  const isNew = !r;
  const R = r ? JSON.parse(JSON.stringify(r)) : Object.assign({ id: uid(), n: '', items: [], total: null, serv: 1 }, seed || {});
  const el = sheet({ title: isNew ? 'Nueva receta' : 'Editar receta', right: 'Guardar', onRight: c => submit(c), body: '<div id="rcB"></div>' });
  const B = $('#rcB', el);
  function totals() {
    const sumG = R.items.reduce((s, i) => s + i.g, 0);
    const f = recipeFood(R), rg = f.u[0][1];
    $('#rcTot', el).innerHTML = R.items.length ? `<table class="tbl"><tr><td>Receta entera</td><td>${n0(f.k * (R.total > 0 ? R.total : sumG) / 100)} kcal · ${n0(R.total > 0 ? R.total : sumG)} g</td></tr><tr><td>Por ración (${n0(rg)} g)</td><td>${n0(f.k * rg / 100)} kcal</td></tr><tr><td>Macros por ración</td><td>P ${n1(f.p * rg / 100)} · C ${n1(f.c * rg / 100)} · G ${n1(f.f * rg / 100)}</td></tr><tr><td>Por 100 g</td><td>${n0(f.k)} kcal</td></tr></table>` : '<p class="mut" style="margin:0">Añade ingredientes para ver los totales.</p>';
    $('#rcT', el).placeholder = n0(sumG) + ' (suma)';
  }
  function draw() {
    B.innerHTML = `<label class="lbl" for="rcN" style="margin-top:0">Nombre</label><input id="rcN" value="${esc(R.n)}" placeholder="Ej.: Tortitas de avena y claras">
      <label class="lbl">Ingredientes (peso en crudo)</label>
      <div class="card list" style="padding-block:4px">${R.items.map((it, i) => `<button class="it" data-i="${i}"><div class="grow"><div class="nm">${esc(it.n)}</div><div class="sub">${n0(it.g)} g</div></div><b>${n0(it.g * it.k / 100)} kcal</b></button>`).join('')}<button class="lnk b" id="rcAdd" style="padding:8px 0">+ Añadir ingrediente</button></div>
      <div class="grid2"><div><label class="lbl" for="rcT">Peso final cocinado (g)</label><input id="rcT" inputmode="decimal" value="${R.total > 0 ? inv(R.total) : ''}"></div><div><label class="lbl" for="rcS">Raciones</label><input id="rcS" inputmode="decimal" value="${inv(R.serv)}"></div></div>
      ${tareHTML('Restar el peso de la olla', 'Olla vacía')}
      <p class="hint">Pesa la receta ya cocinada si pierde o gana agua (arroz, pasta, carne). Si lo dejas vacío, uso la suma de ingredientes.</p>
      <div class="card" id="rcTot" style="margin-top:14px"></div>
      <button class="btn" id="rcOk">Guardar receta</button>
      ${isNew ? '' : '<button class="btn danger" id="rcDel">Eliminar receta</button>'}`;
    totals();
    hideTare = bindTare(B, () => R.total || 0, g => { R.total = g; $('#rcT', el).value = g ? inv(g) : ''; totals(); });
  }
  let hideTare;
  function submit(close) {
    R.n = $('#rcN', el).value.trim();
    if (!R.n) { toast('Ponle un nombre'); return; }
    if (!R.items.length) { toast('Añade al menos un ingrediente'); return; }
    const i = S.recipes.findIndex(x => x.id === R.id);
    if (i >= 0) S.recipes[i] = R; else S.recipes.push(R);
    save(); close(); toast('Receta guardada');
    if (view === 'comidas') renderMeals();
  }
  el.addEventListener('input', e => {
    if (e.target.id === 'rcN') R.n = e.target.value;
    if (e.target.id === 'rcT') { hideTare(); const v = num(e.target.value); R.total = v > 0 ? v : null; totals(); }
    if (e.target.id === 'rcS') { const v = num(e.target.value); R.serv = v > 0 ? v : 1; totals(); }
  });
  el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || !B.contains(b)) return;
    if (b.id === 'rcAdd') openPicker({ mode: 'recipe', onPick: ({ food, g }) => { R.items.push({ key: food.key, n: food.n, g, k: food.k, p: food.p, c: food.c, f: food.f }); draw(); } });
    else if (b.dataset.i != null) {
      const i = +b.dataset.i, it = R.items[i];
      actions(it.n, [
        ['Cambiar cantidad', () => openQty({ food: Object.assign({ u: [], src: 'mio' }, getFood(it.key) || {}, { key: it.key, n: it.n, k: it.k, p: it.p, c: it.c, f: it.f }), mode: 'recipe', entry: null, onDone: ({ g, food: f }) => { it.g = g; if (f.key !== it.key) Object.assign(it, { key: f.key, n: f.n, k: f.k, p: f.p, c: f.c, f: f.f }); draw(); } })],
        ['Quitar', () => { R.items.splice(i, 1); draw(); }, true]
      ]);
    }
    else if (b.id === 'rcOk') submit(el._close);
    else if (b.id === 'rcDel') {
      if (!await ask('Eliminar receta', 'Lo que ya registraste en el diario se mantiene.', 'Eliminar', true)) return;
      S.recipes = S.recipes.filter(x => x.id !== R.id); save(); el._close(); renderMeals();
    }
  });
  draw();
}

/* ---------- PROGRESO ---------- */
let pRange = 30, pMeas = 'cintura';
const MEAS = [['cintura', 'Cintura'], ['cuello', 'Cuello'], ['pecho', 'Pecho'], ['brazo', 'Brazo'], ['muslo', 'Muslo'], ['cadera', 'Cadera']];
const charts = new Map();
function mount(id, fn) {
  const el = document.getElementById(id); if (!el) return;
  const old = charts.get(id); if (old) old.disconnect();
  const ro = new ResizeObserver(() => fn(el)); ro.observe(el); charts.set(id, ro);
}
const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
function regress(pts) { // pts [{x(ms), y}] -> pendiente por día
  if (pts.length < 2) return null;
  const xs = pts.map(p => p.x / 864e5), mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  let nu = 0, de = 0; xs.forEach((x, i) => { nu += (x - mx) * (pts[i].y - my); de += (x - mx) ** 2; });
  return de ? nu / de : null;
}
// media de los pesajes de los 7 días que acaban en d, y su fecha media en ms (null si no hay ninguno)
function weekAvg(W, d) {
  const a = addD(d, -6), x = W.filter(w => w.d >= a && w.d <= d);
  return x.length ? { kg: x.reduce((s, w) => s + w.kg, 0) / x.length, x: x.reduce((s, w) => s + dms(w.d), 0) / x.length } : null;
}
// cambio de peso entre dos medias de 7 días que no comparten pesajes: un día suelto con más sal o más hidratos no lo decide.
// La primera media necesita una semana de datos detrás; si no la hay al principio del periodo, empieza más tarde
function weightChange(W, range) {
  if (!W.length) return null;
  const e = W[W.length - 1].d, first = addD(W[0].d, 6), last = addD(e, -7);
  let s = addD(e, -range); if (s < first) s = first;
  while (s <= last && !weekAvg(W, s)) s = addD(s, 1);
  if (s > last) return null;
  // el tiempo se cuenta entre las fechas reales de los pesajes, no entre los cortes: importa si te pesas pocos días
  const A = weekAvg(W, s), B = weekAvg(W, e), kg = B.kg - A.kg, days = (B.x - A.x) / 864e5;
  if (days < 5) return null;
  return { kg, rate: kg / days * 7, from: s, to: e };
}
function rangeDays() {
  const t = today(), from = addD(t, -(pRange - 1)), out = [];
  for (let i = 0; i < pRange; i++) { const d = addD(from, i), o = S.days[d], es = o ? o.e : []; out.push(Object.assign({ d, has: es.length > 0, full: d < t && dayFull(d), G: dayTarget(d) }, sumE(es))); }
  return { from, t, days: out };
}
/* ---------- REVISIÓN SEMANAL ---------- */
// ¿cuenta el día como registrado entero? Lo que diga el usuario manda; si no ha dicho nada, muy por debajo del basal = incompleto
function dayFull(d) {
  const o = S.days[d];
  if (!o || !o.e.length) return false;
  if (o.full === true || o.full === false) return o.full;
  return sumE(o.e).k >= 0.6 * bmr();
}
const CK = { days: 10, weights: 4, span: 12 };
function adaptiveTDEE() {
  const t = today(), from = addD(t, -28);
  const W = sortedW().filter(w => w.d >= from && w.d <= t);
  const w0 = W.length ? W[0].d : t, w1 = W.length ? W[W.length - 1].d : t, span = Math.round((dms(w1) - dms(w0)) / 864e5);
  // las calorías se promedian en el mismo tramo que cubren los pesajes
  const logged = []; let skipped = 0;
  for (let d = w0; d < t && d <= w1; d = addD(d, 1)) {
    const o = S.days[d]; if (!o || !o.e.length) continue;
    if (dayFull(d)) logged.push(sumE(o.e).k); else skipped++;
  }
  const base = { logged: logged.length, nw: W.length, span, skipped, lastW: W.length ? w1 : null };
  if (logged.length < CK.days || W.length < CK.weights || span < CK.span) return Object.assign({ ok: false }, base);
  const pts = W.map(w => ({ x: dms(w.d), y: w.kg })), slope = regress(pts);
  const n = pts.length, mx = pts.reduce((q, z) => q + z.x, 0) / n / 864e5, my = pts.reduce((q, z) => q + z.y, 0) / n;
  let ss = 0, sxx = 0; pts.forEach(z => { const dx = z.x / 864e5 - mx; sxx += dx * dx; ss += (z.y - my - slope * dx) ** 2; });
  const sd = Math.max(0.4, Math.sqrt(ss / Math.max(1, n - 2)));       // ruido diario del peso (agua, sal…)
  const avg = logged.reduce((q, z) => q + z, 0) / logged.length;
  const sdIn = Math.sqrt(logged.reduce((q, z) => q + (z - avg) ** 2, 0) / Math.max(1, logged.length - 1));
  const raw = avg - slope * 7700;                                     // 1 kg ≈ 7700 kcal
  const se = Math.hypot(sd / Math.sqrt(sxx) * 7700, sdIn / Math.sqrt(logged.length));
  // mezcla con la fórmula: cuantos más datos y menos ruido, más pesa lo medido
  const prior = formulaTDEE(), P = 300, w = P * P / (P * P + se * se);
  let est = w * raw + (1 - w) * prior;
  const cur = curTDEE(), capped = Math.abs(est - cur) > 200;
  if (capped) est = cur + Math.sign(est - cur) * 200;                 // como mucho 200 kcal por semana
  est = Math.min(2.4, Math.max(1.1, est / bmr())) * bmr();
  return Object.assign({ ok: true, est: Math.round(est), raw: Math.round(raw), avg, slope, trust: w, capped, low: raw < prior * 0.8 }, base);
}
const nextCheck = () => S.lastCheck ? addD(S.lastCheck, 7) : today();
const checkDue = ad => ad.ok && nextCheck() <= today() && ad.lastW >= addD(today(), -7);
function checkCard(ad) {
  const now = targets(), k = goalFor(ad.est, true), nw = macrosFor(k), sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + n0(Math.abs(x));
  const kgw = ad.slope * 7, dir = Math.abs(kgw) < 0.05 ? 'tu peso se mantiene' : `tu peso ${kgw > 0 ? 'sube' : 'baja'} ${n1(Math.abs(kgw))} kg por semana`;
  const row = (l, a, b, u) => `<tr><td>${l}</td><td><span class="mut" style="font-weight:400">${n0(a)} →</span> ${n0(b)} ${u}</td></tr>`;
  return `<div class="card ck"><h3>Revisión semanal</h3>
    <p class="mut" style="margin:6px 0 10px;font-size:15px">Comes unas ${n0(ad.avg)} kcal al día y ${dir}. Calculo que gastas unas <b style="color:var(--ink)">${n0(ad.est)} kcal</b> al día${Math.abs(ad.est - curTDEE()) >= 10 ? ` (${sg(ad.est - curTDEE())} respecto a lo que usaba)` : ''}.</p>
    <table class="tbl">${row('Objetivo', now.k, nw.k, 'kcal')}${row('Proteína', now.p, nw.p, 'g')}${row('Carbohidratos', now.c, nw.c, 'g')}${row('Grasa', now.f, nw.f, 'g')}</table>
    <p class="hint">Con ${ad.logged} días completos y ${ad.nw} pesajes${ad.skipped ? `; ${ad.skipped === 1 ? '1 día incompleto no cuenta' : ad.skipped + ' días incompletos no cuentan'}` : ''}.${ad.capped ? ' Limito el cambio a 200 kcal por semana.' : ''}${S.manual.on ? ' Sustituirá los objetivos que fijaste a mano.' : ''}</p>
    ${ad.low ? '<p class="hint w">El gasto sale bastante bajo. Suele pasar cuando falta comida por apuntar: revisa los días antes de aplicarlo.</p>' : ''}
    <div class="qrow" style="margin-bottom:0"><button class="btn sec" data-ck="no">Ahora no</button><button class="btn" data-ck="yes">Aplicar</button></div></div>`;
}
function checkAction(b) {
  if (b.dataset.ck === 'reset') {
    S.learn = null; stampTarget(today()); save(); render(); toast('Vuelvo a la fórmula: ' + n0(targets().k) + ' kcal'); return;
  }
  const before = JSON.stringify([S.learn, S.lastCheck, S.manual]);
  if (b.dataset.ck === 'yes') {
    const ad = adaptiveTDEE(); if (!ad.ok) return;
    S.learn = { pal: ad.est / bmr(), d: today() }; S.manual.on = false;
  }
  S.lastCheck = today(); stampTarget(today()); save(); render();
  toast(b.dataset.ck === 'yes' ? 'Nuevo objetivo: ' + n0(targets().k) + ' kcal' : 'Te lo vuelvo a proponer en una semana', 'Deshacer', () => {
    [S.learn, S.lastCheck, S.manual] = JSON.parse(before); stampTarget(today()); save(); render();
  });
}
function bodyFat() {
  const p = S.profile, ms = [...S.measures].sort((a, b) => a.d < b.d ? 1 : -1);
  const m = ms.find(x => x.cintura && x.cuello && (p.sex === 'm' || x.cadera));
  if (!m) return null;
  const h = p.height, l = Math.log10;
  const bf = p.sex === 'm' ? 495 / (1.0324 - 0.19077 * l(m.cintura - m.cuello) + 0.15456 * l(h)) - 450 : 495 / (1.29579 - 0.35004 * l(m.cintura + m.cadera - m.cuello) + 0.221 * l(h)) - 450;
  return isFinite(bf) && bf > 2 && bf < 60 ? { bf, d: m.d } : null;
}
function renderProgress() {
  const { from, t, days } = rangeDays();
  const logged = days.filter(x => x.has);
  // hoy (a medias) y los días incompletos bajarían la media sin que hayas comido menos: se ven en la gráfica, pero no cuentan
  const whole = logged.filter(x => x.full), part = logged.filter(x => !x.full && x.d < t).length, hoy = logged.some(x => x.d === t);
  const avg = k => whole.length ? whole.reduce((s, x) => s + x[k], 0) / whole.length : 0;
  const out = [hoy ? 'hoy' : '', part ? (part === 1 ? '1 día incompleto' : part + ' días incompletos') : ''].filter(Boolean).join(' ni ');
  const base = !logged.length ? '' : !whole.length ? 'Las medias aparecerán cuando haya algún día completo.' : `Medias con ${whole.length === 1 ? '1 día completo' : whole.length + ' días completos'}.${out ? ` No ${+hoy + part === 1 ? 'cuenta' : 'cuentan'} ${out}.` : ''}`;
  const G = targets();
  const hits = whole.filter(x => Math.abs(x.k - x.G.k) <= x.G.k * 0.1).length;
  const W = sortedW(), Wr = W.filter(w => w.d >= from && w.d <= t);
  const wa = W.length ? weekAvg(W, W[W.length - 1].d) : null, wc = Wr.length ? weightChange(W, pRange) : null;
  const sgn = v => { const x = Math.round(v * 10) / 10 || 0; return (x > 0 ? '+' : '') + n1(x); };
  const ad = adaptiveTDEE(), bf = bodyFat();
  let h = `<h1>Progreso</h1><div class="seg" id="pR" style="margin-bottom:14px">${[[7, '7 días'], [30, '30 días'], [90, '90 días'], [365, '1 año']].map(([v, l]) => `<button data-r="${v}" class="${v === pRange ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  h += `<div class="card"><div class="ch-h"><h3>Calorías</h3><span class="sub">${logged.length} de ${pRange} días registrados</span></div>
    <div class="kpis"><div class="kpi"><span>Media diaria</span><b>${whole.length ? n0(avg('k')) : '—'}</b></div><div class="kpi"><span>Objetivo actual</span><b>${n0(G.k)}</b></div><div class="kpi"><span>Días en ±10 %</span><b>${whole.length ? n0(hits / whole.length * 100) + '<small> %</small>' : '—'}</b></div></div>
    <div class="fig" id="figK"></div><div class="leg"><span><i style="background:var(--acc)"></i>kcal consumidas</span><span><i style="background:transparent;border-top:2px dashed #8e8e93;height:0;border-radius:0;width:14px"></i>objetivo</span>${whole.length < logged.length ? '<span><i style="background:var(--acc);opacity:.35"></i>sin completar</span>' : ''}</div>${base ? `<p class="hint">${base}</p>` : ''}</div>`;
  h += `<div class="card"><h3 style="font-size:17px;margin-bottom:12px">Macros: media diaria</h3>${whole.length ? macroBars({ k: 0, p: avg('p'), c: avg('c'), f: avg('f') }, G) : '<p class="mut" style="margin:0;font-size:15px">Todavía no hay días completos en este periodo.</p>'}</div>`;
  h += `<div class="card"><div class="ch-h"><h3>Peso</h3><span class="sub">fuente: tus registros</span></div>
    <div class="kpis"><div class="kpi"><span>Media de 7 días</span><b>${wa ? n1(wa.kg) + '<small> kg</small>' : '—'}</b></div><div class="kpi"><span>Cambio</span><b>${wc ? sgn(wc.kg) + '<small> kg</small>' : '—'}</b></div><div class="kpi"><span>Ritmo</span><b>${wc ? sgn(wc.rate) + '<small> kg/sem</small>' : '—'}</b></div></div>
    ${wc ? `<p class="hint" style="margin:0 0 12px">De la media del ${dShort(wc.from)} a la del ${dShort(wc.to)}.</p>` : Wr.length ? '<p class="hint" style="margin:0 0 12px">El cambio y el ritmo aparecen con unas dos semanas de pesajes; antes, los cambios suelen ser agua.</p>' : ''}
    <div class="fig" id="figW"></div><div class="leg"><span><i style="background:#fff"></i>pesajes</span><span><i style="background:var(--acc)"></i>media de 7 días</span></div>
    <div class="srch" style="margin-top:14px"><input id="wKg" inputmode="decimal" placeholder="Peso (kg)" aria-label="Peso en kg"><input id="wD" type="date" value="${t}" max="${t}" aria-label="Fecha" style="max-width:160px"><button class="btn sml" id="wAdd">Guardar</button></div>
    ${W.length ? `<div class="list wl">${W.slice(-5).reverse().map(w => `<div class="it"><span class="grow">${esc(dLabel(w.d))}</span><b>${n1(w.kg)} kg</b><button class="ib xb" data-dw="${w.d}" aria-label="Borrar pesaje">${IC.x}</button></div>`).join('')}</div>` : ''}
    <p class="hint">Pésate en las mismas condiciones (por la mañana, en ayunas). Un día puede subir o bajar por el agua, la sal o los hidratos: fíjate en la media.</p></div>`;
  if (checkDue(ad)) h += checkCard(ad);
  else {
    const miss = [];
    if (ad.logged < CK.days) miss.push(`${CK.days - ad.logged} día${CK.days - ad.logged === 1 ? '' : 's'} más con todo apuntado`);
    if (ad.nw < CK.weights) miss.push(`${CK.weights - ad.nw} pesaje${CK.weights - ad.nw === 1 ? '' : 's'} más`);
    if (!miss.length && ad.span < CK.span) miss.push(`que pasen ${CK.span - ad.span} días más entre el primer pesaje y el último`);
    h += `<div class="card"><h3 style="font-size:17px;margin-bottom:10px">Revisión semanal</h3>
      <div class="kpis" style="grid-template-columns:1fr 1fr"><div class="kpi"><span>Tu gasto diario</span><b>${n0(curTDEE())}<small> kcal</small></b></div><div class="kpi"><span>Calculado con</span><b style="font-size:17px">${S.learn ? 'tus datos' : 'la fórmula'}</b></div></div>
      <p class="hint" style="margin-top:0">${!ad.ok ? 'Para calcular tu gasto real me falta: ' + miss.join(' y ') + '.' : nextCheck() > today() ? 'Próxima revisión: ' + dLabel(nextCheck()).toLowerCase() + '. Mientras tanto, sigue pesándote.' : 'Pésate para hacer la revisión: tu último pesaje es de hace más de una semana.'}${ad.skipped ? ` Hay ${ad.skipped === 1 ? '1 día incompleto que no cuenta' : ad.skipped + ' días incompletos que no cuentan'}; puedes cambiarlo en ese día del diario.` : ''}</p></div>`;
  }
  const Ms = [...S.measures].sort((a, b) => a.d < b.d ? -1 : 1);
  const mpts = Ms.filter(m => m[pMeas] > 0);
  h += `<div class="card"><div class="ch-h"><h3>Medidas</h3><button class="lnk b" id="mAdd">+ Registrar</button></div>
    ${bf ? `<div class="kpis" style="grid-template-columns:1fr 1fr"><div class="kpi"><span>Grasa corporal estimada</span><b>${n1(bf.bf)}<small> %</small></b></div><div class="kpi"><span>Medido</span><b style="font-size:17px">${esc(dLabel(bf.d))}</b></div></div>` : ''}
    <div class="chips" id="pM" style="margin-inline:0;padding-inline:0">${MEAS.map(([k, l]) => `<button class="chip ${k === pMeas ? 'on' : ''}" data-ms="${k}">${l}</button>`).join('')}</div>
    ${mpts.length ? `<div class="fig" id="figM" style="height:160px"></div><p class="sub">Última: ${n1(mpts[mpts.length - 1][pMeas])} cm (${esc(dLabel(mpts[mpts.length - 1].d))})${mpts.length > 1 ? ' · cambio total ' + (mpts[mpts.length - 1][pMeas] - mpts[0][pMeas] > 0 ? '+' : '') + n1(mpts[mpts.length - 1][pMeas] - mpts[0][pMeas]) + ' cm' : ''}</p>` : `<p class="mut" style="font-size:15px">Sin registros de ${MEAS.find(m => m[0] === pMeas)[1].toLowerCase()} todavía.</p>`}
    <p class="hint">${bf ? 'Estimación con la fórmula de la Marina de EE. UU. (cintura, cuello y altura): útil para ver la tendencia, con unos ±3 puntos de error.' : 'Registra cintura (a la altura del ombligo) y cuello para estimar tu % de grasa corporal.'}</p></div>`;
  $('#v-progreso').innerHTML = h;
  mount('figK', el => drawBars(el, days));
  mount('figW', el => drawLine(el, Wr.map(w => ({ x: dms(w.d), y: w.kg, a: weekAvg(W, w.d).kg })), dms(from), dms(t), true, ' kg'));
  if (mpts.length) mount('figM', el => drawLine(el, mpts.map(m => ({ x: dms(m.d), y: m[pMeas] })), mpts.length > 1 ? dms(mpts[0].d) : dms(mpts[0].d) - 864e5 * 7, dms(t), false, ' cm'));
}
function drawBars(el, days) {
  const W = el.clientWidth, H = el.clientHeight; if (!W) return;
  const pl = 36, pr = 4, pt = 8, pb = 20, iw = W - pl - pr, ih = H - pt - pb;
  const max = Math.max(500, ...days.map(d => Math.max(d.k, d.G.k))) * 1.08;
  const y = v => pt + ih - v / max * ih, bw = iw / days.length, step = nice(max / 3.5);
  let s = '';
  for (let v = 0; v <= max; v += step) s += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#2c2c2e"/><text x="${pl - 6}" y="${y(v) + 3.5}" text-anchor="end">${v >= 1000 ? n1(v / 1000) + 'k' : n0(v)}</text>`;
  days.forEach((d, i) => {
    if (!d.has) return;
    const x = pl + i * bw + bw * 0.16, w = Math.max(1.5, bw * 0.68), over = d.k > d.G.k * 1.1;
    s += `<rect x="${x}" y="${y(d.k)}" width="${w}" height="${Math.max(0, pt + ih - y(d.k))}" rx="${Math.min(3, w / 2)}" fill="${over ? '#ff6b8a' : '#ff9f0a'}"${d.full ? '' : ' opacity=".35"'}/>`;
  });
  let path = ''; days.forEach((d, i) => { const x0 = pl + i * bw, x1 = x0 + bw; path += `${i ? 'L' : 'M'}${x0},${y(d.G.k)}L${x1},${y(d.G.k)}`; });
  s += `<path d="${path}" fill="none" stroke="#8e8e93" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const lab = [0, Math.floor((days.length - 1) / 2), days.length - 1];
  lab.forEach((i, j) => { const x = pl + i * bw + bw / 2; s += `<text x="${x}" y="${H - 4}" text-anchor="${j === 0 ? 'start' : j === 2 ? 'end' : 'middle'}">${esc(dShort(days[i].d))}</text>`; });
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Calorías por día frente al objetivo">${s}</svg>`;
}
function drawLine(el, pts, x0, x1, avg, unit) {
  const W = el.clientWidth, H = el.clientHeight; if (!W) return;
  if (!pts.length) { el.innerHTML = '<p class="empty" style="padding-top:60px">Sin datos en este periodo</p>'; return; }
  const pl = 36, pr = 8, pt = 10, pb = 20, iw = W - pl - pr, ih = H - pt - pb;
  const ys = pts.flatMap(p => avg ? [p.y, p.a] : [p.y]);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  const padY = Math.max((hi - lo) * 0.15, unit === ' kg' ? 0.5 : 1); lo -= padY; hi += padY;
  if (x1 <= x0) x1 = x0 + 864e5;
  const X = v => pl + (v - x0) / (x1 - x0) * iw, Y = v => pt + ih - (v - lo) / (hi - lo) * ih;
  const step = nice((hi - lo) / 3.5);
  let s = '';
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2c2c2e"/><text x="${pl - 6}" y="${Y(v) + 3.5}" text-anchor="end">${n1(v)}</text>`;
  if (avg) {
    const a = pts.map(p => ({ x: p.x, y: p.a }));
    if (a.length > 1) s += `<path d="${a.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('')}" fill="none" stroke="#ff9f0a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach(p => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3" fill="#fff" opacity=".85"/>`; });
  } else {
    if (pts.length > 1) s += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('')}" fill="none" stroke="#64d2ff" stroke-width="2.5" stroke-linejoin="round"/>`;
    pts.forEach(p => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3.5" fill="#64d2ff"/>`; });
  }
  const f = v => { const d = new Date(v); return d.getDate() + ' ' + MES[d.getMonth()]; };
  s += `<text x="${pl}" y="${H - 4}">${f(x0)}</text><text x="${W - pr}" y="${H - 4}" text-anchor="end">${f(x1)}</text>`;
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución${esc(unit)}">${s}</svg>`;
}
function bindProgress() {
  $('#v-progreso').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.r) { pRange = +b.dataset.r; renderProgress(); }
    else if (b.dataset.ms) { pMeas = b.dataset.ms; renderProgress(); }
    else if (b.id === 'wAdd') {
      const kg = num($('#wKg').value), d = $('#wD').value || today();
      if (!(kg > 20 && kg < 400)) { toast('Indica un peso válido'); return; }
      addWeight(d, kg); toast('Peso guardado · objetivo ' + n0(targets().k) + ' kcal'); renderProgress();
    }
    else if (b.dataset.dw) {
      if (!await ask('Borrar pesaje', dLabel(b.dataset.dw) + ': este registro se eliminará.', 'Borrar', true)) return;
      S.weights = S.weights.filter(w => w.d !== b.dataset.dw); save(); renderProgress();
    }
    else if (b.dataset.ck) checkAction(b);
    else if (b.id === 'mAdd') openMeasures();
  });
}
function addWeight(d, kg) {
  S.weights = S.weights.filter(w => w.d !== d);
  S.weights.push({ d, kg: Math.round(kg * 10) / 10 });
  stampTarget(today()); save();
}
function openMeasures() {
  const t = today(), ex = S.measures.find(m => m.d === t) || {};
  const el = sheet({
    title: 'Medidas', right: 'Guardar', onRight: c => submit(c),
    body: `<label class="lbl" for="msD" style="margin-top:0">Fecha</label><input id="msD" type="date" value="${t}" max="${t}">
      <div class="grid2">${MEAS.map(([k, l]) => `<div><label class="lbl" for="ms_${k}">${l} (cm)</label><input id="ms_${k}" inputmode="decimal" value="${ex[k] ? inv(ex[k]) : ''}"></div>`).join('')}</div>
      <p class="hint">Mide con la cinta ajustada sin apretar, siempre en el mismo punto y a la misma hora. Cintura: a la altura del ombligo. Cuello: justo bajo la nuez.</p>
      <button class="btn" id="msOk" style="margin-top:16px">Guardar medidas</button>`
  });
  function submit(close) {
    const d = $('#msD', el).value || t, o = { d };
    let any = false;
    MEAS.forEach(([k]) => { const v = num($('#ms_' + k, el).value); if (v > 0) { o[k] = v; any = true; } });
    if (!any) { toast('Rellena al menos una medida'); return; }
    const i = S.measures.findIndex(m => m.d === d);
    if (i >= 0) S.measures[i] = Object.assign(S.measures[i], o); else S.measures.push(o);
    save(); close(); toast('Medidas guardadas'); renderProgress();
  }
  $('#msOk', el).onclick = () => submit(el._close);
}

/* ---------- AJUSTES ---------- */
function renderSettings() {
  const p = S.profile, c = calcTargets(), m = S.manual;
  const adjOpts = p.phase === 'cut' ? [[-10, '−10 % (suave)'], [-15, '−15 % (moderado)'], [-20, '−20 %'], [-25, '−25 % (agresivo)']] : p.phase === 'bulk' ? [[5, '+5 % (limpio)'], [10, '+10 %'], [15, '+15 %'], [20, '+20 %']] : [];
  const cur = p.phase === 'cut' ? p.adjCut : p.adjBulk;
  const ACT = [[1.2, 'Sedentario'], [1.375, 'Ligero (1-3 días)'], [1.55, 'Moderado (3-5 días)'], [1.725, 'Alto (6-7 días)'], [1.9, 'Muy alto']];
  const sumM = 4 * m.p + 4 * m.c + 9 * m.f;
  let h = `<h1>Ajustes</h1>
  <div class="card set"><h3>Perfil</h3>
    <div class="r"><span>Sexo</span><div class="seg" style="width:180px"><button data-sex="m" class="${p.sex === 'm' ? 'on' : ''}">Hombre</button><button data-sex="f" class="${p.sex === 'f' ? 'on' : ''}">Mujer</button></div></div>
    <div class="r"><label for="sA">Edad (años)</label><input id="sA" data-k="age" inputmode="numeric" value="${p.age}"></div>
    <div class="r"><label for="sH">Altura (cm)</label><input id="sH" data-k="height" inputmode="decimal" value="${inv(p.height)}"></div>
    <div class="r"><label for="sW">Peso actual (kg)</label><input id="sW" inputmode="decimal" value="${inv(weightNow())}"></div>
    <div class="r"><label for="sAct">Actividad</label><select id="sAct" style="width:190px">${ACT.map(([v, l]) => `<option value="${v}"${v === p.activity ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
  </div>
  <div class="card set"><h3>Fase y reparto</h3>
    <div class="seg" style="margin:4px 0 10px">${[['cut', 'Definición'], ['mant', 'Mantenimiento'], ['bulk', 'Volumen']].map(([k, l]) => `<button data-ph="${k}" class="${p.phase === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${adjOpts.length ? `<div class="r"><label for="sAdj">${p.phase === 'cut' ? 'Déficit' : 'Superávit'}</label><select id="sAdj" style="width:190px">${adjOpts.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}
    <div class="r"><label for="sPk">Proteína (g por kg)</label><input id="sPk" data-k="protKg" inputmode="decimal" value="${inv(p.protKg)}"></div>
    <div class="r"><label for="sFp">Grasa (% de kcal)</label><input id="sFp" data-k="fatPct" inputmode="decimal" value="${inv(p.fatPct)}"></div>
    <p class="hint">Los carbohidratos se calculan con lo que queda. La grasa nunca baja de 0,6 g por kg.</p>
  </div>
  <div class="card set"><h3>Objetivo calculado</h3>
    <table class="tbl"><tr><td>Metabolismo basal</td><td>${n0(c.bmr)} kcal</td></tr><tr><td>${S.learn ? 'Gasto diario (medido con tus datos)' : `Gasto diario (× ${String(p.activity).replace('.', ',')})`}</td><td>${n0(c.tdee)} kcal</td></tr><tr><td>Objetivo${phaseAdj() ? ' (' + (phaseAdj() > 0 ? '+' : '') + phaseAdj() + ' %)' : ''}</td><td style="color:var(--acc)">${n0(c.k)} kcal</td></tr><tr><td>Proteína</td><td>${n0(c.p)} g</td></tr><tr><td>Carbohidratos</td><td>${n0(c.c)} g</td></tr><tr><td>Grasa</td><td>${n0(c.f)} g</td></tr></table>
    ${S.learn ? '<p class="hint">Se actualiza en cada revisión semanal. Mientras tanto, la actividad de tu perfil no influye.</p><button class="btn sec" data-ck="reset" style="margin-top:10px">Volver a la fórmula</button>' : ''}
  </div>
  <div class="card set"><div class="r" style="border:0"><span>Fijar mis propios objetivos</span><label class="sw"><input type="checkbox" id="sMan"${m.on ? ' checked' : ''} aria-label="Fijar objetivos a mano"><i></i></label></div>
    ${m.on ? `<div class="grid4"><div><label class="lbl" for="mk">kcal</label><input id="mk" data-m="k" inputmode="numeric" value="${inv(m.k)}"></div><div><label class="lbl" for="mp">Prot. g</label><input id="mp" data-m="p" inputmode="numeric" value="${inv(m.p)}"></div><div><label class="lbl" for="mc">Carb. g</label><input id="mc" data-m="c" inputmode="numeric" value="${inv(m.c)}"></div><div><label class="lbl" for="mf">Grasa g</label><input id="mf" data-m="f" inputmode="numeric" value="${inv(m.f)}"></div></div>
      <p class="hint${Math.abs(sumM - m.k) > m.k * 0.05 ? ' w' : ''}" id="mHint">Tus macros suman ${n0(sumM)} kcal.</p><button class="btn sec" id="mCopy" style="margin-top:12px">Partir de los calculados</button>` : '<p class="hint" style="margin-top:0">Actívalo si prefieres poner tú las cifras. Mientras esté activo, cambiar el peso o la fase no las modifica.</p>'}
  </div>
  <div class="card set"><h3>Chat y fotos con IA (opcional)</h3>
    <p class="hint" style="margin:0 0 12px">Sin IA, el chat entiende frases sencillas con tus alimentos («2 huevos y 80 g de avena»). Con IA entiende cualquier descripción y reconoce fotos de tus platos. Vale una clave de <b>Google Gemini</b> (empieza por «AIza», de aistudio.google.com; con Google AI Pro se paga con tus créditos mensuales de Google Cloud) o de <b>Anthropic</b> (empieza por «sk-ant-»). Las claves se guardan solo en este iPhone y no van en las copias de seguridad.</p>
    ${getKey() ? `<p style="margin:0 0 12px;font-size:15px">Activada · ${aiProv() === 'gemini' ? 'Google Gemini' + (lsGet(GEMMODEL) ? ' (' + esc(lsGet(GEMMODEL)) + ')' : '') : 'Anthropic Claude'} · clave ${esc(getKey().slice(0, 6))}…${esc(getKey().slice(-4))}</p>${lsGet(GEMKEY) && lsGet(AIKEY) ? `<div class="seg" style="margin-bottom:10px">${[['gemini', 'Usar Gemini'], ['anthropic', 'Usar Claude']].map(([k, l]) => `<button data-prov="${k}" class="${aiProv() === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}<button class="btn sec" id="aiTest">Probar la IA</button><button class="btn sec" id="aiAdd">Añadir otra clave</button><button class="btn danger" id="aiDel">Quitar clave</button>` : ''}
    <div class="srch" id="aiForm" style="margin:${getKey() ? '12px' : '0'} 0 0"${getKey() ? ' hidden' : ''}><input id="aiKey" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="AIza… o sk-ant-…" aria-label="Clave de IA"><button class="btn sml" id="aiSave">Guardar</button></div>
  </div>
  <div class="card set"><h3>Buzón de Claude</h3>
    <p class="hint" style="margin:0 0 12px">Lo que Claude apunta desde la conversación llega cifrado. Pon aquí la contraseña del buzón una sola vez; se guarda solo en este iPhone.</p>
    ${getInboxPw() ? `<p style="margin:0 0 12px;font-size:15px">Contraseña guardada ✓${INBOXMSG[inboxState] ? '<br><span class="mut">' + INBOXMSG[inboxState] + '</span>' : ''}</p><button class="btn sec" id="ibCheck">Comprobar el buzón ahora</button><button class="btn danger" id="ibDel">Quitar contraseña</button>` : `<div class="srch" style="margin:0"><input id="ibPw" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="Contraseña del buzón" aria-label="Contraseña del buzón"><button class="btn sml" id="ibSave">Guardar</button></div>`}
  </div>
  <div class="card set"><h3>Tus datos</h3>
    <p class="hint" style="margin:0 0 12px">Todo se guarda solo en este iPhone. ${S.lastBackup ? 'Última copia: ' + esc(dLabel(S.lastBackup.slice(0, 10))) + '.' : 'Aún no has hecho ninguna copia.'} Guárdala en Archivos o iCloud de vez en cuando.</p>
    <button class="btn sec" id="xJson">Exportar copia de seguridad</button>
    <label class="btn sec file" style="margin-top:10px">Importar copia<input type="file" id="xImp" accept="application/json,.json" hidden></label>
    <button class="btn sec" id="xCsv">Exportar diario (CSV)</button>
    <button class="btn danger" id="xDel">Borrar todos los datos</button>
  </div>
  <div class="card"><p class="src">Valores de referencia de alimentos básicos: medias de <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a>, BEDCA y, en embutidos y quesos españoles, tablas de Moreiras y col. Productos envasados: <a href="https://es.openfoodfacts.org/">Open Food Facts</a> (licencia ODbL), con los datos de la etiqueta que ha subido la comunidad; si ves un error, corrígelo y se guardará como alimento tuyo. Bocado no sustituye el consejo de un profesional sanitario.</p></div>`;
  $('#v-ajustes').innerHTML = h;
}
function bindSettings() {
  const v = $('#v-ajustes');
  v.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ck) checkAction(b);
    else if (b.dataset.sex) { S.profile.sex = b.dataset.sex; done(); }
    else if (b.dataset.ph) { S.profile.phase = b.dataset.ph; S.phaseSet = true; done(); }
    else if (b.id === 'mCopy') { const c = calcTargets(); S.manual = { on: true, k: c.k, p: c.p, c: c.c, f: c.f }; done(); }
    else if (b.id === 'xJson') {
      const name = `bocado-copia-${today()}.json`;
      if (await shareFile(name, JSON.stringify(S), 'application/json')) { S.lastBackup = new Date().toISOString(); save(); renderSettings(); }
    }
    else if (b.id === 'ibSave') {
      saveInboxPw($('#ibPw'));
    }
    else if (b.id === 'ibCheck') { toast('Comprobando el buzón…'); pullInbox(true); }
    else if (b.id === 'ibDel') { if (await ask('Quitar contraseña', 'Dejarás de recibir lo que apunta Claude hasta que la vuelvas a poner.', 'Quitar', true)) { try { localStorage.removeItem(INBOXPW); } catch (err) { /* nada */ } inboxState = 'nopw'; render(); } }
    else if (b.id === 'aiSave') {
      const k = $('#aiKey').value.trim(), kind = keyKind(k);
      if (!kind) { toast('No reconozco la clave: las de Gemini empiezan por AIza y las de Anthropic por sk-ant-'); return; }
      if (!lsSet(kind === 'gemini' ? GEMKEY : AIKEY, k)) { toast('No se pudo guardar la clave'); return; }
      lsSet(AIPROV, kind); if (kind === 'gemini') lsSet(GEMMODEL, '');
      renderSettings(); toast(kind === 'gemini' ? 'IA activada con Google Gemini' : 'IA activada con Claude');
    }
    else if (b.id === 'aiAdd') { $('#aiForm').hidden = false; $('#aiKey').focus(); }
    else if (b.dataset.prov) { lsSet(AIPROV, b.dataset.prov); renderSettings(); }
    else if (b.id === 'aiDel') {
      if (!await ask('Quitar clave', 'Se borra la clave de ' + (aiProv() === 'gemini' ? 'Gemini' : 'Anthropic') + ' de este iPhone.', 'Quitar', true)) return;
      if (aiProv() === 'gemini') { lsSet(GEMKEY, ''); lsSet(GEMMODEL, ''); } else lsSet(AIKEY, '');
      lsSet(AIPROV, lsGet(GEMKEY) ? 'gemini' : lsGet(AIKEY) ? 'anthropic' : ''); renderSettings();
    }
    else if (b.id === 'aiTest') {
      b.textContent = 'Probando…';
      try { const r = await aiParse('un plátano'); b.textContent = 'Probar la IA'; toast(r.items.length ? 'La IA funciona: ' + r.items[0].food.n + ', ' + n0(r.items[0].g) + ' g' : 'La IA responde'); }
      catch (err) { b.textContent = 'Probar la IA'; toast(err.status === 401 || err.status === 403 ? 'Clave no válida o sin permiso: ' + err.message : 'Error: ' + err.message); }
    }
    else if (b.id === 'xCsv') shareFile(`bocado-diario-${today()}.csv`, toCSV(), 'text/csv');
    else if (b.id === 'xDel') {
      if (!await ask('Borrar todo', 'Se eliminarán tu diario, pesos, medidas, recetas y alimentos. Haz antes una copia si la quieres.', 'Borrar todo', true)) return;
      S = DEF(); save(); curDay = today(); show('diario'); toast('Datos borrados');
    }
  });
  v.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'xImp') {
      const f = t.files[0]; t.value = ''; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (!d || !d.v || typeof d.days !== 'object') throw new Error('formato');
        if (!await ask('Importar copia', 'Se reemplazarán los datos actuales de la app por los de la copia.', 'Importar')) return;
        localStorage.setItem(KEY, JSON.stringify(d)); load(); curDay = today(); show('diario'); toast('Copia importada');
      } catch (err) { toast('Ese archivo no es una copia de Bocado'); }
      return;
    }
    if (t.id === 'sMan') { S.manual.on = t.checked; if (t.checked && !S.manual.touched) { const c = calcTargets(); Object.assign(S.manual, { k: c.k, p: c.p, c: c.c, f: c.f }); } done(); return; }
    if (t.id === 'sAct') { S.profile.activity = +t.value; const had = !!S.learn; S.learn = null; done(); if (had) toast('Actividad cambiada: vuelvo a la fórmula hasta la próxima revisión'); return; }
    if (t.id === 'sAdj') { if (S.profile.phase === 'cut') S.profile.adjCut = +t.value; else S.profile.adjBulk = +t.value; done(); return; }
    if (t.id === 'sW') { const kg = num(t.value); if (kg > 20 && kg < 400) { addWeight(today(), kg); done(); } else toast('Indica un peso válido'); return; }
    if (t.dataset.k) {
      const x = num(t.value), k = t.dataset.k;
      const ok = { age: [10, 100], height: [100, 250], protKg: [0.8, 3.5], fatPct: [15, 45] }[k];
      if (isFinite(x) && x >= ok[0] && x <= ok[1]) { S.profile[k] = k === 'age' ? Math.round(x) : x; done(); }
      else { toast(`Valor fuera de rango (${String(ok[0]).replace('.', ',')}–${String(ok[1]).replace('.', ',')})`); renderSettings(); }
      return;
    }
    if (t.dataset.m) { const x = num(t.value); if (x >= 0) { S.manual[t.dataset.m] = Math.round(x); S.manual.touched = true; done(); } }
  });
  function done() { stampTarget(today()); save(); renderSettings(); }
}
async function shareFile(name, text, type) {
  const blob = new Blob([text], { type });
  try {
    const file = new File([blob], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return true; }
  } catch (e) { if (e.name === 'AbortError') return false; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  return true;
}
function toCSV() {
  const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const d1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const rows = [['fecha', 'comida', 'alimento', 'marca', 'gramos', 'kcal', 'proteina_g', 'carbohidratos_g', 'grasa_g'].join(';')];
  Object.keys(S.days).sort().forEach(d => S.days[d].e.forEach(e => { const t = eT(e); rows.push([d, MEAL[e.m], q(e.n), q(e.b), d1(e.g), d1(t.k), d1(t.p), d1(t.c), d1(t.f)].join(';')); }));
  return '﻿' + rows.join('\n');
}


/* ---------- CHAT ---------- */
const AIKEY = 'bocado.aikey';
const AIMODEL = 'claude-haiku-5-5';
const AIMODEL_VISION = 'claude-sonnet-5-5'; // más preciso para reconocer platos en fotos
const GEMKEY = AIKEY + '.gemini', AIPROV = AIKEY + '.prov', GEMMODEL = AIKEY + '.gmodel';
const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const lsSet = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch (e) { return false; } };
// proveedor activo: 'gemini' (Google, créditos de Google AI Pro) o 'anthropic'
const aiProv = () => lsGet(AIPROV) || (lsGet(GEMKEY) ? 'gemini' : 'anthropic');
const getKey = () => aiProv() === 'gemini' ? lsGet(GEMKEY) : lsGet(AIKEY);
const keyKind = k => /^sk-ant-/.test(k) ? 'anthropic' : /^AIza[0-9A-Za-z_-]{20,}$/.test(k) ? 'gemini' : null;
async function geminiModel(key) {
  let m = lsGet(GEMMODEL);
  if (m) return m;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
    const j = await r.json();
    const ver = n => { const mm = n.match(/gemini-(\d+(?:\.\d+)?)/); return mm ? parseFloat(mm[1]) : 0; };
    const c = (j.models || []).filter(x => (x.supportedGenerationMethods || []).includes('generateContent')).map(x => x.name.replace('models/', ''))
      .filter(n => /^gemini-.*flash/.test(n) && !/(lite|image|tts|live|audio|thinking|exp|8b|embed|native|robotics|computer)/.test(n));
    c.sort((a, b) => ver(b) - ver(a) || (a.includes('preview') - b.includes('preview')) || a.length - b.length);
    m = c[0] || 'gemini-flash-latest';
  } catch (e) { m = 'gemini-flash-latest'; }
  lsSet(GEMMODEL, m);
  return m;
}
// JSON Schema -> esquema de Gemini (tipos en mayúsculas)
const toGemSchema = sc => {
  if (Array.isArray(sc)) return sc.map(toGemSchema);
  if (!sc || typeof sc !== 'object') return sc;
  const o = {};
  for (const [k, v] of Object.entries(sc)) {
    if (k === 'type') o.type = String(v).toUpperCase();
    else if (k === 'properties') { o.properties = {}; for (const [pk, pv] of Object.entries(v)) o.properties[pk] = toGemSchema(pv); }
    else if (k === 'items') o.items = toGemSchema(v);
    else o[k] = v;
  }
  return o;
};
// llama a la IA activa y devuelve los argumentos de la herramienta «registrar»
async function callAI(system, tool, text, img) {
  const prompt = text || 'Registra la comida de la foto.';
  if (aiProv() === 'gemini') {
    const key = lsGet(GEMKEY);
    const go = async model => {
      const body = {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: img ? [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: prompt }] : [{ text: prompt }] }],
        tools: [{ functionDeclarations: [{ name: tool.name, description: tool.description, parameters: toGemSchema(tool.input_schema) }] }],
        toolConfig: { functionCallingConfig: { mode: 'ANY', allowedFunctionNames: [tool.name] } },
        generationConfig: { temperature: 0.2 }
      };
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const msg = (j.error && j.error.message) || ('HTTP ' + r.status); const e = new Error(msg); e.status = /api key/i.test(msg) ? 401 : r.status; throw e; }
      const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
      const fc = parts.find(x => x.functionCall);
      if (!fc) throw new Error('Respuesta vacía');
      return fc.functionCall.args || {};
    };
    const model = await geminiModel(key);
    try { return await go(model); }
    catch (e) { if (e.status === 404 && model !== 'gemini-flash-latest') { lsSet(GEMMODEL, 'gemini-flash-latest'); return go('gemini-flash-latest'); } throw e; }
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': lsGet(AIKEY), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: img ? AIMODEL_VISION : AIMODEL, max_tokens: 1500, system, tools: [tool], tool_choice: { type: 'tool', name: tool.name }, messages: [{ role: 'user', content: img ? [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: img } }, { type: 'text', text: prompt }] : text }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
  const tu = (j.content || []).find(c => c.type === 'tool_use');
  if (!tu) throw new Error('Respuesta vacía');
  return tu.input || {};
}
const NUMW = { un: 1, una: 1, uno: 1, medio: 0.5, media: 0.5, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12 };
const STOP = new Set(['de', 'del', 'el', 'la', 'los', 'las', 'con', 'a', 'al', 'en', 'mi', 'un', 'una', 'unos', 'unas', 'poco', 'pocos', 'algo', 'tipo', 'para']);
const MEALW = [['desayun', 'desayuno'], ['almuerz', 'snacks'], ['almorz', 'snacks'], ['almorc', 'snacks'], ['comida', 'comida'], ['comido', 'comida'], ['comer', 'comida'], ['merienda', 'merienda'], ['merend', 'merienda'], ['cena', 'cena'], ['cene', 'cena'], ['cenad', 'cena'], ['cenar', 'cena'], ['snack', 'snacks'], ['picote', 'snacks'], ['picad', 'snacks'], ['entreno', 'snacks']];
const UNITW = [['cucharadita', 'cucharadita'], ['cucharada', 'cucharada'], ['cucharadas', 'cucharada'], ['cacito', 'cacito'], ['cacitos', 'cacito'], ['scoop', 'cacito'], ['vaso', 'vaso'], ['vasos', 'vaso'], ['taza', 'taza'], ['tazas', 'taza'], ['rebanada', 'rebanada'], ['rebanadas', 'rebanada'], ['lata', 'lata'], ['latas', 'lata'], ['punado', 'puñado'], ['punados', 'puñado'], ['onza', 'onza'], ['onzas', 'onza'], ['trozo', 'trozo'], ['trozos', 'trozo'], ['racion', 'ración'], ['raciones', 'ración'], ['tortita', 'tortita'], ['tortitas', 'tortita'], ['cana', 'caña'], ['canas', 'caña'], ['tercio', 'tercio'], ['copa', 'copa'], ['copas', 'copa'], ['diente', 'diente'], ['dientes', 'diente'], ['envase', 'envase'], ['bola', 'bola'], ['unidad', 'unidad'], ['unidades', 'unidad'], ['pieza', ''], ['piezas', '']];
const autoMeal = () => { const h = new Date().getHours(); return h < 11 ? 'desayuno' : h < 16 ? 'comida' : h < 20 ? 'merienda' : 'cena'; };
function detectMeal(n) { for (const [w, m] of MEALW) if (new RegExp('(^|[^a-z])' + w).test(n)) return m; return null; }
function foodPool(noRecipes) {
  const seen = new Set(), out = [];
  const add = f => { f = f && liveFood(f); if (f && !seen.has(f.key)) { seen.add(f.key); out.push(f); } };
  S.recents.forEach(r => add(getFood(r.key) || r.food));
  S.favs.forEach(f => add(getFood(f.key) || f));
  if (!noRecipes) S.recipes.forEach(r => add(recipeFood(r)));
  S.foods.forEach(add); Object.values(S.off).forEach(add); BASE.forEach(add);
  return out;
}
function matchFood(name) {
  const ws = norm(name).split(/[^a-z0-9ñ]+/).filter(w => w && !STOP.has(w));
  if (!ws.length) return null;
  const vars = ws.map(w => [...new Set([w, w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w, w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w])]);
  let best = null, bs = -1e9;
  const st = f => vars[0].some(v => norm(f.n).startsWith(v));
  const hits = [];
  foodPool().forEach((f, i) => {
    const hay = norm(f.n + ' ' + (f.b || '')), ts = hay.split(/[^a-z0-9]+/);
    // solo a principio de palabra, y entera si es corta: «pollo» no es repollo ni «ron», boquerones
    let hit = 0; vars.forEach(vs => { if (vs.some(v => ts.some(t => v.length > 3 ? t.startsWith(v) : t === v))) hit++; });
    if (!hit) return;
    hits.push([f, hit]);
    const sc = hit * 20 - hay.length / 15 - i / 400 + (lastUse(f.key) ? 6 : 0) + (f.src !== 'base' ? 2 : 0) + (st(f) ? 4 : 0);
    if (sc > bs) { bs = sc; best = { food: f, sure: hit === ws.length, hit }; }
  });
  // amb: se parece igual a otro alimento distinto, sin contar el mismo en crudo o cocinado (eso se pregunta aparte)
  const rival = best && !lastUse(best.food.key) ? hits.filter(([f, h]) => f !== best.food && h === best.hit && st(f) === st(best.food) && Math.abs(f.k - best.food.k) > 25) : [];
  if (best) best.amb = best.hit < ws.length || rival.some(([f]) => f.key !== twinKey(best.food.key));
  if (rival.length) best.sure = false;
  if (best && !best.sure && vars.length > 1 && bs < 20 * Math.ceil(vars.length / 2)) return null;
  return best;
}
function unitGrams(food, label) {
  if (!label) return null;
  const u = unitsOf(food).find(x => norm(x[0]).startsWith(norm(label)));
  return u ? u : null;
}
const NW = { cero: 0, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900, mil: 1000 };
// «ciento cincuenta gramos» → «150 gramos»; deja «un/una/medio» sueltos para el contador de unidades
function wordsToDigits(n) {
  const toks = n.split(/(\s+)/); const out = []; let i = 0;
  while (i < toks.length) {
    const w = toks[i];
    if (NW[w] != null && !((w === 'un' || w === 'una' || w === 'uno') )) {
      let total = 0, cur = 0, j = i, last = i;
      while (j < toks.length) {
        const t = toks[j];
        if (/^\s+$/.test(t)) { j++; continue; }
        if (t === 'y' && j > i && NW[(toks[j + 2] || '')] != null && NW[toks[j + 2]] < 10 && cur % 100 >= 30) { j++; continue; }
        if (NW[t] == null || (t === 'un' || t === 'una' || t === 'uno') && j === i) break;
        const v = NW[t];
        if (v === 1000) { total += (cur || 1) * 1000; cur = 0; } else cur += v;
        last = j; j++;
      }
      out.push(String(total + cur)); i = last + 1;
    } else { out.push(w); i++; }
  }
  return out.join('');
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function mkDate(d, mo) {
  const now = new Date(); let dt = new Date(now.getFullYear(), mo, d, 12);
  if (dt.getDate() !== d || dt.getMonth() !== mo) return null;
  if (iso(dt) > today()) dt = new Date(now.getFullYear() - 1, mo, d, 12);
  return iso(dt);
}
// fecha mencionada en el texto (normalizado); null si es imposible o futura
function parseDate(t) {
  const T = today();
  if (/(anteayer|antes de ayer)/.test(t)) return addD(T, -2);
  if (/(^|[^a-z])ayer([^a-z]|$)/.test(t)) return addD(T, -1);
  const DW = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  for (let i = 0; i < 7; i++) if (new RegExp('(^|[^a-z])' + DW[i] + '([^a-z]|$)').test(t)) {
    let back = (new Date(T + 'T12:00:00').getDay() - i + 7) % 7;
    if (back === 0 && /pasado/.test(t)) back = 7;
    return addD(T, -back);
  }
  let m = t.match(/(\d{1,2})\s*(?:de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)/);
  if (m) return mkDate(+m[1], MESES.indexOf(m[2] === 'setiembre' ? 'septiembre' : m[2]));
  m = t.match(/(^|\s)(\d{1,2})\/(\d{1,2})(\s|$)/);
  if (m) return mkDate(+m[2], +m[3] - 1);
  m = t.match(/dia\s+(\d{1,2})(?!\s*(g|gr|gramos|kcal|de\s+(prot|carb|gras)))/);
  if (m) return mkDate(+m[1], new Date().getMonth());
  return T;
}
// «30 g de proteína y 50 de carbos», «pon que ayer fueron 2200 kcal», «P30 C50 G10»
function parseMacroMsg(text) {
  const t = wordsToDigits(norm(text));
  let n = ' ' + t.replace(/(\d),(\d)/g, '$1.$2') + ' ';
  const N = '(\\d+(?:\\.\\d+)?)', U = '(?:\\s*(?:g|gr|grs|gramos?))?';
  const LONG = { p: 'proteinas?|prote|prot', c: 'carbohidratos?|carbos?|carbs?|hidratos(?:\\s+de\\s+carbono)?', f: 'grasas?', k: 'kcal|kilocalorias?|calorias?' };
  const v = {}; let found = 0;
  for (const [key, pat] of Object.entries(LONG)) {
    let m = n.match(new RegExp(N + (key === 'k' ? '' : U) + '(?:\\s+de)?\\s*(?:' + pat + ')(?![a-z])'));
    if (!m) m = n.match(new RegExp('(?:^|[^a-z])(?<!de\\s)(?:' + pat + ')\\s*(?:a|en|:|=|de)?\\s*' + N + (key === 'k' ? '(?:\\s*kcal)?' : U)));
    if (m) { v[key] = +m[1]; found++; n = n.replace(m[0], ' '); }
  }
  if (!found) {
    const cm = [...n.matchAll(/(?:^|\s)([pcg])\s*(\d+(?:\.\d+)?)(?=\s)|(?:^|\s)(\d+(?:\.\d+)?)\s*([pcg])(?=\s)(?!\s+del?\s)/g)];
    // «200 g de arroz y 150 g de pollo» son gramos, no grasa: hacen falta dos letras distintas
    if (new Set(cm.map(m => m[1] || m[4])).size >= 2) cm.forEach(m => { const key = { p: 'p', c: 'c', g: 'f' }[m[1] || m[4]]; if (v[key] == null) { v[key] = +(m[2] || m[3]); found++; } });
  }
  if (!found) return null;
  const act = /(rest|quita|elimina|menos|descuent)/.test(t) ? 'restar'
    : /((^|[^a-z])(pon|cambi|corrig|modific|deja|fij|ajust|establec|actualiz)|en realidad|fueron|eran|(^|[^a-z])(llevo|llevaba|son|total|es)([^a-z]|$))/.test(t) ? 'fijar' : 'sumar';
  const d = parseDate(t);
  if (!d) return { err: 'fecha' };
  return Object.assign({ act, d, m: detectMeal(t) }, v);
}
function localParse(text) {
  // la coma entre dos cifras es decimal («62,5 g»), no separa alimentos
  let n = wordsToDigits(norm(text)).replace(/(^|\s)(?:1\/2|½)(?=\s)/g, '$10.5');
  const meal = detectMeal(n);
  const ayer = /(^|[^a-z])ayer/.test(n);
  n = n.replace(/\b(hoy|ayer|he|hemos|me he|tomado|comido|cenado|desayunado|merendado|almorzado|picado|bebido|para|de|en el|en la|el|la|al)\s+(desayuno|desayunar|comida|comer|merienda|merendar|cena|cenar|almuerzo|almorzar|snack|snacks|picoteo)\b/g, ' ')
    .replace(/\b(hoy|ayer|he desayunado|he comido|he cenado|he merendado|he almorzado|he tomado|me he tomado|he picado|he bebido|desayune|comi|cene|merende|almorce|tome|me tome|bebi|pique|desayuno|comida|merienda|cena|almuerzo|snacks?|picoteo)\b\s*:?/g, ' ');
  const segs = n.split(/(?<!\d),|,(?!\d)|;|\+|\n|\sy\s|\scon\s|\stambien\s/).map(x => x.trim().replace(/^(y|con|tambien|mas|luego|despues)\s+/, '')).filter(x => x.length > 1);
  const items = [], missing = [];
  for (let seg of segs) {
    let qty = null, unitW = null, grams = null;
    let m = seg.match(/^(\d+(?:[.,]\d+)?)\s*(kg|kilos?|g|gr|grs|gramos?|ml|mililitros?|cl|l|litros?)?\b\s*(.*)$/);
    if (m) {
      const v = num(m[1]), u = m[2] || '';
      if (/^(kg|kilo)/.test(u)) grams = v * 1000; else if (/^(g|gr|ml|mili)/.test(u)) grams = v; else if (u === 'cl') grams = v * 10; else if (/^(l|litro)/.test(u)) grams = v * 1000; else qty = v;
      seg = m[3];
    } else {
      m = seg.match(/^([a-z]+)\s+(.*)$/);
      if (m && NUMW[m[1]] != null) { qty = NUMW[m[1]]; seg = m[2]; }
    }
    const tail = seg.match(/^(.*?)\s+(\d+(?:[.,]\d+)?)\s*(g|gr|grs|gramos?|ml)$/);
    if (tail && grams == null) { grams = num(tail[2]); seg = tail[1]; }
    seg = seg.replace(/^(de|del)\s+/, '');
    const um = seg.match(/^([a-z]+)\s+(de|del)\s+(.*)$/) || seg.match(/^([a-z]+)\s+(.*)$/);
    if (um) { const uw = UNITW.find(x => x[0] === um[1]); if (uw) { unitW = uw[1]; seg = um[um.length - 1]; } }
    seg = seg.replace(/^(de|del)\s+/, '').trim();
    if (qty != null && qty >= 20 && !unitW) { grams = qty; qty = null; }
    if (!seg) continue;
    const r = matchFood(seg);
    if (!r) { missing.push(seg); continue; }
    let f = r.food;
    // «arroz hervido», «pechuga al horno»: el estado que ha dicho manda sobre el parecido del nombre
    const tw = TWINS.get(f.key), ss = saidState(seg);
    if (tw && tw[ss]) f = liveFood(getFood(tw[ss].key));
    let unit = 'g', q = grams, g = grams, est = false;
    if (g == null) {
      const u = unitGrams(f, unitW) || (qty != null && !unitW && f.u && f.u.length ? unitsOf(f)[0] : null);
      if (u) {
        unit = u[0]; q = qty != null ? qty : 1;
        if (!unitW && /^medi[oa]\b/.test(norm(unit))) q *= 2; // la unidad ya es media pieza: «medio aguacate» = 1, «un aguacate» = 2
        g = q * u[1];
      }
      else {
        const lu = lastUse(f.key);
        if (lu && qty == null) { unit = lu.unit; q = lu.qty; const ug = lu.unit === 'g' ? 1 : (unitGrams(f, lu.unit) || [0, 1])[1]; g = q * ug; }
        else { unit = 'g'; q = 100 * (qty || 1); g = q; est = true; }
      }
    }
    items.push({ food: snap(f), g, unit, qty: q, m: meal || autoMeal(), est: est || !r.sure, said: seg, ...(askState(f.key, seg) ? { st: 1, eq: est || r.amb } : {}) });
  }
  return { items, missing, date: ayer ? addD(today(), -1) : today(), meal };
}
async function aiParse(text, img) {
  const cands = foodPool().slice(0, 300);
  const list = cands.map((f, i) => `${i}|${f.n}${f.b ? ' (' + f.b + ')' : ''}|${Math.round(f.k)}/${n1(f.p)}/${n1(f.c)}/${n1(f.f)}${f.u && f.u.length ? '|' + f.u.map(u => u[0] + '=' + Math.round(u[1]) + 'g').join(',') : ''}`).join('\n');
  const T = sumE((S.days[today()] || { e: [] }).e), G = targets();
  const now = new Date();
  const system = `Eres el asistente de registro de comidas de Bocado, una app de calorías en español de España. Hoy es ${today()} y son las ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}.
Tu tarea: convertir lo que el usuario describe en alimentos con gramos y comida del día, y llamar SIEMPRE a la herramienta "registrar".
${img ? `El usuario ha enviado una FOTO de su comida. Identifica cada alimento visible y estima su peso en gramos usando referencias de tamaño (un plato llano mide unos 26 cm, uno de postre 20 cm; cubiertos, vasos, manos). Cuenta también lo que no se ve pero casi seguro lleva (aceite de cocinar o aliño de una ensalada, salsas visibles) como elementos aparte. Marca seguro=false en todo lo estimado a ojo. Si el texto del usuario da detalles (pesos, ingredientes, qué comida es), tienen prioridad sobre lo que ves. Si la foto no muestra comida, deja items vacío y dilo en "respuesta".` : ''}
Comidas posibles: desayuno, comida, merienda, cena, snacks. "Almuerzo" o "almorzar" = snacks (el usuario es de Valencia: es el de media mañana). Si no dice la comida, deduce por la hora.
Alimentos conocidos del usuario (id|nombre|kcal/prot/carb/grasa por 100 g|unidades):
${list}
Reglas: si un alimento coincide razonablemente con uno de la lista, usa su id (prefiere los primeros: son los que más usa). Si no, usa id -1 y da valores por 100 g realistas para España (tablas BEDCA/USDA o producto típico). Descompón platos compuestos solo si no existe uno equivalente; un bocadillo puede ir como pan + relleno. Convierte cantidades a gramos con las unidades de la lista o porciones típicas españolas, y marca seguro=false si has tenido que suponer la cantidad.
Si el usuario solo pregunta algo (p. ej. cuánto le queda), deja items vacío y contesta en "respuesta", breve. Hoy lleva ${Math.round(T.k)} kcal (P ${Math.round(T.p)}, C ${Math.round(T.c)}, G ${Math.round(T.f)} g) de un objetivo de ${G.k} kcal (P ${G.p}, C ${G.c}, G ${G.f}).
Macros directas y correcciones: si el usuario da macros o calorías sin decir qué comió («30 g de proteína y 50 de carbos», «P30 C50 G10», «añade 400 kcal»), NO inventes alimentos: usa "macros" con accion "sumar". Si quiere corregir lo que lleva un día («hoy en realidad llevo 140 g de proteína», «el lunes fueron 2300 kcal», «quítale 20 g de grasa a ayer»), usa "fijar" (con el nuevo total) o "restar" (con la cantidad positiva a quitar). Rellena solo los campos que diga; la app calcula el resto. La fecha nunca puede ser futura.
Totales de los últimos 7 días (fecha: kcal / P / C / G):
${Array.from({ length: 7 }, (_, i) => { const d = addD(today(), -i); const x = dayTotals(d); return d + ' (' + DOW[new Date(d + 'T12:00:00').getDay()] + '): ' + Math.round(x.k) + ' / ' + Math.round(x.p) + ' / ' + Math.round(x.c) + ' / ' + Math.round(x.f); }).join('\n')}
En "respuesta" escribe una frase corta en español; no repitas la lista de alimentos.`;
  const tool = {
    name: 'registrar', description: 'Registra los alimentos que el usuario ha comido.',
    input_schema: {
      type: 'object', required: ['items', 'dia', 'respuesta'], properties: {
        dia: { type: 'string', enum: ['hoy', 'ayer'] },
        fecha: { type: 'string', description: 'YYYY-MM-DD del día de los alimentos, si no es hoy ni ayer' },
        macros: { type: 'array', description: 'Macros escritas directamente o cambios en los totales de un día', items: { type: 'object', required: ['accion', 'fecha'], properties: {
          accion: { type: 'string', enum: ['sumar', 'restar', 'fijar'] }, fecha: { type: 'string', description: 'YYYY-MM-DD' },
          comida: { type: 'string', enum: ['desayuno', 'comida', 'merienda', 'cena', 'snacks'] },
          kcal: { type: 'number' }, prot: { type: 'number' }, carb: { type: 'number' }, grasa: { type: 'number' } } } },
        respuesta: { type: 'string' },
        items: { type: 'array', items: { type: 'object', required: ['id', 'nombre', 'gramos', 'comida', 'seguro'], properties: {
          id: { type: 'integer' }, nombre: { type: 'string' }, gramos: { type: 'number' }, cantidad: { type: 'string', description: 'cantidad como la diría el usuario, p. ej. "2 huevos"' },
          comida: { type: 'string', enum: ['desayuno', 'comida', 'merienda', 'cena', 'snacks'] }, seguro: { type: 'boolean' },
          kcal_100g: { type: 'number' }, prot_100g: { type: 'number' }, carb_100g: { type: 'number' }, grasa_100g: { type: 'number' } } } }
      }
    }
  };
  const inp = await callAI(system, tool, text, img);
  const items = [];
  for (const it of inp.items || []) {
    const g = +it.gramos; if (!(g > 0)) continue;
    let f = it.id >= 0 && cands[it.id] ? cands[it.id] : null;
    if (!f) {
      if (!(it.kcal_100g >= 0)) continue;
      const ck = checkEnergy(+it.kcal_100g, +it.prot_100g || 0, +it.carb_100g || 0, +it.grasa_100g || 0, 0, null, energyHints(it.nombre));
      f = { key: 'ia:' + norm(it.nombre).replace(/[^a-z0-9]+/g, '-'), n: it.nombre, b: '', k: ck.k, p: +it.prot_100g || 0, c: +it.carb_100g || 0, f: +it.grasa_100g || 0, u: [], src: 'ia' };
    }
    const m = MEAL[it.comida] ? it.comida : autoMeal();
    items.push({ food: snap(f), g, unit: 'g', qty: g, m, est: !it.seguro || f.src === 'ia', said: it.cantidad || '', ...(!img && askState(f.key, text) ? { st: 1, eq: !it.seguro } : {}) });
  }
  const okD = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && x <= today();
  const ops = (inp.macros || []).filter(o => ['sumar', 'restar', 'fijar'].includes(o.accion) && okD(o.fecha)).map(o => {
    const op = { act: o.accion, d: o.fecha, m: MEAL[o.comida] ? o.comida : null };
    [['kcal', 'k'], ['prot', 'p'], ['carb', 'c'], ['grasa', 'f']].forEach(([a, b]) => { if (typeof o[a] === 'number' && isFinite(o[a])) op[b] = o[a]; });
    return op;
  }).filter(op => ['k', 'p', 'c', 'f'].some(x => op[x] != null));
  return { items, missing: [], ops, date: okD(inp.fecha) ? inp.fecha : inp.dia === 'ayer' ? addD(today(), -1) : today(), reply: inp.respuesta || '' };
}
function chatPush(msg) { S.chat.push(Object.assign({ id: uid(), t: Date.now() }, msg)); if (S.chat.length > 80) S.chat.splice(0, S.chat.length - 80); save(); }
function remainingLine() { const T = sumE((S.days[today()] || { e: [] }).e), G = targets(), r = G.k - T.k; return r >= 0 ? `Te quedan ${n0(r)} kcal hoy (P ${n0(Math.max(0, G.p - T.p))} g por cubrir).` : `Hoy vas ${n0(-r)} kcal por encima del objetivo.`; }
let chatBusy = false;
// lee una foto (también HEIC en iPhone), la reduce y devuelve { data (base64 JPEG), thumb (data URI pequeño) }
async function readPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const draw = (max, q) => { const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
    return { data: draw(1280, 0.82).split(',')[1], thumb: draw(220, 0.6) };
  } finally { URL.revokeObjectURL(url); }
}
async function sendPhoto(file, hint) {
  if (!file) return;
  if (!getKey()) { toast('Para reconocer fotos hace falta activar la IA en Ajustes'); return; }
  try { const ph = await readPhoto(file); const ta = $('#chIn'); const extra = ta ? ta.value.trim() : ''; if (ta) { ta.value = ''; grow(ta); } await sendChat([hint, extra].filter(Boolean).join(' '), ph); }
  catch (e) { toast('No he podido leer la foto'); }
}
/* voz a texto (reconocimiento de voz del sistema, en español) */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, recOn = false, recBase = '';
function setMic(on) {
  recOn = on;
  const b = $('#chMic'); if (!b) return;
  b.classList.toggle('on', on); b.innerHTML = on ? IC.stop : IC.mic;
  b.setAttribute('aria-label', on ? 'Parar grabación' : 'Grabar audio');
  const ta = $('#chIn'); if (ta) ta.placeholder = on ? 'Te escucho…' : '¿Qué has comido?';
}
function toggleRec() {
  if (recOn && rec) { rec.stop(); return; }
  if (!SR) { toast('Tu iPhone no permite dictado aquí: usa el micrófono del teclado'); return; }
  const ta = $('#chIn');
  recBase = ta.value.trim() ? ta.value.trim() + ' ' : '';
  rec = new SR();
  rec.lang = 'es-ES'; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
  let finals = '';
  rec.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) finals += t + ' '; else interim += t;
    }
    const box = $('#chIn'); if (box) { box.value = (recBase + finals + interim).replace(/\s+/g, ' ').trimStart(); grow(box); }
  };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Permite el micrófono y el reconocimiento de voz en Ajustes del iPhone');
    else if (e.error === 'no-speech') toast('No te he oído. Prueba otra vez');
    else if (e.error !== 'aborted') toast('Error de dictado: ' + e.error);
  };
  rec.onend = () => { setMic(false); rec = null; const box = $('#chIn'); if (box && box.value.trim()) { box.value = box.value.trim(); grow(box); } };
  try { rec.start(); setMic(true); if (navigator.vibrate) navigator.vibrate(15); }
  catch (err) { setMic(false); toast('No se pudo empezar a grabar'); }
}
async function sendChat(text, photo) {
  text = (text || '').trim(); if ((!text && !photo) || chatBusy) return;
  if (photo && !getKey()) { toast('Para reconocer fotos hace falta activar la IA en Ajustes'); return; }
  chatPush({ role: 'u', text, thumb: photo ? photo.thumb : null });
  chatBusy = true; renderChat();
  let res = null, note = '';
  if (getKey()) {
    try { res = await aiParse(text, photo ? photo.data : null); }
    catch (e) {
      note = e.status === 401 ? 'La clave de la IA no es válida; he usado el modo básico.' : e.status ? `La IA ha dado un error (${e.message}); he usado el modo básico.` : 'Sin conexión con la IA; he usado el modo básico.';
    }
  }
  if (!res && photo) {
    chatBusy = false;
    chatPush({ role: 'b', text: note.replace('; he usado el modo básico', '') + ' No he podido analizar la foto. Prueba otra vez con conexión o descríbemelo con texto.' });
    renderChat(); return;
  }
  if (!res) {
    const mo = parseMacroMsg(text);
    if (mo && mo.err) res = { items: [], missing: [], reply: 'No entiendo esa fecha (o es futura). Prueba con «ayer», «el lunes» o «5 de diciembre».' };
    else if (mo) res = { items: [], missing: [], ops: [mo], date: mo.d };
    else if (/(cuant|queda|llevo|me falta)/.test(norm(text)) && !/\d/.test(text)) res = { items: [], missing: [], reply: remainingLine() };
    else res = localParse(text);
  }
  chatBusy = false;
  res.ops = res.ops || [];
  if (!res.items.length && !res.missing.length && !res.ops.length) {
    chatPush({ role: 'b', text: (note ? note + ' ' : '') + (res.reply || (getKey() ? 'No he encontrado alimentos en tu mensaje. ' + remainingLine() : 'No he reconocido ningún alimento. Prueba con algo como «2 huevos y 80 g de avena de desayuno», o activa la IA en Ajustes para descripciones libres.')) });
  } else {
    chatPush({ role: 'b', text: [note, res.reply].filter(Boolean).join(' '), prop: { items: res.items, missing: res.missing, ops: res.ops, date: res.date, status: 'pending' } });
  }
  renderChat();
}
function opHTML(op, live) {
  const L = { p: ['Proteína', 'g'], c: ['Carbohidratos', 'g'], f: ['Grasa', 'g'], k: ['Calorías', 'kcal'] };
  const sgn = x => (x > 0 ? '+' : x < 0 ? '−' : '±') + n1(Math.abs(x));
  const D = opDelta(op), T = dayTotals(op.d), explicitK = op.k != null;
  const title = op.act === 'sumar' ? 'Añadir macros' + (op.m && MEAL[op.m] ? ' a ' + MEAL[op.m] : '') : op.act === 'restar' ? 'Restar' : 'Corregir el total';
  let rows = ['p', 'c', 'f', 'k'].filter(x => op[x] != null || (x === 'k' && Math.abs(D.k) >= 0.5)).map(x => {
    const [l, u] = L[x];
    if (op.act === 'fijar' && op[x] != null) return `<tr><td>${l}</td><td>${n1(T[x])} → <b>${n1(op[x])}</b> ${u} <span class="sub">(${sgn(D[x])})</span></td></tr>`;
    return `<tr><td>${l}${x === 'k' && !explicitK ? ' <span class="sub">(por macros)</span>' : ''}</td><td><b>${sgn(D[x])}</b> ${u}</td></tr>`;
  }).join('');
  return `<div class="opb"><div class="nm"><span class="mtag">${esc(op.d === today() ? 'Hoy' : dLabel(op.d))}</span> ${title}</div><table class="tbl">${rows}</table>${live && op.act === 'fijar' && !explicitK && op.p == null && op.c == null && op.f == null ? '' : ''}</div>`;
}
function propCard(msg) {
  const P = msg.prop, live = P.status === 'pending';
  const T = sumE(P.items.map(it => ({ g: it.g, k: it.food.k, p: it.food.p, c: it.food.c, f: it.food.f })));
  let h = `<div class="prop${live ? '' : ' done'}"><div class="prop-h">${P.items.length || (P.missing || []).length ? (P.date === today() ? 'Hoy' : esc(dLabel(P.date))) + ' · ' : ''}${P.status === 'added' ? 'aplicado' : P.status === 'discarded' ? 'descartado' : 'revisa y confirma'}</div>`;
  h += P.items.map((it, i) => `<button class="it pi" data-pm="${esc(msg.id)}" data-pi="${i}"${live ? '' : ' disabled'}><div class="grow"><div class="nm">${esc(it.food.n)}</div><div class="sub"><span class="mtag">${MEAL[it.m]}</span> ${it.unit !== 'g' ? n1(it.qty) + ' ' + esc(it.unit) + ' · ' : ''}${n0(it.g)} g ${srcBadge(it.food)}${it.est && live ? ' <span class="badge warn">revisa</span>' : ''}</div></div><div class="kc"><b>${n0(it.g * it.food.k / 100)}</b><span class="sub">kcal</span></div></button>${live && it.st && TWINS.has(it.food.key) ? `<div class="pst"><span class="sub">¿Cómo lo pesaste?</span><div class="seg sm">${stateSeg(it.food.key, `data-pm="${esc(msg.id)}" data-si="${i}"`)}</div></div>` : ''}`).join('');
  h += (P.missing || []).map((t, i) => `<div class="it pi"><div class="grow"><div class="nm">«${esc(t)}»</div><div class="sub">No lo encuentro en tus alimentos</div></div>${live ? `<button class="lnk b" data-ps="${esc(msg.id)}" data-mi="${i}">Buscar</button>` : ''}</div>`).join('');
  if (P.items.length) h += `<div class="prop-t"><b>${n0(T.k)} kcal</b><span class="sub">P ${n0(T.p)} · C ${n0(T.c)} · G ${n0(T.f)} g</span></div>`;
  const ops = P.ops || [];
  h += ops.map(op => opHTML(op, live)).join('');
  const nAct = P.items.length + ops.length;
  if (live) h += `<div class="prop-a"><button class="btn sec" data-pd="${esc(msg.id)}">Descartar</button><button class="btn" data-pa="${esc(msg.id)}"${nAct ? '' : ' disabled'}>${P.items.length ? 'Añadir' + (nAct > 1 ? ' todo' : '') : 'Aplicar'}</button></div>${P.items.length ? '<p class="sub" style="margin:8px 2px 0">Toca un alimento para cambiar la cantidad, el alimento o la comida.</p>' : ''}`;
  return h + '</div>';
}
function renderChat() {
  const v = $('#v-chat');
  let h = `<div class="ch-top"><h1>Chat</h1>${S.chat.length ? '<button class="lnk" id="chClear">Borrar</button>' : ''}</div><div class="msgs">`;
  if (!S.chat.length) h += `<div class="msg b"><div class="bub">Cuéntame qué has comido y lo apunto. Por ejemplo:<br>«2 huevos y 80 g de avena de desayuno»<br>«150 g de pechuga a la plancha con 200 g de arroz cocido en la comida»<br>«ayer cené un yogur y un plátano»<br>«30 g de proteína y 50 de carbos en la cena»<br>«hoy en realidad llevo 140 g de proteína»<br><br>${getKey() ? 'La IA está activada: puedes describirlo como quieras.' : 'Ahora entiendo frases sencillas con tus alimentos. Si activas la IA en Ajustes, entenderé cualquier descripción.'} Pulsa el botón del micrófono para decírmelo hablando, o el de la cámara para mandarme una foto del plato (necesita la IA activada).</div></div>`;
  S.chat.forEach(m => {
    if (m.role === 'u') h += `<div class="msg u">${m.thumb && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.thumb) ? `<img class="cthumb" src="${m.thumb}" alt="Foto de la comida">` : ''}${m.text ? `<div class="bub">${esc(m.text)}</div>` : ''}</div>`;
    else h += `<div class="msg b">${m.text ? `<div class="bub">${esc(m.text)}</div>` : ''}${m.prop ? propCard(m) : ''}</div>`;
  });
  if (chatBusy) h += '<div class="msg b"><div class="bub typing"><i></i><i></i><i></i></div></div>';
  h += `</div><form class="composer" id="chForm"><label class="mic cam" aria-label="Foto de la comida">${IC.camera}<input type="file" accept="image/*" id="chPhoto" hidden></label><button type="button" class="mic${recOn ? ' on' : ''}" id="chMic" aria-label="${recOn ? 'Parar grabación' : 'Grabar audio'}">${recOn ? IC.stop : IC.mic}</button><textarea id="chIn" rows="1" placeholder="${recOn ? 'Te escucho…' : '¿Qué has comido?'}" enterkeyhint="send" aria-label="Describe tu comida"></textarea><button class="send" aria-label="Enviar">${IC.send}</button></form>`;
  const prev = $('#chIn', v), draft = prev ? prev.value : '', had = prev && document.activeElement === prev;
  v.innerHTML = h;
  const ta = $('#chIn', v); ta.value = draft; grow(ta); if (had) ta.focus();
  if (view === 'chat') requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight));
}
function grow(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; }
function propItemMenu(msg, i) {
  const P = msg.prop, it = P.items[i];
  actions(it.food.n, [
    ['Cambiar cantidad', () => openQty({ food: getFood(it.food.key) || it.food, mode: 'pick', init: { unit: it.unit, qty: it.qty, g: it.g }, onDone: r => { if (r.food.key !== it.food.key) it.food = snap(r.food); delete it.st; Object.assign(it, { g: r.g, unit: r.unit || 'g', qty: r.qty != null ? r.qty : r.g, est: false }); save(); renderChat(); } })],
    ['Cambiar alimento', () => openPicker({ mode: 'pick', onPick: r => { delete it.st; Object.assign(it, { food: snap(r.food), g: r.g, unit: r.unit || 'g', qty: r.qty != null ? r.qty : r.g, est: false }); save(); renderChat(); } })],
    ['Cambiar comida (' + MEAL[it.m] + ')', () => actions('Mover a', MEALS.map(([k, l]) => [l, () => { it.m = k; save(); renderChat(); }]))],
    ['Quitar', () => { P.items.splice(i, 1); save(); renderChat(); }, true]
  ]);
}
function bindChat() {
  const v = $('#v-chat');
  v.addEventListener('submit', e => { e.preventDefault(); if (recOn && rec) rec.stop(); const ta = $('#chIn', v); const t = ta.value; ta.value = ''; grow(ta); sendChat(t); });
  v.addEventListener('input', e => { if (e.target.id === 'chIn') grow(e.target); });
  v.addEventListener('change', e => { if (e.target.id === 'chPhoto') { const f = e.target.files[0]; e.target.value = ''; sendPhoto(f); } });
  v.addEventListener('keydown', e => { if (e.target.id === 'chIn' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); v.querySelector('#chForm').requestSubmit(); } });
  v.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const find = id => S.chat.find(m => m.id === id);
    if (b.id === 'chMic') { toggleRec(); return; }
    if (b.id === 'chClear') { if (await ask('Borrar chat', 'Se borra la conversación. Lo que ya añadiste al diario se mantiene.', 'Borrar', true)) { S.chat = []; save(); renderChat(); } }
    else if (b.dataset.pa) {
      const m = find(b.dataset.pa); if (!m || m.prop.status !== 'pending') return;
      const ops = m.prop.ops || [];
      const opDays = [...new Set(ops.filter(op => applyOp(op)).map(op => op.d))];
      m.prop.items.forEach(it => addEntry(m.prop.date, it.m, getFood(it.food.key) && it.food.src !== 'ia' ? Object.assign({}, getFood(it.food.key), { k: it.food.k, p: it.food.p, c: it.food.c, f: it.food.f }) : it.food, it.g, it.unit, it.qty));
      m.prop.status = 'added';
      const k = m.prop.items.reduce((s, it) => s + it.g * it.food.k / 100, 0);
      const parts = [];
      if (m.prop.items.length) parts.push(`Añadido: ${n0(k)} kcal${m.prop.date !== today() ? ' (' + dLabel(m.prop.date).toLowerCase() + ')' : ''}.`);
      opDays.forEach(d => { const T = dayTotals(d); parts.push(`${d === today() ? 'Hoy' : dLabel(d)} queda en ${n0(T.k)} kcal · P ${n0(T.p)} · C ${n0(T.c)} · G ${n0(T.f)} g.`); });
      if (ops.length && !opDays.length) parts.push('No había nada que cambiar.');
      if (m.prop.items.length || opDays.includes(today())) parts.push(remainingLine());
      save(); chatPush({ role: 'b', text: parts.join(' ') });
      renderChat();
    }
    else if (b.dataset.pd) { const m = find(b.dataset.pd); if (m) { m.prop.status = 'discarded'; save(); renderChat(); } }
    else if (b.dataset.si != null) {
      const m = find(b.dataset.pm), it = m && m.prop.status === 'pending' && m.prop.items[+b.dataset.si], f = liveFood(getFood(b.dataset.st));
      if (it && f) { const y = window.scrollY; it.food = snap(f); it.est = !!it.eq; save(); renderChat(); requestAnimationFrame(() => window.scrollTo(0, y)); }
    }
    else if (b.dataset.pi != null) { const m = find(b.dataset.pm); if (m && m.prop.status === 'pending') propItemMenu(m, +b.dataset.pi); }
    else if (b.dataset.ps) {
      const m = find(b.dataset.ps), i = +b.dataset.mi; if (!m) return;
      const meal = m.prop.items[0] ? m.prop.items[0].m : (m.prop.meal || autoMeal());
      openPicker({ mode: 'pick', onPick: r => { m.prop.missing.splice(i, 1); m.prop.items.push({ food: snap(r.food), g: r.g, unit: r.unit || 'g', qty: r.qty != null ? r.qty : r.g, m: meal, est: false }); save(); renderChat(); } });
    }
  });
}

/* ---------- BUZÓN: lo que Claude apunta desde la conversación ---------- */
// inbox.json vive junto a la app (mismo sitio de GitHub Pages). Cada elemento tiene un id único y se importa una sola vez.
let inboxBusy = false;
const INBOXPW = 'bocado.inboxpw';
const getInboxPw = () => { try { return localStorage.getItem(INBOXPW) || ''; } catch (e) { return ''; } };
// Estado de la última comprobación: '' | nopw | badpw | net | ok. Si falta la contraseña o falla, se ve siempre en el Diario.
let inboxState = '';
const INBOXMSG = { badpw: 'No abre el buzón: quítala y vuelve a ponerla.', net: 'La última comprobación falló por la conexión.', ok: 'Buzón al día.' };
function setInbox(st) { if (inboxState === st) return; inboxState = st; if (!$('.sheet')) render(); }
function inboxCard() {
  if (inboxState !== 'nopw' && inboxState !== 'badpw') return '';
  return `<div class="card"><h3>${inboxState === 'nopw' ? 'Falta la contraseña del buzón' : 'La contraseña del buzón no es correcta'}</h3><p class="mut" style="margin:6px 0 12px;font-size:15px">Sin ella no puedo mostrarte lo que Claude te ha apuntado. Solo hay que ponerla una vez.</p><div class="srch" style="margin:0"><input id="ibPwD" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Contraseña del buzón" aria-label="Contraseña del buzón"><button class="btn sml" id="ibSaveD">Guardar</button></div></div>`;
}
function saveInboxPw(inp) {
  const pw = inp.value.replace(/\s+/g, '').toLowerCase();
  if (pw.length < 8) { toast('La contraseña es demasiado corta'); return; }
  try { localStorage.setItem(INBOXPW, pw); } catch (err) { toast('No se pudo guardar'); return; }
  inp.blur(); toast('Comprobando la contraseña…'); inboxState = ''; render(); pullInbox(true);
}
const b64d = s2 => Uint8Array.from(atob(s2), ch => ch.charCodeAt(0));
// AES-256-GCM con clave derivada por PBKDF2-SHA256 (iteraciones en enc.it)
async function decryptInbox(enc, pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64d(enc.salt), iterations: enc.it || 210000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(enc.iv) }, key, b64d(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function pullInbox(manual) {
  if (inboxBusy) return;
  if (!navigator.onLine) { if (manual) toast('Sin conexión: inténtalo cuando tengas internet'); return; }
  inboxBusy = true;
  try {
    const r = await fetch('inbox.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('http ' + r.status);
    let j = await r.json();
    if (j && j.enc) {
      const pw = getInboxPw();
      if (!pw) { setInbox('nopw'); return; }
      try { j = await decryptInbox(j.enc, pw); }
      catch (err) { setInbox('badpw'); if (manual) toast('Esa contraseña no abre el buzón'); return; }
    }
    setInbox('ok');
    const done = new Set(S.inboxDone || []);
    const added = [];
    for (const it of (j && j.items) || []) {
      if (!it || !it.id || done.has(it.id)) continue;
      done.add(it.id);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(it.d || '') || it.d > today()) continue;
      if (it.type === 'op') {
        const op = { act: it.act, d: it.d, m: it.m || null };
        ['k', 'p', 'c', 'f'].forEach(x => { if (typeof it[x] === 'number') op[x] = it[x]; });
        if (['sumar', 'restar', 'fijar'].includes(op.act) && applyOp(op)) added.push({ d: it.d, t: (op.act === 'fijar' ? 'corrección' : op.act === 'restar' ? 'resta' : 'macros') });
        continue;
      }
      const g = +it.g, k = +it.k;
      if (!(g > 0) || !(k >= 0) || !it.n) continue;
      const food = { key: 'cl:' + norm(it.n).replace(/[^a-z0-9]+/g, '-'), n: String(it.n), b: String(it.b || ''), k, p: +it.p || 0, c: +it.c || 0, f: +it.f || 0, u: [], src: 'claude' };
      const unit = it.unit && it.qty > 0 ? String(it.unit) : 'g', qty = unit === 'g' ? g : +it.qty;
      if (unit !== 'g') food.u = [[unit, g / qty]];
      addEntry(it.d, MEAL[it.m] && it.m !== 'ajuste' ? it.m : 'snacks', food, g, unit, qty);
      added.push({ d: it.d, t: food.n, k: g * k / 100 });
    }
    S.inboxDone = [...done].slice(-800);
    save();
    if (added.length) {
      const kc = added.reduce((s2, a) => s2 + (a.k || 0), 0);
      chatPush({ role: 'b', text: `Claude ha apuntado desde la conversación: ${added.map(a => a.t).join(', ')}${kc ? ' (' + n0(kc) + ' kcal)' : ''}. ${remainingLine()}` });
      if (!$('.sheet')) render();
      toast(`Claude ha añadido ${added.length} ${added.length === 1 ? 'registro' : 'registros'}`);
    } else if (manual) toast('El buzón está al día: no hay nada nuevo');
  } catch (e) { if (inboxState !== 'nopw' && inboxState !== 'badpw') setInbox('net'); if (manual) toast('No he podido leer el buzón. Inténtalo otra vez'); }
  finally { inboxBusy = false; }
}

/* ---------- arranque ---------- */
load();
repairStored();
bindDiary(); bindChat(); bindMeals(); bindProgress(); bindSettings();
$$('.tabbar button').forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
let lastToday = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden) pullInbox(); if (document.hidden || today() === lastToday) return; if (curDay === lastToday) curDay = today(); lastToday = today(); if (!$('.sheet')) render(); });
render();
pullInbox();
window.addEventListener('online', () => { pullInbox(); recheckFixed(); });
recheckFixed();
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* nada */ }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
