// BijliSaathi advanced QA audit — real interaction tests against src/main.js
// using a minimal DOM shim (no headless browser in this VM). Buttons are
// clicked, inputs typed into, selects changed, and "refresh" is simulated by
// re-importing the app module against the same localStorage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AREAS, communityStatus, seedReports, demoImpact } from '../src/logic.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mainSrc = readFileSync(join(root, 'src/main.js'), 'utf8');
const logicUrl = pathToFileURL(join(root, 'src/logic.js')).href;
let loadSeq = 0;

class El {
  constructor(tag, doc) {
    this.tagName = tag.toUpperCase(); this.doc = doc; this.id = '';
    this.value = ''; this.checked = false; this.dataset = {}; this.style = {};
    this._html = ''; this._classes = new Set(); this.scrolled = false;
    const self = this;
    this.classList = {
      toggle(c, force) { const on = force === undefined ? !self._classes.has(c) : !!force; on ? self._classes.add(c) : self._classes.delete(c); return on; },
      add(c) { self._classes.add(c); }, contains(c) { return self._classes.has(c); },
    };
  }
  set innerHTML(html) { this._html = String(html); this.doc.parse(this._html, this); }
  get innerHTML() { return this._html; }
  scrollIntoView() { this.scrolled = true; }
  focus() { this.doc.activeElement = this; }
}

