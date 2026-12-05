// ===================== Lưu trữ =====================
const KEY = 'khoe.v1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
function ensure() {
  for (const k of ['foods', 'water', 'workouts', 'weights', 'meas', 'sleep', 'feel', 'nextKg', 'override', 'applied']) S[k] = S[k] || {};
  for (const k of ['custom', 'recent', 'inbody', 'photos']) S[k] = S[k] || [];
  S.goals = S.goals || null;
}
ensure();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Bộ nhớ đầy – hãy sao lưu và xoá bớt dữ liệu cũ'); } }

// Ảnh lưu trong IndexedDB (localStorage quá nhỏ cho ảnh)
const IDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('khoe-anh', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('img');
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async put(k, blob) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('img', 'readwrite'); t.objectStore('img').put(blob, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); },
  async get(k) { const db = await this.open(); return new Promise(res => { const q = db.transaction('img').objectStore('img').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); },
  async del(k) { const db = await this.open(); return new Promise(res => { const t = db.transaction('img', 'readwrite'); t.objectStore('img').delete(k); t.oncomplete = res; }); },
  async all() { const db = await this.open(); return new Promise(res => { const out = {}; const c = db.transaction('img').objectStore('img').openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); }; }); },
};
const urlCache = {};
async function imgURL(k) { if (!k) return ''; if (urlCache[k]) return urlCache[k]; const b = await IDB.get(k); if (!b) return ''; return (urlCache[k] = URL.createObjectURL(b)); }
// Chọn file: ô chọn phải nằm trong trang, nếu không Safari trên iPhone có thể không báo lại ảnh đã chọn
function pickFile(accept, cb) {
  document.querySelectorAll('input.pick').forEach(x => x.remove());
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.className = 'pick';
  inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
  document.body.append(inp);
  inp.addEventListener('change', async () => { const f = inp.files && inp.files[0]; if (f) { try { await cb(f); } catch (e) { console.error(e); toast('Không mở được file này'); } } inp.remove(); });
  inp.click();
}
function shrink(file, max = 1400, q = .85) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => { URL.revokeObjectURL(img.src); res(b); }, 'image/jpeg', q);
    };
    img.onerror = rej; img.src = URL.createObjectURL(file);
  });
}

