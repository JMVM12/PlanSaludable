'use strict';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('es-MX');
const money = (n) => '$' + Math.round(n).toLocaleString('es-MX');
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const dayIdx = (dt) => (dt.getDay() + 6) % 7; // 0 = lunes
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const WATER_GOAL = 8;

const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem('dieta:' + k)) ?? def; } catch { return def; } },
  set(k, v) { localStorage.setItem('dieta:' + k, JSON.stringify(v)); },
};

/* ---------- calorías ---------- */
const kcalOf = (c) => c.reduce((s, [id, q]) => s + ING[id].kcal * q, 0);
const dishKcal = (dish) => dish.items.reduce((s, it) => s + kcalOf(it.c), 0);
const slotKcal = (dayI, slot) => PLAN[dayI][slot].reduce((s, d) => s + dishKcal(d), 0);
const round5 = (n) => Math.round(n / 5) * 5;

// Autoprueba de datos: cada ingrediente del plan existe en el catálogo.
for (const day of PLAN) for (const s of SLOTS) for (const dish of day[s.id]) {
  console.assert(RECIPES[dish.recipe], 'Receta faltante', dish.recipe);
  for (const it of dish.items) for (const [id] of it.c) console.assert(ING[id], 'Ingrediente faltante', id);
}

/* ---------- estado ---------- */
const today = new Date();
today.setHours(0, 0, 0, 0);
let viewDate = new Date(today);
let log = store.get('log', {});
let priceOverrides = store.get('prices', {});
let shopChecks = store.get('shop', {});
let storeMode = store.get('storeMode', 'best');
const openMeals = new Set();

const entry = (key) => (log[key] ||= { done: {}, water: 0, extras: [] });
const saveLog = () => store.set('log', log);

/* ---------- Mi día ---------- */
function renderWeek() {
  const monday = new Date(viewDate);
  monday.setDate(viewDate.getDate() - dayIdx(viewDate));
  const labels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  $('#week').innerHTML = labels.map((l, k) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + k);
    const key = iso(dt);
    const e = log[key];
    const n = e ? SLOTS.filter((s) => e.done[s.id]).length : 0;
    const dot = n === SLOTS.length ? 'full' : n ? 'half' : '';
    const cur = key === iso(viewDate) ? ' aria-current="date"' : '';
    const td = key === iso(today) ? ' today' : '';
    return `<button class="wd${td}" data-date="${key}"${cur} aria-label="${DAYS[k]} ${dt.getDate()}${n ? `, ${n} de 5 comidas` : ''}">
      ${l}<b class="num">${dt.getDate()}</b><span class="dot ${dot}"></span></button>`;
  }).join('');
}

