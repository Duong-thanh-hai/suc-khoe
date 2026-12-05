// ===================== Tập luyện =====================
const SHORT = { fbA: 'Toàn A', fbB: 'Toàn B', fbC: 'Toàn C', upA: 'Trên A', upB: 'Trên B', loA: 'Chân A', loB: 'Chân B', push: 'Đẩy', pull: 'Kéo', legs: 'Chân', core: 'Bụng', arms: 'Tay', stretch: 'Giãn', walk: 'Đi bộ', easy: 'Chạy', steady: 'Chạy', interval: 'Biến tốc', long: 'Chạy dài' };
VIEWS.train = () => {
  if (S.live) return liveView();
  return `<h2>Tập luyện</h2>${seg([['goi-y', 'Gợi ý cho tôi'], ['thu-vien', 'Thư viện bài tập']], U.trainSeg, 'trainSeg')}` + (U.trainSeg === 'goi-y' ? suggestView() : libraryView());
};
A.trainSeg = el => { U.trainSeg = el.dataset.x; render(); };

function suggestView() {
  const k = today(), p = P(), ws = weekStart(k);
  const week = range(ws, addDays(ws, 6)).map(d => {
    const s = d === k ? sessionFor(d) : (S.override[d] || weekPlan(d)[pdate(d).getDay()]);
    const done = doneOn(d), past = d < k;
    const cls = done ? (s?.kind === 'run' ? 'run' : 'on') : '';
    return `<div>${DOW2[pdate(d).getDay()]}<i class="${cls} ${d === k ? 'now' : ''}" style="${!done && past && s ? 'background:#f6e7e1;color:#c8805f' : ''}">${done ? '✓' : s ? SHORT[s.id] || '' : 'nghỉ'}</i></div>`;
  }).join('');
  const sess = sessionFor(k); const done = dayWorkouts(k);
  let main;
  if (!sess) main = `<div class="card"><div class="label">Hôm nay · ${DOW[pdate(k).getDay()]}</div><div style="font-size:22px;font-weight:800;margin:6px 0 2px">Ngày nghỉ</div><div class="muted small">Cơ bắp phát triển trong lúc nghỉ. Có thể đi bộ nhẹ 20–30 phút hoặc giãn cơ.</div>
   <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-a="pickToday" data-x="gym:stretch">Giãn cơ</button><button class="btn ghost" data-a="pickToday" data-x="run:walk">Đi bộ nhẹ</button></div></div>`;
  else {
    const s = buildSession(sess);
    main = `<div class="card"><div class="row"><div class="label">Hôm nay · ${DOW[pdate(k).getDay()]}${sess.chosen ? ' · bạn đã chọn' : ''}</div>${sess.chosen ? `<button class="link small" data-a="unpick">Về lịch gợi ý</button>` : ''}</div>
     <div style="font-size:22px;font-weight:800;margin:6px 0 2px">${esc(s.name)}</div><div class="muted small">${s.kind === 'gym' ? 'Phòng gym' : 'Chạy / đi bộ'} · ${s.min} phút · ${s.kind === 'gym' ? s.items.length + ' bài' : '~' + fmt1(s.km) + ' km'} · ~${fmt(s.kcal)} kcal</div>
     ${sess.why ? `<div class="tip" style="margin-top:12px">${esc(sess.why)}${sess.light ? ` <button class="link small" data-a="pickToday" data-x="${sess.orig.kind}:${sess.orig.id}">Vẫn tập buổi gốc ›</button>` : ''}</div>` : ''}
     ${s.kind === 'gym' ? `<div style="margin-top:8px">${s.items.map(it => `<div class="item tap" data-a="exInfo" data-x="${it.ex}"><img class="thumb" src="ex/${it.ex}_0.jpg" loading="lazy"><div class="n"><b>${esc(EX[it.ex].n)}</b><span>${it.type === 'cardio' ? it.reps : `${it.sets} hiệp × ${it.reps}`}${S.nextKg[it.ex] ? ` · ${fmt1(S.nextKg[it.ex])} kg` : ''}</span></div><div class="x green">›</div></div>`).join('')}</div>`
      : `<div style="margin-top:8px">${s.parts.map((pt, i) => `<div class="item"><div class="ic sm ${['b', 'g', 'p'][i % 3]}">${svg('run', 20)}</div><div class="n"><b>${esc(pt[0])}</b><span>${pt[1]} phút${pt[2] ? ' · ' + esc(pt[2]) : ''}</span></div></div>`).join('')}<div class="item tap" data-a="exInfo" data-x="Trail_Running_Walking"><img class="thumb" src="ex/Trail_Running_Walking_0.jpg"><div class="n"><b>Hướng dẫn chạy đúng cách</b><span>Khởi động, tư thế, thả lỏng</span></div><div class="x green">›</div></div></div>`}
    </div>
    ${s.kind === 'gym' ? `<button class="btn" data-a="startLive">Bắt đầu buổi tập</button>` : `<button class="btn" data-a="logRun" data-x="${s.id}">Ghi lại buổi ${s.id === 'walk' ? 'đi bộ' : 'chạy'}</button>`}`;
  }
  return `<div class="card"><div class="row"><div class="label">Lịch tuần này · ${p.sessions} buổi × ${p.minutes} phút</div><button class="link small" data-a="editProfile">Sửa lịch</button></div><div class="week">${week}</div></div>
  ${done.length ? `<div class="card"><div class="label" style="margin-bottom:4px">Đã tập hôm nay</div>${done.map((w, i) => `<div class="item"><div class="ic sm ${w.type === 'run' ? 'b' : 'g'}">${svg(w.type === 'gym' ? 'check' : 'run', 20)}</div><div class="n"><b>${esc(w.name)}</b><span>${w.min} phút${w.km ? ' · ' + fmt1(w.km) + ' km' : ''} · ${fmt(w.kcal)} kcal</span></div><button class="x" data-a="delWorkout" data-x="${i}">×</button></div>`).join('')}</div>` : ''}
  ${main}
  <div class="grid2"><button class="btn ghost" data-a="logOther">+ Hoạt động khác</button><button class="btn ghost" data-a="trainSeg" data-x="thu-vien">Chọn buổi khác</button></div>`;
}
A.pickToday = el => { const [kind, id] = el.dataset.x.split(':'); S.override[today()] = { kind, id }; save(); U.trainSeg = 'goi-y'; render(); };
A.unpick = () => { delete S.override[today()]; save(); render(); };
A.delWorkout = el => confirmBox('Xoá buổi tập này?', () => { dayWorkouts(today()).splice(Number(el.dataset.x), 1); save(); render(); }, 'Xoá', true);