// ===================== Tiện ích =====================
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dkey(new Date());
const pdate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = pdate(k); d.setDate(d.getDate() + n); return dkey(d); };
const diffDays = (a, b) => Math.round((pdate(b) - pdate(a)) / 864e5);
const fmt = (n, d = 0) => (n == null || isNaN(n)) ? '–' : Number(n).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const fmt1 = n => fmt(n, 1);
const sd = k => { const d = pdate(k); return `${d.getDate()}/${d.getMonth() + 1}`; };
const DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const DOW2 = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const longDate = k => { const d = pdate(k); return `${DOW[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}`; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const weekStart = k => { const d = pdate(k); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return dkey(d); }; // thứ Hai
const range = (a, b) => { const out = []; for (let k = a; k <= b; k = addDays(k, 1)) out.push(k); return out; };
const sum = a => a.reduce((x, y) => x + (y || 0), 0);
const avg = a => { const v = a.filter(x => x != null); return v.length ? sum(v) / v.length : null; };

// ===================== Cơ thể & mục tiêu =====================
const P = () => S.profile;
function sortedKeys(o) { return Object.keys(o).sort(); }
function weightOn(k) { // cân nặng gần nhất tính đến ngày k
  let best = null, bd = '';
  for (const d of sortedKeys(S.weights)) if (d <= k && d >= bd) { best = S.weights[d]; bd = d; }
  for (const ib of S.inbody) if (ib.date <= k && ib.date >= bd && ib.w) { best = ib.w; bd = ib.date; }
  return best ?? P()?.weight;
}
const curWeight = () => weightOn(today());
const lastIB = () => S.inbody.slice().sort((a, b) => a.date < b.date ? -1 : 1).at(-1) || null;
const ibSorted = () => S.inbody.slice().sort((a, b) => a.date < b.date ? -1 : 1);
const bmi = () => { const w = curWeight(), h = P()?.height / 100; return w && h ? w / (h * h) : null; };
const bmiLabel = b => b == null ? '' : b < 18.5 ? 'Thiếu cân' : b < 23 ? 'Bình thường' : b < 25 ? 'Thừa cân nhẹ' : b < 30 ? 'Thừa cân' : 'Béo phì';
const pbfRange = () => P()?.sex === 'nu' ? [18, 28] : [10, 20];
function pbfNow() { const ib = lastIB(); return ib?.pbf ?? null; }

function goalKind() {
  const p = P(); if (p.goal && p.goal !== 'auto') return p.goal;
  const ib = lastIB();
  if (ib?.pbf) {
    const [lo, hi] = pbfRange();
    if (ib.pbf > hi) return 'giam';
    const seg = ib.seg || {};
    if (ib.pbf < lo || ['la', 'ra', 'll', 'rl', 'tr'].some(k => seg[k] === 'thieu')) return 'tang';
    return 'giu';
  }
  const b = bmi(); if (b == null) return 'giu';
  return b >= 23 ? 'giam' : b < 19 ? 'tang' : 'giu';
}
const GOALN = { giam: 'Giảm mỡ, giữ cơ', giu: 'Giữ dáng, săn chắc', tang: 'Tăng cơ' };

function bmrInfo() {
  const p = P(), w = curWeight(), ib = lastIB();
  if (ib?.bmr) return { v: ib.bmr, src: `BMR từ InBody ${sd(ib.date)}` };
  if (ib?.pbf && w) return { v: Math.round(370 + 21.6 * w * (1 - ib.pbf / 100)), src: 'tính từ khối nạc (InBody)' };
  const v = 10 * w + 6.25 * p.height - 5 * p.age + (p.sex === 'nu' ? -161 : 5);
  return { v: Math.round(v), src: 'ước tính theo chiều cao, cân nặng, tuổi' };
}
function activityFactor() { const n = P().sessions || 3; return n <= 2 ? 1.375 : n <= 4 ? 1.45 : 1.55; }
function targets() {
  const p = P(), w = curWeight(), g = goalKind(), bm = bmrInfo();
  const tdee = bm.v * activityFactor();
  const pbf = pbfNow(); const [, hi] = pbfRange();
  let delta = g === 'giam' ? -((pbf && pbf > hi + 5) ? 500 : 400) : g === 'tang' ? 250 : 0;
  let kcal = tdee + delta + (p.kcalAdj || 0);
  const floor = Math.max(bm.v, p.sex === 'nu' ? 1200 : 1500);
  kcal = Math.round(Math.max(kcal, floor) / 10) * 10;
  const lean = pbf ? w * (1 - pbf / 100) : null;
  let prot = g === 'giam' ? 1.8 * w : g === 'tang' ? 2.0 * w : 1.6 * w;
  if (lean) prot = Math.min(prot, 2.4 * lean);
  prot = Math.round(prot / 5) * 5;
  const fat = Math.round(kcal * 0.27 / 9);
  const carb = Math.max(50, Math.round((kcal - prot * 4 - fat * 9) / 4));
  const water = Math.round(w * 35 / 100) / 10; // lít
  return { kcal, prot, fat, carb, water, tdee: Math.round(tdee), bmr: bm.v, bmrSrc: bm.src, goal: g, delta };
}

// ===================== Ăn uống =====================
const dayFoods = k => S.foods[k] || [];
function dayTotals(k) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const it of dayFoods(k)) { t.kcal += it.kcal; t.p += it.p; t.c += it.c; t.f += it.f; }
  return t;
}
const MEALS = [['sang', 'Bữa sáng'], ['trua', 'Bữa trưa'], ['phu', 'Bữa phụ'], ['toi', 'Bữa tối']];
function mealNow() { const h = new Date().getHours(); return h < 10 ? 'sang' : h < 14 ? 'trua' : h < 17 ? 'phu' : 'toi'; }

