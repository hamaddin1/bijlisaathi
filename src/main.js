import './style.css';
import {
  AREAS, provinces, citiesOf, areasOf, searchAreas, scheduleStatus, upcomingSlots,
  seedReports, communityStatus, canReport, BATTERY_TYPES, validateUps, upsCalc, demoImpact,
} from './logic.js';

const TAGLINE = 'Bijli ka haal, ab sab ke saath — BijliSaathi Pakistan.';

const T = {
  ur: {
    tagline: 'لوڈشیڈنگ کا وقت، کمیونٹی کی تازہ خبر اور UPS بیٹری کا حساب — سب ایک جگہ۔',
    exploreDemo: 'ڈیمو دیکھیں', demoBanner: 'DEMO ڈیٹا — یہ اصل بجلی کمپنی کا شیڈول نہیں ہے۔ اصل شیڈول اپنی بجلی کمپنی سے تصدیق کریں۔',
    nav: { home: 'ہوم', schedule: 'شیڈول', report: 'رپورٹ', ups: 'UPS', tips: 'مشورے', impact: 'اثر' },
    chooseArea: 'اپنا علاقہ منتخب کریں', province: 'صوبہ', city: 'شہر', area: 'علاقہ', search: 'محلہ تلاش کریں…',
    searchLabel: 'محلہ تلاش کریں', noResults: 'کوئی علاقہ نہیں ملا۔',
    dashboard: 'آج کا حال', selected: 'منتخب علاقہ', lastUpdated: 'آخری تازہ کاری', never: 'ابھی کوئی رپورٹ نہیں',
    status: { available: '🟢 بجلی موجود ہے', outage: '🔴 بجلی گئی ہوئی ہے', unverified: '🟡 غیر تصدیق شدہ کمیونٹی رپورٹ', none: '⚪ حالیہ معلومات نہیں' },
    leaning: { gone: 'زیادہ رپورٹیں: بجلی گئی', back: 'زیادہ رپورٹیں: بجلی آ گئی' },
    confidence: 'اعتماد', reports: 'رپورٹیں', verifiedNote: 'تصدیق شدہ: کم از کم 3 آزاد رپورٹیں اور 70٪ اتفاق۔',
    nextOutage: 'اگلی متوقع کٹوتی', restoration: 'متوقع واپسی', estimate: 'کمیونٹی/ڈیمو اندازہ — سرکاری شیڈول نہیں',
    in: 'میں', schedule: 'آج کا شیڈول', upcoming: 'آنے والی کٹوتیاں', history: 'پچھلا ریکارڈ',
    today: 'آج', tomorrow: 'کل', officialVs: 'سرکاری بمقابلہ کمیونٹی',
    officialNote: 'ابھی کوئی سرکاری بجلی کمپنی (LESCO، K-Electric وغیرہ) کا شیڈول منسلک نہیں ہے۔ یہاں دکھایا گیا وقت صرف DEMO / کمیونٹی اندازہ ہے، سرکاری اعلان نہیں۔',
    reportTitle: 'کمیونٹی رپورٹ — ایک ٹیپ', gone: '⚡ بجلی گئی', back: '⚡ بجلی آ گئی',
    latestReports: 'تازہ رپورٹیں', demoReport: 'DEMO', yourReport: 'آپ کی رپورٹ', corrected: 'درست کی گئی',
    thanks: 'شکریہ! آپ کی رپورٹ شامل ہو گئی۔', duplicate: 'آپ نے ابھی یہی رپورٹ بھیجی ہے — دہرائی گئی رپورٹ نہیں لی گئی۔',
    cooldown: 'ذرا رکیں، پھر رپورٹ کریں۔', correctionDone: 'آپ کی پچھلی رپورٹ درست کر دی گئی ہے۔',
    ups: 'UPS بیٹری پلانر', voltage: 'وولٹیج (V)', ah: 'بیٹری (Ah)', battType: 'بیٹری کی قسم',
    types: { 'lead-acid': 'لیڈ ایسڈ', tubular: 'ٹیوبلر', lithium: 'لیتھیم' },
    health: 'بیٹری صحت (%)', dod: 'استعمال کی حد DoD (%)', eff: 'انورٹر کارکردگی (%)',
    load: 'کل لوڈ (واٹ)', outageH: 'متوقع کٹوتی (گھنٹے)', addLoad: 'لوڈ شامل کریں:',
    appliances: { fan: 'پنکھا 75W', light: 'LED 12W', fridge: 'فریج 150W', tv: 'ٹی وی 100W' },
    usable: 'قابلِ استعمال توانائی', backup: 'متوقع بیک اپ', hours: 'گھنٹے', remaining: 'کٹوتی کے بعد بیٹری باقی',
    advice: 'مشورہ', lasts: 'بیک اپ پوری کٹوتی کے لیے کافی ہے۔',
    reduce: (w, max) => `لوڈ تقریباً ${w} واٹ کم کریں (زیادہ سے زیادہ ${max} واٹ رکھیں) — فریج بند کریں یا ایک پنکھا کم چلائیں۔`,
    upsDisclaimer: 'اصل بیک اپ بیٹری کی عمر، درجہ حرارت اور لوڈ کی تبدیلی پر منحصر ہے۔ یہ صرف اندازہ ہے۔',
    invalid: 'براہ کرم درست قدریں لکھیں۔',
    tips: 'بجلی بچانے کے مشورے',
    tipGroups: [
      ['پنکھا اور LED', ['چھت والا پنکھا AC سے کہیں کم بجلی لیتا ہے۔', 'پرانے بلب LED سے بدلیں — 12 واٹ LED تقریباً 60 واٹ بلب جتنی روشنی دیتا ہے۔']],
      ['فریج کا انتظام', ['کٹوتی میں فریج بار بار نہ کھولیں، ٹھنڈک برقرار رہے گی۔', 'کٹوتی سے پہلے پانی کی بوتل فریزر میں رکھ دیں۔']],
      ['UPS بیٹری کی دیکھ بھال', ['لیڈ ایسڈ بیٹری کا پانی ہر ماہ چیک کریں (صرف ڈسٹلڈ واٹر)۔', 'بیٹری کو مکمل خالی نہ ہونے دیں، عمر کم ہو جاتی ہے۔']],
      ['لوڈ کا انتظام', ['کٹوتی میں صرف ضروری پنکھے اور لائٹس چلائیں۔', 'بھاری چیزیں (استری، موٹر) بجلی آنے پر چلائیں۔']],
    ],
    heat: 'گرمی میں حفاظت',
    heatTips: ['پانی زیادہ پئیں، خاص طور پر بزرگ اور بچے۔', 'دوپہر کی کٹوتی میں ٹھنڈی، ہوا دار جگہ پر رہیں۔', 'بزرگوں کو ہر گھنٹے چیک کریں۔'],
    notif: 'اطلاعات کی ترجیحات',
    notifNote: 'یہ صرف ترجیحات ہیں — ابھی کوئی اطلاعی سروس منسلک نہیں، اس لیے کوئی اطلاع نہیں بھیجی جائے گی۔',
    notifOpts: { before: 'کٹوتی سے پہلے یاد دہانی', restored: 'بجلی واپس آنے کی خبر', status: 'علاقے کی حالت بدلنے پر', community: 'کمیونٹی الرٹ' },
    impact: 'سماجی اثر (DEMO)', impactNote: 'یہ اعداد صرف DEMO ڈیٹا سے ہیں — اصل اثر کا دعویٰ نہیں۔',
    impactLabels: { total: 'کل کمیونٹی رپورٹیں', areas: 'علاقے شامل', outage: 'تصدیق شدہ کٹوتی والے علاقے', restored: 'واپسی کی رپورٹیں', contributors: 'فعال شراکت دار', households: 'متوقع گھرانے (اندازہ)' },
    about: 'مسئلہ، حل اور اثر',
    problem: 'مسئلہ: لوڈشیڈنگ والے علاقوں میں خاندانوں — خاص طور پر بزرگوں، بچوں اور چھوٹی دکانوں — کو نہیں پتا بجلی کب جائے گی، کب آئے گی، اور UPS کتنی دیر چلے گا۔ گرمی میں یہ صحت کا مسئلہ ہے۔',
    solution: 'حل: BijliSaathi علاقے کا متوقع شیڈول، پڑوسیوں کی ایک ٹیپ رپورٹ سے تصدیق شدہ حالت، اور سادہ UPS حساب اردو/انگریزی میں دیتا ہے — بغیر سائن اپ کے۔',
    impactText: 'اثر: بروقت خبر سے گھر پانی، دوا اور بچوں کی پڑھائی کا بندوبست پہلے کر سکتے ہیں، اور بزرگ گرمی میں محفوظ رہ سکتے ہیں۔',
    privacy: 'رازداری اور ڈیٹا کی شفافیت: کوئی اکاؤنٹ نہیں، کوئی ذاتی ڈیٹا جمع نہیں ہوتا۔ آپ کی رپورٹیں اور ترجیحات صرف اسی فون/براؤزر میں محفوظ ہیں۔ DEMO ڈیٹا واضح طور پر DEMO لکھا ہے؛ کوئی جعلی لائیو یا سرکاری ڈیٹا نہیں دکھایا جاتا۔',
    onboardTitle: 'BijliSaathi میں خوش آمدید ⚡',
    onboardBody: 'اپنا علاقہ چنیں، بجلی کی حالت دیکھیں، ایک ٹیپ سے پڑوسیوں کو خبر دیں، اور UPS بیک اپ کا حساب لگائیں۔ یہ ڈیمو ہے — تمام ڈیٹا DEMO لکھا ہے۔',
    start: 'شروع کریں', bigText: 'بڑے حروف', contrast: 'زیادہ کنٹراسٹ', language: 'زبان بدلیں',
    footer: 'BijliSaathi · #social-good · AWS Amplify Your Ideas · DEMO ڈیٹا، سرکاری شیڈول نہیں',
    loading: 'لوڈ ہو رہا ہے…', skip: 'مواد پر جائیں', ago: 'پہلے', min: 'منٹ', hr: 'گھنٹہ',
  },
  en: {
    tagline: 'Load-shedding times, fresh community reports and UPS battery maths — in one place.',
    exploreDemo: 'Explore Demo', demoBanner: 'DEMO data — this is not an official utility schedule. Confirm the real schedule with your power company.',
    nav: { home: 'Home', schedule: 'Schedule', report: 'Report', ups: 'UPS', tips: 'Tips', impact: 'Impact' },
    chooseArea: 'Choose your area', province: 'Province', city: 'City', area: 'Area', search: 'Search your neighbourhood…',
    searchLabel: 'Search neighbourhood', noResults: 'No area found.',
    dashboard: "Today's status", selected: 'Selected area', lastUpdated: 'Last updated', never: 'No reports yet',
    status: { available: '🟢 Electricity Available', outage: '🔴 Electricity Outage', unverified: '🟡 Unverified Community Report', none: '⚪ No Recent Information' },
    leaning: { gone: 'Most reports: power went', back: 'Most reports: power is back' },
    confidence: 'Confidence', reports: 'reports', verifiedNote: 'Verified = at least 3 independent reports with 70% agreement.',
    nextOutage: 'Expected next outage', restoration: 'Expected restoration', estimate: 'Community/demo estimate — not an official schedule',
    in: 'in', schedule: "Today's schedule", upcoming: 'Upcoming outages', history: 'History',
    today: 'Today', tomorrow: 'Tomorrow', officialVs: 'Official vs community',
    officialNote: 'No official utility (LESCO, K-Electric, …) schedule is connected yet. Times shown here are DEMO / community estimates only, never official announcements.',
    reportTitle: 'Community report — one tap', gone: '⚡ BIJLI GAYI', back: '⚡ BIJLI AA GAYI',
    latestReports: 'Latest reports', demoReport: 'DEMO', yourReport: 'Your report', corrected: 'corrected',
    thanks: 'Thank you! Your report was added.', duplicate: 'You just sent this same report — duplicate not counted.',
    cooldown: 'Please wait a moment, then report.', correctionDone: 'Your previous report was corrected.',
    ups: 'UPS Battery Planner', voltage: 'Voltage (V)', ah: 'Battery (Ah)', battType: 'Battery type',
    types: { 'lead-acid': 'Lead-acid', tubular: 'Tubular', lithium: 'Lithium' },
    health: 'Battery health (%)', dod: 'Depth of discharge (%)', eff: 'Inverter efficiency (%)',
    load: 'Total load (watts)', outageH: 'Expected outage (hours)', addLoad: 'Add load:',
    appliances: { fan: 'Fan 75W', light: 'LED 12W', fridge: 'Fridge 150W', tv: 'TV 100W' },
    usable: 'Usable energy', backup: 'Expected backup', hours: 'hours', remaining: 'Battery remaining after outage',
    advice: 'Advice', lasts: 'Backup should last the full outage.',
    reduce: (w, max) => `Reduce load by about ${w}W (keep at most ${max}W) — switch the fridge off or run one less fan.`,
    upsDisclaimer: 'Actual backup depends on battery age, temperature and load variation. This is an estimate.',
    invalid: 'Please enter valid values.',
    tips: 'Smart electricity saving tips',
    tipGroups: [
      ['Fan & LED usage', ['A ceiling fan uses far less power than an AC.', 'Replace old bulbs with LEDs — a 12W LED gives about as much light as a 60W bulb.']],
      ['Refrigerator management', ['Do not open the fridge repeatedly during a cut; the cold will last.', 'Chill a water bottle in the freezer before the cut.']],
      ['UPS battery maintenance', ['Check lead-acid battery water monthly (distilled water only).', 'Never let the battery fully empty; it shortens its life.']],
      ['Load management', ['During cuts run only essential fans and lights.', 'Use heavy items (iron, motor) when power is back.']],
    ],
    heat: 'Heat safety',
    heatTips: ['Drink more water, especially elders and children.', 'Stay in a cool, ventilated place during midday cuts.', 'Check on elderly family members every hour.'],
    notif: 'Notification preferences',
    notifNote: 'Preferences only — no notification service is connected yet, so no notifications will be sent.',
    notifOpts: { before: 'Reminder before load-shedding', restored: 'Electricity restoration alert', status: 'Area status changes', community: 'Community alerts' },
    impact: 'Social impact (DEMO)', impactNote: 'These numbers come from DEMO data only — not a claim of real impact.',
    impactLabels: { total: 'Total community reports', areas: 'Areas covered', outage: 'Areas with verified outage', restored: 'Restoration reports', contributors: 'Active contributors', households: 'Estimated households reached' },
    about: 'Problem, solution & impact',
    problem: 'Problem: in load-shedding areas, families — especially elders, children and small shops — do not know when power will cut, when it will return, or how long their UPS will last. In summer heat this is a health issue.',
    solution: 'Solution: BijliSaathi shows the expected area schedule, a verified status from neighbours’ one-tap reports, and simple UPS maths in Urdu/English — no sign-up needed.',
    impactText: 'Impact: timely news lets homes arrange water, medicine and children’s study in advance, and keeps elders safer in the heat.',
    privacy: 'Privacy & data transparency: no account, no personal data collected. Your reports and preferences stay only in this browser. DEMO data is clearly labelled DEMO; no fake live or official data is ever shown.',
    onboardTitle: 'Welcome to BijliSaathi ⚡',
    onboardBody: 'Pick your area, see the power status, tell neighbours with one tap, and calculate your UPS backup. This is a demo — all data is labelled DEMO.',
    start: 'Get started', bigText: 'Large text', contrast: 'High contrast', language: 'Switch language',
    footer: 'BijliSaathi · #social-good · AWS Amplify Your Ideas · DEMO data, not an official schedule',
    loading: 'Loading…', skip: 'Skip to content', ago: 'ago', min: 'min', hr: 'hr',
  },
};

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

