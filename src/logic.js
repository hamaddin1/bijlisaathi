// BijliSaathi pure logic — no DOM, unit-testable (tests/logic.test.mjs).
// Honesty rule: schedules here are DEMO / community estimates. There is no
// official utility (LESCO/K-Electric/…) feed connected, and nothing in this
// file invents one.

export const AREAS = [
  { id: 'lahore-johar', ur: 'لاہور جوہر ٹاؤن پنجاب', province: 'Punjab', city: 'Lahore', name: 'Johar Town', locality: 'Block H',
    slots: [[6, 7], [10, 11], [14, 15], [18, 19], [22, 23]],
    seed: [ ['gone', 12], ['gone', 20], ['gone', 35], ['gone', 48], ['back', 130] ] },
  { id: 'lahore-model', ur: 'لاہور ماڈل ٹاؤن پنجاب', province: 'Punjab', city: 'Lahore', name: 'Model Town', locality: 'Block C',
    slots: [[7, 8], [12, 13], [17, 18], [21, 22]],
    seed: [ ['back', 25], ['back', 40], ['back', 55], ['gone', 200] ] },
  { id: 'karachi-nazimabad', ur: 'کراچی ناظم آباد سندھ', province: 'Sindh', city: 'Karachi', name: 'Nazimabad', locality: 'Block 3',
    slots: [[7, 8], [11, 12], [15, 17], [20, 21]],
    seed: [ ['gone', 8], ['gone', 15], ['gone', 22], ['gone', 40], ['gone', 70], ['back', 180] ] },
  { id: 'karachi-gulshan', ur: 'کراچی گلشن اقبال سندھ', province: 'Sindh', city: 'Karachi', name: 'Gulshan-e-Iqbal', locality: 'Block 13',
    slots: [[8, 9], [13, 14], [18, 20]],
    seed: [ ['gone', 30] ] },
  { id: 'islamabad-g11', ur: 'اسلام آباد جی گیارہ', province: 'Islamabad Capital Territory', city: 'Islamabad', name: 'G-11', locality: 'G-11/2',
    slots: [[9, 10], [15, 16], [20, 21]],
    seed: [ ['back', 18], ['back', 33], ['back', 60] ] },
  { id: 'islamabad-f8', ur: 'اسلام آباد ایف آٹھ', province: 'Islamabad Capital Territory', city: 'Islamabad', name: 'F-8', locality: 'F-8/3',
    slots: [[10, 11], [16, 17]],
    seed: [] },
  { id: 'rawalpindi-satellite', ur: 'راولپنڈی سیٹلائٹ ٹاؤن پنجاب', province: 'Punjab', city: 'Rawalpindi', name: 'Satellite Town', locality: 'Block A',
    slots: [[6, 7], [11, 12], [16, 17], [19, 20], [23, 24]],
    seed: [ ['gone', 45], ['back', 50] ] },
  { id: 'faisalabad-madina', ur: 'فیصل آباد مدینہ ٹاؤن پنجاب', province: 'Punjab', city: 'Faisalabad', name: 'Madina Town', locality: 'Street 5',
    slots: [[5, 6], [9, 10], [13, 14], [17, 18], [21, 22]],
    seed: [ ['back', 10], ['back', 28], ['gone', 90], ['back', 44] ] },
  { id: 'multan-gulgasht', ur: 'ملتان گلگشت کالونی پنجاب', province: 'Punjab', city: 'Multan', name: 'Gulgasht Colony', locality: 'Block B',
    slots: [[6, 8], [12, 13], [16, 17], [19, 21]],
    seed: [ ['gone', 16], ['gone', 29], ['gone', 52] ] },
  { id: 'peshawar-hayatabad', ur: 'پشاور حیات آباد خیبر پختونخوا', province: 'Khyber Pakhtunkhwa', city: 'Peshawar', name: 'Hayatabad', locality: 'Phase 3',
    slots: [[8, 9], [12, 13], [16, 18], [21, 22]],
    seed: [ ['back', 14], ['back', 37], ['back', 65], ['gone', 150] ] },
  { id: 'quetta-satellite', ur: 'کوئٹہ سیٹلائٹ ٹاؤن بلوچستان', province: 'Balochistan', city: 'Quetta', name: 'Satellite Town', locality: 'Block 4',
    slots: [[5, 7], [11, 12], [15, 16], [18, 20]],
    seed: [ ['gone', 21], ['gone', 39] ] },
];

export const provinces = () => [...new Set(AREAS.map(a => a.province))];
export const citiesOf = (province) => [...new Set(AREAS.filter(a => a.province === province).map(a => a.city))];
export const areasOf = (city) => AREAS.filter(a => a.city === city);
export const searchAreas = (q) => {
  const s = String(q || '').trim().toLowerCase();
  if (!s) return [];
  return AREAS.filter(a => `${a.province} ${a.city} ${a.name} ${a.locality} ${a.ur || ''}`.toLowerCase().includes(s));
};

// --- Schedule (demo estimate) -------------------------------------------------
export function scheduleStatus(area, now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60;
  for (const [s, e] of area.slots) {
    if (h >= s && h < e) return { off: true, until: e % 24, mins: Math.round((e - h) * 60) };
  }
  const next = area.slots.find(([s]) => s > h) || area.slots[0];
  const mins = Math.round(((next[0] > h ? next[0] : next[0] + 24) - h) * 60);
  return { off: false, until: next[0] % 24, mins };
}

