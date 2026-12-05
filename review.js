// ===================== Mục tiêu & Đánh giá =====================
VIEWS.review = () => {
  const v = { goal: goalView, week: () => periodView('week'), month: () => periodView('month'), year: () => periodView('year') }[U.revSeg] || goalView;
  return `<h2>${U.revSeg === 'goal' ? 'Mục tiêu' : 'Đánh giá'}</h2>${seg([['goal', 'Mục tiêu'], ['week', 'Tuần'], ['month', 'Tháng'], ['year', 'Năm']], U.revSeg, 'revSeg')}${v()}`;
};
A.revSeg = el => { U.revSeg = el.dataset.x; U.revRef = today(); render(); };
A.revNav = el => { const n = Number(el.dataset.x), k = U.revRef; U.revRef = U.revSeg === 'week' ? addDays(k, 7 * n) : U.revSeg === 'month' ? dkey(new Date(pdate(k).getFullYear(), pdate(k).getMonth() + n, 15)) : `${pdate(k).getFullYear() + n}-06-15`; if (U.revRef > today()) U.revRef = today(); render(); };

// ---- Mục tiêu ----
function curStats() { const ib = lastIB(); return { weight: curWeight(), pbf: ib?.pbf ?? null, smm: ib?.smm ?? null, vfl: ib?.vfl ?? null }; }
const GF = [['weight', 'Cân nặng', 'kg', '#1f9e7a'], ['pbf', 'Tỉ lệ mỡ', '%', '#f07a3a'], ['smm', 'Khối cơ xương', 'kg', '#7a9cff'], ['vfl', 'Mỡ nội tạng', 'cấp', '#f0a83a']];
function goalView() {
  const G = S.goals, now = curStats(), k = today();
  if (!G) return `<div class="card"><div style="font-size:15px;line-height:1.6">Đặt mục tiêu cụ thể (cân nặng, % mỡ, khối cơ) và hạn chót. App sẽ kiểm tra có an toàn không, chia thành từng mốc theo tháng, rồi so kết quả mỗi tuần với mốc.</div></div><button class="btn" data-a="editGoals">Đặt mục tiêu</button>`;
  const rows = GF.filter(([f]) => G[f] != null).map(([f, n, u, col]) => {
    const s = G.start[f], c = now[f], t = G[f];
    const pct = s != null && c != null && s !== t ? clamp((s - c) / (s - t) * 100, 0, 100) : (c != null && Math.abs(c - t) < 0.05 ? 100 : 0);
    return `<div style="padding:11px 0;border-top:1px solid var(--line)"><div class="row"><span style="font-size:14px;font-weight:600">${n}</span><span class="small"><b style="font-size:15px">${c != null ? fmt1(c) : '–'}</b> → <b style="color:${col}">${fmt1(t)}</b> ${u}</span></div><div class="prog-line" style="height:8px;margin-top:7px"><i style="width:${pct}%;background:linear-gradient(90deg,${col}88,${col})"></i></div><div class="row small muted" style="margin-top:4px"><span>Bắt đầu ${s != null ? fmt1(s) : '–'}${c == null && f !== 'weight' ? ' · cần đo InBody' : ''}</span><span>${Math.round(pct)}%</span></div></div>`;
  }).join('');
  const fz = feasibility(G);
  const ms = milestones(G);
  return `<div class="card" style="padding:6px 16px 10px">${rows}</div>
  <div class="card"><div class="row"><div class="label">Hạn đạt mục tiêu</div><b>${sd(G.deadline)}/${pdate(G.deadline).getFullYear()}</b></div><div class="small muted" style="margin-top:2px">Còn ${Math.max(0, diffDays(k, G.deadline))} ngày · bắt đầu ${sd(G.start.date)}</div>
   <div class="tip" style="margin-top:10px">${fz}</div>
   ${ms.length ? `<div class="label" style="margin:14px 0 8px">Các mốc</div><div style="display:flex;gap:6px;overflow-x:auto">${ms.map(m => `<div style="flex:1;min-width:92px;border-radius:14px;padding:9px 8px;background:${m.next ? 'linear-gradient(135deg,#e3f5ee,#fff)' : m.past ? '#f4f6f5' : '#fbfcfb'};border:1px solid ${m.next ? '#bfe8d8' : 'var(--line)'}"><b style="font-size:13px">${sd(m.date)}${m.past ? (m.ok ? ' ✓' : '') : ''}</b><div style="font-size:11px" class="muted">${m.txt}</div></div>`).join('')}</div>` : ''}</div>
  <button class="btn ghost" data-a="editGoals">Sửa mục tiêu</button>`;
}
function feasibility(G) {
  const k = today(), now = curStats(), wks = Math.max(0.5, diffDays(k, G.deadline) / 7);
  if (G.deadline <= k) return 'Đã đến hạn. Hãy đặt mốc mới để tiếp tục.';
  const msgs = [];
  if (G.weight != null && now.weight) {
    const per = (now.weight - G.weight) / wks, pctW = per / now.weight * 100;
    if (Math.abs(per) < 0.05) msgs.push('Cân nặng đã gần đạt mục tiêu.');
    else if (per > 0) msgs.push(pctW > 1 ? `<b class="warn">Quá nhanh</b>: cần giảm ${fmt1(per)} kg/tuần (trên 1% cân nặng/tuần), dễ mất cơ. Nên lùi hạn hoặc giảm mục tiêu.` : `<b class="green">Khả thi</b>: cần giảm khoảng ${fmt(per, 2)} kg/tuần, trong vùng an toàn (0,5–1% cân nặng/tuần).`);
    else msgs.push(-per > 0.5 ? `<b class="warn">Quá nhanh</b>: tăng ${fmt1(-per)} kg/tuần sẽ chủ yếu là mỡ. Nên tăng 0,25–0,5 kg/tuần.` : `<b class="green">Khả thi</b>: tăng khoảng ${fmt(-per, 2)} kg/tuần.`);
  }
  if (G.smm != null && now.smm != null && G.smm > now.smm) { const m = (G.smm - now.smm) / (wks / 4.3); msgs.push(m > 1 ? `Tăng ${fmt1(m)} kg cơ/tháng là rất khó (người mới thường 0,5–1 kg/tháng).` : `Cơ cần tăng ${fmt1(m)} kg/tháng – hợp lý nếu tập đều và đủ đạm.`); }
  if (G.pbf != null && G.pbf < pbfRange()[0] - 2) msgs.push('Tỉ lệ mỡ mục tiêu thấp hơn mức khỏe mạnh khuyến nghị, cân nhắc nâng lên.');
  return msgs.join('<br>') || 'Ghi cân nặng và đo InBody đều để app theo dõi tiến độ.';
}
function milestones(G) {
  const out = [], s = G.start, k = today(); let d = pdate(s.date); d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const total = diffDays(s.date, G.deadline); if (total <= 0) return out;
  const pts = []; while (dkey(d) < G.deadline && pts.length < 11) { pts.push(dkey(d)); d = new Date(d.getFullYear(), d.getMonth() + 1, 1); } pts.push(G.deadline);
  let nextSet = false;
  for (const m of pts) {
    const f = diffDays(s.date, m) / total;
    const w = G.weight != null && s.weight != null ? s.weight + (G.weight - s.weight) * f : null;
    const pb = G.pbf != null && s.pbf != null ? s.pbf + (G.pbf - s.pbf) * f : null;
    const past = m <= k; const wAt = weightOn(m);
    const ok = past && w != null && wAt != null && (G.weight < s.weight ? wAt <= w + 0.2 : wAt >= w - 0.2);
    const next = !past && !nextSet; if (next) nextSet = true;
    out.push({ date: m, past, ok, next, txt: [w != null ? fmt1(w) + ' kg' : '', pb != null ? fmt1(pb) + '%' : ''].filter(Boolean).join(' · ') });
  }
  return out;
}
A.editGoals = () => {
  const G = S.goals || {}, now = curStats(), [lo, hi] = pbfRange();
  const sugPbf = now.pbf != null ? Math.max(lo + 3, Math.min(now.pbf, hi - 2)) : null;
  const sugW = now.pbf != null && now.weight ? Math.round(now.weight * (1 - now.pbf / 100) / (1 - sugPbf / 100) * 2) / 2 : null;
  const wks = sugW ? Math.max(4, Math.ceil(Math.abs(now.weight - sugW) / (now.weight * 0.006))) : 12;
  const dl = G.deadline || addDays(today(), wks * 7);
  sheet(`<h3>Mục tiêu</h3><div class="form" id="gf">
  ${GF.map(([f, n, u]) => `<div class="row"><span style="font-size:14px">${n} <span class="small muted">(hiện ${now[f] != null ? fmt1(now[f]) : '–'} ${u})</span></span><input class="input" name="${f}" inputmode="decimal" style="width:100px;text-align:center" value="${G[f] != null ? String(G[f]).replace('.', ',') : ''}" placeholder="${f === 'weight' && sugW ? String(sugW).replace('.', ',') : f === 'pbf' && sugPbf ? sugPbf : f === 'vfl' && now.vfl >= 10 ? 9 : ''}"></div>`).join('')}
  <label class="field"><span>Hạn chót</span><input class="input" type="date" name="deadline" value="${dl}" min="${addDays(today(), 7)}"></label>
  <div class="small muted">${now.pbf != null ? `Gợi ý từ InBody: mỡ ${sugPbf}% (chuẩn ${lo}–${hi}%) tương ứng khoảng ${fmt1(sugW)} kg nếu giữ nguyên khối cơ.` : 'Đo InBody để app gợi ý mục tiêu % mỡ và khối cơ phù hợp.'} Để trống ô nào không muốn đặt.</div>
  <button class="btn" data-a="saveGoals">Lưu mục tiêu</button>${S.goals ? `<button class="btn danger" data-a="delGoals">Xoá mục tiêu</button>` : ''}</div>`);
};
A.saveGoals = () => {
  const g = n => num($(`#gf [name=${n}]`).value);
  const G = { weight: g('weight'), pbf: g('pbf'), smm: g('smm'), vfl: g('vfl'), deadline: $('#gf [name=deadline]').value };
  if (G.weight == null && G.pbf == null && G.smm == null && G.vfl == null) return toast('Nhập ít nhất một mục tiêu');
  if (!G.deadline || G.deadline <= today()) return toast('Chọn hạn chót sau hôm nay');
  const keepStart = S.goals?.start; const now = curStats();
  G.start = keepStart || { date: today(), ...now };
  GF.forEach(([f]) => { if (G.start[f] == null) G.start[f] = now[f]; });
  S.goals = G; save(); closeSheet(); render(); toast('Đã lưu mục tiêu');
};
A.delGoals = () => confirmBox('Xoá mục tiêu hiện tại?', () => { S.goals = null; save(); render(); }, 'Xoá', true);

