// ===================== Cơ thể =====================
VIEWS.body = () => {
  if (U.bodySeg === 'ngu') U.bodySeg = 'can';
  const v = { can: weightView, sodo: measView, inbody: inbodyView, anh: photoView }[U.bodySeg] || weightView;
  return `<h2>Cơ thể</h2>${seg([['can', 'Cân nặng'], ['sodo', 'Số đo'], ['inbody', 'InBody'], ['anh', 'Ảnh']], U.bodySeg, 'bodySeg')}${v()}`;
};
A.bodySeg = el => { U.bodySeg = el.dataset.x; render(); };

// ---- Giấc ngủ & cảm giác ----
function sleepCard() {
  const k = today(), h = S.sleep[k], f = S.feel[k];
  return `<div class="card"><div class="label">Giấc ngủ & cảm giác hôm nay</div>
  <div class="row" style="margin:12px 0 10px"><span style="font-size:14px">Đêm qua ngủ</span><div style="display:flex;align-items:center;gap:10px"><button class="chip" style="width:40px;padding:0" data-a="sleepAdj" data-x="-0.5">−</button><b style="font-size:20px;min-width:74px;text-align:center">${h != null ? sleepTxt(h).replace(/<\/?em>/g, '') : '– –'}</b><button class="chip" style="width:40px;padding:0" data-a="sleepAdj" data-x="0.5">+</button></div></div>
  <div class="feel">${[[1, 'Mệt', '#ffc0a0'], [2, 'Bình thường', '#ffe08a'], [3, 'Khỏe', '#a8e6cf']].map(([n, t, c]) => `<button class="${f === n ? 'on' : ''}" data-a="feel" data-x="${n}"><i style="background:${f === n ? '#fff' : c}"></i>${t}</button>`).join('')}</div>
  <div class="small muted" style="margin-top:10px">Ngủ dưới 6 tiếng hoặc thấy mệt thì buổi tập hôm nay tự chuyển sang nhẹ.</div></div>`;
}
A.sleepAdj = el => { const k = today(); S.sleep[k] = clamp((S.sleep[k] ?? 7) + (S.sleep[k] == null ? 0 : Number(el.dataset.x)), 2, 14); save(); render(); };
A.feel = el => { const k = today(), n = Number(el.dataset.x); S.feel[k] = S.feel[k] === n ? undefined : n; if (S.feel[k] === undefined) delete S.feel[k]; save(); render(); };

// ---- Cân nặng ----
function weightView() {
  const w = curWeight(), b = bmi(), G = S.goals, k = today();
  const pts = sortedKeys(S.weights).filter(d => d >= addDays(k, -U.chartRange)).map(d => [diffDays(k, d), S.weights[d]]);
  const hist = sortedKeys(S.weights).reverse().slice(0, 8);
  let goal = '';
  if (G?.weight && G.start?.weight) {
    const tot = G.start.weight - G.weight, done = G.start.weight - w, pct = tot ? clamp(done / tot * 100, 0, 100) : 100;
    const r = rate(); const eta = r && r * Math.sign(tot) > 0 ? addDays(k, Math.round((w - G.weight) / r * 7)) : null;
    goal = `<div class="card"><div class="row"><div class="label">Tiến độ mục tiêu</div><b class="green">${fmt1(Math.abs(done))} / ${fmt1(Math.abs(tot))} kg</b></div><div class="prog-line"><i style="width:${pct}%"></i></div><div class="small muted" style="margin-top:8px">${r != null ? `Trung bình ${r < 0 ? 'giảm' : 'tăng'} ${fmt1(Math.abs(r))} kg/tuần (4 tuần gần nhất)${eta && eta < '2100' ? `, dự kiến đạt ${fmt1(G.weight)} kg khoảng ${sd(eta)}/${pdate(eta).getFullYear()}` : ''}` : 'Ghi cân nặng đều đặn để app tính tốc độ và ngày đạt mục tiêu.'}</div></div>`;
  }
  return `${sleepCard()}
  <div class="card"><div class="row"><div><div class="label">Hiện tại</div><div class="big" style="margin-top:6px">${fmt1(w)}<em>kg</em></div></div><div style="text-align:right"><div class="label">BMI</div><div style="font-size:24px;font-weight:800;margin-top:6px">${fmt1(b)}</div><div class="small green">${bmiLabel(b)}</div></div></div>
   <div class="seg" style="margin-top:14px">${[[7, 'Tuần'], [30, 'Tháng'], [90, '3 tháng'], [365, 'Năm']].map(([n, t]) => `<button class="${U.chartRange === n ? 'on' : ''}" data-a="chartRange" data-x="${n}">${t}</button>`).join('')}</div>
   ${pts.length > 1 ? lineChart([{ pts, col: '#1f9e7a' }], { goal: G?.weight, extra: G?.weight ? [G.weight] : [] }) + `<div class="row small muted"><span>${sd(addDays(k, pts[0][0]))}</span>${G?.weight ? `<span style="color:#ff9f7a">- - Mục tiêu ${fmt1(G.weight)} kg</span>` : ''}<span>${sd(addDays(k, pts.at(-1)[0]))}</span></div>` : '<div class="empty" style="padding:24px 0;text-align:center">Ghi cân nặng ít nhất 2 ngày để xem biểu đồ</div>'}</div>
  ${goal}
  <button class="btn" data-a="addWeight">+ Ghi cân nặng hôm nay</button>
  ${hist.length ? `<div class="card" style="padding:6px 16px">${hist.map(d => `<div class="item"><div class="n"><b>${sd(d)}/${pdate(d).getFullYear()}</b><span>${DOW[pdate(d).getDay()]}</span></div><div class="k">${fmt1(S.weights[d])} kg</div><button class="x" data-a="delWeight" data-x="${d}">×</button></div>`).join('')}</div>` : ''}
  ${!G ? `<div class="tip tap" data-a="openGoals">Chưa đặt mục tiêu cân nặng, % mỡ. <b class="green">Đặt mục tiêu ›</b></div>` : ''}`;
}
function rate() { // kg/tuần trong 28 ngày gần nhất
  const k = today(), pts = sortedKeys(S.weights).filter(d => d >= addDays(k, -28)).map(d => [diffDays(k, d), S.weights[d]]);
  if (pts.length < 3 || pts.at(-1)[0] - pts[0][0] < 7) return null;
  const n = pts.length, mx = avg(pts.map(p => p[0])), my = avg(pts.map(p => p[1]));
  const sl = sum(pts.map(p => (p[0] - mx) * (p[1] - my))) / sum(pts.map(p => (p[0] - mx) ** 2));
  return sl * 7;
}
A.chartRange = el => { U.chartRange = Number(el.dataset.x); render(); };
A.addWeight = () => { sheet(`<h3>Cân nặng hôm nay</h3><div class="form"><input class="input" id="wv" inputmode="decimal" placeholder="${fmt1(curWeight())}" style="font-size:28px;height:64px;text-align:center;font-weight:800"><div class="small muted">Nên cân buổi sáng, sau khi đi vệ sinh, trước khi ăn – mỗi lần cùng điều kiện.</div><button class="btn" data-a="saveWeight">Lưu</button></div>`); setTimeout(() => $('#wv')?.focus(), 350); };
A.saveWeight = () => { const v = num($('#wv').value); if (!(v > 30 && v < 250)) return toast('Cân nặng chưa hợp lệ'); S.weights[today()] = v; save(); closeSheet(); render(); toast('Đã lưu'); };
A.delWeight = el => confirmBox(`Xoá cân nặng ngày ${sd(el.dataset.x)}?`, () => { delete S.weights[el.dataset.x]; save(); render(); }, 'Xoá', true);

