// ===================== Khung giao diện =====================
const U = { tab: 'home', foodDate: today(), trainSeg: 'goi-y', libGroup: 'chan', libQ: '', bodySeg: 'can', chartRange: 30, revSeg: 'week', revRef: today() };
const A = {}; // hành động: data-a="ten"
const ICON = {
  home: '<path d="M3 11l9-7 9 7v9H3z"/>',
  food: '<path d="M7 3v8a3 3 0 006 0V3M10 3v18M17 3c-2 2-2 7 0 9v9"/>',
  gym: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
  body: '<path d="M3 17l6-6 4 4 8-8"/>',
  rep: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  run: '<circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 2 3 3 1"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
};
const svg = (k, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const TABS = [['home', 'Tổng quan'], ['food', 'Ăn uống'], ['train', 'Tập luyện'], ['body', 'Cơ thể'], ['review', 'Đánh giá']];
const TABICON = { home: 'home', food: 'food', train: 'gym', body: 'body', review: 'rep' };
const VIEWS = {};

function render() {
  const v = $('#view');
  if (!P()) { v.innerHTML = viewOnboard(); $('#tabs').innerHTML = ''; return; }
  v.innerHTML = VIEWS[U.tab]();
  $('#tabs').innerHTML = TABS.map(([k, t]) => `<button class="tab ${k === U.tab ? 'on' : ''}" data-a="tab" data-x="${k}">${svg(TABICON[k])}${t}</button>`).join('');
  hydrate();
}
function go(tab) { U.tab = tab; window.scrollTo(0, 0); render(); }
A.tab = el => { if (U.tab === el.dataset.x) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } go(el.dataset.x); };
// ảnh từ IndexedDB: <img data-k="key">
async function hydrate() { for (const im of document.querySelectorAll('img[data-k]')) { const u = await imgURL(im.dataset.k); if (u) im.src = u; } }

let sheetClose = null;
function sheet(html, onClose) {
  closeSheet(true);
  const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.a = 'closeSheet';
  const sh = document.createElement('div'); sh.className = 'sheet'; sh.innerHTML = `<div class="grab"></div>${html}`;
  document.body.append(scrim, sh);
  requestAnimationFrame(() => { scrim.classList.add('show'); sh.classList.add('show'); });
  sheetClose = onClose || null;
  hydrateIn(sh);
  return sh;
}
async function hydrateIn(root) { for (const im of root.querySelectorAll('img[data-k]')) { const u = await imgURL(im.dataset.k); if (u) im.src = u; } }
function closeSheet(instant) {
  const sh = document.querySelectorAll('.sheet'), sc = document.querySelectorAll('.scrim');
  if (sheetClose) { const f = sheetClose; sheetClose = null; f(); }
  sh.forEach(x => x.classList.remove('show')); sc.forEach(x => x.classList.remove('show'));
  setTimeout(() => { sh.forEach(x => x.remove()); sc.forEach(x => x.remove()); }, instant ? 0 : 300);
}
A.closeSheet = () => closeSheet();
function sheetBody(html) { const sh = document.querySelector('.sheet.show') || document.querySelector('.sheet'); if (sh) { sh.innerHTML = `<div class="grab"></div>${html}`; hydrateIn(sh); } }

let toastT;
function toast(msg) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}
function confirmBox(msg, yes, label = 'Đồng ý', danger) {
  sheet(`<h3>${msg}</h3><div class="form"><button class="btn ${danger ? 'danger' : ''}" data-a="cfYes">${label}</button><button class="btn ghost" data-a="closeSheet">Huỷ</button></div>`);
  A.cfYes = () => { closeSheet(); yes(); };
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = A[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (el && A[el.dataset.ch]) A[el.dataset.ch](el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && A[el.dataset.in]) A[el.dataset.in](el, e); });