// ===================== Lịch tập =====================
const DAY_PATTERN = { 1: [3], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };
function startKey() { return P().start || today(); }
const weeksIn = () => Math.floor(diffDays(startKey(), today()) / 7);
function weakAreas() {
  const seg = lastIB()?.seg || {};
  return { arms: seg.la === 'thieu' || seg.ra === 'thieu', legs: seg.ll === 'thieu' || seg.rl === 'thieu' };
}
function weekPlan(anyDay) { // trả về {dow: session}
  const p = P(), n = clamp(p.sessions || 3, 1, 7);
  const places = p.places || ['gym'];
  const gymOK = places.includes('gym'), runOK = places.includes('run');
  let r = 0; if (runOK && gymOK) r = n >= 5 ? 2 : n >= 2 ? 1 : 0; else if (runOK) r = n;
  const g = n - r;
  let gt = { 0: [], 1: ['fbA'], 2: ['fbA', 'fbB'], 3: ['fbA', 'fbB', 'fbC'], 4: ['upA', 'loA', 'upB', 'loB'], 5: ['upA', 'loA', 'core', 'upB', 'loB'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'], 7: ['push', 'pull', 'legs', 'core', 'push', 'pull', 'legs'] }[g].slice();
  const wk = weakAreas();
  if (wk.arms && g >= 4) gt[gt.lastIndexOf(gt.includes('loB') ? 'loB' : gt.at(-1))] = 'arms';
  else if (wk.legs && g >= 4 && gt.includes('upB')) gt[gt.indexOf('upB')] = 'loB';
  const weeks = weeksIn();
  const runSeq = !gymOK ? (weeks < 4 ? ['easy', 'walk', 'easy', 'easy', 'walk', 'easy', 'walk'] : ['easy', 'interval', 'steady', 'long', 'easy', 'walk', 'steady'])
    : (weeks < 4 ? ['easy', 'walk'] : ['steady', 'interval']);
  // xen kẽ gym và chạy
  const seq = []; let gi = 0, ri = 0;
  for (let i = 0; i < n; i++) {
    const wantRun = r && (ri < r) && (gi >= g || (i % Math.ceil(n / r) === Math.ceil(n / r) - 1));
    if (wantRun) seq.push({ kind: 'run', id: runSeq[ri++ % runSeq.length] }); else if (gi < g) seq.push({ kind: 'gym', id: gt[gi++] }); else seq.push({ kind: 'run', id: runSeq[ri++ % runSeq.length] });
  }
  const out = {}; DAY_PATTERN[n].forEach((d, i) => out[d] = seq[i]);
  return out;
}
function scheme() {
  const g = goalKind(), beginner = weeksIn() < 3;
  if (g === 'giam') return { sets: 3, reps: '12–15', rest: 60 };
  if (g === 'tang') return { sets: beginner ? 3 : 4, reps: '8–12', rest: 90 };
  return { sets: 3, reps: '10–12', rest: 75 };
}
function nExercises(min) { return min <= 30 ? 4 : min <= 45 ? 5 : min <= 60 ? 6 : 8; }
function buildSession(sess) { // -> {kind,id,name,min,items:[{ex,sets,reps,type}], kcal}
  const p = P(), min = p.minutes || 45, w = curWeight();
  if (sess.kind === 'run') {
    const R = RUNS[sess.id]; const main = Math.max(10, min - sum(R.parts.map(x => x[1])));
    const parts = R.parts.map(x => [x[0], x[1] || main, x[2]]);
    return { kind: 'run', id: sess.id, name: R.n, min, parts, km: Math.round(R.km * min / 60 * 10) / 10, kcal: Math.round(R.met * w * min / 60) };
  }
  const T = TEMPLATES[sess.id]; const sc = scheme(); const wk = weakAreas();
  let ids = T.ex.slice();
  if (wk.arms && !['arms', 'stretch'].includes(sess.id)) { // đưa bài tay lên trước khi cơ tay thiếu
    const armIds = ids.filter(i => EX[i].g === 'tay'); ids = [...ids.filter(i => EX[i].g !== 'tay').slice(0, 3), ...armIds, ...ids.filter(i => EX[i].g !== 'tay').slice(3)];
  }
  const k = sess.id === 'stretch' ? ids.length : Math.min(ids.length, nExercises(min));
  ids = ids.slice(0, k);
  const items = ids.map(id => {
    const e = EX[id];
    if (e.t === 'cardio') return { ex: id, type: 'cardio', sets: 1, reps: sess.id === 'stretch' ? '8 phút' : '10–15 phút' };
    if (e.t === 'time') return { ex: id, type: 'time', sets: e.g === 'gianco' ? 2 : 3, reps: e.g === 'gianco' ? '30 giây' : '30–45 giây' };
    return { ex: id, type: 'rep', sets: sc.sets, reps: sc.reps };
  });
  const met = sess.id === 'stretch' ? 2.5 : 5;
  return { kind: 'gym', id: sess.id, name: T.n, min, items, rest: sc.rest, kcal: Math.round(met * w * min / 60) };
}
function readiness(k) {
  const sl = S.sleep[k], fe = S.feel[k];
  if (fe === 1) return { light: true, why: 'Bạn thấy mệt hôm nay, nên app đổi sang buổi nhẹ để hồi phục.' };
  if (sl != null && sl < 6) return { light: true, why: `Đêm qua bạn ngủ ${fmt1(sl)} tiếng (dưới 6 tiếng), nên app đổi sang buổi nhẹ.` };
  const why = sl != null ? `Đêm qua bạn ngủ ${fmt1(sl)} tiếng${fe === 3 ? ' và thấy khỏe' : ''}, giữ mức tập bình thường.` : 'Nhớ ghi giờ ngủ và cảm giác ở tab Cơ thể để app điều chỉnh buổi tập cho hợp.';
  return { light: false, why };
}
function sessionFor(k) { // buổi tập của ngày k (có thể null = nghỉ)
  if (S.override[k]) return { ...S.override[k], chosen: true };
  const plan = weekPlan(k)[pdate(k).getDay()];
  if (!plan) return null;
  const rd = readiness(k);
  if (rd.light && k === today()) return { kind: plan.kind === 'run' ? 'run' : 'gym', id: plan.kind === 'run' ? 'walk' : 'stretch', light: true, why: rd.why, orig: plan };
  return { ...plan, why: rd.why };
}
const dayWorkouts = k => S.workouts[k] || [];
const doneOn = k => dayWorkouts(k).length > 0;
function lastSets(exId, beforeKey) { // lần tập gần nhất của bài
  const days = sortedKeys(S.workouts).filter(d => !beforeKey || d < beforeKey).reverse();
  for (const d of days) for (const w of S.workouts[d]) for (const e of (w.ex || [])) if (e.id === exId && e.sets.some(s => s.done)) return { date: d, sets: e.sets.filter(s => s.done) };
  return null;
}
const est1RM = (kg, r) => kg * (1 + r / 30);
function bestLift(exId, untilKey, fromKey) {
  let b = 0;
  for (const d of sortedKeys(S.workouts)) { if ((untilKey && d > untilKey) || (fromKey && d < fromKey)) continue; for (const w of S.workouts[d]) for (const e of (w.ex || [])) if (e.id === exId) for (const s of e.sets) if (s.done && s.kg) b = Math.max(b, est1RM(s.kg, s.r || 1)); }
  return b;
}
function volume(from, to) { let v = 0; for (const d of range(from, to)) for (const w of dayWorkouts(d)) for (const e of (w.ex || [])) for (const s of e.sets) if (s.done) v += (s.kg || 0) * (s.r || 0); return v; }
function runMET(kmh) { return kmh < 6.5 ? 4.3 : kmh < 8 ? 7 : kmh < 9.7 ? 8.3 : kmh < 11 ? 9.8 : 11; }
const OTHER = [['Đi bộ', 3.5], ['Đạp xe', 6.8], ['Bơi', 7], ['Cầu lông', 5.5], ['Pickleball', 5], ['Bóng đá', 7], ['Yoga', 2.5], ['Nhảy dây', 11], ['Leo cầu thang', 8], ['Nhảy / zumba', 6.5]];
const burnedOn = k => sum(dayWorkouts(k).map(w => w.kcal));

// ===================== Đánh giá =====================
function period(kind, ref) {
  ref = ref || today();
  if (kind === 'week') { const a = weekStart(ref); return { a, b: addDays(a, 6), label: `Tuần ${sd(a)} – ${sd(addDays(a, 6))}`, prev: addDays(a, -7) }; }
  if (kind === 'month') { const d = pdate(ref); const a = dkey(new Date(d.getFullYear(), d.getMonth(), 1)); const b = dkey(new Date(d.getFullYear(), d.getMonth() + 1, 0)); return { a, b, label: `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`, prev: dkey(new Date(d.getFullYear(), d.getMonth() - 1, 1)) }; }
  const y = pdate(ref).getFullYear(); return { a: `${y}-01-01`, b: `${y}-12-31`, label: `Năm ${y}`, prev: `${y - 1}-06-01` };
}
function bodyAt(k) { // ước tính mỡ / cơ tại ngày k từ lần InBody gần nhất
  const ib = ibSorted().filter(x => x.date <= k).at(-1);
  return ib ? { fat: ib.bfm, mus: ib.smm, pbf: ib.pbf, date: ib.date } : null;
}
function review(kind, ref) {
  const pr = period(kind, ref), T = targets();
  const end = pr.b < today() ? pr.b : today();
  const start = pr.a > startKey() ? pr.a : startKey();
  if (end < start) return { pr, empty: true };
  const days = range(start, end);
  const logged = days.filter(d => dayFoods(d).length);
  const eatOK = logged.filter(d => Math.abs(dayTotals(d).kcal - T.kcal) <= T.kcal * 0.1).length;
  const protOK = logged.filter(d => dayTotals(d).p >= T.prot * 0.9).length;
  let planned = 0, done = 0;
  for (const d of days) { const s = sessionFor(d); if (s && d !== today()) planned++; else if (s && doneOn(d)) planned++; if (doneOn(d)) done++; }
  const sleeps = days.map(d => S.sleep[d]).filter(x => x != null);
  const sleepAvg = avg(sleeps);
  const waterPct = avg(days.map(d => S.water[d] != null ? Math.min(1, S.water[d] / 1000 / T.water) : (dayFoods(d).length ? 0 : null)));
  // hiệu quả
  const b0 = bodyAt(addDays(start, -1)) || bodyAt(start), b1 = bodyAt(end);
  const w0 = weightOn(addDays(start, -1)), w1 = weightOn(end);
  const fatCh = (b0 && b1 && b1.date !== b0.date) ? b1.fat - b0.fat : null;
  const musCh = (b0 && b1 && b1.date !== b0.date) ? b1.mus - b0.mus : null;
  const wCh = (w0 != null && w1 != null) ? w1 - w0 : null;
  const expected = T.delta * days.length / 7700; // kg (âm = giảm)
  // hiệu suất
  const vol = volume(start, end), pl = period(kind, pr.prev), volPrev = volume(pl.a, pl.b);
  const prs = [];
  for (const id of Object.keys(EX)) { const now = bestLift(id, end, start), before = bestLift(id, addDays(start, -1)); if (now && now > before * 1.001 && before) prs.push({ id, v: now }); }
  const runs = days.flatMap(d => dayWorkouts(d).filter(w => w.type === 'run' && w.km && w.min).map(w => ({ d, pace: w.min / w.km, km: w.km })));
  // điểm
  const nd = days.length;
  const sEat = logged.length ? eatOK / nd : 0, sProt = logged.length ? protOK / nd : 0;
  const sWork = planned ? Math.min(1, done / planned) : (done ? 1 : 0.5);
  const sSleep = sleepAvg != null ? clamp((sleepAvg - 5) / 2.5, 0, 1) : 0.5;
  const sWater = waterPct ?? 0.5;
  let sEff = 0.5;
  const ch = fatCh ?? wCh;
  if (ch != null && T.goal === 'giam') sEff = clamp(expected ? ch / expected : 0.5, 0, 1.2);
  else if (ch != null && T.goal === 'tang') sEff = clamp((musCh ?? -ch) > 0 ? 1 : 0.4, 0, 1);
  else if (ch != null) sEff = Math.abs(ch) < 0.5 * nd / 7 ? 1 : 0.5;
  const score = Math.round(100 * (0.22 * sEat + 0.13 * sProt + 0.25 * sWork + 0.15 * sSleep + 0.1 * sWater + 0.15 * Math.min(1, sEff)));
  return { pr, days: nd, logged: logged.length, eatOK, protOK, planned, done, sleepAvg, waterPct, fatCh, musCh, wCh, expected, vol, volPrev, prs, runs, score, T };
}
function scoreLabel(s) { return s >= 85 ? 'Rất tốt' : s >= 70 ? 'Tốt' : s >= 55 ? 'Khá' : s >= 40 ? 'Cần cố gắng' : 'Chưa đạt'; }

// Gợi ý điều chỉnh cho tuần tới (từ đánh giá tuần trước đó)
function suggestions() {
  const last = review('week', addDays(weekStart(today()), -1));
  if (last.empty) return { list: [], r: last };
  const T = last.T, out = [], p = P();
  const ch = last.fatCh ?? last.wCh;
  if (T.goal === 'giam' && ch != null && last.eatOK >= 4) {
    const w = curWeight();
    if (ch < -0.01 * w) out.push({ id: 'kcal+', cat: 'an', t: 'Ăn thêm 100 kcal mỗi ngày', d: `Tuần qua giảm ${fmt1(-ch)} kg, nhanh hơn 1% cân nặng/tuần, dễ mất cơ.`, apply: () => p.kcalAdj = (p.kcalAdj || 0) + 100 });
    else if (ch > last.expected * 0.4) out.push({ id: 'kcal-', cat: 'an', t: 'Giảm 100 kcal mỗi ngày', d: `Bạn ăn đúng ${last.eatOK}/7 ngày nhưng ${ch > 0 ? 'cân/mỡ còn tăng' : 'giảm chậm hơn dự kiến'}.`, apply: () => p.kcalAdj = (p.kcalAdj || 0) - 100 });
    else out.push({ id: 'keep', cat: 'an', t: `Giữ ${fmt(T.kcal)} kcal`, d: 'Tốc độ giảm đang vừa phải, không cần đổi.', apply: () => { } });
  }
  if (last.logged && last.eatOK < 4) out.push({ id: 'eat', cat: 'an', t: 'Ghi món ăn đều hơn', d: `Chỉ ${last.eatOK}/7 ngày ăn đúng mục tiêu. Thử chuẩn bị trước bữa trưa và bữa tối.`, tip: true });
  if (last.logged && last.protOK < 5) out.push({ id: 'prot', cat: 'an', t: 'Thêm khoảng 20g đạm mỗi ngày', d: 'Gợi ý: 100g ức gà, 3 quả trứng, 1 hộp sữa chua Hy Lạp hoặc 1 muỗng whey.', tip: true });
  // tăng tạ
  for (const id of Object.keys(EX)) {
    if (EX[id].t !== 'rep') continue;
    const l1 = lastSets(id), l2 = l1 && lastSets(id, l1.date);
    if (!l1 || !l2) continue;
    const kg = Math.max(...l1.sets.map(s => s.kg || 0));
    const okReps = s => (s.r || 0) >= (scheme().reps.includes('15') ? 15 : 12);
    if (kg && l1.sets.length >= 3 && l1.sets.every(okReps) && l2.sets.every(okReps) && Math.max(...l2.sets.map(s => s.kg || 0)) === kg) {
      const step = EX[id].g === 'chan' ? 5 : 2.5;
      out.push({ id: 'kg-' + id, cat: 'tap', t: `Tăng ${EX[id].n} lên ${fmt1(kg + step)} kg`, d: `Bạn làm đủ số lần với ${fmt1(kg)} kg hai buổi liên tiếp.`, apply: () => S.nextKg[id] = kg + step });
    }
  }
  if (last.planned && last.done < last.planned - 1) out.push({ id: 'sess-', cat: 'tap', t: `Giảm còn ${Math.max(1, p.sessions - 1)} buổi/tuần`, d: `Tuần qua tập ${last.done}/${last.planned} buổi. Lịch vừa sức sẽ dễ duy trì hơn.`, apply: () => p.sessions = Math.max(1, p.sessions - 1) });
  else if (last.planned && last.done >= last.planned && last.score >= 85 && p.sessions < 6) out.push({ id: 'sess+', cat: 'tap', t: `Tăng lên ${p.sessions + 1} buổi/tuần`, d: `Bạn hoàn thành đủ lịch và đạt ${last.score} điểm. Có thể tăng thêm.`, apply: () => p.sessions = p.sessions + 1 });
  const wk = weakAreas();
  if (wk.arms) out.push({ id: 'arms', cat: 'tap', t: 'Ưu tiên bài tay & vai', d: 'InBody cho thấy cơ tay đang thiếu. App đã đưa bài tay lên đầu mỗi buổi.', tip: true });
  if ((lastIB()?.vfl || 0) >= 10) out.push({ id: 'vfl', cat: 'tap', t: 'Thêm 2 buổi đi bộ nhanh 30 phút', d: `Mỡ nội tạng cấp ${lastIB().vfl} (nên dưới 10). Đi bộ nhanh và bớt đường giúp giảm nhanh nhất.`, tip: true });
  if (last.sleepAvg != null && last.sleepAvg < 6.5) out.push({ id: 'sleep', cat: 'nghi', t: 'Ngủ trước 23h ít nhất 5 đêm', d: `Tuần qua ngủ trung bình ${fmt1(last.sleepAvg)} tiếng. Ngủ ít làm hồi phục cơ chậm và dễ đói.`, tip: true });
  if (last.waterPct != null && last.waterPct < 0.7) out.push({ id: 'water', cat: 'nghi', t: 'Uống đủ nước', d: `Mới đạt ${Math.round(last.waterPct * 100)}% lượng nước. Để sẵn chai nước ở bàn làm việc.`, tip: true });
  return { list: out, r: last };
}
const isoWeek = k => weekStart(k);