// ---- Số đo ----
const MEAS = [['waist', 'Vòng eo'], ['hip', 'Vòng mông'], ['chest', 'Vòng ngực'], ['arm', 'Bắp tay'], ['thigh', 'Đùi']];
function measView() {
  const keys = sortedKeys(S.meas); const last = keys.at(-1);
  if (!last) return `<div class="card"><div class="empty" style="padding:10px 0">Chưa có số đo. Dùng thước dây đo vào buổi sáng, đo cùng vị trí mỗi lần.</div></div><button class="btn" data-a="addMeas">+ Ghi số đo đầu tiên</button>${measGuide()}`;
  const prevK = keys.filter(d => d <= addDays(last, -21)).at(-1) || (keys.length > 1 ? keys.at(-2) : null);
  const L = S.meas[last], Pv = prevK ? S.meas[prevK] : {};
  const ib = lastIB(), whr = L.waist && L.hip ? L.waist / L.hip : null;
  const pts = keys.filter(d => S.meas[d].waist).map(d => [diffDays(keys[0], d), S.meas[d].waist]);
  return `<div class="card"><div class="row" style="margin-bottom:4px"><div class="label">Số đo gần nhất · ${sd(last)}</div>${prevK ? `<span class="small muted">so với ${sd(prevK)}</span>` : ''}</div>
  ${MEAS.map(([f, n]) => { const v = L[f], d = v != null && Pv[f] != null ? v - Pv[f] : null; return `<div class="meas"><span>${n}</span><span><b>${v != null ? fmt1(v) + ' cm' : '–'}</b>${d != null ? `<em style="color:${d < 0 ? (f === 'arm' ? '#d9733f' : '#1f9e7a') : d > 0 ? (f === 'arm' ? '#5b7fe0' : '#d9733f') : 'var(--muted)'}">${d < 0 ? '▼' : d > 0 ? '▲' : '–'} ${d ? fmt1(Math.abs(d)) : ''}</em>` : ''}</span></div>`; }).join('')}
  ${whr ? `<div class="meas"><span>Tỉ lệ eo / mông</span><span><b>${fmt(whr, 2)}</b><em style="color:${whr > (P().sex === 'nu' ? 0.85 : 0.9) ? '#d9733f' : '#1f9e7a'}">${whr > (P().sex === 'nu' ? 0.85 : 0.9) ? 'cao' : 'tốt'}</em></span></div>` : ''}</div>
  ${pts.length > 1 ? `<div class="card"><div class="label">Vòng eo theo thời gian</div>${lineChart([{ pts, col: '#ff9f7a' }], { h: 110 })}</div>` : ''}
  <button class="btn" data-a="addMeas">+ Ghi số đo mới</button>
  <div class="card" style="padding:6px 16px">${keys.slice().reverse().slice(0, 6).map(d => `<div class="item"><div class="n"><b>${sd(d)}/${pdate(d).getFullYear()}</b><span>${MEAS.filter(([f]) => S.meas[d][f] != null).map(([f, n]) => `${n.replace('Vòng ', '')} ${fmt1(S.meas[d][f])}`).join(' · ')}</span></div><button class="x" data-a="delMeas" data-x="${d}">×</button></div>`).join('')}</div>${measGuide()}`;
}
const measGuide = () => `<div class="tip"><b>Cách đo:</b> eo – ngang rốn, thở ra nhẹ · mông – chỗ to nhất · ngực – ngang núm vú · bắp tay – chỗ to nhất, tay thả lỏng · đùi – dưới nếp mông 1 gang tay.</div>`;
A.addMeas = () => {
  const last = S.meas[sortedKeys(S.meas).at(-1)] || {};
  sheet(`<h3>Số đo hôm nay (cm)</h3><div class="form" id="mf">${MEAS.map(([f, n]) => `<div class="row"><span>${n}</span><input class="input" name="${f}" inputmode="decimal" placeholder="${last[f] != null ? fmt1(last[f]) : ''}" style="width:120px;text-align:center"></div>`).join('')}<button class="btn" data-a="saveMeas">Lưu</button></div>`);
};
A.saveMeas = () => { const o = {}; MEAS.forEach(([f]) => { const v = num($(`#mf [name=${f}]`).value); if (v != null) o[f] = v; }); if (!Object.keys(o).length) return toast('Nhập ít nhất một số đo'); S.meas[today()] = { ...(S.meas[today()] || {}), ...o }; save(); closeSheet(); render(); toast('Đã lưu'); };
A.delMeas = el => confirmBox(`Xoá số đo ngày ${sd(el.dataset.x)}?`, () => { delete S.meas[el.dataset.x]; save(); render(); }, 'Xoá', true);