function renderDay() {
  const key = iso(viewDate);
  const di = dayIdx(viewDate);
  const e = log[key] || { done: {}, water: 0, extras: [] };
  const isToday = key === iso(today);

  $('#t-dia').textContent = `${DAYS[di]} ${viewDate.getDate()} de ${MONTHS[viewDate.getMonth()]}`;
  const next = SLOTS.find((s) => !e.done[s.id]);
  $('#dia-sub').textContent = !isToday
    ? (viewDate < today ? 'Revisando un día anterior' : 'Así viene tu plan este día')
    : next ? `Sigue: ${next.name.toLowerCase()} a las ${next.time}` : 'Cumpliste todas tus comidas de hoy';

  // medidor
  const kcals = SLOTS.map((s) => slotKcal(di, s.id));
  const goal = kcals.reduce((a, b) => a + b, 0);
  const extra = e.extras.reduce((s, x) => s + x.k, 0);
  const eaten = SLOTS.reduce((s, sl, k) => s + (e.done[sl.id] ? kcals[k] : 0), 0) + extra;
  $('#meter-text').innerHTML = `<strong class="num">${fmt(round5(eaten))}</strong> de ${fmt(round5(goal))} kcal del plan`;
  const meter = $('#meter');
  const segs = SLOTS.map((s, k) => ({ id: s.id, w: kcals[k], on: !!e.done[s.id] }));
  if (meter.children.length !== segs.length + (extra ? 1 : 0)) {
    meter.innerHTML = segs.map((s) => `<span class="seg-k" data-s="${s.id}"></span>`).join('') + (extra ? '<span class="seg-k extra"></span>' : '');
  }
  segs.forEach((s) => {
    const el = meter.querySelector(`[data-s="${s.id}"]`);
    el.style.flex = s.w;
    el.classList.toggle('on', s.on);
  });
  if (extra) meter.querySelector('.extra').style.flex = extra;
  const left = goal - eaten;
  $('#meter-legend').innerHTML = left >= 0
    ? `<span>Te faltan ${fmt(round5(left))} kcal</span><span>${SLOTS.filter((s) => e.done[s.id]).length} de 5 comidas</span>`
    : `<span class="warn">Te pasaste ${fmt(round5(-left))} kcal</span><span>${SLOTS.filter((s) => e.done[s.id]).length} de 5 comidas</span>`;

  // comidas
  $('#meals').innerHTML = SLOTS.map((s, k) => {
    const dishes = PLAN[di][s.id];
    const done = !!e.done[s.id];
    const open = openMeals.has(s.id);
    return `<li class="meal${done ? ' done' : ''}${open ? ' open' : ''}" data-slot="${s.id}">
      <div class="meal-row">
        <button class="meal-open" aria-expanded="${open}" aria-controls="mb-${s.id}">
          <span class="meal-time"><span class="num">${s.time}</span><span>${s.name}</span><span class="num">· ${fmt(round5(kcals[k]))} kcal</span></span>
          <span class="meal-name">${esc(dishes.map((d) => d.title).join(' + '))}</span>
        </button>
        <button class="check" aria-pressed="${done}" aria-label="Ya comí: ${esc(s.name.toLowerCase())} de las ${s.time}">${icon('check')}</button>
      </div>
      <div class="meal-body" id="mb-${s.id}"><div>${dishes.map((d) => `
        <div class="dish">
          ${dishes.length > 1 ? `<div class="dish-head"><h3>${esc(d.title)}</h3><span class="num">${fmt(round5(dishKcal(d)))} kcal</span></div>` : ''}
          <ul class="ing">${d.items.map((it) => `<li><span>${esc(it.t)}</span><span class="num">${kcalOf(it.c) >= 1 ? fmt(kcalOf(it.c)) + ' kcal' : ''}</span></li>`).join('')}</ul>
          ${d.recipe !== 'snack' ? `<button class="link-btn" data-recipe="${d.recipe}" data-day="${di}">${icon('book')}Cómo prepararlo</button>` : ''}
        </div>`).join('')}</div></div>
    </li>`;
  }).join('');

  // agua
  $('#agua-count').textContent = `${e.water} de ${WATER_GOAL} vasos`;
  $('#water').innerHTML = Array.from({ length: WATER_GOAL }, (_, k) =>
    `<button class="glass" data-w="${k + 1}" aria-pressed="${k < e.water}" aria-label="${k + 1} ${k ? 'vasos' : 'vaso'}">${icon('drop')}</button>`).join('');

  // extras
  $('#extra-total').textContent = extra ? `+${fmt(extra)} kcal` : '';
  $('#extras').innerHTML = e.extras.map((x, k) =>
    `<li><span>${esc(x.n)}</span><span class="num">${fmt(x.k)} kcal</span><button class="icon-btn" data-del="${k}" aria-label="Quitar ${esc(x.n)}">${icon('x')}</button></li>`).join('');
}

const QUICK = [['Refresco 355 ml', 140], ['Pan dulce (concha)', 220], ['Taco de pastor', 150], ['Cerveza', 150], ['Café con azúcar', 40], ['Tortilla extra', 60]];
$('#quick-extra').innerHTML = QUICK.map(([n, k]) => `<button class="chip" type="button" data-n="${esc(n)}" data-k="${k}">${esc(n)} · ${k}</button>`).join('');

function refreshDay() { renderWeek(); renderDay(); }

$('#week').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-date]');
  if (!b) return;
  const [y, m, dd] = b.dataset.date.split('-').map(Number);
  viewDate = new Date(y, m - 1, dd);
  openMeals.clear();
  refreshDay();
});

