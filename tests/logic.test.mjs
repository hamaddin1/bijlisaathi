import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AREAS, provinces, citiesOf, areasOf, searchAreas, scheduleStatus, upcomingSlots,
  seedReports, communityStatus, canReport, validateUps, upsCalc, demoImpact,
} from '../src/logic.js';

const at = (h, m = 0) => { const d = new Date(2026, 11, 20, h, m); return d; };

test('demo cities required by judges are present', () => {
  const cities = new Set(AREAS.map(a => a.city));
  for (const c of ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad']) assert.ok(cities.has(c), c);
});

test('province -> city -> area cascade', () => {
  assert.ok(provinces().includes('Punjab'));
  assert.ok(citiesOf('Punjab').includes('Lahore'));
  assert.ok(areasOf('Lahore').every(a => a.city === 'Lahore'));
  assert.ok(areasOf('Lahore').length >= 2);
});

test('neighbourhood search', () => {
  assert.equal(searchAreas('johar')[0].id, 'lahore-johar');
  assert.ok(searchAreas('KARACHI').length >= 2);
  assert.deepEqual(searchAreas(''), []);
  assert.deepEqual(searchAreas('zzzz'), []);
});

test('schedule status: inside slot = off, outside = next cut', () => {
  const a = AREAS[0]; // Johar Town slots include 14-15
  assert.deepEqual(scheduleStatus(a, at(14, 30)), { off: true, until: 15, mins: 30 });
  const on = scheduleStatus(a, at(8, 0));
  assert.equal(on.off, false); assert.equal(on.until, 10); assert.equal(on.mins, 120);
  const late = scheduleStatus(a, at(23, 30)); // wraps to tomorrow 06:00
  assert.equal(late.off, false); assert.equal(late.until, 6); assert.equal(late.mins, 390);
});

test('upcoming slots roll into tomorrow', () => {
  const a = AREAS[0];
  const up = upcomingSlots(a, at(23, 30), 3);
  assert.equal(up.length, 3);
  assert.equal(up[0].dayOffset, 1); assert.equal(up[0].startH, 6);
  const active = upcomingSlots(a, at(14, 30), 2);
  assert.equal(active[0].active, true);
});

test('community status verification rules', () => {
  const now = Date.now();
  const mk = (kind, mins) => ({ kind, at: now - mins * 60000 });
  assert.equal(communityStatus([], now).state, 'none');
  assert.equal(communityStatus([mk('gone', 5)], now).state, 'unverified');
  assert.equal(communityStatus([mk('gone', 5), mk('back', 6)], now).state, 'unverified');
  const out = communityStatus([mk('gone', 5), mk('gone', 10), mk('gone', 20), mk('back', 30)], now);
  assert.equal(out.state, 'outage'); assert.equal(out.confidence, 75);
  const avail = communityStatus([mk('back', 5), mk('back', 10), mk('back', 20)], now);
  assert.equal(avail.state, 'available'); assert.equal(avail.confidence, 100);
  // stale reports do not set live status
  assert.equal(communityStatus([mk('gone', 200), mk('gone', 210), mk('gone', 220)], now).state, 'none');
  // corrected reports are ignored
  const corr = communityStatus([{ kind: 'gone', at: now, corrected: true }], now);
  assert.equal(corr.state, 'none');
});

test('seeded demo areas show a mix of states, all labelled demo', () => {
  const states = new Set(AREAS.map(a => communityStatus(seedReports(a)).state));
  assert.ok(states.has('outage') && states.has('available') && states.has('unverified') && states.has('none'), [...states].join(','));
  assert.ok(AREAS.every(a => seedReports(a).every(r => r.demo === true)));
});

test('duplicate / spam / correction guard', () => {
  const now = Date.now();
  assert.equal(canReport([], 'gone', now).ok, true);
  const mine = [{ kind: 'gone', at: now - 5000 }];
  assert.deepEqual(canReport(mine, 'back', now), { ok: false, reason: 'cooldown' });
  const mine2 = [{ kind: 'gone', at: now - 2 * 60000 }];
  assert.deepEqual(canReport(mine2, 'gone', now), { ok: false, reason: 'duplicate' });
  const corr = canReport(mine2, 'back', now);
  assert.equal(corr.ok, true); assert.equal(corr.correction, true);
  const old = [{ kind: 'gone', at: now - 30 * 60000 }];
  assert.equal(canReport(old, 'gone', now).ok, true);
});

test('UPS calculator maths', () => {
  // 12V 100Ah, health 100, DoD 50, eff 100, load 198W -> 600Wh usable, 3.03h
  const r = upsCalc({ voltage: 12, ah: 100, health: 100, dod: 50, efficiency: 100, loadW: 198, outageHours: 2 });
  assert.equal(r.usableWh, 600);
  assert.ok(Math.abs(r.backupHours - 3.0303) < 0.01);
  assert.equal(r.lastsOutage, true);
  assert.equal(r.reduceByW, 0);
  // drawn = 198*2/1.0 = 396Wh of 1200Wh healthy -> 67% remaining
  assert.equal(r.remainingPct, 67);
  // 24V 200Ah lithium-ish: 24*200*.9*.85*.9 = 3304.8Wh; load 500W -> 6.6h
  const r2 = upsCalc({ voltage: 24, ah: 200, health: 90, dod: 85, efficiency: 90, loadW: 500, outageHours: 8 });
  assert.equal(r2.usableWh, 3305);
  assert.ok(Math.abs(r2.backupHours - 6.61) < 0.02);
  assert.equal(r2.lastsOutage, false);
  assert.equal(r2.maxLoadW, 413);
  assert.equal(r2.reduceByW, 87);
  // remaining never below 0
  const r3 = upsCalc({ voltage: 12, ah: 50, health: 80, dod: 50, efficiency: 85, loadW: 400, outageHours: 10 });
  assert.equal(r3.remainingPct, 0);
});

test('UPS validation rejects bad input', () => {
  const good = { voltage: 12, ah: 100, health: 90, dod: 50, efficiency: 85, loadW: 198, outageHours: 2 };
  assert.deepEqual(validateUps(good), []);
  assert.ok(validateUps({ ...good, ah: 0 }).includes('ah'));
  assert.ok(validateUps({ ...good, loadW: 0 }).includes('loadW'));
  assert.ok(validateUps({ ...good, health: 150 }).includes('health'));
  assert.ok(validateUps({ ...good, dod: NaN }).includes('dod'));
});

test('demo impact counts only demo/local reports', () => {
  const byArea = Object.fromEntries(AREAS.map(a => [a.id, seedReports(a)]));
  const imp = demoImpact(byArea);
  const total = AREAS.reduce((n, a) => n + a.seed.length, 0);
  assert.equal(imp.totalReports, total);
  assert.equal(imp.outageReports + imp.restorationReports, total);
  assert.ok(imp.areasCovered >= 5);
});