// ---- InBody ----
const IBF = [
  ['w', 'Cân nặng', 'kg', 30, 250, ['weight', 'can nang', 'trong luong']],
  ['smm', 'Khối cơ xương', 'kg', 8, 70, ['skeletal muscle mass', 'skeletal muscle', 'smm', 'co xuong', 'luong co']],
  ['bfm', 'Khối mỡ', 'kg', 1, 120, ['body fat mass', 'fat mass', 'luong mo', 'khoi mo', 'khoi luong mo']],
  ['pbf', 'Tỉ lệ mỡ', '%', 3, 70, ['percent body fat', 'pbf', 'ty le mo', 'ti le mo', 'phan tram mo']],
  ['vfl', 'Mỡ nội tạng', 'cấp', 1, 30, ['visceral fat level', 'visceral fat', 'mo noi tang', 'muc mo noi tang']],
  ['bmr', 'Trao đổi chất (BMR)', 'kcal', 800, 4000, ['basal metabolic rate', 'bmr', 'trao doi chat']],
  ['tbw', 'Tổng lượng nước', 'L', 10, 90, ['total body water', 'tbw', 'tong luong nuoc', 'nuoc trong co the']],
  ['score', 'Điểm InBody', 'điểm', 30, 110, ['inbody score', 'diem inbody', 'diem so']],
  ['whr', 'Tỉ lệ eo / hông', '', 0.6, 1.4, ['waist-hip ratio', 'waist hip ratio', 'ty le eo', 'ti le eo']],
];
const SEGS = [['la', 'Tay trái'], ['ra', 'Tay phải'], ['tr', 'Thân'], ['ll', 'Chân trái'], ['rl', 'Chân phải']];
function ibStatus(f, v) {
  if (v == null) return '';
  const [lo, hi] = pbfRange();
  if (f === 'pbf') return v > hi ? ['cao', '#d9733f'] : v < lo ? ['thấp', '#5b7fe0'] : ['chuẩn', '#1f9e7a'];
  if (f === 'vfl') return v >= 10 ? ['cao', '#d9733f'] : ['tốt', '#1f9e7a'];
  if (f === 'whr') return v > (P().sex === 'nu' ? 0.85 : 0.9) ? ['cao', '#d9733f'] : ['tốt', '#1f9e7a'];
  if (f === 'score') return v >= 80 ? ['tốt', '#1f9e7a'] : v >= 70 ? ['khá', '#f0a83a'] : ['thấp', '#d9733f'];
  return '';
}
function inbodyView() {
  const all = ibSorted(), L = all.at(-1), Pv = all.at(-2), k = today();
  if (!L) return `<div class="card"><div class="label">InBody là gì?</div><div style="font-size:14px;line-height:1.6;margin-top:8px">Máy đo thành phần cơ thể ở phòng gym/phòng khám. Tờ kết quả cho biết khối cơ, khối mỡ, % mỡ, mỡ nội tạng, BMR… App dùng các số này để tính calo, đạm và lịch tập sát với cơ thể bạn hơn.</div></div>
   <button class="btn" data-a="addInbody">${svg('cam', 20)} Thêm lần đo đầu tiên</button><div class="tip">Mẹo: đo vào buổi sáng, trước khi ăn và trước khi tập, mỗi tuần cùng một giờ để so sánh chính xác.</div>`;
  const T = targets(), due = diffDays(L.date, k) >= 7;
  const rows = IBF.filter(([f]) => L[f] != null).map(([f, n, u]) => {
    const d = Pv && Pv[f] != null ? L[f] - Pv[f] : null, st = ibStatus(f, L[f]);
    const good = f === 'smm' ? d > 0 : ['w', 'bfm', 'pbf', 'vfl', 'whr'].includes(f) ? d < 0 : d > 0;
    return `<div class="meas"><span>${n}${st ? ` <span class="tag" style="background:${st[1]}18;color:${st[1]}">${st[0].toUpperCase()}</span>` : ''}</span><span><b>${f === 'whr' ? fmt(L[f], 2) : fmt(L[f], f === 'bmr' || f === 'score' || f === 'vfl' ? 0 : 1)}</b> <span class="small muted">${u}</span>${d ? `<em style="color:${good ? '#1f9e7a' : '#d9733f'}">${d < 0 ? '▼' : '▲'} ${f === 'whr' ? fmt(Math.abs(d), 2) : fmt1(Math.abs(d))}</em>` : ''}</span></div>`;
  }).join('');
  const segs = L.seg && Object.keys(L.seg).length ? `<div class="card"><div class="label" style="margin-bottom:10px">Cơ từng vùng · ${sd(L.date)}</div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${[['la'], ['tr'], ['ra'], ['ll'], [''], ['rl']].map(([s]) => s ? segBox(s, L.seg[s]) : `<div style="display:grid;place-items:center;font-size:11px;color:var(--muted);text-align:center">so với<br>chuẩn</div>`).join('')}</div></div>` : '';
  const rg = U.ibRange || 8; const sel = all.filter(x => x.date >= addDays(k, -rg * 7));
  const chart = sel.length > 1 ? `<div class="card"><div class="row"><div class="label">Cơ & mỡ theo lần đo</div><div class="small"><span style="color:#7a9cff;font-weight:700">● Cơ</span> &nbsp;<span style="color:#f07a3a;font-weight:700">● Mỡ</span></div></div>
   <div class="seg" style="margin-top:10px">${[[4, '4 tuần'], [8, '8 tuần'], [26, '6 tháng'], [520, 'Tất cả']].map(([n, t]) => `<button class="${rg === n ? 'on' : ''}" data-a="ibRange" data-x="${n}">${t}</button>`).join('')}</div>
   <div class="grid2" style="gap:8px;margin-top:6px">${miniChart(sel, 'smm', '#7a9cff', 'Cơ (kg)')}${miniChart(sel, 'bfm', '#f07a3a', 'Mỡ (kg)')}</div>
   <div class="tip" style="margin-top:10px">${trendText(sel)}</div></div>` : '';
  return `<div class="card"><div class="row"><div><div class="label">Lần đo gần nhất · ${sd(L.date)}</div><div class="small muted" style="margin-top:4px">${Pv ? `so với lần trước (${sd(Pv.date)})` : 'Lần đo đầu tiên'}</div></div>${L.score ? `<div style="text-align:center"><div style="font-size:30px;font-weight:800;line-height:1;background:linear-gradient(135deg,var(--g1),var(--g2));-webkit-background-clip:text;background-clip:text;color:transparent">${fmt(L.score)}</div><div class="small muted">điểm</div></div>` : ''}</div>
   <div style="margin-top:6px">${rows}</div>${L.img ? `<button class="link small" style="margin-top:8px" data-a="ibImg" data-x="${L.img}">Xem ảnh tờ kết quả ›</button>` : ''}</div>
  ${due ? `<div class="tip tap" data-a="addInbody">Đã ${diffDays(L.date, k)} ngày từ lần đo trước. <b class="green">Thêm lần đo mới ›</b></div>` : ''}
  <div class="card"><div class="label">Kế hoạch tự cập nhật từ lần đo này</div><div style="font-size:20px;font-weight:800;margin:6px 0 2px">${GOALN[T.goal]}</div>
   <div class="small muted">${L.pbf ? `Tỉ lệ mỡ ${fmt1(L.pbf)}% (chuẩn ${pbfRange().join('–')}%)` : ''}${P().goal && P().goal !== 'auto' ? ' · bạn đã chọn mục tiêu thủ công' : ''}</div>
   <div class="grid2" style="grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px;text-align:center;font-size:11px">${[[fmt(T.kcal), 'kcal'], [T.prot + 'g', 'Đạm'], [T.carb + 'g', 'Tinh bột'], [T.fat + 'g', 'Béo']].map(([v, n]) => `<div class="tip" style="padding:8px 4px"><b style="font-size:15px">${v}</b><br>${n}</div>`).join('')}</div>
   <div style="font-size:13px;line-height:1.7;margin-top:10px">${planNotes(L, T).map(x => '• ' + x).join('<br>')}</div></div>
  ${chart}${segs}
  <button class="btn" data-a="addInbody">${svg('cam', 20)} Thêm lần đo mới</button>
  <div class="card" style="padding:6px 16px">${all.slice().reverse().map(x => `<div class="item"><div class="n tap" data-a="editInbody" data-x="${x.id}"><b>${sd(x.date)}/${pdate(x.date).getFullYear()}</b><span>${x.w ? fmt1(x.w) + ' kg' : ''}${x.smm ? ' · cơ ' + fmt1(x.smm) : ''}${x.pbf ? ' · mỡ ' + fmt1(x.pbf) + '%' : ''}</span></div><button class="x" data-a="delInbody" data-x="${x.id}">×</button></div>`).join('')}</div>`;
}
const SEGN = { thieu: ['THIẾU', '#d9733f', '#fff0e6'], chuan: ['CHUẨN', '#1f9e7a', '#eef8f4'], tot: ['TỐT', '#5b7fe0', '#e8efff'] };
function segBox(s, v) { const c = SEGN[v] || ['–', 'var(--muted)', '#f4f6f5']; return `<div style="background:${c[2]};border-radius:14px;padding:9px 6px;text-align:center"><div class="small muted">${SEGS.find(x => x[0] === s)[1]}</div><div style="font-size:11px;font-weight:800;color:${c[1]};margin-top:2px">${c[0]}</div></div>`; }
function miniChart(sel, f, col, t) { const pts = sel.filter(x => x[f] != null).map(x => [diffDays(sel[0].date, x.date), x[f]]); return `<div><div class="small muted" style="margin-top:6px">${t}</div>${pts.length > 1 ? lineChart([{ pts, col }], { h: 90 }) : '<div class="empty">–</div>'}</div>`; }
function trendText(sel) {
  const a = sel[0], b = sel.at(-1), wk = Math.max(1, Math.round(diffDays(a.date, b.date) / 7));
  const dm = b.smm != null && a.smm != null ? b.smm - a.smm : null, df = b.bfm != null && a.bfm != null ? b.bfm - a.bfm : null;
  let s = `<b>${wk} tuần:</b> `;
  if (df != null) s += `mỡ ${df <= 0 ? 'giảm' : 'tăng'} <b class="${df <= 0 ? 'green' : 'warn'}">${fmt1(Math.abs(df))} kg</b>`;
  if (dm != null) s += `, cơ ${dm >= 0 ? 'tăng' : 'giảm'} <b style="color:${dm >= 0 ? '#7a9cff' : '#d9733f'}">${fmt1(Math.abs(dm))} kg</b>. `;
  if (df != null && dm != null) s += df < 0 && dm >= -0.2 ? 'Bạn đang giảm đúng mỡ, giữ được cơ.' : df < 0 && dm < -0.2 ? 'Đang mất cả cơ: nên ăn thêm đạm và giữ tập tạ đều.' : df > 0 && dm > 0 ? 'Đang tăng cơ kèm một ít mỡ – bình thường khi tăng cơ.' : df > 0 ? 'Mỡ đang tăng: xem lại lượng ăn và số buổi tập.' : 'Cơ thể khá ổn định.';
  return s;
}
function planNotes(L, T) {
  const n = [], wk = weakAreas();
  n.push(`Calo: BMR ${fmt(T.bmr)} × mức vận động ${T.delta ? (T.delta < 0 ? '− ' + Math.abs(T.delta) : '+ ' + T.delta) + ' kcal' : ''}${P().kcalAdj ? ` (đã chỉnh ${P().kcalAdj > 0 ? '+' : ''}${P().kcalAdj})` : ''}`);
  n.push(T.goal === 'giam' ? 'Ăn nhiều đạm để giữ cơ trong lúc giảm mỡ' : T.goal === 'tang' ? 'Ăn dư một chút calo và đủ đạm để tăng cơ' : 'Ăn đủ, giữ cân và tăng sức mạnh dần');
  if (wk.arms) n.push('Cơ tay thiếu → app ưu tiên bài tay & vai trong lịch tập');
  if (wk.legs) n.push('Cơ chân thiếu → app thêm buổi chân trong lịch tập');
  if ((L.vfl || 0) >= 10) n.push(`Mỡ nội tạng cấp ${L.vfl} → thêm 2 buổi đi bộ nhanh 30 phút/tuần, hạn chế đường, trà sữa, rượu bia`);
  if (L.whr && L.whr > (P().sex === 'nu' ? 0.85 : 0.9)) n.push('Tỉ lệ eo/hông cao → mỡ tập trung vùng bụng, ưu tiên cardio và giảm tinh bột tinh chế');
  return n;
}
A.ibRange = el => { U.ibRange = Number(el.dataset.x); render(); };
A.ibImg = async el => { const u = await imgURL(el.dataset.x); sheet(`<img src="${u}" style="width:100%;border-radius:16px">`); };
A.delInbody = el => confirmBox('Xoá lần đo này?', async () => { const x = S.inbody.find(i => i.id === el.dataset.x); if (x?.img) await IDB.del(x.img); S.inbody = S.inbody.filter(i => i.id !== el.dataset.x); save(); render(); }, 'Xoá', true);