$('#meals').addEventListener('click', (ev) => {
  const li = ev.target.closest('.meal');
  if (!li) return;
  const slot = li.dataset.slot;
  if (ev.target.closest('.check')) {
    const e = entry(iso(viewDate));
    e.done[slot] = !e.done[slot];
    saveLog();
    refreshDay();
    $(`.meal[data-slot="${slot}"] .check`).classList.add('pop');
    if (navigator.vibrate && e.done[slot]) navigator.vibrate(8);
  } else if (ev.target.closest('.meal-open')) {
    openMeals.has(slot) ? openMeals.delete(slot) : openMeals.add(slot);
    li.classList.toggle('open');
    ev.target.closest('.meal-open').setAttribute('aria-expanded', openMeals.has(slot));
  } else if (ev.target.closest('[data-recipe]')) {
    const b = ev.target.closest('[data-recipe]');
    openRecipe(b.dataset.recipe, +b.dataset.day);
  }
});

$('#water').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-w]');
  if (!b) return;
  const e = entry(iso(viewDate));
  const n = +b.dataset.w;
  e.water = e.water === n ? n - 1 : n; // tocar el último vaso lo quita
  saveLog();
  renderDay();
});

function addExtra(n, k) {
  entry(iso(viewDate)).extras.push({ n, k });
  saveLog();
  refreshDay();
}
$('#extra-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const n = f.n.value.trim();
  const k = Math.round(+f.k.value);
  if (!n || !(k >= 0 && k <= 3000)) return;
  addExtra(n, k);
  f.reset();
  f.n.focus();
});
$('#quick-extra').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-n]');
  if (b) addExtra(b.dataset.n, +b.dataset.k);
});
$('#extras').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-del]');
  if (!b) return;
  entry(iso(viewDate)).extras.splice(+b.dataset.del, 1);
  saveLog();
  refreshDay();
});

/* ---------- Súper ---------- */
const priceOf = (id, si) => {
  const o = priceOverrides[id];
  return o && o[si] !== undefined ? o[si] : ING[id].prices[si];
};

function weeklyNeeds() {
  const need = {};
  for (const day of PLAN) for (const s of SLOTS) for (const dish of day[s.id]) for (const it of dish.items) {
    for (const [id, q] of it.c) need[id] = (need[id] || 0) + q;
  }
  return Object.entries(need).map(([id, q]) => {
    const g = ING[id];
    // Lo que se vende por kilo se cobra por el peso que usas; lo empacado, por paquete completo.
    const byKg = g.pack.startsWith('kg');
    const packs = g.pantry ? 1 : byKg ? q / g.perPack : Math.ceil(q / g.perPack - 1e-9);
    const prices = STORES.map((_, si) => priceOf(id, si));
    const avail = prices.map((p, si) => (p == null ? null : { si, cost: p * packs })).filter(Boolean);
    const best = avail.reduce((a, b) => (b.cost < a.cost ? b : a), avail[0]);
    return { id, g, q, packs, prices, best, byKg };
  });
}

