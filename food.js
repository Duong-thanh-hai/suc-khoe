// ===================== Ăn uống =====================
const FOOD_IDX = FOODS.map((f, i) => ({ i, k: norm(f[0]) }));
VIEWS.food = () => {
  const k = U.foodDate, T = targets(), t = dayTotals(k), isToday = k === today();
  const left = T.kcal - t.kcal + 0;
  const items = dayFoods(k);
  const meals = MEALS.map(([m, name]) => {
    const list = items.map((it, idx) => ({ ...it, idx })).filter(it => it.meal === m);
    const kc = sum(list.map(x => x.kcal));
    return `<div class="card"><div class="meal-h"><b>${name}${kc ? ` <span class="muted small" style="font-weight:500">· ${fmt(kc)} kcal</span>` : ''}</b><button class="link" data-a="addFood" data-x="${m}">+ Thêm</button></div>
    ${list.length ? list.map(it => `<div class="item"><div class="n tap" data-a="editFood" data-x="${it.idx}"><b>${esc(it.n)}</b><span>${esc(it.por)} · Đ ${fmt(it.p)}g · TB ${fmt(it.c)}g · B ${fmt(it.f)}g</span></div><div class="k">${fmt(it.kcal)}</div><button class="x" data-a="delFood" data-x="${it.idx}">×</button></div>`).join('') : '<div class="empty">Chưa ghi món nào</div>'}</div>`;
  }).join('');
  const days7 = range(addDays(k, -6), k).map(d => ({ d, v: dayTotals(d).kcal }));
  const mx = Math.max(T.kcal * 1.2, ...days7.map(x => x.v));
  return `
  <div class="daynav"><button data-a="foodDay" data-x="-1">‹</button><b>${isToday ? 'Hôm nay' : DOW[pdate(k).getDay()]} · ${sd(k)}</b><button data-a="foodDay" data-x="1" ${isToday ? 'disabled' : ''}>›</button></div>
  <div class="card"><div class="row"><div><div class="label">Đã ăn</div><div class="big" style="font-size:34px;margin-top:4px">${fmt(t.kcal)}<em>/ ${fmt(T.kcal)} kcal</em></div></div><div style="text-align:right"><div class="label">${left >= 0 ? 'Còn lại' : 'Vượt'}</div><div style="font-size:22px;font-weight:800;margin-top:6px" class="${left >= 0 ? 'green' : 'warn'}">${fmt(Math.abs(left))}</div></div></div>
   <div class="prog-line"><i style="width:${clamp(t.kcal / T.kcal * 100, 0, 100)}%;${t.kcal > T.kcal * 1.1 ? 'background:linear-gradient(90deg,#ffb27a,#f07a3a)' : ''}"></i></div>
   <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">${macroBar('Đạm', t.p, T.prot, '#1f9e7a')}${macroBar('Tinh bột', t.c, T.carb, '#ffa26b')}${macroBar('Chất béo', t.f, T.fat, '#7a9cff')}</div>
   ${burnedOn(k) ? `<div class="small muted" style="margin-top:10px">Tập luyện đốt thêm ~${fmt(burnedOn(k))} kcal (đã tính sẵn trong mục tiêu, không cần ăn bù).</div>` : ''}</div>
  ${meals}
  <div class="card"><div class="label">Calo 7 ngày</div><div class="bars">${days7.map(x => `<div><i class="${x.v > T.kcal * 1.1 ? 'over' : ''}" style="height:${x.v / mx * 100}%"></i><span>${DOW2[pdate(x.d).getDay()]}</span></div>`).join('')}</div><div class="small muted" style="margin-top:6px">Mục tiêu ${fmt(T.kcal)} kcal · cột cam là ngày vượt quá 10%</div></div>`;
};
A.foodDay = el => { U.foodDate = addDays(U.foodDate, Number(el.dataset.x)); if (U.foodDate > today()) U.foodDate = today(); render(); };
A.delFood = el => { const k = U.foodDate; S.foods[k].splice(Number(el.dataset.x), 1); save(); render(); };