// ===================== Thành phần dùng chung =====================
function ring(v, t, size = 132, sub, over) {
  const C = 351.9, o = C * (1 - clamp(v / t, 0, 1)), id = 'rg' + size + Math.round(Math.random() * 1e6);
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 132 132"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${over ? '#ffb27a' : '#4cc9a0'}"/><stop offset="1" stop-color="${over ? '#f07a3a' : '#1f9e7a'}"/></linearGradient></defs><circle cx="66" cy="66" r="56" fill="none" stroke-width="12" stroke="#e9efec"/><circle class="prog" cx="66" cy="66" r="56" fill="none" stroke-width="12" stroke-linecap="round" stroke="url(#${id})" stroke-dasharray="${C}" stroke-dashoffset="${o}"/></svg><div class="c"><div><b class="${over ? 'over' : ''}" style="font-size:${size < 110 ? 24 : 30}px">${fmt(v)}</b><span>${sub ?? `/ ${fmt(t)} kcal`}</span></div></div></div>`;
}
const macroBar = (n, a, b, col) => `<div class="macro"><div class="row"><span>${n}</span><b>${fmt(a)} / ${fmt(b)}g</b></div><div class="bar"><i style="width:${clamp(a / b * 100, 0, 100)}%;background:${col}"></i></div></div>`;
const seg = (items, on, act) => `<div class="seg">${items.map(([k, t]) => `<button class="${k === on ? 'on' : ''}" data-a="${act}" data-x="${k}">${t}</button>`).join('')}</div>`;
const chip = (t, on, act, x) => `<button class="chip ${on ? 'on' : ''}" data-a="${act}" data-x="${esc(x)}">${t}</button>`;
function lineChart(series, opt = {}) { // series: [{pts:[[x,y]], col}]
  const W = 330, H = opt.h || 140;
  const all = series.flatMap(s => s.pts.map(p => p[1])).concat(opt.extra || []);
  if (!all.length) return '';
  let mn = Math.min(...all), mx = Math.max(...all); if (mx - mn < 1) { mn -= 0.5; mx += 0.5; } const padv = (mx - mn) * 0.12; mn -= padv; mx += padv;
  const xs = series.flatMap(s => s.pts.map(p => p[0])); const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1;
  const X = x => x1 === x0 ? W / 2 : (x - x0) / (x1 - x0) * W, Y = y => 8 + (mx - y) / (mx - mn) * (H - 16);
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4cc9a0" stop-opacity=".3"/><stop offset="1" stop-color="#4cc9a0" stop-opacity="0"/></linearGradient></defs>`;
  if (opt.goal != null) out += `<line x1="0" x2="${W}" y1="${Y(opt.goal)}" y2="${Y(opt.goal)}" stroke="#ff9f7a" stroke-width="1.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>`;
  series.forEach((s, i) => {
    const pts = s.pts.map(p => [X(p[0]), Y(p[1])]);
    const d = pts.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    if (i === 0 && series.length === 1 && pts.length > 1) out += `<path d="${d} L${pts.at(-1)[0]} ${H} L${pts[0][0]} ${H}Z" fill="url(#ar)"/>`;
    out += `<path d="${d}" fill="none" stroke="${s.col}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    if (pts.length <= 40) out += pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#fff" stroke="${s.col}" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('');
  });
  return out + '</svg>';
}
function head(title, back, right = '') {
  return `<div class="daynav">${back ? `<button data-a="${back}">${svg('back', 20)}</button>` : '<span style="width:40px"></span>'}<b style="font-size:16px">${title}</b>${right || '<span style="width:40px"></span>'}</div>`;
}

// ===================== Tổng quan =====================
VIEWS.home = () => {
  const k = today(), T = targets(), t = dayTotals(k), p = P();
  const h = new Date().getHours(); const hi = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const w = curWeight(), w7 = weightOn(addDays(k, -7)), dw = (w != null && w7 != null) ? w - w7 : null;
  const wPts = range(addDays(k, -29), k).map((d, i) => [i, S.weights[d]]).filter(x => x[1] != null);
  const water = (S.water[k] || 0) / 1000, cups = Math.round(T.water / 0.25), filled = Math.min(cups, Math.round(water / 0.25));
  const sess = sessionFor(k); const b = bmi();
  const done = dayWorkouts(k);
  let train;
  if (done.length) train = `<div class="work"><div class="ic g">${svg('check', 26)}</div><div class="t"><b>Đã tập xong hôm nay</b><span>${done.map(x => esc(x.name)).join(' · ')} · ${fmt(burnedOn(k))} kcal</span></div><div class="go">›</div></div>`;
  else if (sess) { const s = buildSession(sess); const img = s.kind === 'gym' ? `<img class="thumb" src="ex/${s.items[0].ex}_0.jpg" style="width:56px;height:56px;border-radius:18px">` : `<div class="ic b">${svg('run', 26)}</div>`; train = `<div class="work">${img}<div class="t"><b>${esc(s.name)}</b><span>${s.min} phút · ${s.kind === 'gym' ? s.items.length + ' bài' : '~' + fmt1(s.km) + ' km'} · đốt ~${fmt(s.kcal)} kcal</span></div><div class="go">›</div></div>${sess.light ? `<div class="small warn" style="margin-top:8px">${esc(sess.why)}</div>` : ''}`; }
  else train = `<div class="work"><div class="ic b">${svg('body', 26)}</div><div class="t"><b>Hôm nay là ngày nghỉ</b><span>Đi bộ nhẹ hoặc giãn cơ nếu muốn</span></div><div class="go">›</div></div>`;
  const install = (!navigator.standalone && /iPhone|iPad/.test(navigator.userAgent) && !S.hideInstall) ? `<div class="tip row" style="gap:10px"><span>Để cài app: bấm nút <b>Chia sẻ</b> của Safari rồi chọn <b>Thêm vào MH chính</b>.</span><button class="x" data-a="hideInstall">×</button></div>` : '';
  const ib = lastIB(); const ibDue = ib ? diffDays(ib.date, k) >= 7 : S.inbody.length === 0;
  return `
  <div class="top"><div class="hello"><small>${longDate(k)}</small><b>${hi}, ${esc(p.name)}!</b></div><button class="avatar" data-a="settings">${esc((p.name || '?')[0].toUpperCase())}</button></div>
  ${install}
  <div class="card hero tap" data-a="tab" data-x="food">${ring(Math.round(t.kcal), T.kcal, 132, null, t.kcal > T.kcal * 1.1)}<div class="macros"><div class="label">Hôm nay${burnedOn(k) ? ` · đốt ${fmt(burnedOn(k))}` : ''}</div>${macroBar('Đạm', t.p, T.prot, '#1f9e7a')}${macroBar('Tinh bột', t.c, T.carb, '#ffa26b')}${macroBar('Chất béo', t.f, T.fat, '#7a9cff')}</div></div>
  <div class="grid2">
    <div class="card stat tap" data-a="goBody" data-x="can"><div class="label">Cân nặng</div><b>${fmt1(w)}<em>kg</em></b><div class="d">${dw == null ? 'Bấm để ghi cân nặng' : (dw <= 0 ? '▼ ' : '▲ ') + fmt1(Math.abs(dw)) + ' kg / 7 ngày'}</div>${wPts.length > 1 ? `<svg class="spark" viewBox="0 0 140 30" preserveAspectRatio="none">${sparkPath(wPts)}</svg>` : ''}</div>
    <div class="card stat"><button class="plus" data-a="water" data-x="250">+</button><div class="label">Nước uống</div><b>${fmt1(water)}<em>/ ${fmt1(T.water)} L</em></b><div class="d">${water >= T.water ? 'Đủ nước rồi!' : `Còn ${Math.ceil((T.water - water) / 0.25)} ly nữa`}</div><div class="water">${Array.from({ length: Math.min(cups, 12) }, (_, i) => `<i class="${i < filled * Math.min(cups, 12) / cups ? 'f' : ''}"></i>`).join('')}</div></div>
  </div>
  <div class="card tap" data-a="tab" data-x="train"><div class="label" style="margin-bottom:12px">Buổi tập hôm nay</div>${train}</div>
  <div class="grid2">
    <div class="card stat tap" data-a="goBody" data-x="ngu"><div class="label">Giấc ngủ</div>${S.sleep[k] != null ? `<b>${sleepTxt(S.sleep[k])}</b><div class="d">${S.feel[k] ? ['', 'Thấy mệt', 'Bình thường', 'Thấy khỏe'][S.feel[k]] : 'Bấm để ghi cảm giác'}</div>` : `<b style="font-size:17px;margin-top:10px">Chưa ghi</b><div class="d">Bấm để ghi giờ ngủ</div>`}</div>
    <div class="card stat tap" data-a="goBody" data-x="inbody">${ib ? `<div class="label">Mỡ · InBody</div><b>${fmt1(ib.pbf)}<em>%</em></b><div class="d">${ibDue ? 'Đến lúc đo lại rồi' : 'Đo ' + sd(ib.date)}</div>` : `<div class="label">BMI</div><b>${fmt1(b)}</b><div class="d">${bmiLabel(b)}</div>`}</div>
  </div>
  ${ibDue && S.inbody.length ? `<div class="tip tap" data-a="addInbody">Đã ${diffDays(ib.date, k)} ngày từ lần đo InBody trước. <b class="green">Thêm lần đo mới ›</b></div>` : ''}`;
};
function sparkPath(pts) {
  const ys = pts.map(p => p[1]); const mn = Math.min(...ys), mx = Math.max(...ys), x0 = pts[0][0], x1 = pts.at(-1)[0];
  const d = pts.map((p, i) => (i ? 'L' : 'M') + ((p[0] - x0) / (x1 - x0 || 1) * 140).toFixed(1) + ' ' + (mx === mn ? 15 : 3 + (mx - p[1]) / (mx - mn) * 24).toFixed(1)).join(' ');
  return `<path d="${d}" fill="none" stroke="#1f9e7a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
}
const sleepTxt = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return `${H}g${M ? ' ' + pad(M) + '<em>p</em>' : ''}`; };
A.water = el => { const k = today(); S.water[k] = Math.max(0, (S.water[k] || 0) + Number(el.dataset.x)); save(); render(); toast(`+${el.dataset.x} ml nước`); };
A.hideInstall = () => { S.hideInstall = true; save(); render(); };
A.goBody = el => { U.bodySeg = el.dataset.x; go('body'); };

// ===================== Cài đặt lần đầu & hồ sơ =====================
function profileForm(p, onboard) {
  p = p || { sex: 'nam', goal: 'auto', sessions: 3, minutes: 45, places: ['gym'] };
  const pl = p.places || [];
  return `<div class="form" id="pf">
   <div class="f2"><label class="field"><span>Tên</span><input class="input" name="name" value="${esc(p.name || '')}" placeholder="Tên của bạn"></label>
   <div class="field"><span>Giới tính</span><div class="seg">${[['nam', 'Nam'], ['nu', 'Nữ']].map(([k, t]) => `<button type="button" class="${p.sex === k ? 'on' : ''}" data-a="pfPick" data-f="sex" data-x="${k}">${t}</button>`).join('')}</div></div></div>
   <div class="f3"><label class="field"><span>Tuổi</span><input class="input" name="age" inputmode="numeric" value="${p.age ?? ''}"></label>
   <label class="field"><span>Cao (cm)</span><input class="input" name="height" inputmode="decimal" value="${p.height ?? ''}"></label>
   <label class="field"><span>Nặng (kg)</span><input class="input" name="weight" inputmode="decimal" value="${onboard ? '' : fmt1(curWeight())}"></label></div>
   <div class="field"><span>Mục tiêu</span><div class="seg">${[['auto', 'Tự động'], ['giam', 'Giảm mỡ'], ['giu', 'Giữ dáng'], ['tang', 'Tăng cơ']].map(([k, t]) => `<button type="button" class="${(p.goal || 'auto') === k ? 'on' : ''}" data-a="pfPick" data-f="goal" data-x="${k}">${t}</button>`).join('')}</div><small class="muted small">Tự động: app chọn theo InBody (hoặc BMI nếu chưa đo)</small></div>
   <div class="field"><span>Số buổi tập mỗi tuần</span><div class="chips">${[2, 3, 4, 5, 6].map(n => `<button type="button" class="chip ${p.sessions === n ? 'on' : ''}" data-a="pfPick" data-f="sessions" data-x="${n}">${n}</button>`).join('')}</div></div>
   <div class="field"><span>Mỗi buổi tập khoảng</span><div class="chips">${[30, 45, 60, 90].map(n => `<button type="button" class="chip ${p.minutes === n ? 'on' : ''}" data-a="pfPick" data-f="minutes" data-x="${n}">${n} phút</button>`).join('')}</div></div>
   <div class="field"><span>Bạn tập ở đâu? (chọn nhiều được)</span><div class="chips">${[['gym', 'Phòng gym'], ['run', 'Chạy / đi bộ']].map(([k, t]) => `<button type="button" class="chip ${pl.includes(k) ? 'on' : ''}" data-a="pfPlace" data-x="${k}">${t}</button>`).join('')}</div></div>
  </div>`;
}
let PF = null;
function viewOnboard() {
  PF = PF || { sex: 'nam', goal: 'auto', sessions: 3, minutes: 45, places: ['gym'] };
  return `<div class="onb" style="display:flex;flex-direction:column;gap:14px">
  <div style="display:flex;flex-direction:column;gap:6px"><div class="logo">${svg('body', 34)}</div><h2 style="margin-top:12px">Chào bạn!</h2><div class="muted" style="font-size:14px">Trả lời vài câu để app tính lượng ăn và lập lịch tập riêng cho bạn. Dữ liệu chỉ lưu trên điện thoại này.</div></div>
  <div class="card">${profileForm(PF, true)}</div>
  <button class="btn" data-a="pfSave" data-x="1">Tạo kế hoạch của tôi</button>
  <button class="link" data-a="restore" style="align-self:center;padding:8px">Đã có file sao lưu? Khôi phục</button></div>`;
}
function readPF() {
  const f = $('#pf'); const g = n => f.querySelector(`[name=${n}]`).value;
  Object.assign(PF, { name: g('name').trim(), age: num(g('age')), height: num(g('height')), weight: num(g('weight')) });
}
A.pfPick = el => { readPF(); PF[el.dataset.f] = isNaN(+el.dataset.x) ? el.dataset.x : +el.dataset.x; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); };
A.pfPlace = el => { readPF(); const k = el.dataset.x; PF.places = PF.places.includes(k) ? PF.places.filter(x => x !== k) : [...PF.places, k]; el.classList.toggle('on'); };
A.pfSave = el => {
  readPF();
  if (!PF.name) return toast('Nhập tên của bạn');
  if (!(PF.age > 10 && PF.age < 100)) return toast('Tuổi chưa hợp lệ');
  if (!(PF.height > 120 && PF.height < 230)) return toast('Chiều cao (cm) chưa hợp lệ');
  if (!PF.places.length) return toast('Chọn ít nhất một nơi tập');
  const k = today();
  if (el.dataset.x === '1') {
    if (!(PF.weight > 30 && PF.weight < 250)) return toast('Cân nặng (kg) chưa hợp lệ');
    S.profile = { ...PF, start: k, kcalAdj: 0 }; S.weights[k] = PF.weight;
  } else {
    if (PF.weight && Math.abs(PF.weight - (curWeight() || 0)) > 0.05) S.weights[k] = PF.weight;
    const { weight, ...rest } = PF; Object.assign(S.profile, rest); S.profile.weight = S.profile.weight || weight;
    closeSheet();
  }
  save(); render(); toast('Đã lưu');
};