function renderShop() {
  const needs = weeklyNeeds();
  const modes = [{ id: 'best', name: 'Lo más barato' }, ...STORES];
  $('#store-seg').innerHTML = modes.map((m) =>
    `<button role="radio" aria-checked="${storeMode === m.id}" data-mode="${m.id}">${esc(m.name)}</button>`).join('');

  const si = STORES.findIndex((s) => s.id === storeMode);
  const costIn = (n) => (si < 0 ? n.best?.cost : n.prices[si] == null ? null : n.prices[si] * n.packs);
  const pending = needs.filter((n) => !shopChecks[n.id]);
  const total = pending.reduce((s, n) => s + (costIn(n) ?? 0), 0);
  const missing = needs.filter((n) => costIn(n) == null).length;

  // totales por tienda (todo el súper)
  const storeTotals = STORES.map((s, k) => ({
    name: s.name,
    total: needs.reduce((a, n) => a + (n.prices[k] ?? 0) * n.packs, 0),
    missing: needs.filter((n) => n.prices[k] == null).length,
  }));
  const bestTotal = needs.reduce((a, n) => a + (n.best?.cost ?? 0), 0);
  const fullStores = storeTotals.filter((s) => !s.missing);
  const cheapestFull = fullStores.reduce((a, b) => (b.total < a.total ? b : a), fullStores[0]);

  $('#total-label').textContent = si < 0
    ? (pending.length < needs.length ? 'Te falta comprar, combinando tiendas' : 'Tu súper combinando tiendas')
    : `${pending.length < needs.length ? 'Te falta comprar' : 'Tu súper'} en ${STORES[si].name}`;
  $('#total-num').textContent = money(total);
  $('#total-note').innerHTML = si < 0
    ? (cheapestFull ? `Ahorras <b>${money(cheapestFull.total - bestTotal)}</b> contra comprar todo en ${esc(cheapestFull.name)}.` : '')
    : missing ? `${missing} ${missing > 1 ? 'productos no se consiguen' : 'producto no se consigue'} aquí; búscalos en otra tienda.` : `${pending.length} de ${needs.length} productos por comprar.`;

  const max = Math.max(...storeTotals.map((s) => s.total));
  // Las tiendas a las que les faltan productos van al final: su total no es comparable.
  const ranked = [{ name: 'Combinando tiendas', total: bestTotal, missing: 0 }, ...storeTotals]
    .sort((a, b) => (a.missing > 0) - (b.missing > 0) || a.total - b.total);
  $('#rank').innerHTML = ranked.map((s, k) => `<li class="${k === 0 ? 'best' : ''}">
    <span>${esc(s.name)}</span><span class="num">${money(s.total)}</span>
    <span class="bar"><i style="width:${(s.total / max) * 100}%"></i></span>
    ${s.missing ? `<small>Solo frescos: no incluye ${s.missing} productos empacados</small>` : ''}</li>`).join('');

  const byCat = {};
  for (const n of needs) (byCat[n.g.cat] ||= []).push(n);
  $('#shop').innerHTML = Object.keys(CATS).filter((c) => byCat[c]).map((c) => {
    const list = byCat[c].sort((a, b) => a.g.name.localeCompare(b.g.name, 'es'));
    const sub = list.filter((n) => !shopChecks[n.id]).reduce((s, n) => s + (costIn(n) ?? 0), 0);
    return `<section class="cat"><h2>${CATS[c]}<span class="num">${money(sub)}</span></h2><ul class="items">${list.map((n) => {
      const got = !!shopChecks[n.id];
      const cost = costIn(n);
      const where = si < 0 ? STORES[n.best.si].name : cost == null ? 'No lo venden aquí' : n.best.si === si ? 'El más barato' : `Más barato en ${STORES[n.best.si].name}`;
      const cls = si < 0 ? '' : cost == null ? 'na' : n.best.si === si ? 'cheap' : '';
      const qty = n.g.pantry ? n.g.pack
        : n.byKg ? (n.g.unit === 'g' ? `≈ ${fmt(n.q)} g` : `≈ ${n.packs.toFixed(n.packs < 1 ? 2 : 1)} kg · ${Math.ceil(n.q)} ${n.g.unit}`)
        : `${n.packs} × ${n.g.pack}`;
      return `<li class="item${got ? ' got' : ''}">
        <button class="box" role="checkbox" aria-checked="${got}" data-got="${n.id}" aria-label="Ya compré ${esc(n.g.name)}">${icon('check')}</button>
        <div class="item-txt"><b>${esc(n.g.name)}</b><span>${esc(qty)}</span><small class="${cls}">${esc(where)}</small></div>
        <button class="price" data-price="${n.id}" aria-label="Editar precios de ${esc(n.g.name)}">
          <b class="num">${cost == null ? '—' : money(cost)}</b>${icon('tag')}</button>
      </li>`;
    }).join('')}</ul></section>`;
  }).join('');
}

$('#store-seg').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-mode]');
  if (!b) return;
  storeMode = b.dataset.mode;
  store.set('storeMode', storeMode);
  renderShop();
});
$('#shop').addEventListener('click', (ev) => {
  const g = ev.target.closest('[data-got]');
  if (g) {
    shopChecks[g.dataset.got] = !shopChecks[g.dataset.got];
    store.set('shop', shopChecks);
    renderShop();
    return;
  }
  const p = ev.target.closest('[data-price]');
  if (p) openPrices(p.dataset.price);
});
$('#shop-reset').addEventListener('click', () => {
  shopChecks = {};
  store.set('shop', shopChecks);
  renderShop();
});

/* ---------- hoja inferior ---------- */
const sheet = $('#sheet');
function openSheet(html) {
  $('#sheet-body').innerHTML = html;
  sheet.showModal();
  sheet.querySelector('.sheet-inner').scrollTop = 0;
}
sheet.addEventListener('click', (ev) => {
  if (ev.target === sheet || ev.target.closest('.sheet-close')) sheet.close();
});