class Doc {
  constructor() {
    this.byId = new Map(); this.dataEls = []; this.listeners = {};
    this.documentElement = { lang: '', dir: '' };
    this.body = new El('body', this);
    this.activeElement = { tagName: 'BODY' };
    const app = new El('div', this); app.id = 'app'; this.byId.set('app', app);
  }
  parse(html, owner) {
    if (owner && owner.id === 'app') { this.byId = new Map([['app', owner]]); this.dataEls = []; }
    // selects first (value from selected option, else first option)
    for (const m of html.matchAll(/<select([^>]*)>([\s\S]*?)<\/select>/g)) {
      const id = (m[1].match(/id="([^"]+)"/) || [])[1]; if (!id) continue;
      const el = new El('select', this); el.id = id;
      const opts = [...m[2].matchAll(/<option([^>]*)>([^<]*)<\/option>/g)]
        .map(o => ({ value: (o[1].match(/value="([^"]*)"/) || [])[1] ?? o[2].trim(), selected: /\bselected\b/.test(o[1]) }));
      el.value = (opts.find(o => o.selected) || opts[0] || {}).value ?? '';
      this.byId.set(id, el);
    }
    for (const m of html.matchAll(/<(\w+)([^>]*)>/g)) {
      const [, tag, attrs] = m;
      if (tag === 'select' || tag === 'option') continue;
      const id = (attrs.match(/id="([^"]+)"/) || [])[1];
      const dataAttrs = [...attrs.matchAll(/data-([\w-]+)="([^"]*)"/g)];
      if (!id && !dataAttrs.length) continue;
      const el = new El(tag, this);
      if (id) el.id = id;
      const v = (attrs.match(/value="([^"]*)"/) || [])[1]; if (v !== undefined) el.value = v;
      el.checked = /\bchecked\b/.test(attrs);
      for (const d of dataAttrs) el.dataset[d[1].replace(/-(\w)/g, (_, c) => c.toUpperCase())] = d[2];
      if (id) {
        // capture inner content with same-tag balancing (e.g. #upsOut)
        const start = m.index + m[0].length;
        const tagRe = new RegExp(`</?${tag}\\b[^>]*>`, 'g'); tagRe.lastIndex = start;
        let depth = 1, mm;
        while ((mm = tagRe.exec(html))) {
          if (mm[0].startsWith('</')) { if (--depth === 0) { el._html = html.slice(start, mm.index); break; } }
          else if (!mm[0].endsWith('/>')) depth++;
        }
        this.byId.set(id, el);
      }
      if (dataAttrs.length) this.dataEls.push(el);
    }
  }
  querySelector(sel) {
    if (sel.startsWith('#')) return this.byId.get(sel.slice(1)) || null;
    throw new Error('unsupported selector ' + sel);
  }
  querySelectorAll(sel) {
    const m = sel.match(/^\[data-([\w-]+)\]$/); if (!m) throw new Error('unsupported ' + sel);
    const key = m[1].replace(/-(\w)/g, (_, c) => c.toUpperCase());
    return this.dataEls.filter(e => key in e.dataset);
  }
  addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
}

// Load the app fresh. `storage` is a Map shared across loads = refresh.
// `seed` entries are written into storage before load (raw JSON strings).
async function loadApp(storage = new Map(), seed = {}) {
  for (const [k, v] of Object.entries(seed)) storage.set(k, v && v.__raw !== undefined ? v.__raw : JSON.stringify(v));
  const doc = new Doc();
  const timers = { timeouts: [], intervals: [] };
  const prev = { document: globalThis.document, localStorage: globalThis.localStorage, setTimeout: globalThis.setTimeout, setInterval: globalThis.setInterval };
  globalThis.document = doc;
  globalThis.localStorage = {
    getItem: k => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k),
  };
  globalThis.setTimeout = (fn) => { timers.timeouts.push(fn); return timers.timeouts.length; };
  globalThis.setInterval = (fn, ms) => { timers.intervals.push({ fn, ms }); return timers.intervals.length; };
  const src = mainSrc
    .replace("import './style.css';", '')
    .replace(/import \{[\s\S]*?\} from '\.\/logic\.js';/, `import { AREAS, provinces, citiesOf, areasOf, searchAreas, scheduleStatus, upcomingSlots, seedReports, communityStatus, canReport, BATTERY_TYPES, validateUps, upsCalc, demoImpact } from '${logicUrl}';`);
  const dir = mkdtempSync(join(tmpdir(), 'bs-qa-'));
  const file = join(dir, `main-${loadSeq++}.mjs`);
  writeFileSync(file, src);
  try {
    await import(pathToFileURL(file).href);
  } finally {
    globalThis.document = prev.document; globalThis.localStorage = prev.localStorage;
    globalThis.setTimeout = prev.setTimeout; globalThis.setInterval = prev.setInterval;
  }
  const api = {
    doc, storage, timers,
    html: () => doc.byId.get('app').innerHTML,
    el: id => doc.byId.get(id),
    // run the initial loading timer -> first render (with this doc active)
    boot() { this.withGlobals(() => timers.timeouts.splice(0).forEach(fn => fn())); return this; },
    withGlobals(fn) {
      const p = { d: globalThis.document, l: globalThis.localStorage, t: globalThis.setTimeout, i: globalThis.setInterval };
      globalThis.document = doc;
      globalThis.localStorage = { getItem: k => (storage.has(k) ? storage.get(k) : null), setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
      globalThis.setTimeout = (f) => { timers.timeouts.push(f); return 1; };
      globalThis.setInterval = (f, ms) => { timers.intervals.push({ fn: f, ms }); return 1; };
      try { return fn(); } finally {
        globalThis.document = p.d; globalThis.localStorage = p.l; globalThis.setTimeout = p.t; globalThis.setInterval = p.i;
      }
    },
    click(id) { const e = this.el(id); assert.ok(e, `#${id} exists`); assert.equal(typeof e.onclick, 'function', `#${id} has click handler`); this.withGlobals(() => e.onclick()); },
    change(id, value) { const e = this.el(id); assert.ok(e, `#${id} exists`); e.value = value; this.withGlobals(() => e.onchange({ target: e })); },
    type(id, value) { const e = this.el(id); assert.ok(e, `#${id} exists`); e.value = value; this.withGlobals(() => e.oninput({ target: e })); },
    stored(k) { const v = storage.get(k); return v === undefined ? undefined : JSON.parse(v); },
  };
  return api;
}
const fresh = async (seed = { 'bs-onboarded': true }) => (await loadApp(new Map(), seed)).boot();

// ---------- 1. Home dashboard & navigation ----------
test('QA1.1 first visit shows onboarding overlay with Explore Demo', async () => {
  const app = await fresh({});
  assert.match(app.html(), /role="dialog"/);
  assert.ok(app.el('obDemo')); assert.ok(app.el('obStart'));
});
test('QA1.2 Explore Demo closes onboarding and persists it', async () => {
  const app = await fresh({});
  app.click('obDemo');
  assert.doesNotMatch(app.html(), /role="dialog"/);
  assert.equal(app.stored('bs-onboarded'), true);
});
test('QA1.3 dashboard shows selected area, a status label, confidence, last updated', async () => {
  const app = await fresh();
  const h = app.html();
  assert.match(h, /Lahore — Johar Town, Block H/);
  assert.match(h, /🟢|🔴|🟡|⚪/);
  assert.match(h, /اعتماد|Confidence/);
  assert.match(h, /DEMO/);
});
test('QA1.4 every nav anchor target exists in the page', async () => {
  const app = await fresh();
  const anchors = [...app.html().matchAll(/href="#([\w-]+)"/g)].map(m => m[1]);
  assert.ok(anchors.length >= 6);
  for (const a of anchors) assert.match(app.html(), new RegExp(`id="${a}"`), `target #${a}`);
});
test('QA1.5 header Explore Demo scrolls to schedule after onboarding', async () => {
  const app = await fresh();
  app.click('demoBtn');
  assert.equal(app.el('schedule').scrolled, true);
});
test('QA1.6 loading state is shown before first render', async () => {
  const app = await loadApp(new Map(), { 'bs-onboarded': true });
  assert.match(app.html(), /class="loading"/);
  app.boot();
  assert.doesNotMatch(app.html(), /class="loading"/);
});

test('QA1.7 onboarding dialog takes focus and Escape closes it', async () => {
  const app = await fresh({});
  assert.equal(app.doc.activeElement && app.doc.activeElement.id, 'obDemo', 'focus moves into dialog');
  const handlers = app.doc.listeners.keydown || [];
  assert.ok(handlers.length, 'keydown handler registered');
  app.withGlobals(() => handlers.forEach(fn => fn({ key: 'Escape' })));
  assert.doesNotMatch(app.html(), /role="dialog"/);
});

// ---------- 2. City / area selection ----------
test('QA2.1 province change cascades city+area and persists', async () => {
  const app = await fresh();
  app.change('provSel', 'Sindh');
  assert.match(app.html(), /Karachi — Nazimabad/);
  assert.equal(app.stored('bs-area'), 'karachi-nazimabad');
  assert.equal(app.el('citySel').value, 'Karachi');
});
test('QA2.2 city change selects first area of that city', async () => {
  const app = await fresh();
  app.change('citySel', 'Faisalabad');
  assert.equal(app.stored('bs-area'), 'faisalabad-madina');
});
test('QA2.3 area change updates dashboard selection', async () => {
  const app = await fresh();
  app.change('areaSel', 'lahore-model');
  assert.match(app.html(), /Lahore — Model Town, Block C/);
});
test('QA2.4 neighbourhood search finds and selects an area by click', async () => {
  const app = await fresh();
  app.type('search', 'gulshan');
  const hits = app.doc.querySelectorAll('[data-area]');
  assert.equal(hits.length, 1);
  app.withGlobals(() => hits[0].onclick());
  assert.equal(app.stored('bs-area'), 'karachi-gulshan');
});
test('QA2.5 search with no match shows a message, empty search clears', async () => {
  const app = await fresh();
  app.type('search', 'zzzz');
  assert.match(app.el('searchResults').innerHTML, /کوئی علاقہ نہیں ملا|No area found/);
  app.type('search', '');
  assert.equal(app.el('searchResults').innerHTML, '');
});
test('QA2.6 Urdu neighbourhood search finds Lahore areas', async () => {
  const app = await fresh();
  app.type('search', 'لاہور');
  assert.ok(app.doc.querySelectorAll('[data-area]').length >= 2, 'Urdu search should match Lahore');
});

// ---------- 3. Schedule & data labels ----------
test('QA3.1 schedule renders one slot chip per demo slot', async () => {
  const app = await fresh();
  const chips = (app.html().match(/class="slot/g) || []).length;
  assert.equal(chips, AREAS[0].slots.length);
});
test('QA3.2 upcoming list shows 3 windows', async () => {
  const app = await fresh();
  const section = app.html().split('آنے والی کٹوتیاں')[1].split('</ul>')[0];
  assert.equal((section.match(/<li>/g) || []).length, 3);
});
test('QA3.3 DEMO banner + official-vs-community note are visible', async () => {
  const app = await fresh();
  assert.match(app.html(), /DEMO ڈیٹا|DEMO data/);
  assert.match(app.html(), /LESCO/);
  assert.match(app.html(), /سرکاری شیڈول نہیں|not an official schedule/);
});
test('QA3.4 next outage/restoration is labelled an estimate', async () => {
  const app = await fresh();
  assert.match(app.html(), /اندازہ|estimate/);
});

// ---------- 4+5. Reporting, verification, duplicates ----------
test('QA4.1 BIJLI GAYI click records my report, toast and persistence', async () => {
  const app = await fresh();
  app.click('repGone');
  const mine = app.stored('bs-my-reports')['lahore-johar'];
  assert.equal(mine.length, 1); assert.equal(mine[0].kind, 'gone');
  assert.match(app.html(), /شکریہ|Thank you/);
  assert.match(app.html(), /آپ کی رپورٹ|Your report/);
});
test('QA4.2 immediate second report is blocked by cooldown', async () => {
  const app = await fresh();
  app.click('repGone');
  app.click('repBack');
  assert.equal(app.stored('bs-my-reports')['lahore-johar'].length, 1);
  assert.match(app.html(), /ذرا رکیں|wait a moment/);
});
test('QA4.3 same-kind report within 10 minutes is a duplicate', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-my-reports': { 'lahore-johar': [{ kind: 'gone', at: Date.now() - 2 * 60000 }] } });
  app.click('repGone');
  assert.equal(app.stored('bs-my-reports')['lahore-johar'].length, 1);
  assert.match(app.html(), /دہرائی|duplicate/);
});
test('QA4.4 opposite report after cooldown corrects only the latest own report', async () => {
  const old = { kind: 'gone', at: Date.now() - 5 * 3600000 };
  const recent = { kind: 'gone', at: Date.now() - 2 * 60000 };
  const app = await fresh({ 'bs-onboarded': true, 'bs-my-reports': { 'lahore-johar': [old, recent] } });
  app.click('repBack');
  const mine = app.stored('bs-my-reports')['lahore-johar'];
  assert.equal(mine.length, 3);
  assert.equal(mine[1].corrected, true, 'latest corrected');
  assert.ok(!mine[0].corrected, 'older history must not be rewritten as corrected');
  assert.match(app.html(), /درست کر دی|was corrected/);
});
test('QA5.1 seeded areas show verified outage / available / unverified / none', async () => {
  const app = await fresh();
  const cases = [['lahore-johar', '🔴'], ['lahore-model', '🟢'], ['karachi-gulshan', '🟡'], ['islamabad-f8', '⚪']];
  for (const [id, icon] of cases) {
    app.change('provSel', AREAS.find(a => a.id === id).province);
    app.change('citySel', AREAS.find(a => a.id === id).city);
    app.change('areaSel', id);
    assert.match(app.html(), new RegExp(`status-line"[^>]*>${icon}`), `${id} shows ${icon}`);
  }
});
test('QA5.2 one own report in an empty area stays unverified (no fake verification)', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-area': 'islamabad-f8' });
  app.click('repGone');
  assert.match(app.html(), /status-line"[^>]*>🟡/);
});
test('QA5.3 future-dated reports do not set live status', () => {
  const now = Date.now();
  const future = [60, 70, 80].map(m => ({ kind: 'gone', at: now + m * 60000 }));
  assert.equal(communityStatus(future, now).state, 'none');
});
test('QA5.4 history list labels corrected and own reports honestly', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-my-reports': { 'lahore-johar': [{ kind: 'gone', at: Date.now() - 3600000, corrected: true }] } });
  const history = app.html().split('پچھلا ریکارڈ')[1].split('سرکاری بمقابلہ')[0];
  assert.match(history, /درست کی گئی|corrected/, 'history must label corrected reports');
});

// ---------- 6. UPS calculator (hand-verified) ----------
test('QA6.1 default UPS result matches hand calculation', async () => {
  // 12V 100Ah health90 DoD50 eff85 load198 outage2:
  // usable=12*100*.9*.5*.85=459Wh; backup=459/198=2.3h;
  // drawn=198*2/.85=465.9Wh of 1080 healthy -> 57% remaining
  const app = await fresh();
  const out = app.el('upsOut').innerHTML;
  assert.match(out, /459 Wh/); assert.match(out, /2\.3/); assert.match(out, /57%/);
});
test('QA6.2 changing Ah recomputes live', async () => {
  const app = await fresh();
  app.type('u-ah', '200'); // usable doubles to 918Wh, backup 4.6h
  assert.match(app.el('upsOut').innerHTML, /918 Wh/);
  assert.match(app.el('upsOut').innerHTML, /4\.6/);
});
test('QA6.3 battery type change sets DoD (lithium 85)', async () => {
  const app = await fresh();
  app.type('u-type', 'lithium');
  assert.equal(Number(app.el('u-dod').value), 85);
  assert.equal(app.stored('bs-ups').dod, 85);
});
test('QA6.4 appliance chip adds load watts', async () => {
  const app = await fresh();
  const chip = app.doc.querySelectorAll('[data-add]').find(e => e.dataset.add === '75');
  app.withGlobals(() => chip.onclick());
  assert.equal(app.stored('bs-ups').loadW, 198 + 75);
});
test('QA6.5 invalid UPS inputs show an error, not a crash or fake result', async () => {
  const app = await fresh();
  for (const [id, v] of [['u-ah', '0'], ['u-loadW', '-5'], ['u-health', '150'], ['u-efficiency', '10'], ['u-outageHours', '99']]) {
    app.type('u-ah', '100'); app.type('u-loadW', '198'); app.type('u-health', '90');
    app.type('u-efficiency', '85'); app.type('u-outageHours', '2');
    app.type(id, v);
    assert.match(app.el('upsOut').innerHTML, /class="error"/, `${id}=${v} rejected`);
  }
  app.type('u-ah', 'abc');
  assert.match(app.el('upsOut').innerHTML, /class="error"/, 'non-numeric rejected');
});
test('QA6.6 large system hand-check via UI inputs', async () => {
  // 48V 150Ah health80 DoD60 eff90 load1000 outage4:
  // usable=48*150*.8*.6*.9=3110Wh; backup=3.1h; drawn=4000/.9=4444 of 5760 -> 23%;
  // maxLoad=3110/4=778W; reduce=222W
  const app = await fresh({ 'bs-onboarded': true, 'bs-ups': { voltage: 48, ah: 150, type: 'tubular', health: 80, dod: 60, efficiency: 90, loadW: 1000, outageHours: 4 } });
  const out = app.el('upsOut').innerHTML;
  assert.match(out, /3110 Wh/); assert.match(out, /3\.1/); assert.match(out, /23%/);
  assert.match(out, /222/); assert.match(out, /778/);
});
test('QA6.7 small system hand-check via UI inputs', async () => {
  // 12V 50Ah health100 DoD60 eff80 load60 outage1:
  // usable=288Wh; backup=4.8h; drawn=75 of 600 -> 88% remaining (87.5 rounds up)
  const app = await fresh({ 'bs-onboarded': true, 'bs-ups': { voltage: 12, ah: 50, type: 'tubular', health: 100, dod: 60, efficiency: 80, loadW: 60, outageHours: 1 } });
  const out = app.el('upsOut').innerHTML;
  assert.match(out, /288 Wh/); assert.match(out, /4\.8/); assert.match(out, /88%/);
});

// ---------- 7. Language / RTL ----------
test('QA7.1 language toggle switches Urdu RTL <-> English LTR', async () => {
  const app = await fresh();
  assert.equal(app.doc.documentElement.dir, 'rtl');
  assert.equal(app.doc.documentElement.lang, 'ur');
  app.click('langBtn');
  assert.equal(app.doc.documentElement.dir, 'ltr');
  assert.match(app.html(), /Electricity|Choose your area/);
  assert.equal(app.stored('bs-lang'), 'en');
  app.click('langBtn');
  assert.equal(app.doc.documentElement.dir, 'rtl');
});
test('QA7.2 English UI has no Urdu status label leakage', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-lang': 'en' });
  assert.match(app.html(), /status-line"[^>]*>(🟢 Electricity Available|🔴 Electricity Outage|🟡 Unverified|⚪ No Recent)/);
});

// ---------- 8. Accessibility ----------
test('QA8.1 large-text toggle applies class and persists', async () => {
  const app = await fresh();
  app.click('bigBtn');
  assert.match(app.html(), /<main id="home" class="big">/);
  assert.equal(app.stored('bs-big'), true);
  assert.match(app.html(), /id="bigBtn"[^>]*aria-pressed="true"/);
});
test('QA8.2 high-contrast toggle applies body class and persists', async () => {
  const app = await fresh();
  app.click('contrastBtn');
  assert.equal(app.doc.body.classList.contains('contrast'), true);
  assert.equal(app.stored('bs-contrast'), true);
});
test('QA8.3 skip link, aria-live status and labelled controls exist', async () => {
  const app = await fresh();
  const h = app.html();
  assert.match(h, /class="skip"/);
  assert.match(h, /aria-live="polite"/);
  for (const id of ['langBtn', 'bigBtn', 'contrastBtn', 'repGone', 'repBack', 'search'])
    assert.match(h, new RegExp(`id="${id}"[^>]*aria-label|aria-label="[^"]*"[^>]*id="${id}"|for="${id}"`), `${id} labelled`);
});
test('QA8.4 large-text CSS also enlarges inputs and buttons (senior mode)', () => {
  const css = readFileSync(join(root, 'src/style.css'), 'utf8');
  assert.match(css, /main\.big (input|select|button)|\.big (input|select|button)/,
    'large-text must enlarge form controls, not only body text');
});

test('QA8.5 text contrast ratios meet WCAG AA (4.5:1)', () => {
  const css = readFileSync(join(root, 'src/style.css'), 'utf8');
  const v = (name) => css.match(new RegExp(`--${name}:(#[0-9a-fA-F]{3,6})`))[1];
  const lum = (h) => {
    if (h.length === 4) h = '#' + [...h.slice(1)].map(c => c + c).join('');
    const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
      .map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  assert.ok(ratio(v('ink'), v('navy2')) >= 4.5, 'ink on card');
  assert.ok(ratio(v('muted'), v('navy2')) >= 4.5, 'muted on card');
  assert.ok(ratio(v('yellow'), v('navy2')) >= 4.5, 'yellow on card');
  assert.ok(ratio('#ffffff', v('red')) >= 4.5, 'white on danger button');
});

// ---------- 9. Demo mode & impact labelling ----------
test('QA9.1 impact numbers match seeded demo data and are DEMO-labelled', async () => {
  const app = await fresh();
  const imp = demoImpact(Object.fromEntries(AREAS.map(a => [a.id, seedReports(a)])));
  assert.match(app.html(), new RegExp(`>${imp.totalReports}</strong>`));
  assert.match(app.html(), /سماجی اثر \(DEMO\)|Social impact \(DEMO\)/);
  assert.match(app.html(), /اصل اثر کا دعویٰ نہیں|not a claim of real impact/);
});
test('QA9.2 verified-outage stat label matches what is counted (areas)', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-lang': 'en' });
  const stat = app.html().split('Social impact')[1];
  assert.doesNotMatch(stat, /Verified outage reports/,
    'stat counts areas in verified outage, label must not say reports');
});

// ---------- 10. Persistence & error handling ----------
test('QA10.1 refresh preserves area, language, reports, UPS and notif prefs', async () => {
  const storage = new Map();
  const app = (await loadApp(storage, { 'bs-onboarded': true })).boot();
  app.change('provSel', 'Sindh');
  app.click('langBtn');
  app.click('repGone');
  app.type('u-ah', '150');
  const cb = app.doc.querySelectorAll('[data-notif]').find(e => e.dataset.notif === 'status');
  cb.checked = true; app.withGlobals(() => cb.onchange());
  const app2 = (await loadApp(storage)).boot(); // simulated refresh
  assert.match(app2.html(), /Karachi — Nazimabad/);
  assert.equal(app2.doc.documentElement.lang, 'en');
  assert.match(app2.html(), /Your report/);
  assert.equal(app2.el('u-ah').value, '150');
  assert.equal(app2.stored('bs-notif').status, true);
});
test('QA10.2 corrupted stored language does not crash the app', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-lang': 'fr' });
  assert.match(app.html(), /BijliSaathi/);
  assert.ok(['ur', 'en'].includes(app.doc.documentElement.lang));
});
test('QA10.3 corrupted stored UPS / reports / prefs do not crash the app', async () => {
  const app = await fresh({
    'bs-onboarded': true, 'bs-ups': 'garbage', 'bs-my-reports': { 'lahore-johar': 'nope' },
    'bs-notif': 42, 'bs-area': 'no-such-area',
  });
  assert.match(app.html(), /BijliSaathi/);
  assert.match(app.el('upsOut').innerHTML, /Wh|error/);
});
test('QA10.4 tampered stored UPS value cannot inject markup', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-ups': { voltage: 12, ah: '"><script>alert(1)</script>', type: 'lead-acid', health: 90, dod: 50, efficiency: 85, loadW: 198, outageHours: 2 } });
  assert.doesNotMatch(app.html(), /<script>alert/);
});
test('QA10.5 storage that throws (private mode) does not crash the app', async () => {
  const storage = new Map();
  const app = (await loadApp(storage, { 'bs-onboarded': true })).boot();
  const orig = storage.set.bind(storage);
  storage.set = () => { throw new Error('quota'); };
  app.click('repGone'); // store.set is wrapped in try/catch in the app
  storage.set = orig;
  assert.match(app.html(), /BijliSaathi/);
});
test('QA10.6 minute refresh does not steal focus from a select', async () => {
  const app = await fresh();
  const elBefore = app.el('provSel');
  app.doc.activeElement = elBefore;
  app.withGlobals(() => app.timers.intervals.forEach(i => i.fn()));
  assert.equal(app.el('provSel'), elBefore, 'no re-render while user is in a select');
});

// ---------- 11. Mobile responsiveness (CSS audit) ----------
test('QA11.1 viewport meta + mobile breakpoints collapse grids', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const css = readFileSync(join(root, 'src/style.css'), 'utf8');
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1/);
  assert.match(css, /@media \(max-width:640px\)/);
  assert.match(css, /@media \(max-width:400px\)/);
  assert.match(css, /\.grid3\{grid-template-columns:1fr\}/);
});
test('QA11.2 touch targets are at least 44px tall', () => {
  const css = readFileSync(join(root, 'src/style.css'), 'utf8');
  for (const sel of ['nav a', '.tools button', '.chip'])
    assert.match(css, new RegExp(sel.replace('.', '\\.') + '\\{[^}]*min-height:44px'), `${sel} min-height 44px`);
});
test('QA11.3 no fixed pixel width wider than a small phone (360px)', () => {
  const css = readFileSync(join(root, 'src/style.css'), 'utf8');
  const widths = [...css.matchAll(/(?:^|[;{])\s*width:(\d+)px/g)].map(m => Number(m[1]));
  assert.ok(widths.every(w => w <= 360), `widths: ${widths}`);
});

// ---------- 12. Privacy & security ----------
test('QA12.1 no network calls, secrets or external URLs in app source', () => {
  for (const f of ['src/main.js', 'src/logic.js', 'index.html']) {
    const s = readFileSync(join(root, f), 'utf8');
    assert.doesNotMatch(s, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon/, f);
    assert.doesNotMatch(s, /https?:\/\//, `${f} must not reference external URLs`);
    assert.doesNotMatch(s, /api[_-]?key|secret|password\s*[:=]/i, f);
  }
});
test('QA12.2 privacy note states local-only storage and DEMO honesty', async () => {
  const app = await fresh({ 'bs-onboarded': true, 'bs-lang': 'en' });
  assert.match(app.html(), /no personal data collected/);
  assert.match(app.html(), /stay only in this browser/);
});
test('QA12.3 search input is escaped in results (no markup injection)', async () => {
  const app = await fresh();
  app.type('search', '<img src=x onerror=alert(1)>');
  assert.doesNotMatch(app.el('searchResults').innerHTML, /<img/);
});