A.settings = () => {
  const p = P(), T = targets();
  sheet(`<h3>Cài đặt</h3>
  <div class="card" style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><div class="avatar" style="width:52px;height:52px;font-size:20px">${esc(p.name[0].toUpperCase())}</div><div style="flex:1"><b style="font-size:17px">${esc(p.name)}</b><div class="small muted">${p.sex === 'nu' ? 'Nữ' : 'Nam'} · ${p.age} tuổi · ${p.height} cm · ${GOALN[goalKind()]}</div></div><button class="link" data-a="editProfile">Sửa</button></div>
  <div class="card" style="padding:4px 16px;margin-bottom:12px">
   <div class="setting">Mục tiêu calo<span>${fmt(T.kcal)} kcal/ngày</span></div>
   <div class="setting">Chỉnh calo thủ công<span><button class="chip" data-a="kcalAdj" data-x="-100">−100</button> <b style="margin:0 6px">${(p.kcalAdj || 0) > 0 ? '+' : ''}${fmt(p.kcalAdj || 0)}</b> <button class="chip" data-a="kcalAdj" data-x="100">+100</button></span></div>
   <div class="setting">Cách tính<span style="text-align:right">${esc(T.bmrSrc)}</span></div>
   <div class="setting">Mục tiêu nước<span>${fmt1(T.water)} L</span></div>
   <div class="setting">Lịch tập<span>${p.sessions} buổi × ${p.minutes} phút</span></div>
   <div class="setting tap" data-a="openGoals">Mục tiêu cân nặng, % mỡ<span>›</span></div></div>
  <div class="card" style="padding:4px 16px;margin-bottom:12px">
   <div class="setting tap" data-a="backup">Sao lưu dữ liệu ra file<span>›</span></div>
   <div class="setting tap" data-a="restore">Khôi phục từ file<span>›</span></div>
   <div class="setting tap" data-a="wipe" style="color:#d0553a">Xoá toàn bộ dữ liệu<span>›</span></div></div>
  <div class="tip">Dữ liệu chỉ lưu trên máy này. Nên sao lưu ra file mỗi tháng để không mất khi đổi máy hoặc xoá app.<br><span class="muted small">Số liệu dinh dưỡng: Bảng thành phần thực phẩm Việt Nam (Viện Dinh dưỡng) và bảng calo các bệnh viện; món nấu sẵn là ước tính. Ảnh bài tập: free-exercise-db. App chỉ để tham khảo, không thay lời khuyên của bác sĩ.</span></div>`);
};
A.kcalAdj = el => { P().kcalAdj = (P().kcalAdj || 0) + Number(el.dataset.x); save(); A.settings(); render(); };
A.editProfile = () => { PF = { ...P(), places: [...(P().places || [])] }; sheet(`<h3>Sửa hồ sơ</h3>${profileForm(PF)}<button class="btn" style="margin-top:16px" data-a="pfSave" data-x="0">Lưu</button>`); };
A.openGoals = () => { closeSheet(true); U.revSeg = 'goal'; go('review'); };