function openPrices(id) {
  const g = ING[id];
  openSheet(`<h2>${esc(g.name)}</h2>
    <p class="meta"><span>Precio por ${esc(g.pack)}</span></p>
    <form id="price-form" class="prices">
      ${STORES.map((s, k) => `<label class="field"><span>${esc(s.name)}</span>
        <input class="num" name="p${k}" type="number" inputmode="decimal" min="0" step="0.5" value="${priceOf(id, k) ?? ''}" placeholder="No lo venden"></label>`).join('')}
      <div class="sheet-actions">
        <button class="btn">Guardar precios</button>
        <button class="btn ghost" type="button" id="price-reset">Volver a los de referencia</button>
      </div>
    </form>`);
  $('#price-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    priceOverrides[id] = STORES.map((_, k) => {
      const v = ev.target['p' + k].value;
      return v === '' ? null : Math.max(0, +v);
    });
    store.set('prices', priceOverrides);
    sheet.close();
    renderShop();
  });
  $('#price-reset').addEventListener('click', () => {
    delete priceOverrides[id];
    store.set('prices', priceOverrides);
    sheet.close();
    renderShop();
  });
}

function openRecipe(rid, dayI) {
  const r = RECIPES[rid];
  // ingredientes: los de ese día, o del primer día en que aparece
  let dish, days = [];
  PLAN.forEach((day, k) => SLOTS.forEach((s) => day[s.id].forEach((d) => {
    if (d.recipe !== rid) return;
    if (!days.includes(DAYS[k])) days.push(DAYS[k]);
    if (!dish || k === dayI) dish = d;
  })));
  openSheet(`<h2>${esc(dish.title)}</h2>
    <p class="meta"><span>${icon('clock')} ${r.min} min</span><span class="num">${fmt(round5(dishKcal(dish)))} kcal</span><span>${esc(days.join(', '))}</span></p>
    <h3>Ingredientes</h3>
    <ul class="ing">${dish.items.map((it) => `<li><span>${esc(it.t)}</span><span class="num">${kcalOf(it.c) >= 1 ? fmt(kcalOf(it.c)) + ' kcal' : ''}</span></li>`).join('')}</ul>
    <h3>Preparación</h3>
    <ol class="steps">${r.steps.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}</ol>`);
}

/* ---------- Recetas ---------- */
const recipeList = Object.entries(RECIPES).filter(([id]) => id !== 'snack').map(([id, r]) => {
  const days = [];
  PLAN.forEach((day, k) => SLOTS.forEach((s) => day[s.id].forEach((d) => {
    if (d.recipe === id && !days.includes(DAYS[k].slice(0, 3))) days.push(DAYS[k].slice(0, 3));
  })));
  return { id, ...r, days };
});
const norm = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
function renderRecipes() {
  const q = norm($('#search').value.trim());
  const list = recipeList.filter((r) => norm(r.name).includes(q));
  $('#recipes').innerHTML = list.map((r) => `<li><button class="recipe-btn" data-recipe="${r.id}">
    <div><b>${esc(r.name)}</b><span>${esc(r.days.join(' · '))}</span></div>
    <span class="min">${icon('clock')}<span class="num">${r.min} min</span></span></button></li>`).join('');
  $('#recipes-empty').hidden = list.length > 0;
}
$('#search').addEventListener('input', renderRecipes);
$('#recipes').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-recipe]');
  if (b) openRecipe(b.dataset.recipe, dayIdx(today));
});

/* ---------- pestañas ---------- */
const renders = { dia: refreshDay, super: renderShop, recetas: renderRecipes };
function show(view) {
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== 'view-' + view; });
  document.querySelectorAll('.tab').forEach((t) => {
    if (t.dataset.view === view) t.setAttribute('aria-current', 'page');
    else t.removeAttribute('aria-current');
  });
  renders[view]();
  window.scrollTo(0, 0);
}
document.querySelector('.tabs').addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-view]');
  if (t) show(t.dataset.view);
});

// Si la app queda abierta y cambia el día, vuelve a "hoy".
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  if (now.getTime() !== today.getTime()) location.reload();
});

show('dia');

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