function libraryView() {
  const q = norm(U.libQ);
  const list = Object.entries(EX).filter(([id, e]) => q ? norm(e.n + ' ' + e.en + ' ' + e.m).includes(q) : e.g === U.libGroup);
  return `<input class="input" placeholder="Tìm bài tập…" value="${esc(U.libQ)}" data-in="libQ" id="libq">
  <div class="chips">${Object.entries(GROUPS).map(([k, t]) => chip(t, !q && U.libGroup === k, 'libGroup', k)).join('')}</div>
  <div class="card" style="padding:6px 16px" id="liblist">${libList(list)}</div>
  <div class="card"><div class="label" style="margin-bottom:6px">Chọn buổi tập cho hôm nay</div>
   ${Object.entries(TEMPLATES).map(([id, t]) => `<div class="item tap" data-a="pickToday" data-x="gym:${id}"><img class="thumb" src="ex/${t.ex[0]}_0.jpg" loading="lazy" style="width:44px;height:44px"><div class="n"><b>${t.n}</b><span>${t.ex.slice(0, 3).map(e => EX[e].n).join(', ')}…</span></div><div class="x green">›</div></div>`).join('')}
   ${Object.entries(RUNS).map(([id, r]) => `<div class="item tap" data-a="pickToday" data-x="run:${id}"><div class="ic sm b" style="width:44px;height:44px">${svg('run', 20)}</div><div class="n"><b>${r.n}</b><span>${r.parts[1][2] || r.parts[1][0]}</span></div><div class="x green">›</div></div>`).join('')}</div>`;
}
function libList(list) {
  return list.length ? list.map(([id, e]) => { const b = bestLift(id); return `<div class="item tap" data-a="exInfo" data-x="${id}"><img class="thumb" src="ex/${id}_0.jpg" loading="lazy"><div class="n"><b>${esc(e.n)}</b><span>${esc(e.m)} · ${esc(e.eq)}${b ? ' · kỷ lục ~' + fmt(b) + ' kg' : ''}</span></div><div class="x green">›</div></div>`; }).join('') : '<div class="empty" style="padding:12px 0">Không tìm thấy bài tập</div>';
}
A.libGroup = el => { U.libGroup = el.dataset.x; U.libQ = ''; render(); };
A.libQ = el => { U.libQ = el.value; const q = norm(el.value); $('#liblist').innerHTML = libList(Object.entries(EX).filter(([id, e]) => q ? norm(e.n + ' ' + e.en + ' ' + e.m).includes(q) : e.g === U.libGroup)); };