// Stored state is untrusted (old versions, corruption, tampering): sanitize
// every field on load so bad storage can never crash the app or inject markup.
const numOr = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Number(v) : d);
let lang = store.get('bs-lang', 'ur');
if (lang !== 'ur' && lang !== 'en') lang = 'ur';
let areaId = store.get('bs-area', AREAS[0].id);
if (!AREAS.some(a => a.id === areaId)) areaId = AREAS[0].id;
let big = store.get('bs-big', false) === true;
let contrast = store.get('bs-contrast', false) === true;
let onboarded = store.get('bs-onboarded', false) === true;
let myReports = store.get('bs-my-reports', {}); // { areaId: [{kind, at, corrected}] }
if (!myReports || typeof myReports !== 'object' || Array.isArray(myReports)) myReports = {};
for (const k of Object.keys(myReports)) {
  myReports[k] = (Array.isArray(myReports[k]) ? myReports[k] : [])
    .filter(r => r && (r.kind === 'gone' || r.kind === 'back') && Number.isFinite(r.at))
    .map(r => ({ kind: r.kind, at: r.at, corrected: r.corrected === true }));
}
const notifDefaults = { before: true, restored: true, status: false, community: false };
const storedNotif = store.get('bs-notif', {});
let notifPrefs = { ...notifDefaults };
if (storedNotif && typeof storedNotif === 'object' && !Array.isArray(storedNotif))
  for (const k of Object.keys(notifDefaults)) if (k in storedNotif) notifPrefs[k] = storedNotif[k] === true;
