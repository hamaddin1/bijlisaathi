import './style.css';

// Seeded demo areas with typical load-shedding slots (demo data, clearly labelled).
const AREAS = [
  { id:'lahore-johar', city:'Lahore', name:'Johar Town', slots:[[6,7],[10,11],[14,15],[18,19],[22,23]], reports:{gone:14,back:3} },
  { id:'karachi-nazimabad', city:'Karachi', name:'Nazimabad', slots:[[7,8],[11,12],[15,17],[20,21]], reports:{gone:22,back:5} },
  { id:'faisalabad-madina', city:'Faisalabad', name:'Madina Town', slots:[[5,6],[9,10],[13,14],[17,18],[21,22]], reports:{gone:8,back:9} },
  { id:'multan-gulgasht', city:'Multan', name:'Gulgasht', slots:[[6,8],[12,13],[16,17],[19,21]], reports:{gone:17,back:2} },
  { id:'peshawar-hayatabad', city:'Peshawar', name:'Hayatabad', slots:[[8,9],[12,13],[16,18],[21,22]], reports:{gone:6,back:11} },
  { id:'quetta-satellite', city:'Quetta', name:'Satellite Town', slots:[[5,7],[11,12],[15,16],[18,20]], reports:{gone:19,back:4} },
];

const T = {
  ur:{ tagline:'Bijli kab jayegi, kab aayegi — pehle se pata ho.', area:'Apna ilaqa chunein', nowOn:'Bijli abhi hai', nowOff:'Bijli gayi hui hai',
    nextCut:'Agli katauti', backAt:'Bijli wapas', in:'mein', schedule:'Aaj ka schedule', demo:'Demo data — asal schedule apni bijli company se confirm karein',
    report:'Community report', gone:'Bijli gayi', back:'Bijli aa gayi', people:'logon ne report kiya', thanks:'Shukriya! Aap ki report shamil ho gayi.',
    ups:'UPS Battery Planner', battery:'Battery (Ah)', fans:'Pankhay', lights:'Lights', fridge:'Fridge hai?', yes:'Haan', no:'Nahi',
    backup:'Takreeban backup', hours:'ghantay', advice:'Mashwara', heat:'Garmi mein hifazat', bigText:'Baray haroof',
    heatTips:['Pani zyada piyen, khaas tor par buzurg aur bachay.','Katauti se pehle pani ki bottle fridge mein rakh dein.','Dopehar ki katauti mein thandi, hawa-daar jagah par rahen.','Buzurgon ko har ghantay check karein.'],
    load:'Load', watt:'watt' },
  en:{ tagline:'Know when the power goes — and when it comes back.', area:'Choose your area', nowOn:'Power is ON now', nowOff:'Power is OFF now',
    nextCut:'Next cut', backAt:'Power back', in:'in', schedule:"Today's schedule", demo:'Demo data — confirm the real schedule with your power company',
    report:'Community report', gone:'Power went', back:'Power is back', people:'people reported', thanks:'Thank you! Your report was added.',
    ups:'UPS Battery Planner', battery:'Battery (Ah)', fans:'Fans', lights:'Lights', fridge:'Fridge?', yes:'Yes', no:'No',
    backup:'Estimated backup', hours:'hours', advice:'Advice', heat:'Heat safety', bigText:'Large text',
    heatTips:['Drink more water, especially elders and children.','Chill a water bottle before the cut starts.','Stay in a cool, ventilated place during midday cuts.','Check on elderly family members every hour.'],
    load:'Load', watt:'watts' },
};

let lang = localStorage.getItem('bs-lang') || 'ur';
let areaId = localStorage.getItem('bs-area') || AREAS[0].id;
let big = localStorage.getItem('bs-big') === '1';
let myReports = JSON.parse(localStorage.getItem('bs-reports') || '{}');
let thanked = false;
let ups = { ah: 100, fans: 2, lights: 4, fridge: false };

const $ = (s) => document.querySelector(s);
const area = () => AREAS.find(a => a.id === areaId);
const fmt = (h) => { const hh = ((h % 24) + 24) % 24; const ap = hh < 12 ? 'AM' : 'PM'; const d = hh % 12 === 0 ? 12 : hh % 12; return `${d}:00 ${ap}`; };