// ---- Chi tiết bài tập (2 ảnh luân phiên như chuyển động) ----
let flipT;
A.exInfo = el => {
  const id = el.dataset.x, e = EX[id], last = lastSets(id), best = bestLift(id);
  sheet(`<div class="exp" id="exflip"><img src="ex/${id}_0.jpg"><img src="ex/${id}_1.jpg"></div><div class="exp-l"><span>① Tư thế bắt đầu</span><span>② Tư thế ${e.t === 'rep' ? 'kết thúc' : 'tiếp theo'}</span></div>
  <div style="margin:14px 0 12px"><div style="font-size:22px;font-weight:800">${esc(e.n)}</div><div class="muted small">${esc(e.en)} · ${esc(e.m)} · ${esc(e.eq)}</div></div>
  <div class="card" style="padding:14px 16px;margin-bottom:12px"><div class="label" style="margin-bottom:10px">Cách làm</div><div class="steps">${e.s.map(x => `<div>${esc(x)}</div>`).join('')}</div></div>
  ${e.tip.length ? `<div class="card" style="padding:14px 16px;margin-bottom:12px"><div class="label" style="margin-bottom:8px">Lưu ý cho người mới</div><div style="font-size:13px;line-height:1.7">${e.tip.map(t => '• ' + esc(t)).join('<br>')}</div></div>` : ''}
  ${last ? `<div class="tip">Lần trước (${sd(last.date)}): ${last.sets.map(s => `${s.kg ? fmt1(s.kg) + 'kg×' : ''}${s.r}`).join(', ')}${best ? ` · Sức mạnh ước tính (1RM): ${fmt(best)} kg` : ''}</div>` : ''}
  <button class="btn ghost" style="margin-top:12px" data-a="toggleFlip">Xem chuyển động</button>`, () => clearInterval(flipT));
};
A.toggleFlip = () => {
  const box = $('#exflip'); if (!box) return;
  if (box.classList.toggle('flip')) { let i = 0; const ims = box.querySelectorAll('img'); box.style.gridTemplateColumns = '1fr'; ims[1].style.display = 'none'; flipT = setInterval(() => { i ^= 1; ims[0].style.display = i ? 'none' : ''; ims[1].style.display = i ? '' : 'none'; }, 900); }
  else { clearInterval(flipT); box.style.gridTemplateColumns = ''; box.querySelectorAll('img').forEach(x => x.style.display = ''); }
};