const upsDefaults = { voltage: 12, ah: 100, type: 'lead-acid', health: 90, dod: 50, efficiency: 85, loadW: 198, outageHours: 2 };
const storedUps = store.get('bs-ups', {});
let ups = { ...upsDefaults };
if (storedUps && typeof storedUps === 'object' && !Array.isArray(storedUps)) {
  for (const k of ['voltage', 'ah', 'health', 'dod', 'efficiency', 'loadW', 'outageHours'])
    ups[k] = numOr(storedUps[k], upsDefaults[k]);
  if (BATTERY_TYPES[storedUps.type]) ups.type = storedUps.type;
}
let toast = '';
let showOnboard = !onboarded;

const $ = (s) => document.querySelector(s);
const area = () => AREAS.find(a => a.id === areaId) || AREAS[0];
const myFor = (id) => (myReports[id] || []).map(r => ({ ...r, mine: true }));
const allFor = (a) => [...seedReports(a), ...myFor(a.id)].sort((x, y) => y.at - x.at);
const fmtH = (h) => { const hh = ((h % 24) + 24) % 24; const ap = hh < 12 ? 'AM' : 'PM'; const d = hh % 12 === 0 ? 12 : hh % 12; return `${d}:00 ${ap}`; };
const fmtTime = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
const ago = (ms, t) => {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  return m < 60 ? `${m} ${t.min} ${t.ago}` : `${Math.floor(m / 60)} ${t.hr} ${m % 60} ${t.min} ${t.ago}`;
};
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function upsResultHtml(t) {
  const errs = validateUps(ups);
  if (errs.length) return `<p class="error" role="alert">${t.invalid}</p>`;
  const r = upsCalc(ups);
  const advice = r.lastsOutage ? t.lasts : t.reduce(r.reduceByW, r.maxLoadW);
  return `
    <div class="ups-out" aria-live="polite">
      <p>${t.usable}: <strong dir="ltr">${r.usableWh} Wh</strong></p>
      <p class="backup">${t.backup}: <strong dir="ltr">${r.backupHours.toFixed(1)} ${t.hours}</strong></p>
      <div class="bar" role="img" aria-label="${t.remaining}: ${r.remainingPct}%">
        <div class="fill" style="width:${r.remainingPct}%"></div>
      </div>
      <p>${t.remaining}: <strong dir="ltr">${r.remainingPct}%</strong></p>
      <p><strong>${t.advice}:</strong> ${advice}</p>
      <p class="demo">${t.upsDisclaimer}</p>
    </div>`;
}