// ---- Đánh giá theo kỳ ----
function kpi(n, v, sub, pct, col) { return `<div style="padding:9px 0;border-top:1px solid var(--line)"><div class="row" style="font-size:13px"><span>${n}</span><span><b>${v}</b> <span class="muted small">${sub}</span></span></div><div class="bar" style="margin-top:6px;height:6px"><i style="width:${clamp(pct * 100, 0, 100)}%;background:${col}"></i></div></div>`; }
function periodView(kind) {
  const r = review(kind, U.revRef);
  const nav = `<div class="daynav"><button data-a="revNav" data-x="-1">‹</button><b>${r.pr.label}</b><button data-a="revNav" data-x="1" ${r.pr.b >= today() ? 'disabled' : ''}>›</button></div>`;
  if (r.empty) return nav + `<div class="card"><div class="empty">Chưa có dữ liệu cho giai đoạn này.</div></div>`;
  const prev = review(kind, r.pr.prev); const dScore = prev.empty ? null : r.score - prev.score;
  const ongoing = r.pr.b >= today();
  const eff = effText(r), perf = perfText(r, kind);
  let html = nav + `<div class="card" style="display:flex;gap:16px;align-items:center">${ring(r.score, 100, 96, 'điểm')}<div style="flex:1"><div class="label">${ongoing ? 'Đang diễn ra · ' + r.days + ' ngày' : r.days + ' ngày'}</div><div style="font-size:18px;font-weight:800;margin-top:4px">${scoreLabel(r.score)}${dScore != null ? ` · ${dScore >= 0 ? 'tăng' : 'giảm'} ${Math.abs(dScore)} điểm` : ''}</div><div class="small muted" style="margin-top:2px">${summaryLine(r)}</div></div></div>`;
  html += `<div class="card" style="padding:12px 16px"><div class="label" style="margin-bottom:4px">Mức độ tuân thủ</div>
   ${kpi('Ăn đúng calo (±10%)', `${r.eatOK}/${r.days}`, 'ngày', r.eatOK / r.days, '#1f9e7a')}
   ${kpi('Đủ đạm', `${r.protOK}/${r.days}`, 'ngày', r.protOK / r.days, '#1f9e7a')}
   ${kpi('Buổi tập', `${r.done}/${r.planned || r.done}`, 'buổi', r.planned ? r.done / r.planned : r.done ? 1 : 0, '#1f9e7a')}
   ${kpi('Ngủ trung bình', r.sleepAvg != null ? fmt1(r.sleepAvg) + ' giờ' : '–', '/ 7–8 giờ', r.sleepAvg ? r.sleepAvg / 7.5 : 0, r.sleepAvg >= 7 ? '#1f9e7a' : '#f0a83a')}
   ${kpi('Nước uống', r.waterPct != null ? Math.round(r.waterPct * 100) + '%' : '–', 'mục tiêu', r.waterPct || 0, '#4aa8f0')}
   ${r.logged < r.days ? `<div class="small muted" style="margin-top:6px">Có ${r.days - r.logged} ngày chưa ghi ăn uống – điểm sẽ chính xác hơn khi ghi đủ.</div>` : ''}</div>
  <div class="grid2"><div class="card stat" style="padding:13px"><div class="label">Hiệu quả</div>${eff}</div><div class="card stat" style="padding:13px"><div class="label">Hiệu suất</div>${perf}</div></div>`;
  if (kind === 'month') html += monthCal(r);
  if (kind === 'year') html += yearView(r);
  if (kind === 'week' && weekStart(U.revRef) === weekStart(today())) html += suggestBox();
  else html += `<div class="tip"><b>Gợi ý ${kind === 'month' ? 'tháng' : kind === 'year' ? 'năm' : 'tuần'} tới:</b> ${nextAdvice(r, kind)}</div>`;
  return html;
}
function summaryLine(r) {
  const weak = [];
  if (r.eatOK / r.days < 0.6) weak.push('ăn uống'); if (r.planned && r.done < r.planned) weak.push('số buổi tập'); if (r.sleepAvg != null && r.sleepAvg < 6.5) weak.push('giấc ngủ'); if (r.waterPct != null && r.waterPct < 0.7) weak.push('nước');
  const goodEff = r.fatCh != null ? (r.T.goal === 'giam' ? r.fatCh < 0 : r.T.goal === 'tang' ? (r.musCh || 0) > 0 : true) : null;
  return `${goodEff == null ? '' : goodEff ? 'Kết quả đúng hướng. ' : 'Kết quả chưa đúng hướng. '}${weak.length ? 'Cần cải thiện: ' + weak.join(', ') + '.' : 'Duy trì tốt mọi mặt!'}`;
}
function effText(r) {
  if (r.fatCh != null) return `<b style="font-size:20px">${r.fatCh <= 0 ? '−' : '+'}${fmt1(Math.abs(r.fatCh))}<em>kg mỡ</em></b><div class="d">${r.musCh != null ? `Cơ ${r.musCh >= 0 ? '+' : '−'}${fmt1(Math.abs(r.musCh))} kg` : ''}${r.T.goal === 'giam' && r.expected ? ` · dự kiến ${fmt1(r.expected)}` : ''}</div>`;
  if (r.wCh != null) return `<b style="font-size:20px">${r.wCh <= 0 ? '−' : '+'}${fmt1(Math.abs(r.wCh))}<em>kg</em></b><div class="d">${r.T.goal === 'giam' ? `Dự kiến ${fmt1(r.expected)} kg` : 'Cân nặng'} · đo InBody để biết mỡ/cơ</div>`;
  return `<b style="font-size:17px">–</b><div class="d">Ghi cân nặng / InBody để đánh giá</div>`;
}
function perfText(r, kind) {
  const dv = r.volPrev ? (r.vol - r.volPrev) / r.volPrev : null;
  const pr = r.prs[0]; const run = r.runs.length ? r.runs.reduce((a, b) => a.pace < b.pace ? a : b) : null;
  if (!r.vol && !run) return `<b style="font-size:17px">–</b><div class="d">Ghi mức tạ khi tập để theo dõi sức mạnh</div>`;
  return `<b style="font-size:20px">${dv != null ? (dv >= 0 ? '+' : '−') + Math.round(Math.abs(dv) * 100) + '%' : fmt(r.vol / 1000, 1) + ' tấn'}<em>${dv != null ? 'khối lượng tạ' : 'tổng tạ'}</em></b><div class="d">${pr ? `Kỷ lục mới: ${esc(EX[pr.id].n)} (~${fmt(pr.v)} kg)` : run ? `Chạy tốt nhất ${pad(Math.floor(run.pace))}:${pad(Math.round(run.pace % 1 * 60))}/km` : `${r.prs.length} kỷ lục`}</div>`;
}
function nextAdvice(r, kind) {
  const a = [];
  if (r.planned && r.done < r.planned * 0.7) a.push(`chỉ hoàn thành ${r.done}/${r.planned} buổi – thử giảm số buổi hoặc thời gian mỗi buổi cho vừa sức`);
  else if (r.planned && r.done >= r.planned && r.score >= 80) a.push('giữ nhịp tập; có thể tăng mức tạ hoặc thêm 1 buổi chạy dài');
  if (r.eatOK / r.days < 0.6) a.push('ghi món ăn đều hơn, chuẩn bị trước bữa trưa và tối');
  if (r.sleepAvg != null && r.sleepAvg < 6.5) a.push('ngủ đủ 7 tiếng, hạn chế điện thoại sau 23h');
  if (r.T.goal === 'giam' && r.fatCh != null && r.fatCh > 0) a.push('xem lại đồ uống có đường và đồ ăn vặt');
  if (kind === 'year') a.push('đặt mục tiêu mới cho năm sau ở mục Mục tiêu');
  return a.length ? a.join('; ') + '.' : 'Tiếp tục duy trì như hiện tại.';
}
function monthCal(r) {
  const days = range(r.pr.a, r.pr.b), T = r.T, first = (pdate(r.pr.a).getDay() + 6) % 7;
  const cell = d => {
    if (d > today() || d < startKey()) return `<div style="aspect-ratio:1;border-radius:8px;background:#f4f6f5;display:grid;place-items:center;font-size:10px;color:#c5cfcb">${pdate(d).getDate()}</div>`;
    const t = dayTotals(d), eat = dayFoods(d).length && Math.abs(t.kcal - T.kcal) <= T.kcal * 0.1, s = sessionFor(d), tr = doneOn(d) || !s;
    const lv = (eat ? 1 : 0) + (tr ? 1 : 0);
    return `<div style="aspect-ratio:1;border-radius:8px;background:${lv === 2 ? 'linear-gradient(135deg,#1f9e7a,#4cc9a0)' : lv === 1 ? '#bfe8d8' : '#f3e6e2'};display:grid;place-items:center;font-size:10px;font-weight:600;color:${lv === 2 ? '#fff' : 'var(--muted)'}">${pdate(d).getDate()}</div>`;
  };
  const ok = days.filter(d => d <= today() && d >= startKey()).filter(d => { const t = dayTotals(d); return dayFoods(d).length && Math.abs(t.kcal - T.kcal) <= T.kcal * 0.1 && (doneOn(d) || !sessionFor(d)); }).length;
  return `<div class="card"><div class="label" style="margin-bottom:8px">Ngày đạt mục tiêu ăn & tập</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<div class="small muted" style="text-align:center">${x}</div>`).join('')}${'<div></div>'.repeat(first)}${days.map(cell).join('')}</div>
  <div class="row small muted" style="margin-top:8px"><span><span style="color:#1f9e7a">■</span> đạt cả hai · <span style="color:#9dd8c3">■</span> đạt một · <span style="color:#e8c9c0">■</span> chưa đạt</span><b style="color:var(--ink)">${ok} ngày</b></div></div>`;
}
function yearView(r) {
  const y = pdate(r.pr.a).getFullYear();
  const months = Array.from({ length: 12 }, (_, m) => { const a = dkey(new Date(y, m, 1)), b = dkey(new Date(y, m + 1, 0)); const s = ibSorted().filter(x => x.date >= a && x.date <= b); const p0 = bodyAt(addDays(a, -1)), p1 = s.at(-1); return { m, fat: p0 && p1 ? p1.bfm - p0.fat : 0, mus: p0 && p1 ? p1.smm - p0.mus : 0, n: range(a, b < today() ? b : today()).filter(doneOn).length }; });
  const mxF = Math.max(0.5, ...months.map(x => Math.abs(x.fat))), mxM = Math.max(0.5, ...months.map(x => Math.abs(x.mus)));
  const ses = sum(months.map(x => x.n));
  return `<div class="card"><div class="label">Mỡ (cam) và cơ (xanh) thay đổi theo tháng</div>
  <div class="bars" style="height:120px">${months.map(x => `<div><div style="display:flex;flex-direction:row;gap:2px;align-items:flex-end;justify-content:center;height:100%;width:100%"><i style="flex:1;height:${Math.abs(x.fat) / mxF * 90 + 3}px;background:linear-gradient(#ffc0a0,#f07a3a);border-radius:5px 5px 2px 2px;${x.fat ? '' : 'opacity:.2'}"></i><i style="flex:1;height:${Math.abs(x.mus) / mxM * 90 + 3}px;background:linear-gradient(#c9d8ff,#7a9cff);border-radius:5px 5px 2px 2px;${x.mus ? '' : 'opacity:.2'}"></i></div><span>T${x.m + 1}</span></div>`).join('')}</div></div>
  <div class="card" style="padding:4px 16px"><div class="meas"><span>Tổng số buổi tập</span><span><b>${ses}</b></span></div>
  ${S.goals ? `<div class="meas"><span>Mốc đã đạt</span><span><b>${milestones(S.goals).filter(m => m.ok).length} / ${milestones(S.goals).length}</b></span></div>` : ''}
  ${r.prs.slice(0, 4).map(p => `<div class="meas"><span>Kỷ lục ${esc(EX[p.id].n)}</span><span><b>~${fmt(p.v)} kg</b></span></div>`).join('')}</div>`;
}
function suggestBox() {
  const { list, r } = suggestions(); const wk = weekStart(today()); const applied = S.applied[wk] || [];
  if (r.empty || !list.length) return `<div class="tip">Gợi ý điều chỉnh sẽ xuất hiện từ tuần thứ hai, dựa trên kết quả của tuần trước.</div>`;
  const cats = [['an', 'Ăn uống'], ['tap', 'Tập luyện'], ['nghi', 'Nghỉ ngơi']];
  U.sugSel = U.sugSel || {};
  return `<div><div class="label" style="margin:4px 0 2px">Gợi ý cho tuần này</div><div class="small muted">Từ kết quả ${r.pr.label.toLowerCase()} (${r.score} điểm)</div></div>` + cats.map(([c, n]) => {
    const it = list.filter(x => x.cat === c); if (!it.length) return '';
    return `<div class="card" style="padding:4px 16px"><div class="label" style="padding-top:12px">${n}</div>${it.map(x => {
      const done = applied.includes(x.id), sel = U.sugSel[x.id] ?? !x.tip;
      return `<div class="item" style="align-items:flex-start;padding:12px 0"><div class="ic sm ${x.tip ? 'p' : 'b'}" style="width:36px;height:36px;border-radius:12px;font-size:15px;font-weight:800">${x.tip ? '!' : '↑'}</div><div class="n"><b style="white-space:normal">${esc(x.t)}</b><span style="display:block;line-height:1.45;margin-top:2px">${esc(x.d)}</span></div>${x.tip ? '' : done ? `<span class="tag">ĐÃ ÁP DỤNG</span>` : `<button class="chk" style="${sel ? 'background:linear-gradient(135deg,#1f9e7a,#4cc9a0);border-color:transparent' : ''}" data-a="sugTick" data-x="${x.id}">${sel ? '✓' : ''}</button>`}</div>`;
    }).join('')}</div>`;
  }).join('') + (list.some(x => !x.tip && !applied.includes(x.id)) ? `<button class="btn" data-a="sugApply">Áp dụng các thay đổi đã chọn</button>` : '');
}
A.sugTick = el => { U.sugSel = U.sugSel || {}; const id = el.dataset.x; const cur = U.sugSel[id] ?? true; U.sugSel[id] = !cur; render(); };
A.sugApply = () => {
  const { list } = suggestions(); const wk = weekStart(today()); S.applied[wk] = S.applied[wk] || [];
  let n = 0; for (const x of list) if (!x.tip && !S.applied[wk].includes(x.id) && (U.sugSel?.[x.id] ?? true)) { x.apply(); S.applied[wk].push(x.id); n++; }
  save(); render(); toast(n ? `Đã áp dụng ${n} thay đổi` : 'Chưa chọn thay đổi nào');
};