function statusNow(a, now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60;
  for (const [s, e] of a.slots) if (h >= s && h < e) return { off: true, until: e, mins: Math.round((e - h) * 60) };
  const next = a.slots.find(([s]) => s > h) || a.slots[0];
  const mins = Math.round(((next[0] > h ? next[0] : next[0] + 24) - h) * 60);
  return { off: false, until: next[0], mins };
}
const dur = (m) => m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m}m`;

function backupHours() {
  const loadW = ups.fans * 75 + ups.lights * 12 + (ups.fridge ? 150 : 0);
  const usableWh = ups.ah * 12 * 0.5; // 50% depth of discharge, lead-acid
  return { loadW, hours: loadW ? usableWh / loadW : 0 };
}

function render() {
  const t = T[lang], a = area(), st = statusNow(a);
  const rep = { gone: a.reports.gone + (myReports[a.id] === 'gone' ? 1 : 0), back: a.reports.back + (myReports[a.id] === 'back' ? 1 : 0) };
  const total = rep.gone + rep.back, gonePct = Math.round(rep.gone / total * 100);
  const bk = backupHours();
  const advice = bk.hours >= 4 ? (lang==='ur'?'Backup acha hai. Fridge katauti mein band rakhen to aur barhega.':'Good backup. Keep the fridge off during cuts to extend it.')
    : bk.hours >= 2 ? (lang==='ur'?'Theek hai, lekin lambi katauti mein pankha kam kar dein.':'OK, but reduce fans during long cuts.')
    : (lang==='ur'?'Backup kam hai — sirf lights aur ek pankha chalain, ya bari battery sochein.':'Low backup — run only lights and one fan, or consider a bigger battery.');

  document.documentElement.lang = lang;
  $('#app').innerHTML = `
  <header>
    <div class="logo">⚡ BijliSaathi</div>
    <div class="tools">
      <button id="langBtn" aria-label="Language">${lang === 'ur' ? 'English' : 'اردو'}</button>
      <button id="bigBtn" aria-label="${t.bigText}" class="${big ? 'on' : ''}">A+</button>
    </div>
  </header>
  <main class="${big ? 'big' : ''}">
    <p class="tagline">${t.tagline}</p>
    <label class="lbl" for="areaSel">${t.area}</label>
    <select id="areaSel">${AREAS.map(x => `<option value="${x.id}" ${x.id===areaId?'selected':''}>${x.city} — ${x.name}</option>`).join('')}</select>

    <section class="card status ${st.off ? 'off' : 'on'}">
      <div class="dot"></div>
      <div>
        <h1>${st.off ? t.nowOff : t.nowOn}</h1>
        <p>${st.off ? t.backAt : t.nextCut}: <strong>${fmt(st.until)}</strong> (${t.in} ${dur(st.mins)})</p>
      </div>
    </section>

    <section class="card">
      <h2>${t.schedule} — ${a.city}, ${a.name}</h2>
      <div class="timeline">${a.slots.map(([s,e]) => {
        const h = new Date().getHours();
        return `<div class="slot ${h>=s&&h<e?'active':''}"><span>${fmt(s)}</span><span class="arrow">→</span><span>${fmt(e)}</span></div>`;
      }).join('')}</div>
      <p class="demo">${t.demo}</p>
    </section>

    <section class="card">
      <h2>${t.report}</h2>
      <div class="bar"><div class="gone" style="width:${gonePct}%"></div></div>
      <p class="repnums">🔴 ${rep.gone} ${t.people} “${t.gone}” · 🟢 ${rep.back} “${t.back}”</p>
      <div class="btnrow">
        <button id="repGone" class="danger">${t.gone}</button>
        <button id="repBack" class="good">${t.back}</button>
      </div>
      ${thanked ? `<p class="thanks">${t.thanks}</p>` : ''}
    </section>

    <section class="card">
      <h2>${t.ups}</h2>
      <div class="grid">
        <label>${t.battery}<input type="number" id="ah" min="20" max="400" step="10" value="${ups.ah}"></label>
        <label>${t.fans}<input type="number" id="fans" min="0" max="10" value="${ups.fans}"></label>
        <label>${t.lights}<input type="number" id="lights" min="0" max="20" value="${ups.lights}"></label>
        <label>${t.fridge}<select id="fridge"><option value="0" ${!ups.fridge?'selected':''}>${t.no}</option><option value="1" ${ups.fridge?'selected':''}>${t.yes}</option></select></label>
      </div>
      <p class="backup">${t.backup}: <strong>${bk.hours.toFixed(1)} ${t.hours}</strong> <span>(${t.load} ${bk.loadW} ${t.watt})</span></p>
      <p><strong>${t.advice}:</strong> ${advice}</p>
    </section>

    <section class="card heat">
      <h2>🌡️ ${t.heat}</h2>
      <ul>${t.heatTips.map(x => `<li>${x}</li>`).join('')}</ul>
    </section>
    <footer>BijliSaathi · #social-good · AWS Amplify Your Ideas</footer>
  </main>`;

  $('#langBtn').onclick = () => { lang = lang === 'ur' ? 'en' : 'ur'; localStorage.setItem('bs-lang', lang); render(); };
  $('#bigBtn').onclick = () => { big = !big; localStorage.setItem('bs-big', big ? '1' : '0'); render(); };
  $('#areaSel').onchange = (e) => { areaId = e.target.value; thanked = false; localStorage.setItem('bs-area', areaId); render(); };
  const report = (kind) => { myReports[areaId] = kind; thanked = true; localStorage.setItem('bs-reports', JSON.stringify(myReports)); render(); };
  $('#repGone').onclick = () => report('gone');
  $('#repBack').onclick = () => report('back');
  const bind = (id, key, num=true) => { $(id).oninput = (e) => { ups[key] = num ? Math.max(0, +e.target.value || 0) : e.target.value === '1'; render(); const el = $(id); el.focus(); if (num) el.setSelectionRange(el.value.length, el.value.length); }; };
  bind('#ah','ah'); bind('#fans','fans'); bind('#lights','lights'); bind('#fridge','fridge',false);
}
render();
setInterval(render, 60000);