// Next `count` outage windows from `now`, rolling into tomorrow. Each entry:
// { startH, endH, dayOffset } with hours 0–24.
export function upcomingSlots(area, now = new Date(), count = 3) {
  const h = now.getHours() + now.getMinutes() / 60;
  const out = [];
  for (let day = 0; out.length < count && day < 3; day++) {
    for (const [s, e] of area.slots) {
      if (day === 0 && e <= h) continue; // already finished today
      out.push({ startH: s, endH: e, dayOffset: day, active: day === 0 && h >= s && h < e });
      if (out.length >= count) break;
    }
  }
  return out;
}

// --- Community reports --------------------------------------------------------
// A report: { kind: 'gone'|'back', at: epochMs, mine?: bool, corrected?: bool }
export function seedReports(area, now = Date.now()) {
  return area.seed.map(([kind, minsAgo]) => ({ kind, at: now - minsAgo * 60000, demo: true }));
}

export const RECENT_MS = 90 * 60000; // reports older than 90 min don't set live status

// Transparent verification: a status is "verified" only with >=3 recent
// independent reports and >=70% agreeing. 1–2 reports or a split = unverified.
// No recent reports = no information (we never guess).
export function communityStatus(reports, now = Date.now()) {
  // Ignore future-dated reports beyond a 5-minute clock-skew tolerance:
  // a tampered or wrong-clock timestamp must not fake a live status.
  const valid = reports.filter(r => r.at <= now + 5 * 60000);
  const recent = valid.filter(r => !r.corrected && now - r.at <= RECENT_MS);
  const gone = recent.filter(r => r.kind === 'gone').length;
  const back = recent.filter(r => r.kind === 'back').length;
  const total = gone + back;
  const lastAt = valid.length ? Math.max(...valid.map(r => r.at)) : null;
  if (!total) return { state: 'none', gone, back, total, confidence: 0, lastAt };
  const majority = gone >= back ? 'gone' : 'back';
  const confidence = Math.round((Math.max(gone, back) / total) * 100);
  const verified = total >= 3 && confidence >= 70;
  return {
    state: verified ? (majority === 'gone' ? 'outage' : 'available') : 'unverified',
    leaning: majority, gone, back, total, confidence, lastAt,
  };
}

// Duplicate/spam guard for the user's own reports in one area.
// Returns { ok, reason } — 'duplicate' if same kind within 10 minutes,
// 'cooldown' if any report within 30 seconds, else ok. An opposite-kind
// report after the cooldown is a correction and is allowed.
export function canReport(myReports, kind, now = Date.now()) {
  const mine = myReports.filter(r => !r.corrected && r.at <= now + 5 * 60000).sort((a, b) => b.at - a.at);
  const last = mine[0];
  if (!last) return { ok: true };
  const ageMs = now - last.at;
  if (ageMs < 30000) return { ok: false, reason: 'cooldown' };
  if (last.kind === kind && ageMs < 10 * 60000) return { ok: false, reason: 'duplicate' };
  return { ok: true, correction: last.kind !== kind };
}

// --- UPS calculator -----------------------------------------------------------
// usableWh = V × Ah × depthOfDischarge × health × inverterEfficiency
// backupHours = usableWh / loadW
// Battery % remaining after `outageHours`: energy drawn from the battery is
// loadW × hours / efficiency; remaining is measured against the battery's
// healthy capacity (V × Ah × health).
export const BATTERY_TYPES = {
  'lead-acid': { dod: 50 },
  tubular: { dod: 60 },
  lithium: { dod: 85 },
};

export function validateUps(u) {
  const errs = [];
  if (!(u.voltage >= 6 && u.voltage <= 96)) errs.push('voltage');
  if (!(u.ah >= 10 && u.ah <= 1000)) errs.push('ah');
  if (!(u.health >= 30 && u.health <= 100)) errs.push('health');
  if (!(u.dod >= 10 && u.dod <= 95)) errs.push('dod');
  if (!(u.efficiency >= 50 && u.efficiency <= 99)) errs.push('efficiency');
  if (!(u.loadW >= 1 && u.loadW <= 10000)) errs.push('loadW');
  if (!(u.outageHours >= 0 && u.outageHours <= 24)) errs.push('outageHours');
  return errs;
}

export function upsCalc(u) {
  const nominalWh = u.voltage * u.ah;
  const healthyWh = nominalWh * (u.health / 100);
  const usableWh = healthyWh * (u.dod / 100) * (u.efficiency / 100);
  const backupHours = usableWh / u.loadW;
  const drawnWh = (u.loadW * u.outageHours) / (u.efficiency / 100);
  const remainingPct = Math.max(0, Math.min(100, 100 - (drawnWh / healthyWh) * 100));
  // Load that would exactly last the expected outage:
  const maxLoadW = u.outageHours > 0 ? usableWh / u.outageHours : Infinity;
  const reduceByW = Math.max(0, Math.round(u.loadW - maxLoadW));
  return {
    nominalWh: Math.round(nominalWh),
    usableWh: Math.round(usableWh),
    backupHours,
    remainingPct: Math.round(remainingPct),
    maxLoadW: Number.isFinite(maxLoadW) ? Math.round(maxLoadW) : null,
    reduceByW,
    lastsOutage: backupHours >= u.outageHours,
  };
}

// Demo impact stats — computed only from seeded demo reports + the user's own
// local reports. Always labelled DEMO in the UI; never real impact.
export function demoImpact(allReportsByArea) {
  const lists = Object.values(allReportsByArea);
  const all = lists.flat();
  return {
    totalReports: all.length,
    areasCovered: lists.filter(l => l.length).length,
    outageReports: all.filter(r => r.kind === 'gone').length,
    restorationReports: all.filter(r => r.kind === 'back').length,
    contributors: all.length, // demo: one report ≈ one demo contributor
    households: all.length * 4, // demo estimate only
  };
}