// ---- Đang tập ----
A.startLive = () => {
  const sess = sessionFor(today()); const s = buildSession(sess);
  S.live = { date: today(), name: s.name, id: s.id, start: Date.now(), rest: s.rest, cur: 0, restEnd: null,
    items: s.items.map(it => {
      if (it.type !== 'rep') return { ex: it.ex, type: it.type, reps: it.reps, sets: Array.from({ length: it.sets }, () => ({ kg: null, r: null, done: false })) };
      const last = lastSets(it.ex); const kg = S.nextKg[it.ex] ?? (last ? Math.max(...last.sets.map(x => x.kg || 0)) || null : null);
      const r0 = parseInt(it.reps);
      return { ex: it.ex, type: 'rep', reps: it.reps, sets: Array.from({ length: it.sets }, () => ({ kg, r: r0, done: false })) };
    }) };
  save(); render();
};
function liveView() {
  const L = S.live, it = L.items[L.cur], e = EX[it.ex];
  const mins = Math.floor((Date.now() - L.start) / 60000);
  const last = lastSets(it.ex);
  const rows = it.sets.map((s, i) => it.type === 'rep'
    ? `<div class="setrow"><span>${i + 1}</span><input class="box" inputmode="decimal" value="${s.kg ?? ''}" placeholder="kg" data-in="setVal" data-i="${i}" data-f="kg"><input class="box" inputmode="numeric" value="${s.r ?? ''}" data-in="setVal" data-i="${i}" data-f="r"><button class="ok ${s.done ? 'on' : ''}" data-a="setDone" data-x="${i}">✓</button></div>`
    : `<div class="setrow" style="grid-template-columns:34px 1fr 34px"><span>${i + 1}</span><div class="box" style="font-weight:600">${esc(it.reps)}</div><button class="ok ${s.done ? 'on' : ''}" data-a="setDone" data-x="${i}">✓</button></div>`).join('');
  return `<div class="row"><div><div class="label">Đang tập · <span id="lvclock">${mins}</span> phút</div><div style="font-size:20px;font-weight:800">${esc(L.name)}</div></div><button class="link" data-a="finishLive">Kết thúc</button></div>
  <div class="card"><div class="work tap" data-a="exInfo" data-x="${it.ex}"><img class="thumb" src="ex/${it.ex}_1.jpg" style="width:64px;height:64px"><div class="t"><b>${esc(e.n)}</b><span>Bài ${L.cur + 1}/${L.items.length} · ${it.type === 'rep' ? it.sets.length + ' hiệp × ' + it.reps : it.reps} · bấm để xem hướng dẫn</span></div></div>
   <div style="margin-top:12px">${it.type === 'rep' ? `<div class="setrow muted small" style="font-weight:600"><span>Hiệp</span><span>Mức tạ (kg)</span><span>Số lần</span><span></span></div>` : ''}${rows}</div>
   <div class="row" style="margin-top:8px"><span class="small muted">${last ? `Lần trước: ${last.sets.map(s => `${s.kg ? fmt1(s.kg) + '×' : ''}${s.r ?? ''}`).join(', ')}` : 'Lần đầu tập bài này – chọn mức tạ nhẹ, làm đúng tư thế.'}</span>${it.type === 'rep' ? `<button class="link small" data-a="addSet">+ Hiệp</button>` : ''}</div></div>
  <div id="restbox">${restHTML()}</div>
  <div class="grid2"><button class="btn ghost" data-a="liveNav" data-x="-1" ${L.cur === 0 ? 'disabled' : ''}>‹ Bài trước</button>${L.cur < L.items.length - 1 ? `<button class="btn" data-a="liveNav" data-x="1">Bài tiếp ›</button>` : `<button class="btn" data-a="finishLive">Hoàn thành</button>`}</div>
  <div class="card" style="padding:6px 16px">${L.items.map((x, i) => `<div class="item tap" data-a="liveGo" data-x="${i}" style="${i === L.cur ? 'opacity:1' : ''}"><img class="thumb" src="ex/${x.ex}_0.jpg" style="width:44px;height:44px"><div class="n"><b>${esc(EX[x.ex].n)}</b><span>${x.sets.filter(s => s.done).length}/${x.sets.length} hiệp</span></div>${x.sets.every(s => s.done) ? `<span class="green">${svg('check', 20)}</span>` : i === L.cur ? '<span class="tag">ĐANG TẬP</span>' : ''}</div>`).join('')}</div>`;
}
function restHTML() {
  const L = S.live; if (!L?.restEnd) return '';
  const left = Math.max(0, Math.round((L.restEnd - Date.now()) / 1000));
  if (!left) return `<div class="timer" style="background:linear-gradient(135deg,#ff9f7a,#ff7a9a)">${svg('gym', 26)}<div style="flex:1"><div style="font-size:12px;opacity:.85;font-weight:600">HẾT GIỜ NGHỈ</div><b style="font-size:22px">Vào hiệp tiếp theo!</b></div><button style="background:rgba(255,255,255,.25);border-radius:12px;padding:8px 12px;font-weight:700;font-size:13px;color:#fff" data-a="restSkip">Ẩn</button></div>`;
  return `<div class="timer">${svg('run', 26)}<div style="flex:1"><div style="font-size:12px;opacity:.85;font-weight:600">NGHỈ GIỮA HIỆP</div><b>${pad(Math.floor(left / 60))}:${pad(left % 60)}</b></div><button style="background:rgba(255,255,255,.25);border-radius:12px;padding:8px 12px;font-weight:700;font-size:13px;color:#fff" data-a="restAdd">+30s</button><button style="background:rgba(255,255,255,.25);border-radius:12px;padding:8px 12px;font-weight:700;font-size:13px;color:#fff;margin-left:6px" data-a="restSkip">Bỏ</button></div>`;
}
setInterval(() => {
  if (!S.live || U.tab !== 'train') return;
  const rb = $('#restbox'); if (rb) { const was = S.live.restEnd && S.live.restEnd > Date.now() - 1000 && S.live.restEnd <= Date.now(); rb.innerHTML = restHTML(); if (was && navigator.vibrate) navigator.vibrate([200, 100, 200]); }
  const c = $('#lvclock'); if (c) c.textContent = Math.floor((Date.now() - S.live.start) / 60000);
}, 1000);
A.setVal = el => { const s = S.live.items[S.live.cur].sets[Number(el.dataset.i)]; s[el.dataset.f] = num(el.value); save(); };
A.setDone = el => {
  const it = S.live.items[S.live.cur], s = it.sets[Number(el.dataset.x)];
  if (it.type === 'rep' && !s.done && !s.r) return toast('Nhập số lần trước khi đánh dấu');
  s.done = !s.done;
  if (s.done) { S.live.restEnd = Date.now() + (S.live.rest || 75) * 1000; const nx = it.sets.find(x => !x.done); if (nx && it.type === 'rep' && nx.kg == null) nx.kg = s.kg; }
  if (it.sets.every(x => x.done) && S.live.cur < S.live.items.length - 1) { S.live.cur++; toast('Xong bài! Chuyển sang bài tiếp theo'); }
  save(); render();
};
A.addSet = () => { const it = S.live.items[S.live.cur]; const l = it.sets.at(-1); it.sets.push({ kg: l?.kg ?? null, r: l?.r ?? null, done: false }); save(); render(); };
A.restAdd = () => { S.live.restEnd += 30000; save(); $('#restbox').innerHTML = restHTML(); };
A.restSkip = () => { S.live.restEnd = null; save(); $('#restbox').innerHTML = ''; };
A.liveNav = el => { S.live.cur = clamp(S.live.cur + Number(el.dataset.x), 0, S.live.items.length - 1); save(); render(); window.scrollTo(0, 0); };
A.liveGo = el => { S.live.cur = Number(el.dataset.x); save(); render(); window.scrollTo(0, 0); };
A.finishLive = () => {
  const L = S.live; const doneSets = L.items.reduce((a, x) => a + x.sets.filter(s => s.done).length, 0);
  if (!doneSets) return confirmBox('Chưa hoàn thành hiệp nào. Huỷ buổi tập?', () => { S.live = null; save(); render(); }, 'Huỷ buổi tập', true);
  confirmBox(`Kết thúc buổi tập? Đã xong ${doneSets} hiệp.`, () => {
    const min = clamp(Math.round((Date.now() - L.start) / 60000), 5, 240), w = curWeight();
    const met = L.id === 'stretch' ? 2.5 : 5;
    const before = {}; L.items.forEach(x => before[x.ex] = bestLift(x.ex));
    const rec = { type: 'gym', name: L.name, tpl: L.id, min, kcal: Math.round(met * w * min / 60), ex: L.items.map(x => ({ id: x.ex, sets: x.sets.map(s => ({ kg: s.kg, r: s.r, done: s.done })) })) };
    (S.workouts[L.date] = S.workouts[L.date] || []).push(rec);
    L.items.forEach(x => { if (S.nextKg[x.ex] && x.sets.some(s => s.done && s.kg >= S.nextKg[x.ex])) delete S.nextKg[x.ex]; });
    S.live = null; save();
    const prs = rec.ex.filter(x => before[x.id] && bestLift(x.id) > before[x.id] * 1.001).map(x => EX[x.id].n);
    render(); toast(prs.length ? `Kỷ lục mới: ${prs[0]}!` : `Xong! ${min} phút · ${rec.kcal} kcal`);
  }, 'Lưu buổi tập');
};