// Thêm lần đo: chọn ảnh → đọc → kiểm tra
let IBD = null;
A.addInbody = () => {
  IBD = { id: uid(), date: today(), seg: {}, unsure: {} };
  sheet(`<h3>Thêm lần đo InBody</h3><div class="form">
  <button class="btn" data-a="ibPhoto">${svg('cam', 20)} Chụp / chọn ảnh tờ kết quả</button>
  <button class="btn ghost" data-a="ibManual">Nhập tay, không có ảnh</button>
  <div class="tip">Chụp thẳng, đủ sáng, cả tờ giấy nằm trong khung. App đọc số ngay trên máy, ảnh không gửi đi đâu. Lần đầu dùng cần có mạng để tải bộ đọc chữ (~5 MB).</div></div>`);
};
A.editInbody = el => { const x = S.inbody.find(i => i.id === el.dataset.x); IBD = JSON.parse(JSON.stringify(x)); IBD.unsure = {}; IBD.edit = true; sheet(''); ibForm(); };
A.ibManual = () => { IBD.reading = false; ibForm(); };
A.ibPhoto = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    const blob = await shrink(f, 1800, .85); IBD.blob = blob;
    const url = URL.createObjectURL(blob);
    sheetBody(`<h3>Đang đọc số trên ảnh…</h3><div style="position:relative;border-radius:18px;overflow:hidden;background:#222"><img src="${url}" style="width:100%;display:block;opacity:.85"><div class="scanline"></div></div>
     <div class="card" style="margin-top:12px"><div class="row"><b style="font-size:15px" id="ocrst">Đang chuẩn bị…</b><b class="green" id="ocrpct">0%</b></div><div class="prog-line"><i id="ocrbar" style="width:0%"></i></div><div class="small muted" id="ocrnote" style="margin-top:8px">Lần đầu cần tải bộ đọc chữ (~7 MB), các lần sau chạy ngay, không cần mạng.</div></div>
     <button class="btn ghost" style="margin-top:12px" data-a="ibManual">Bỏ qua, nhập tay</button>`);
    IBD.reading = true;
    try {
      const text = await Promise.race([ocr(f), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 180000))]);
      if (!IBD.reading) return; parseIB(text); ibForm();
    } catch (e) { console.error(e); if (!IBD.reading) return; toast(e.message === 'timeout' ? 'Đọc quá lâu – hãy nhập tay' : 'Không đọc được ảnh – hãy nhập tay'); ibForm(); }
    finally { IBD.reading = false; }
  };
  inp.click();
};
function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
async function ocr(file) {
  const st = t => { const e = $('#ocrst'); if (e) e.textContent = t; };
  const pc = v => { const a = $('#ocrpct'), b = $('#ocrbar'); if (a) a.textContent = Math.round(v * 100) + '%'; if (b) b.style.width = v * 100 + '%'; };
  const abs = p => new URL(p, location.href).href;
  st('Đang tải bộ đọc chữ…');
  await loadScript('ocr/tesseract.min.js');
  // tiến độ chung: tải lõi 0–30%, tải dữ liệu chữ 30–55%, đọc 55–100%
  const stage = { 'loading tesseract core': [0, .3, 'Đang tải bộ đọc chữ…'], 'loading language traineddata': [.3, .25, 'Đang tải dữ liệu chữ…'], 'initializing api': [.55, 0, 'Đang khởi động…'], 'recognizing text': [.55, .45, 'Đang đọc số…'] };
  const worker = await Tesseract.createWorker('eng', 1, {
    workerPath: abs('ocr/worker.min.js'), corePath: abs('ocr'), langPath: abs('ocr'), workerBlobURL: false,
    logger: m => { const g = stage[m.status]; if (g) { st(g[2]); pc(g[0] + g[1] * (m.progress || 0)); } }
  });
  try {
    const img = await prepImg(file);
    const { data } = await worker.recognize(img);
    pc(1); return data.text;
  } finally { worker.terminate(); }
}
// Ảnh → xám, phóng cho chữ đủ to (cạnh dài ~2800px), kéo giãn độ sáng nhẹ
async function prepImg(file) {
  const url = URL.createObjectURL(file);
  const im = new Image(); im.src = url; await im.decode(); URL.revokeObjectURL(url);
  const k = 2800 / Math.max(im.naturalWidth, im.naturalHeight);
  const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, h = new Uint32Array(256), n = p.length / 4;
  for (let i = 0; i < p.length; i += 4) { const g = (.299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]) | 0; p[i] = g; h[g]++; }
  let lo = 0, hi = 255, s = 0; while (lo < 255 && (s += h[lo]) < n * .01) lo++; s = 0; while (hi > 0 && (s += h[hi]) < n * .05) hi--;
  const sc = 255 / Math.max(40, hi - lo);
  for (let i = 0; i < p.length; i += 4) { const g = clamp((p[i] - lo) * sc, 0, 255); p[i] = p[i + 1] = p[i + 2] = g; }
  x.putImageData(d, 0, 0); return c;
}
// Lấy số trên tờ InBody: bỏ khoảng chuẩn "(54.1~73.1)", vạch thang đo, rồi chọn số hợp lý nhất
// chữ đứng trước/sau từ khoá cho biết đây không phải số cần lấy (vd. "Target Weight", "Weight Control", "Fat Free Mass")
const IBPRE = /(target|ideal|standard|lean|free|loan|history|of)\s*$/, IBPOST = /^\s*(control|evaluation|eval|is an|under)/;
const IBCUT = /target|control|lean mass|fat free|evaluation|weight|protein|mineral|visceral|bmi|pbf|score|basal|water|level/;
const IBDEC = { w: 1, smm: 1, bfm: 1, pbf: 1, tbw: 1, ffm: 1 };
function ibNums(s) {
  s = s.replace(/\([^)]*\d[^)]*\)/g, ' ').replace(/\d+(?:\.\d+)?\s*[~\-–]\s*\d+(?:\.\d+)?/g, ' ').replace(/low\s*\d+\s*high/g, ' ');
  return (s.match(/\d{1,4}(?:\.\d{1,2})?/g) || []);
}
let ibCand = {};
function parseIB(text) {
  ibCand = {};
  IBD.raw = text;
  const lines = text.split('\n').map(l => norm(l).replace(/(\d)\s*[.,;:]\s+(\d)/g, '$1.$2').replace(/(\d)[,;](\d)/g, '$1.$2')).filter(Boolean);
  const all = lines.join('\n');
  const firstOk = (f, lo, hi, toks) => { for (const t of toks) { if (IBDEC[f] && !t.includes('.')) continue; if (f === 'whr' && !/\.\d\d$/.test(t)) continue; const v = parseFloat(t); if (v >= lo && v <= hi) return v; } return null; };
  const after = (s, key) => { const r = s.slice(key.length); const m = r.slice(1).search(IBCUT); return m < 0 ? r : r.slice(0, m + 1); };
  const pick = (f, lo, hi, keys) => {
    const cand = [];
    for (const key of keys) {
      lines.forEach((l, i) => {
        let at = -1;
        while ((at = l.indexOf(key, at + 1)) >= 0) {
          if (IBPRE.test(l.slice(Math.max(0, at - 12), at)) || IBPOST.test(l.slice(at + key.length))) continue;
          const seg = after(l.slice(at), key); let toks = ibNums(seg);
          if (!toks.length && !/\d/.test(seg) && lines[i + 1]) toks = ibNums(after(' ' + lines[i + 1], ' '));
          const v = firstOk(f, lo, hi, toks); if (v != null) cand.push(v);
        }
      });
      if (cand.length) break; // từ khoá cụ thể tìm được rồi thì không dùng từ khoá chung hơn
    }
    ibCand[f] = cand; if (!cand.length) return null;
    const cnt = {}; cand.forEach(v => cnt[v] = (cnt[v] || 0) + 1);
    return cand.reduce((b, v) => cnt[v] > cnt[b] ? v : b, cand[0]);
  };
  const got = {};
  for (const [f, , , lo, hi, keys] of IBF) got[f] = pick(f, lo, hi, f === 'bmr' ? [...keys, 'metabolic rate'] : f === 'tbw' ? [...keys, 'body water'] : keys);
  // điểm: "62/100 Points"
  const sm = all.match(/(\d{2,3})[.\s]*[\/|l1i]\s*100\s*p/); if (sm && +sm[1] >= 30 && +sm[1] <= 110) got.score = +sm[1];
  // mỡ nội tạng: "Level 14"
  { const vs = [...all.matchAll(/l[eo]vel\s+(\d{1,2})(?![\d.])/g)].map(m => +m[1]).filter(v => v >= 1 && v <= 30), c = [...vs, ...(ibCand.vfl || [])], cnt = {};
    c.forEach(v => cnt[v] = (cnt[v] || 0) + 1); if (c.length) got.vfl = c.reduce((b, v) => cnt[v] > cnt[b] || (cnt[v] === cnt[b] && vs.includes(v) && !vs.includes(b)) ? v : b, c[0]); }
  // khối cơ xương: chữ "SMM" hay bị đọc thành SVN/SNM
  if (got.smm == null) { const m = all.match(/\bs[mnv][mnv]\b[^\n]*?\b(\d{2}\.\d)\b/); if (m && +m[1] >= 8 && +m[1] <= 70) got.smm = +m[1]; }
  // eo/hông: bỏ vạch chuẩn 0.80 / 0.90 nếu có số khác
  { const i = lines.findIndex(l => /waist.?hip|eo ?\/ ?hong/.test(l)); if (i >= 0) { const v = lines.slice(i, i + 4).join(' ').match(/\b[01]\.\d\d\b/g) || []; const ok = v.map(Number).filter(x => x >= .6 && x <= 1.4); const real = ok.filter(x => x !== .8 && x !== .9); got.whr = real[0] ?? got.whr; } }
  const unsure = {};
  if (got.whr === .8 || got.whr === .9) unsure.whr = true;
  const ffm = pick('ffm', 20, 150, ['fat free mass']);
  if (got.w == null && ffm && got.bfm) got.w = Math.round((ffm + got.bfm) * 10) / 10;
  if (got.w && got.bfm && got.bfm < got.w * 0.03) { got.bfm = ffm ? Math.round((got.w - ffm) * 10) / 10 : null; }
  // % mỡ = khối mỡ / cân nặng: chọn số đọc được gần nhất, không có thì tự tính
  if (got.w && got.bfm) {
    const exp = got.bfm / got.w * 100;
    const pc = lines.filter(l => /pbf|percent body fat|ti le mo|ty le mo/.test(l)).flatMap(ibNums).filter(t => t.includes('.')).map(Number).filter(v => Math.abs(v - exp) <= 1);
    if (pc.length) got.pbf = pc[0]; else { got.pbf = Math.round(exp * 10) / 10; unsure.pbf = true; }
  } else if (got.w && got.pbf && got.bfm == null) { got.bfm = Math.round(got.w * got.pbf / 10) / 10; unsure.bfm = true; }
  // kiểm tra chéo
  if (got.w && got.bfm && got.tbw && Math.abs(got.tbw / 0.732 + got.bfm - got.w) > 4) unsure.tbw = true;
  if (got.w && ffm && got.bfm && Math.abs(ffm + got.bfm - got.w) > 1) unsure.w = unsure.bfm = true;
  if (got.w && got.smm && (got.smm > got.w * 0.6 || got.smm < got.w * 0.2)) unsure.smm = true;
  if (got.w && got.bmr && Math.abs(got.bmr - (370 + 21.6 * (ffm || got.w * 0.75))) > 250) unsure.bmr = true;
  for (const [f] of IBF) { if (got[f] != null) IBD[f] = got[f]; else unsure[f] = true; }
  IBD.unsure = unsure;
  const dm = all.match(/(20\d\d)\s*[.\/-]\s*(\d{1,2})\s*[.\/-]\s*(\d{1,2})/) || all.match(/(\d{1,2})\s*[.\/-]\s*(\d{1,2})\s*[.\/-]\s*(20\d\d)/);
  if (dm) { const [y, m, d] = dm[1].length === 4 ? [dm[1], dm[2], dm[3]] : [dm[3], dm[2], dm[1]]; const k = `${y}-${pad(+m)}-${pad(+d)}`; if (+m >= 1 && +m <= 12 && +d >= 1 && +d <= 31 && k <= today() && k > '2015') IBD.date = k; }
}
function ibForm() {
  const n = IBF.filter(([f]) => IBD[f] != null).length;
  sheetBody(`<h3>Kiểm tra chỉ số</h3>
  ${IBD.blob || IBD.raw ? `<div class="tip" style="margin-bottom:12px">Đã đọc được <b>${n}/${IBF.length}</b> chỉ số. Ô màu cam là số app chưa chắc hoặc chưa tìm thấy – đối chiếu với tờ giấy và sửa nếu cần.</div>` : ''}
  <div class="card" style="padding:4px 16px" id="ibf">
   <div class="row" style="padding:9px 0"><span style="font-size:14px">Ngày đo</span><input class="input" type="date" name="date" value="${IBD.date}" max="${today()}" style="width:160px;height:40px"></div>
   ${IBF.map(([f, nm, u]) => `<div class="row" style="padding:8px 0;border-top:1px solid var(--line)"><span style="font-size:14px">${nm}${IBD.unsure[f] ? ' <span class="tag o">KIỂM TRA</span>' : ''}</span><div style="display:flex;align-items:center;gap:6px"><input class="input" name="${f}" inputmode="decimal" value="${IBD[f] != null ? String(IBD[f]).replace('.', ',') : ''}" style="width:92px;height:40px;text-align:center;font-weight:700;${IBD.unsure[f] ? 'border-color:#f0a83a;background:#fff7ef' : ''}"><span class="small muted" style="width:32px">${u}</span></div></div>`).join('')}</div>
  <div class="card" style="margin-top:12px"><div class="label" style="margin-bottom:4px">Cơ từng vùng (không bắt buộc)</div><div class="small muted" style="margin-bottom:8px">Xem phần “Segmental Lean Analysis” / “Phân tích cơ từng phần” trên tờ giấy: dưới vạch chuẩn = Thiếu, trên = Tốt.</div>
   ${SEGS.map(([s, nm]) => `<div class="row" style="padding:5px 0"><span style="font-size:14px">${nm}</span><div class="chips">${[['thieu', 'Thiếu'], ['chuan', 'Chuẩn'], ['tot', 'Tốt']].map(([k, t]) => `<button class="chip ${IBD.seg[s] === k ? 'on' : ''}" style="height:32px;padding:0 10px;font-size:13px" data-a="ibSeg" data-s="${s}" data-x="${k}">${t}</button>`).join('')}</div></div>`).join('')}</div>
  <button class="btn" style="margin-top:14px" data-a="ibSave">Lưu & cập nhật kế hoạch</button>
  ${IBD.raw ? `<details style="margin-top:10px"><summary class="small muted">Xem chữ app đọc được</summary><pre style="white-space:pre-wrap;font-size:11px;color:var(--muted)">${esc(IBD.raw)}</pre></details>` : ''}`);
}
function readIB() { const f = $('#ibf'); IBD.date = f.querySelector('[name=date]').value || today(); IBF.forEach(([k]) => { IBD[k] = num(f.querySelector(`[name=${k}]`).value); }); }
A.ibSeg = el => { readIB(); IBD.seg[el.dataset.s] = IBD.seg[el.dataset.s] === el.dataset.x ? undefined : el.dataset.x; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el && IBD.seg[el.dataset.s])); };
A.ibSave = async () => {
  readIB();
  if (!IBD.w && !IBD.pbf && !IBD.smm) return toast('Cần ít nhất cân nặng, cơ hoặc % mỡ');
  if (IBD.w && IBD.bfm && !IBD.pbf) IBD.pbf = Math.round(IBD.bfm / IBD.w * 1000) / 10;
  if (IBD.w && IBD.pbf && !IBD.bfm) IBD.bfm = Math.round(IBD.w * IBD.pbf / 10) / 10;
  if (IBD.blob) { IBD.img = 'ib-' + IBD.id; await IDB.put(IBD.img, IBD.blob); }
  const { blob, unsure, raw, edit, ...rec } = IBD;
  Object.keys(rec.seg || {}).forEach(k => rec.seg[k] == null && delete rec.seg[k]);
  S.inbody = [...S.inbody.filter(x => x.id !== rec.id), rec];
  if (rec.w) S.weights[rec.date] = S.weights[rec.date] ?? rec.w;
  save(); closeSheet(); U.bodySeg = 'inbody'; render(); toast('Đã lưu – kế hoạch đã cập nhật');
};