// ===================== Sao lưu =====================
A.backup = async () => {
  const imgs = await IDB.all(); const enc = {};
  for (const [k, b] of Object.entries(imgs)) enc[k] = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  const blob = new Blob([JSON.stringify({ app: 'khoe', v: 1, at: new Date().toISOString(), S, imgs: enc })], { type: 'application/json' });
  const name = `khoe-saoluu-${today()}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  toast('Đã tạo file sao lưu');
};
A.restore = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
  inp.onchange = async () => {
    try {
      const d = JSON.parse(await inp.files[0].text()); if (d.app !== 'khoe') throw 0;
      for (const [k, u] of Object.entries(d.imgs || {})) await IDB.put(k, await (await fetch(u)).blob());
      S = d.S; ensure(); save(); closeSheet(true); render(); toast('Đã khôi phục dữ liệu');
    } catch (e) { toast('File không đúng định dạng sao lưu'); }
  };
  inp.click();
};
A.wipe = () => confirmBox('Xoá toàn bộ dữ liệu trên máy này? Không thể hoàn tác.', async () => {
  const imgs = await IDB.all(); for (const k of Object.keys(imgs)) await IDB.del(k);
  localStorage.removeItem(KEY); S = {}; ensure(); PF = null; render();
}, 'Xoá hết', true);

// ===================== Khởi động =====================
window.addEventListener('load', () => {
  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
  let lastDay = today();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== lastDay) { lastDay = today(); U.foodDate = today(); render(); } });
});