function render() {
  const t = T[lang], a = area();
  const reports = allFor(a);
  const cs = communityStatus(reports);
  const sched = scheduleStatus(a);
  const upcoming = upcomingSlots(a, new Date(), 3);
  const impact = demoImpact(Object.fromEntries(AREAS.map(x => [x.id, allFor(x)])));
  const verifiedOutage = AREAS.filter(x => communityStatus(allFor(x)).state === 'outage').length;

  document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
  document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  document.body.classList.toggle('contrast', contrast);

  $('#app').innerHTML = `
  <a class="skip" href="#home">${t.skip}</a>
  <header>
    <div class="logo"><img src="/icon.svg" alt="" width="34" height="34"> BijliSaathi</div>
    <div class="tools">
      <button id="demoBtn" class="accent">${t.exploreDemo}</button>
      <button id="langBtn" aria-label="${t.language}">${lang === 'ur' ? 'English' : 'اردو'}</button>
      <button id="bigBtn" aria-label="${t.bigText}" aria-pressed="${big}" class="${big ? 'on' : ''}">A+</button>
      <button id="contrastBtn" aria-label="${t.contrast}" aria-pressed="${contrast}" class="${contrast ? 'on' : ''}">◐</button>
    </div>
  </header>
  <nav aria-label="Sections">
    ${Object.entries(t.nav).map(([k, v]) => `<a href="#${k}">${v}</a>`).join('')}
  </nav>
  <main id="home" class="${big ? 'big' : ''}">
    <p class="tagline" dir="ltr">${TAGLINE}</p>
    <p class="sub">${t.tagline}</p>
    <p class="demo-banner" role="note">⚠️ ${t.demoBanner}</p>
    ${toast ? `<p class="toast" role="status" aria-live="polite">${toast}</p>` : ''}

    <section class="card" aria-labelledby="areaH">
      <h2 id="areaH">${t.chooseArea}</h2>
      <label class="lbl" for="search">${t.searchLabel}</label>
      <input id="search" type="search" placeholder="${t.search}" autocomplete="off">
      <div id="searchResults" class="search-results"></div>
      <div class="grid3">
        <label>${t.province}<select id="provSel">${provinces().map(p => `<option ${p === a.province ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
        <label>${t.city}<select id="citySel">${citiesOf(a.province).map(c => `<option ${c === a.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <label>${t.area}<select id="areaSel">${areasOf(a.city).map(x => `<option value="${x.id}" ${x.id === areaId ? 'selected' : ''}>${x.name} — ${x.locality}</option>`).join('')}</select></label>
      </div>
    </section>

    <section class="card status-card" aria-labelledby="dashH">
      <h2 id="dashH">${t.dashboard}</h2>
      <p class="selected">${t.selected}: <strong>${a.city} — ${a.name}, ${a.locality}</strong> <span class="badge">DEMO</span></p>
      <p class="status-line" role="status" aria-live="polite">${t.status[cs.state]}</p>
      ${cs.state === 'unverified' ? `<p>${t.leaning[cs.leaning]}</p>` : ''}
      <p>${t.confidence}: <strong dir="ltr">${cs.confidence}%</strong> · ${cs.total} ${t.reports} (🔴 ${cs.gone} / 🟢 ${cs.back})</p>
      <p class="demo">${t.verifiedNote}</p>
      <div class="grid2">
        <div class="mini"><span>${sched.off ? t.restoration : t.nextOutage}</span>
          <strong dir="ltr">${fmtH(sched.until)}</strong> <span>(${t.in} ${dur(sched.mins)})</span></div>
        <div class="mini"><span>${t.lastUpdated}</span>
          <strong>${cs.lastAt ? `${fmtTime(cs.lastAt)} · ${ago(cs.lastAt, t)}` : t.never}</strong></div>
      </div>
      <p class="demo">${t.estimate}</p>
    </section>

    <section class="card" id="schedule" aria-labelledby="schedH">
      <h2 id="schedH">${t.schedule} — ${a.city}, ${a.name} <span class="badge">DEMO</span></h2>
      <div class="timeline">${a.slots.map(([s, e]) => {
        const h = new Date().getHours();
        return `<div class="slot ${h >= s && h < e ? 'active' : ''}"><span dir="ltr">${fmtH(s)}</span><span class="arrow" aria-hidden="true">→</span><span dir="ltr">${fmtH(e)}</span></div>`;
      }).join('')}</div>
      <h3>${t.upcoming}</h3>
      <ul class="plain">${upcoming.map(u => `<li>${u.dayOffset ? t.tomorrow : t.today} · <span dir="ltr">${fmtH(u.startH)} → ${fmtH(u.endH)}</span>${u.active ? ' 🔴' : ''}</li>`).join('')}</ul>
      <h3>${t.history}</h3>
      <ul class="plain">${reports.slice(0, 5).map(r => `<li>${r.kind === 'gone' ? '🔴' : '🟢'} ${r.kind === 'gone' ? t.gone.replace('⚡ ', '') : t.back.replace('⚡ ', '')} · ${fmtTime(r.at)} · ${ago(r.at, t)} · ${r.mine ? t.yourReport : t.demoReport}${r.corrected ? ` (${t.corrected})` : ''}</li>`).join('') || `<li>${t.never}</li>`}</ul>
      <h3>${t.officialVs}</h3>
      <p class="demo">${t.officialNote}</p>
    </section>

    <section class="card" id="report" aria-labelledby="repH">
      <h2 id="repH">${t.reportTitle}</h2>
      <div class="btnrow">
        <button id="repGone" class="danger" aria-label="${t.gone}">${t.gone}</button>
        <button id="repBack" class="good" aria-label="${t.back}">${t.back}</button>
      </div>
      <h3>${t.latestReports}</h3>
      <ul class="plain">${reports.slice(0, 6).map(r => `<li>${r.kind === 'gone' ? '🔴' : '🟢'} ${fmtTime(r.at)} · ${ago(r.at, t)} · ${r.mine ? t.yourReport : t.demoReport}${r.corrected ? ` (${t.corrected})` : ''}</li>`).join('') || `<li>${t.never}</li>`}</ul>
    </section>

    <section class="card" id="ups" aria-labelledby="upsH">
      <h2 id="upsH">${t.ups}</h2>
      <div class="grid">
        <label>${t.voltage}<select id="u-voltage">${[12, 24, 48].map(v => `<option value="${v}" ${ups.voltage === v ? 'selected' : ''}>${v}V</option>`).join('')}</select></label>
        <label>${t.ah}<input type="number" id="u-ah" min="10" max="1000" step="10" value="${ups.ah}"></label>
        <label>${t.battType}<select id="u-type">${Object.keys(BATTERY_TYPES).map(k => `<option value="${k}" ${ups.type === k ? 'selected' : ''}>${t.types[k]}</option>`).join('')}</select></label>
        <label>${t.health}<input type="number" id="u-health" min="30" max="100" value="${ups.health}"></label>
        <label>${t.dod}<input type="number" id="u-dod" min="10" max="95" value="${ups.dod}"></label>
        <label>${t.eff}<input type="number" id="u-efficiency" min="50" max="99" value="${ups.efficiency}"></label>
        <label>${t.load}<input type="number" id="u-loadW" min="1" max="10000" step="1" value="${ups.loadW}"></label>
        <label>${t.outageH}<input type="number" id="u-outageHours" min="0" max="24" step="0.5" value="${ups.outageHours}"></label>
      </div>
      <p class="addload">${t.addLoad}
        ${[['fan', 75], ['light', 12], ['fridge', 150], ['tv', 100]].map(([k, w]) => `<button type="button" class="chip" data-add="${w}">+ ${t.appliances[k]}</button>`).join('')}
      </p>
      <div id="upsOut">${upsResultHtml(t)}</div>
    </section>

    <section class="card" id="tips" aria-labelledby="tipsH">
      <h2 id="tipsH">${t.tips}</h2>
      ${t.tipGroups.map(([h, items]) => `<h3>${h}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')}
      <h3>🌡️ ${t.heat}</h3>
      <ul>${t.heatTips.map(i => `<li>${i}</li>`).join('')}</ul>
    </section>

    <section class="card" aria-labelledby="notifH">
      <h2 id="notifH">${t.notif}</h2>
      ${Object.entries(t.notifOpts).map(([k, v]) => `
        <label class="toggle"><input type="checkbox" data-notif="${k}" ${notifPrefs[k] ? 'checked' : ''}> ${v}</label>`).join('')}
      <p class="demo">${t.notifNote}</p>
    </section>

    <section class="card" id="impact" aria-labelledby="impactH">
      <h2 id="impactH">${t.impact}</h2>
      <div class="stats">
        <div class="stat"><strong dir="ltr">${impact.totalReports}</strong><span>${t.impactLabels.total}</span></div>
        <div class="stat"><strong dir="ltr">${impact.areasCovered}</strong><span>${t.impactLabels.areas}</span></div>
        <div class="stat"><strong dir="ltr">${verifiedOutage}</strong><span>${t.impactLabels.outage}</span></div>
        <div class="stat"><strong dir="ltr">${impact.restorationReports}</strong><span>${t.impactLabels.restored}</span></div>
        <div class="stat"><strong dir="ltr">${impact.contributors}</strong><span>${t.impactLabels.contributors}</span></div>
        <div class="stat"><strong dir="ltr">${impact.households}</strong><span>${t.impactLabels.households}</span></div>
      </div>
      <p class="demo">${t.impactNote}</p>
    </section>

    <section class="card" aria-labelledby="aboutH">
      <h2 id="aboutH">${t.about}</h2>
      <p>${t.problem}</p><p>${t.solution}</p><p>${t.impactText}</p>
      <p class="demo">${t.privacy}</p>
    </section>

    <footer>${t.footer}<br><span dir="ltr">${TAGLINE}</span></footer>
  </main>
  ${showOnboard ? `
  <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="obH">
    <div class="modal">
      <img src="/icon.svg" alt="" width="72" height="72">
      <h2 id="obH">${t.onboardTitle}</h2>
      <p>${t.onboardBody}</p>
      <p dir="ltr" class="tagline">${TAGLINE}</p>
      <div class="btnrow">
        <button id="obDemo" class="accent big-btn">${t.exploreDemo}</button>
        <button id="obStart" class="good big-btn">${t.start}</button>
      </div>
    </div>
  </div>` : ''}`;

  bind(t);
}

function closeOnboard() {
  showOnboard = false; onboarded = true; store.set('bs-onboarded', true);
  render(); $('#home').scrollIntoView({ behavior: 'smooth' });
}
document.addEventListener('keydown', (e) => { if (showOnboard && e.key === 'Escape') closeOnboard(); });

function bind(t) {
  $('#langBtn').onclick = () => { lang = lang === 'ur' ? 'en' : 'ur'; store.set('bs-lang', lang); toast = ''; render(); };
  $('#bigBtn').onclick = () => { big = !big; store.set('bs-big', big); render(); };
  $('#contrastBtn').onclick = () => { contrast = !contrast; store.set('bs-contrast', contrast); render(); };
  $('#demoBtn').onclick = () => { if (showOnboard) closeOnboard(); else $('#schedule').scrollIntoView({ behavior: 'smooth' }); };
  if ($('#obDemo')) { $('#obDemo').onclick = closeOnboard; $('#obDemo').focus(); }
  if ($('#obStart')) $('#obStart').onclick = closeOnboard;

  $('#provSel').onchange = (e) => { const c = citiesOf(e.target.value)[0]; areaId = areasOf(c)[0].id; store.set('bs-area', areaId); toast = ''; render(); };
  $('#citySel').onchange = (e) => { areaId = areasOf(e.target.value)[0].id; store.set('bs-area', areaId); toast = ''; render(); };
  $('#areaSel').onchange = (e) => { areaId = e.target.value; store.set('bs-area', areaId); toast = ''; render(); };
  $('#search').oninput = (e) => {
    const hits = searchAreas(e.target.value);
    $('#searchResults').innerHTML = e.target.value.trim()
      ? (hits.length
        ? hits.map(x => `<button type="button" class="hit" data-area="${x.id}">${esc(x.city)} — ${esc(x.name)}, ${esc(x.locality)} <span class="badge">DEMO</span></button>`).join('')
        : `<p class="demo">${t.noResults}</p>`)
      : '';
    document.querySelectorAll('[data-area]').forEach(b => b.onclick = () => {
      areaId = b.dataset.area; store.set('bs-area', areaId); toast = ''; render();
    });
  };

  const report = (kind) => {
    const mine = myReports[areaId] || [];
    const check = canReport(mine, kind);
    if (!check.ok) { toast = check.reason === 'duplicate' ? t.duplicate : t.cooldown; render(); return; }
    if (check.correction) {
      const latest = [...mine].filter(r => !r.corrected).sort((x, y) => y.at - x.at)[0];
      if (latest) latest.corrected = true;
    }
    mine.push({ kind, at: Date.now() });
    myReports[areaId] = mine;
    store.set('bs-my-reports', myReports);
    toast = check.correction ? t.correctionDone : t.thanks;
    render();
  };
  $('#repGone').onclick = () => report('gone');
  $('#repBack').onclick = () => report('back');

  const upsBind = (id, key) => {
    const el = $(id);
    el.oninput = () => {
      ups[key] = key === 'type' ? el.value : Number(el.value);
      if (key === 'type') { ups.dod = BATTERY_TYPES[el.value].dod; $('#u-dod').value = ups.dod; }
      store.set('bs-ups', ups);
      $('#upsOut').innerHTML = upsResultHtml(t);
    };
  };
  ['voltage', 'ah', 'type', 'health', 'dod', 'efficiency', 'loadW', 'outageHours']
    .forEach(k => upsBind(`#u-${k}`, k));
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    ups.loadW = Math.min(10000, (Number(ups.loadW) || 0) + Number(b.dataset.add));
    $('#u-loadW').value = ups.loadW;
    store.set('bs-ups', ups);
    $('#upsOut').innerHTML = upsResultHtml(t);
  });

  document.querySelectorAll('[data-notif]').forEach(cb => cb.onchange = () => {
    notifPrefs[cb.dataset.notif] = cb.checked;
    store.set('bs-notif', notifPrefs);
  });
}

// Brief loading state, then the app (no fake data is fetched — demo data is local).
document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
$('#app').innerHTML = `<div class="loading" role="status"><img src="/icon.svg" alt="" width="64" height="64"><p>${T[lang].loading}</p></div>`;
setTimeout(render, 350);
setInterval(() => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (!showOnboard && !['INPUT', 'SELECT', 'TEXTAREA'].includes(tag)) render();
}, 60000);