// ---- Thêm món ----
let FS = { meal: 'sang', q: '', cat: 'all', pick: null, qty: 1, grams: null, editIdx: null };
function allFoods() { return [...S.custom.map((f, i) => [...f.slice(0, 7), 'c', i]), ...FOODS]; }
function searchFoods() {
  const q = norm(FS.q).trim(); const all = allFoods();
  let list = all.map((f, i) => ({ f, i }));
  if (FS.cat === 'm') list = list.filter(x => x.f[7] === 'm'); else if (FS.cat === 'v') list = list.filter(x => x.f[7] === 'v'); else if (FS.cat === 'c') list = list.filter(x => x.f[7] === 'c');
  if (q) {
    const words = q.split(/\s+/);
    list = list.map(x => { const n = norm(x.f[0]); if (!words.every(w => n.includes(w))) return null; let s = n.startsWith(q) ? 0 : n.includes(' ' + q) ? 1 : 2; if (x.f[7] !== 'v') s -= 0.5; return { ...x, s: s + n.length / 100 }; }).filter(Boolean).sort((a, b) => a.s - b.s);
  } else if (FS.cat === 'all') {
    const rec = S.recent.map(n => list.find(x => x.f[0] === n)).filter(Boolean);
    list = [...rec, ...list.filter(x => x.f[7] !== 'v' && !S.recent.includes(x.f[0]))];
  }
  return list.slice(0, 60);
}
const TAG = { m: '<span class="tag o">MÓN</span>', v: '<span class="tag">VIỆN DD</span>', c: '<span class="tag" style="background:#eef0ff;color:#5b6fd0">CỦA TÔI</span>' };
function foodSheetHTML() {
  const list = searchFoods();
  return `<h3>Thêm vào ${MEALS.find(m => m[0] === FS.meal)[1].toLowerCase()}</h3>
  <input class="input" id="fq" placeholder="Tìm món: phở, bun bo, ức gà…" value="${esc(FS.q)}" data-in="fq" autocomplete="off">
  <div class="chips" style="margin:12px 0 4px">${[['all', FS.q ? 'Tất cả' : 'Gần đây & món'], ['m', 'Món nấu sẵn'], ['v', 'Nguyên liệu'], ['c', 'Của tôi']].map(([k, t]) => chip(t, FS.cat === k, 'fcat', k)).join('')}</div>
  <div class="list" id="flist">${foodListHTML(list)}</div>
  <button class="btn ghost" style="margin-top:10px" data-a="customFood">+ Tự nhập món mới</button>`;
}
function foodListHTML(list) {
  if (!list.length) return `<div class="empty" style="padding:14px 4px">Không tìm thấy. Thử từ khác hoặc bấm “Tự nhập món mới”.</div>`;
  return list.map(({ f, i }) => `<button class="opt" data-a="pickFood" data-x="${i}"><div><b>${esc(f[0])} ${TAG[f[7]]}</b><span>${esc(f[1])} · Đạm ${fmt1(f[4])}g · Béo ${fmt1(f[6])}g</span></div><div class="k">${fmt(f[3])}</div></button>`).join('');
}
A.addFood = el => { FS = { meal: el.dataset.x || mealNow(), q: '', cat: 'all', pick: null, qty: 1, grams: null, editIdx: null }; sheet(foodSheetHTML()); };
A.fq = el => { FS.q = el.value; $('#flist').innerHTML = foodListHTML(searchFoods()); };
A.fcat = el => { FS.cat = el.dataset.x; const q = FS.q; sheetBody(foodSheetHTML()); const i = $('#fq'); i.value = q; };
A.pickFood = el => { FS.pick = allFoods()[Number(el.dataset.x)]; FS.qty = 1; FS.grams = null; portionSheet(); };
function portionNumbers() {
  const f = FS.pick; const base = f[2] || 100;
  const factor = FS.grams != null ? FS.grams / base : FS.qty;
  return { factor, kcal: f[3] * factor, p: f[4] * factor, c: f[5] * factor, f: f[6] * factor, label: FS.grams != null ? `${fmt(FS.grams)} g` : qtyLabel(f[1], FS.qty) };
}
function qtyLabel(por, q) {
  const m = por.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (m) { const n = parseFloat(m[1].replace(',', '.')) * q; return `${fmt1(n)} ${m[2]}`; }
  if (por.startsWith('nửa')) return q === 1 ? por : `${fmt1(q / 2)} ${por.replace('nửa ', '')}`;
  return q === 1 ? por : `${fmt1(q)} × ${por}`;
}
function portionSheet() {
  const f = FS.pick, n = portionNumbers(), isV = f[7] === 'v';
  const opts = isV ? [] : [0.5, 1, 1.5, 2];
  sheetBody(`<div class="row" style="margin-bottom:10px"><button class="link" data-a="backFoodList">‹ Danh sách</button><span></span></div>
  <h3 style="margin-bottom:6px">${esc(f[0])} ${TAG[f[7]]}</h3><div class="small muted" style="margin-bottom:12px">${f[7] === 'v' ? 'Số liệu theo 100 g phần ăn được – Viện Dinh dưỡng' : f[7] === 'm' ? `Khẩu phần chuẩn: ${esc(f[1])} (~${f[2]} g). Calo trung bình từ các bảng của bệnh viện; đạm, béo, tinh bột là ước tính.` : 'Món bạn tự thêm'}</div>
  <div class="picked">${opts.length ? `<div class="label">Khẩu phần</div><div class="chips">${opts.map(q => chip(qtyLabel(f[1], q), FS.grams == null && FS.qty === q, 'fqty', q)).join('')}</div>` : ''}
   <div class="row"><span class="muted small">${isV ? 'Nhập số gram' : 'Hoặc nhập số gram'}</span><input class="input" id="fgr" inputmode="decimal" style="width:120px;height:42px;text-align:center" placeholder="${f[2]} g" value="${FS.grams ?? (isV ? 100 : '')}" data-in="fgr"></div></div>
  <div class="card" style="box-shadow:none;margin:8px 0 14px"><div class="row"><div><div class="label">Năng lượng</div><div class="big" style="font-size:36px;margin-top:4px" id="fkc">${fmt(n.kcal)}<em>kcal</em></div></div><div class="small muted" style="text-align:right;line-height:1.7" id="fmac">${macTxt(n)}</div></div></div>
  <div class="label" style="margin-bottom:8px">Bữa</div><div class="seg" style="margin-bottom:16px">${MEALS.map(([k, t]) => `<button class="${FS.meal === k ? 'on' : ''}" data-a="fmeal" data-x="${k}">${t.replace('Bữa ', '').replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div>
  <button class="btn" data-a="saveFood">${FS.editIdx != null ? 'Lưu thay đổi' : 'Thêm vào nhật ký'}</button>
  ${f[7] === 'c' ? `<button class="btn danger" style="margin-top:10px" data-a="delCustom" data-x="${f[8]}">Xoá món này khỏi danh sách của tôi</button>` : ''}`);
  if (isV && FS.grams == null) FS.grams = 100;
}
const macTxt = n => `Đạm <b style="color:var(--ink)">${fmt1(n.p)}g</b><br>Tinh bột <b style="color:var(--ink)">${fmt1(n.c)}g</b><br>Chất béo <b style="color:var(--ink)">${fmt1(n.f)}g</b>`;
A.fqty = el => { FS.qty = Number(el.dataset.x); FS.grams = null; portionSheet(); };
A.fgr = el => { FS.grams = num(el.value); if (FS.grams == null && FS.pick[7] !== 'v') FS.qty = FS.qty || 1; const n = portionNumbers(); $('#fkc').innerHTML = `${fmt(n.kcal)}<em>kcal</em>`; $('#fmac').innerHTML = macTxt(n); document.querySelectorAll('.picked .chip').forEach(c => c.classList.remove('on')); };
A.fmeal = el => { FS.meal = el.dataset.x; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); };
A.backFoodList = () => sheetBody(foodSheetHTML());
A.saveFood = () => {
  const f = FS.pick, n = portionNumbers();
  if (!(n.kcal >= 0) || n.factor <= 0) return toast('Khẩu phần chưa hợp lệ');
  const k = U.foodDate; S.foods[k] = S.foods[k] || [];
  const it = { n: f[0], por: n.label, kcal: Math.round(n.kcal), p: Math.round(n.p * 10) / 10, c: Math.round(n.c * 10) / 10, f: Math.round(n.f * 10) / 10, meal: FS.meal };
  if (FS.editIdx != null) S.foods[k][FS.editIdx] = it; else S.foods[k].push(it);
  S.recent = [f[0], ...S.recent.filter(x => x !== f[0])].slice(0, 15);
  save(); closeSheet(); render(); toast(`Đã thêm ${f[0]}`);
};
A.editFood = el => {
  const idx = Number(el.dataset.x), it = dayFoods(U.foodDate)[idx];
  const f = allFoods().find(x => x[0] === it.n) || [it.n, it.por, 100, it.kcal, it.p, it.c, it.f, 'c'];
  FS = { meal: it.meal, q: '', cat: 'all', pick: f, qty: 1, grams: null, editIdx: idx };
  const ratio = f[3] ? it.kcal / f[3] : 1;
  if (f[7] === 'v') FS.grams = Math.round(ratio * f[2]); else if ([0.5, 1, 1.5, 2].includes(Math.round(ratio * 10) / 10)) FS.qty = Math.round(ratio * 10) / 10; else FS.grams = Math.round(ratio * f[2]);
  sheet(''); portionSheet();
};
A.customFood = () => sheetBody(`<div class="row" style="margin-bottom:10px"><button class="link" data-a="backFoodList">‹ Danh sách</button><span></span></div><h3>Tự nhập món</h3>
 <div class="form" id="cf"><label class="field"><span>Tên món</span><input class="input" name="n" value="${esc(FS.q)}"></label>
 <div class="f2"><label class="field"><span>Khẩu phần</span><input class="input" name="por" placeholder="1 phần"></label><label class="field"><span>Calo (kcal)</span><input class="input" name="kcal" inputmode="decimal"></label></div>
 <div class="f3"><label class="field"><span>Đạm (g)</span><input class="input" name="p" inputmode="decimal"></label><label class="field"><span>Tinh bột (g)</span><input class="input" name="c" inputmode="decimal"></label><label class="field"><span>Béo (g)</span><input class="input" name="f" inputmode="decimal"></label></div>
 <div class="small muted">Không biết đạm/béo thì để trống. Món sẽ được lưu vào mục “Của tôi” để lần sau chọn nhanh.</div>
 <button class="btn" data-a="saveCustom">Lưu & thêm vào nhật ký</button></div>`);
A.saveCustom = () => {
  const g = n => $(`#cf [name=${n}]`).value;
  const n = g('n').trim(), kcal = num(g('kcal'));
  if (!n || kcal == null) return toast('Nhập tên món và số calo');
  const f = [n, g('por').trim() || '1 phần', 100, kcal, num(g('p')) || 0, num(g('c')) || 0, num(g('f')) || 0];
  S.custom = [f, ...S.custom.filter(x => x[0] !== n)];
  FS.pick = [...f, 'c', 0]; FS.qty = 1; FS.grams = null; A.saveFood();
};
A.delCustom = el => { S.custom.splice(Number(el.dataset.x), 1); save(); sheetBody(foodSheetHTML()); toast('Đã xoá'); };