// ---- Ảnh tiến độ ----
function photoView() {
  const ph = S.photos.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const [a, b] = U.cmp && ph.find(x => x.key === U.cmp[0]) && ph.find(x => x.key === U.cmp[1]) ? U.cmp.map(k => ph.find(x => x.key === k)) : [ph[0], ph.at(-1)];
  const tile = (p, i) => p ? `<div class="ph tap" data-a="cmpPick" data-x="${i}"><img data-k="${p.key}" alt=""><span>${sd(p.date)}${p.w ? ' · ' + fmt1(p.w) + ' kg' : ''}</span></div>` : `<div class="ph"><div class="cam">${svg('cam', 34)}</div></div>`;
  return `${ph.length ? `<div class="card"><div class="row" style="margin-bottom:12px"><div class="label">So sánh trước / sau</div><span class="small muted">bấm ảnh để đổi</span></div><div class="grid2" style="gap:10px">${tile(a, 0)}${tile(ph.length > 1 ? b : null, 1)}</div>
   ${a && b && a !== b ? `<div class="small muted" style="margin-top:10px">${diffDays(a.date, b.date)} ngày${a.w && b.w ? ` · ${b.w - a.w <= 0 ? 'giảm' : 'tăng'} ${fmt1(Math.abs(b.w - a.w))} kg` : ''}</div>` : ''}</div>
   <div class="card"><div class="label" style="margin-bottom:10px">Tất cả ảnh · ${ph.length}</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${ph.slice().reverse().map(p => `<div class="ph tap" style="border-radius:12px;padding:6px" data-a="photoOpen" data-x="${p.key}"><img data-k="${p.key}" alt=""><span style="font-size:10px">${sd(p.date)}</span></div>`).join('')}</div></div>` : `<div class="card"><div class="empty" style="padding:8px 0">Chụp ảnh mỗi 1–2 tuần, cùng góc, cùng ánh sáng, cùng trang phục để thấy rõ thay đổi mà cân không cho biết.</div></div>`}
  <button class="btn" data-a="addPhoto">${svg('cam', 20)} Chụp ảnh tiến độ</button>
  <div class="small muted" style="text-align:center">Ảnh chỉ lưu trong máy của bạn, không gửi đi đâu.</div>`;
}
A.addPhoto = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const b = await shrink(f, 1400, .85); const key = 'ph-' + uid(); await IDB.put(key, b); S.photos.push({ key, date: today(), w: curWeight() }); save(); render(); toast('Đã lưu ảnh'); };
  inp.click();
};
A.photoOpen = async el => { const u = await imgURL(el.dataset.x); const p = S.photos.find(x => x.key === el.dataset.x); sheet(`<img src="${u}" style="width:100%;border-radius:16px"><div class="row" style="margin:12px 0"><b>${sd(p.date)}/${pdate(p.date).getFullYear()}</b><span class="muted">${p.w ? fmt1(p.w) + ' kg' : ''}</span></div><button class="btn danger" data-a="photoDel" data-x="${p.key}">Xoá ảnh</button>`); };
A.photoDel = el => { const k = el.dataset.x; confirmBox('Xoá ảnh này?', async () => { await IDB.del(k); S.photos = S.photos.filter(x => x.key !== k); save(); render(); }, 'Xoá', true); };
A.cmpPick = el => {
  const i = Number(el.dataset.x), ph = S.photos.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  sheet(`<h3>Chọn ảnh ${i ? 'sau' : 'trước'}</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${ph.map(p => `<div class="ph tap" style="border-radius:12px;padding:6px" data-a="cmpSet" data-i="${i}" data-x="${p.key}"><img data-k="${p.key}"><span style="font-size:10px">${sd(p.date)}</span></div>`).join('')}</div>`);
};
A.cmpSet = el => { const ph = S.photos.slice().sort((a, b) => a.date < b.date ? -1 : 1); U.cmp = U.cmp || [ph[0].key, ph.at(-1).key]; U.cmp[Number(el.dataset.i)] = el.dataset.x; closeSheet(); render(); };