// ---- Ghi buổi chạy / hoạt động khác ----
A.logRun = el => {
  const id = el.dataset.x || 'easy';
  sheet(`<h3>Ghi lại buổi ${id === 'walk' ? 'đi bộ' : 'chạy'}</h3><div class="form" id="rf">
  <div class="f3"><label class="field"><span>Phút</span><input class="input" name="min" inputmode="numeric" value="${P().minutes}" data-in="runCalc"></label><label class="field"><span>Km</span><input class="input" name="km" inputmode="decimal" placeholder="4,0" data-in="runCalc"></label><label class="field"><span>Kcal</span><input class="input" name="kcal" inputmode="numeric" style="color:var(--g1);font-weight:700"></label></div>
  <div class="small muted" id="runinfo">Nhập phút và km, app tự tính calo theo cân nặng và tốc độ. Số km xem trên đồng hồ/app chạy bộ.</div>
  <button class="btn" data-a="saveRun" data-x="${id}">Lưu</button></div>`);
};
A.runCalc = () => {
  const g = n => num($(`#rf [name=${n}]`).value); const min = g('min'), km = g('km'); if (!min) return;
  const kmh = km ? km / (min / 60) : 6; const kcal = Math.round(runMET(kmh) * curWeight() * min / 60);
  $('#rf [name=kcal]').value = kcal;
  $('#runinfo').textContent = km ? `Tốc độ ${fmt1(kmh)} km/h · ${pad(Math.floor(min / km))}:${pad(Math.round(min / km % 1 * 60))} phút/km` : 'Chưa có km: tính theo đi bộ nhanh';
};
A.saveRun = el => {
  A.runCalc(); const g = n => num($(`#rf [name=${n}]`).value);
  const min = g('min'); if (!min) return toast('Nhập số phút');
  const rec = { type: 'run', name: el.dataset.x === 'walk' ? 'Đi bộ nhanh' : 'Chạy bộ', min, km: g('km'), kcal: g('kcal') || 0 };
  (S.workouts[today()] = S.workouts[today()] || []).push(rec); save(); closeSheet(); render(); toast('Đã lưu buổi tập');
};
A.logOther = () => sheet(`<h3>Hoạt động khác</h3><div class="form" id="of"><label class="field"><span>Hoạt động</span><select class="input" name="a">${OTHER.map(([n], i) => `<option value="${i}">${n}</option>`).join('')}<option value="run">Chạy bộ (nhập km)</option></select></label>
 <label class="field"><span>Thời gian (phút)</span><input class="input" name="min" inputmode="numeric" value="30"></label><button class="btn" data-a="saveOther">Lưu</button></div>`);
A.saveOther = () => {
  const a = $('#of [name=a]').value; if (a === 'run') return A.logRun({ dataset: { x: 'easy' } });
  const [n, met] = OTHER[Number(a)], min = num($('#of [name=min]').value); if (!min) return toast('Nhập số phút');
  (S.workouts[today()] = S.workouts[today()] || []).push({ type: 'other', name: n, min, kcal: Math.round(met * curWeight() * min / 60) });
  save(); closeSheet(); render(); toast('Đã lưu');
};
