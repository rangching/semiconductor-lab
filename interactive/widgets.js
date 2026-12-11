/* ============================================================
 *  互動圖：window.Widgets[id](container)；計算全部呼叫 window.Physics
 *  圖用 Canvas 畫；參數與數值皆為教科書層級的虛構示意值。
 * ============================================================ */
(function () {
  "use strict";
  const P = window.Physics;
  const COL = { bg: "#0a0f16", grid: "#1f2a38", axis: "#5b6b80", txt: "#9aa8ba", copper: "#f0a14a", cyan: "#4fd1e0", violet: "#9a8cff", green: "#5ee09a", red: "#ff6b6b", blue: "#5aa8ff", white: "#e9eef5" };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let UID = 0;
  const sci = (v, d) => { if (!isFinite(v) || v === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e); return m.toFixed(d === undefined ? 1 : d) + "×10" + String(e).replace(/-/g, "⁻").replace(/\d/g, c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]); };
  const eng = (v, u) => { const a = Math.abs(v), t = [[1, "", 1], [1e-3, "m", 1e3], [1e-6, "µ", 1e6], [1e-9, "n", 1e9], [1e-12, "p", 1e12], [1e-15, "f", 1e15], [1e-18, "a", 1e18]]; for (const [th, p, f] of t) if (a >= th * 0.9995) return (v * f).toPrecision(3).replace(/\.?0+$/, "") + " " + p + u; return "0 " + u; };

  /* ---------- Canvas 小圖表 ---------- */
  function Plot(cv, o) {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 260;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = Object.assign({ l: 54, r: 14, t: 12, b: 36 }, o.m || {}), pw = W - m.l - m.r, ph = H - m.t - m.b;
    const f = v => o.ylog ? Math.log10(Math.max(v, 1e-30)) : v;
    const x0 = o.x[0], x1 = o.x[1], y0 = f(o.y[0]), y1 = f(o.y[1]);
    const X = x => m.l + (x - x0) / (x1 - x0) * pw, Y = y => m.t + ph - (f(y) - y0) / (y1 - y0) * ph;
    c.fillStyle = COL.bg; c.fillRect(0, 0, W, H);
    c.font = "12px system-ui,sans-serif"; c.lineWidth = 1;
    // 格線
    const xt = o.xticks || niceTicks(x0, x1, 6);
    xt.forEach(t => { c.strokeStyle = COL.grid; c.beginPath(); c.moveTo(X(t), m.t); c.lineTo(X(t), m.t + ph); c.stroke(); c.fillStyle = COL.txt; c.textAlign = "center"; c.fillText(o.xfmt ? o.xfmt(t) : +t.toPrecision(4), X(t), H - m.b + 15); });
    if (o.ylog) { for (let e = Math.ceil(y0); e <= Math.floor(y1); e++) { if ((e - Math.ceil(y0)) % (o.ystep || 1)) continue; const yy = m.t + ph - (e - y0) / (y1 - y0) * ph; c.strokeStyle = COL.grid; c.beginPath(); c.moveTo(m.l, yy); c.lineTo(m.l + pw, yy); c.stroke(); c.fillStyle = COL.txt; c.textAlign = "right"; c.fillText("1e" + e, m.l - 6, yy + 4); } }
    else { const yt = o.yticks || niceTicks(y0, y1, 5); yt.forEach(t => { const yy = Y(t); c.strokeStyle = COL.grid; c.beginPath(); c.moveTo(m.l, yy); c.lineTo(m.l + pw, yy); c.stroke(); c.fillStyle = COL.txt; c.textAlign = "right"; c.fillText(o.yfmt ? o.yfmt(t) : +t.toPrecision(3), m.l - 6, yy + 4); }); }
    c.strokeStyle = COL.axis; c.strokeRect(m.l, m.t, pw, ph);
    c.fillStyle = COL.txt; c.textAlign = "center"; if (o.xl) c.fillText(o.xl, m.l + pw / 2, H - 4);
    if (o.yl) { c.save(); c.translate(12, m.t + ph / 2); c.rotate(-Math.PI / 2); c.fillText(o.yl, 0, 0); c.restore(); }
    const api = {
      c, X, Y, W, H, m, pw, ph,
      line(xs, ys, color, w, dash) { c.save(); c.beginPath(); c.rect(m.l, m.t, pw, ph); c.clip(); c.strokeStyle = color; c.lineWidth = w || 2; c.setLineDash(dash || []); c.beginPath(); let st = false; for (let i = 0; i < xs.length; i++) { if (!isFinite(ys[i])) { st = false; continue; } const px = X(xs[i]), py = Y(ys[i]); if (!st) { c.moveTo(px, py); st = true; } else c.lineTo(px, py); } c.stroke(); c.restore(); },
      dot(x, y, color, r) { c.fillStyle = color; c.beginPath(); c.arc(X(x), Y(y), r || 5, 0, 7); c.fill(); c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke(); },
      vline(x, color, dash) { c.save(); c.strokeStyle = color; c.setLineDash(dash || [4, 4]); c.beginPath(); c.moveTo(X(x), m.t); c.lineTo(X(x), m.t + ph); c.stroke(); c.restore(); },
      hline(y, color, dash) { c.save(); c.strokeStyle = color; c.setLineDash(dash || [4, 4]); c.beginPath(); c.moveTo(m.l, Y(y)); c.lineTo(m.l + pw, Y(y)); c.stroke(); c.restore(); },
      text(s, x, y, color, align) { c.fillStyle = color || COL.txt; c.textAlign = align || "left"; c.fillText(s, x, y); },
      legend(items) { let x = m.l + 8; items.forEach(([n, col]) => { c.fillStyle = col; c.fillRect(x, m.t + 8, 14, 3); c.fillStyle = COL.txt; c.textAlign = "left"; c.fillText(n, x + 18, m.t + 13); x += 28 + c.measureText(n).width; }); }
    };
    return api;
  }
  function niceTicks(a, b, n) {
    const raw = (b - a) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p, s = (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p, out = [];
    for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) out.push(+v.toPrecision(12));
    return out;
  }
  const $ = (r, s) => r.querySelector(s);
  function slider(id, label, min, max, step, val, fmt) { return `<label class="sl"><span>${label} <b id="${id}-v"></b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`; }
  function bindSliders(root, ids, fmts, cb) {
    ids.forEach(id => { const el = $(root, "#" + id), out = $(root, "#" + id + "-v"); const upd = () => { if (out) out.textContent = fmts[id] ? fmts[id](+el.value) : el.value; }; el.addEventListener("input", () => { upd(); cb(); }); upd(); });
  }
  function note(t) { return `<p class="wnote">${t}</p>`; }

  const W = {};
  window.Widgets = W;

  /* ============ u01：照片熱點導覽 ============ */
  const PHOTOS = [
    { id: "blackbox_rack", file: "figs/blackbox_rack.webp", name: "全貌：儀器架＋黑箱", alt: "儀器架與放在隔振台上的黑箱外觀",
      spots: [
        { x: 47, y: 38, t: "黑箱（遮光屏蔽箱）", d: "金屬箱體把外界光線與電磁干擾擋在外面。量 fA 級電流時，一絲光、一個手機訊號都可能蓋過真正的訊號。" },
        { x: 47, y: 84, t: "隔振台", d: "把箱內載台與地板振動隔開。探針尖端只有微米等級，震動會讓針尖跳動、線材摩擦產生雜訊電流。" },
        { x: 13, y: 48, t: "儀器架", d: "半導體參數分析儀、開關矩陣、示波器、不斷電系統都放在這一排。線材從架上接進黑箱。" },
        { x: 80, y: 56, t: "操作電腦區", d: "控制儀器、紀錄數據的地方。數據一出儀器就要有固定的檔名與欄位，之後才能自動匯入（步驟 10）。" }
      ] },
    { id: "probe_station_open", file: "figs/probe_station_open.webp", name: "黑箱打開：探針台", alt: "黑箱門打開後的探針台：顯微鏡、相機、探針座與隔振台",
      spots: [
        { x: 49, y: 47, t: "顯微鏡", d: "把針尖對準微米大小的電極。觀察時會開燈，量測前一定要關燈、關上黑箱門。" },
        { x: 49, y: 36, t: "相機", d: "接到螢幕上，讓操作者不必貼著目鏡落針，也能留下每次接觸的位置紀錄。" },
        { x: 42, y: 61, t: "探針座（左）", d: "每個探針座有微調旋鈕，控制針尖在 X／Y／Z 方向移動。實驗室共有 4 支探針座，對應源極、汲極、閘極與基板。" },
        { x: 56, y: 61, t: "探針座（右）", d: "探針座與同軸／三軸線相連，線的屏蔽層與 guard 決定漏電能壓到多低。" },
        { x: 49, y: 66, t: "載台與樣品", d: "樣品放在載台上，常用真空吸附固定。載台下方的隔振台與上方的黑箱，是低電流量測的兩道防線。" },
        { x: 27, y: 68, t: "溫濕度計", d: "濕度會改變表面漏電。把溫濕度記下來，之後找批次異常時就是一條線索（步驟 11）。" },
        { x: 86, y: 40, t: "黑箱門", d: "門縫是漏光的常見位置。門開關次數、時間若能記錄下來，就能和漏電變化對照。" }
      ] },
    { id: "instrument_rack", file: "figs/instrument_rack.webp", name: "儀器架", alt: "儀器架：參數分析儀、開關矩陣、擴充機箱、示波器、不斷電系統",
      spots: [
        { x: 34, y: 31, t: "半導體參數分析儀", d: "內含多個 SMU（源量測單元），能同時對元件的三、四個端點施加電壓並量電流，是 I-V 量測的主角（步驟 03）。" },
        { x: 34, y: 45, t: "開關矩陣", d: "把多個 SMU 的輸出，經繼電器切換到不同探針或不同元件，不必每次手動換線。" },
        { x: 34, y: 56, t: "擴充機箱", d: "放置擴充模組的機箱。實際可擴充的功能以儀器手冊為準。" },
        { x: 34, y: 73, t: "示波器", d: "看時間軸上的波形，例如脈衝量測、檢查訊號是否乾淨。" },
        { x: 29, y: 91, t: "不斷電系統", d: "停電或電壓不穩時保護儀器，也避免量測中途斷電而損壞樣品。" }
      ] }
  ];
  W.hotspots = function (root) {
    const uid = ++UID;
    root.innerHTML = `<div class="wg"><div class="tabs2" id="ht${uid}">${PHOTOS.map((p, i) => `<button class="f ${i ? "" : "on"}" data-i="${i}">${esc(p.name)}</button>`).join("")}</div>
      <div class="hs-wrap"><div class="hs-img" id="hi${uid}"></div><div class="hs-info card" id="hd${uid}"><b>點照片上的圓點</b><p class="muted">看每個設備在做什麼。照片已去除位置與人員資訊。</p></div></div>
      ${note("圓點位置為示意標註；設備說明為通用原理，具體型號與規格待確認後再補。")}</div>`;
    const show = i => {
      const p = PHOTOS[i], box = $(root, "#hi" + uid);
      box.innerHTML = `<img src="${p.file}" alt="${esc(p.alt)}" loading="lazy">` + p.spots.map((s, k) => `<button class="hot" style="left:${s.x}%;top:${s.y}%" data-k="${k}" aria-label="${esc(s.t)}"><i></i></button>`).join("");
      box.querySelectorAll(".hot").forEach(b => b.onclick = () => { const s = p.spots[+b.dataset.k]; box.querySelectorAll(".hot").forEach(x => x.classList.remove("on")); b.classList.add("on"); $(root, "#hd" + uid).innerHTML = `<b>${esc(s.t)}</b><p>${esc(s.d)}</p>`; });
      $(root, "#ht" + uid).querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === i));
    };
    $(root, "#ht" + uid).querySelectorAll("button").forEach(b => b.onclick = () => show(+b.dataset.i));
    show(0);
  };

  /* ============ u02：量測底線（雜訊來源開關） ============ */
  W.noise = function (root) {
    const uid = ++UID, S = P.NOISE_SOURCES;
    root.innerHTML = `<div class="wg"><div class="ctl">${S.map(s => `<label class="ck"><input type="checkbox" data-s="${s.id}"><span><b>${esc(s.fixName)}</b><small>處理：${esc(s.name)}</small></span></label>`).join("")}</div>
      <div class="ctl">${slider("ti" + uid, "積分時間（ms）", 0, 2, 0.05, 0)}
      <label class="sl"><span>待測電流（元件 off 電流）</span><select id="id${uid}"><option value="1e-12">1 pA</option><option value="1e-13" selected>100 fA</option><option value="1e-14">10 fA</option><option value="1e-15">1 fA</option></select></label></div>
      <canvas class="cv" id="c1${uid}" style="height:230px"></canvas><canvas class="cv" id="c2${uid}" style="height:170px;margin-top:10px"></canvas>
      <div class="outs" id="o${uid}"></div>${note("各來源的量級是示意用的教科書層級假設，不是本實驗室實測值。處理＝把該來源壓低約 30 至 10,000 倍。")}</div>`;
    const draw = () => {
      const fixed = {}; root.querySelectorAll("[data-s]").forEach(e => fixed[e.dataset.s] = e.checked);
      const tint = Math.pow(10, +$(root, "#ti" + uid).value), Id = +$(root, "#id" + uid).value, nf = P.noiseFloor(fixed, tint);
      const p1 = Plot($(root, "#c1" + uid), { x: [-15.5, -10], y: [0, S.length + 2], xticks: [-15, -14, -13, -12, -11, -10], xfmt: t => "1e" + t, yticks: [], xl: "電流（A，對數軸）", m: { l: 150 } });
      const rows = S.map(s => ({ n: s.name.split("（")[0], v: s.amp * (fixed[s.id] ? s.fix : 1), k: s.kind })).concat([{ n: "儀器本身", v: P.INSTR_NOISE / Math.sqrt(tint), k: "noise" }]);
      rows.forEach((r, i) => { const y = i + 1, xv = Math.log10(r.v); p1.c.fillStyle = r.k === "offset" ? COL.copper : COL.violet; p1.c.fillRect(p1.X(-15.5), p1.m.t + 8 + i * 28, Math.max(2, p1.X(xv) - p1.X(-15.5)), 18); p1.text(r.n, 6, p1.m.t + 22 + i * 28, COL.txt); });
      p1.vline(Math.log10(nf.floor), COL.red, [6, 3]); p1.vline(Math.log10(Id), COL.green, []);
      p1.text("底線", p1.X(Math.log10(nf.floor)) + 4, p1.m.t + ph0(p1) - 4, COL.red); p1.text("待測電流", p1.X(Math.log10(Id)) + 4, p1.m.t + 14, COL.green);
      const tr = P.noiseTrace(fixed, tint, 80, Id, 11), lo = Math.min(0, Math.min.apply(null, tr)), hi = Math.max.apply(null, tr) * 1.1, xs = tr.map((_, i) => i);
      const p2 = Plot($(root, "#c2" + uid), { x: [0, 79], y: [lo, hi], xl: "第幾次量測", yfmt: v => eng(v, "A").replace(" ", ""), m: { l: 62 } });
      p2.line(xs, tr, COL.cyan, 1.5); p2.hline(Id, COL.green, [5, 4]);
      const ratio = Id / nf.floor, verdict = ratio >= 3 ? ["量得準", "ok"] : ratio >= 1 ? ["勉強看得到", "mid"] : ["被雜訊淹沒", "ng"];
      $(root, "#o" + uid).innerHTML = `<span class="chip2">量測底線 <b>${eng(nf.floor, "A")}</b></span><span class="chip2">隨機雜訊 rms <b>${eng(nf.rms, "A")}</b></span><span class="chip2">固定偏移 <b>${eng(nf.offset, "A")}</b></span><span class="chip2 ${verdict[1]}">${eng(Id, "A")}：${verdict[0]}</span>`;
    };
    function ph0(p) { return p.ph; }
    root.querySelectorAll("[data-s]").forEach(e => e.onchange = draw);
    bindSliders(root, ["ti" + uid], { ["ti" + uid]: v => (Math.pow(10, v)).toFixed(v < 1 ? 1 : 0) + " ms" }, draw);
    $(root, "#id" + uid).onchange = draw; draw();
  };

  /* ============ u03：SMU 掃描模擬器 ============ */
  W.smu = function (root) {
    const uid = ++UID;
    root.innerHTML = `<div class="wg"><div class="ctl">
      <label class="sl"><span>待測物</span><select id="d${uid}"><option value="R">電阻</option><option value="D">二極體（含串聯電阻）</option></select></label>
      ${slider("r" + uid, "電阻 R", 2, 6, 0.05, 4)}${slider("c" + uid, "Compliance 電流", -6, -1, 0.05, -4)}${slider("v" + uid, "掃描終點電壓", 1, 10, 0.5, 5)}${slider("t" + uid, "積分時間", 0, 2, 0.05, 1)}
      <label class="ck"><input type="checkbox" id="l${uid}"><span><b>電流用對數軸</b><small>看二極體指數特性</small></span></label></div>
      <canvas class="cv" id="cv${uid}" style="height:300px"></canvas><div class="outs" id="o${uid}"></div>
      ${note("SMU 強制電壓、量測電流；電流一超過 compliance 就改成定電流輸出（保護元件），這段曲線會變成水平線。二極體模式掃描 −1 V 到終點（上限 1.2 V）。")}</div>`;
    const draw = () => {
      const typ = $(root, "#d" + uid).value, R = Math.pow(10, +$(root, "#r" + uid).value), Ic = Math.pow(10, +$(root, "#c" + uid).value), vend = typ === "D" ? Math.min(+$(root, "#v" + uid).value, 1.2) : +$(root, "#v" + uid).value, tint = Math.pow(10, +$(root, "#t" + uid).value), lg = $(root, "#l" + uid).checked;
      const dut = typ === "R" ? { type: "R", R } : { type: "D", Is: 1e-12, n: 1.5, Rs: 20, T: 300 }, v0 = typ === "R" ? -vend : -1;
      const sg = P.smuNoise(tint, lg ? 5e-11 : 5e-8), sw = P.smuSweep(dut, v0, vend, 161, Ic, sg, 3);
      const imax = Math.max.apply(null, sw.I.map(Math.abs)) * 1.15, yr = lg ? [1e-13, Math.max(imax * 3, 1e-9)] : [-imax, imax];
      const pl = Plot($(root, "#cv" + uid), { x: [v0, vend], y: yr, ylog: lg, ystep: 1, xl: "強制電壓 V（V）", yl: lg ? "|I|（A）" : "I（A）", yfmt: v => eng(v, "A").replace(" ", ""), m: { l: 68 } });
      const ys = lg ? sw.I.map(v => Math.max(Math.abs(v), 1e-13)) : sw.I;
      pl.line(sw.V, ys, COL.cyan, 2);
      const cs = [], cy = []; sw.V.forEach((v, i) => { if (sw.comp[i]) { cs.push(v); cy.push(ys[i]); } }); if (cs.length) { pl.c.fillStyle = COL.red; cs.forEach((x, i) => { pl.c.beginPath(); pl.c.arc(pl.X(x), pl.Y(cy[i]), 2.6, 0, 7); pl.c.fill(); }); }
      pl.legend([["量到的電流", COL.cyan], ["compliance 區", COL.red]]);
      const ic = sw.comp.indexOf(true), pos = sw.V.map((v, i) => i).filter(i => sw.V[i] > 0 && !sw.comp[i]);
      let rfit = ""; if (typ === "R" && pos.length > 2) { const a = pos[1], b = pos[pos.length - 1]; rfit = `<span class="chip2">由斜率算出 R <b>${eng((sw.V[b] - sw.V[a]) / (sw.I[b] - sw.I[a]), "Ω")}</b></span>`; }
      $(root, "#o" + uid).innerHTML = `<span class="chip2">Compliance <b>${eng(Ic, "A")}</b></span>` + (ic >= 0 ? `<span class="chip2 ng">自 ${sw.V[ic].toFixed(2)} V 起進入 compliance</span>` : `<span class="chip2 ok">掃描全程未觸發 compliance</span>`) + rfit + (typ === "D" && ic >= 0 ? `<span class="chip2">此時元件實際跨壓 <b>${sw.Vdut[sw.V.length - 1].toFixed(2)} V</b></span>` : "");
    };
    bindSliders(root, ["r" + uid, "c" + uid, "v" + uid, "t" + uid], { ["r" + uid]: v => eng(Math.pow(10, v), "Ω"), ["c" + uid]: v => eng(Math.pow(10, v), "A"), ["v" + uid]: v => v + " V", ["t" + uid]: v => Math.pow(10, v).toFixed(v < 1 ? 1 : 0) + " ms" }, draw);
    $(root, "#d" + uid).onchange = draw; $(root, "#l" + uid).onchange = draw; draw();
  };

  /* ============ u05：IGZO TFT 轉移曲線與萃取 ============ */
  W.tft = function (root) {
    const uid = ++UID, Cox = P.cox(3.9, 100), Wd = 100, Ld = 20, Vds = 0.1;
    root.innerHTML = `<div class="wg"><div class="ctl">${slider("m" + uid, "遷移率 μ（cm²/Vs）", 1, 40, 0.5, 12)}${slider("vt" + uid, "臨界電壓 Vth（V）", -3, 5, 0.1, 1.2)}${slider("dt" + uid, "界面缺陷密度 Dit（cm⁻²eV⁻¹）", 10, 12.3, 0.05, 11.5)}${slider("vg" + uid, "掃描位置 Vgs（V）", -10, 20, 0.1, 5)}</div>
      <div class="two"><canvas class="cv" id="a${uid}" style="height:280px"></canvas><canvas class="cv" id="b${uid}" style="height:280px"></canvas></div>
      <div class="outs" id="o${uid}"></div>${note(`假設閘極介電層 100 nm SiO₂（Cox ≈ ${(Cox * 1e9).toFixed(1)} nF/cm²）、W/L = ${Wd}/${Ld}、Vds = ${Vds} V。右圖橘線是 max-gm 處的切線，與 Vg 軸交點再扣 Vds/2 就是萃取的 Vth。`)}</div>`;
    const draw = () => {
      const mu = +$(root, "#m" + uid).value, vt = +$(root, "#vt" + uid).value, dit = Math.pow(10, +$(root, "#dt" + uid).value), vgp = +$(root, "#vg" + uid).value;
      const SS = P.ssFromDit(dit, Cox, 300), p = { Vth: vt, mu, SS, Cox, W: Wd, L: Ld, Ioff: 1e-13 }, vg = P.range(-10, 20, 0.1), id = P.tftSweep(vg, Vds, p);
      const ex = P.extractTFT(vg, id, { Vds, Cox, W: Wd, L: Ld }), idp = P.tftId(vgp, Vds, p);
      const a = Plot($(root, "#a" + uid), { x: [-10, 20], y: [1e-14, 1e-4], ylog: true, ystep: 2, xl: "Vgs（V）", yl: "Id（A）", m: { l: 58 } });
      a.line(vg, id, COL.cyan, 2.2); a.dot(vgp, idp, COL.copper, 6); a.vline(vgp, "rgba(240,161,74,.4)");
      const idmax = Math.max.apply(null, id), gm = vg.map((_, i) => i > 0 && i < vg.length - 1 ? (id[i + 1] - id[i - 1]) / (vg[i + 1] - vg[i - 1]) : NaN), gmax = Math.max.apply(null, gm.filter(isFinite));
      const b = Plot($(root, "#b" + uid), { x: [-2, 20], y: [0, idmax * 1.05], xl: "Vgs（V）", yl: "Id（µA）", yfmt: v => (v * 1e6).toFixed(0), m: { l: 52 } });
      b.line(vg, id, COL.cyan, 2.2);
      const tx = [ex.Vth + Vds / 2, 20], ty = tx.map(x => ex.gmmax * (x - ex.Vth - Vds / 2));
      b.line(tx, ty, COL.copper, 1.6, [6, 4]); b.dot(ex.VgAtGm, id[vg.findIndex(v => Math.abs(v - ex.VgAtGm) < 1e-9)], COL.copper, 4);
      b.vline(ex.Vth, COL.green, [3, 3]); b.text("Vth", b.X(ex.Vth) + 4, b.m.t + 14, COL.green);
      $(root, "#o" + uid).innerHTML = `<span class="chip2">Vth <b>${ex.Vth.toFixed(2)} V</b></span><span class="chip2">μFE <b>${ex.muFE.toFixed(1)} cm²/Vs</b></span><span class="chip2">SS <b>${(ex.SS * 1000).toFixed(0)} mV/dec</b></span><span class="chip2">開關比 <b>${sci(ex.onoff, 1)}</b></span><span class="chip2">目前點 Id <b>${eng(idp, "A")}</b></span>`;
    };
    bindSliders(root, ["m" + uid, "vt" + uid, "dt" + uid, "vg" + uid], { ["m" + uid]: v => v.toFixed(1), ["vt" + uid]: v => v.toFixed(1) + " V", ["dt" + uid]: v => sci(Math.pow(10, v), 1), ["vg" + uid]: v => v.toFixed(1) + " V" }, draw);
    draw();
  };

  /* ============ u06：能隙態密度（尾態＋高斯） ============ */
  W.dos = function (root) {
    const uid = ++UID;
    root.innerHTML = `<div class="wg"><div class="ctl">${slider("w" + uid, "尾態特徵能量 WTA（eV）", 0.01, 0.12, 0.005, 0.03)}${slider("n" + uid, "尾態 NTA（log cm⁻³eV⁻¹）", 17, 21, 0.1, 19)}${slider("g" + uid, "深態高斯 NGA（log）", 15, 20, 0.1, 17)}${slider("e" + uid, "高斯中心（相對 Ec，eV）", -1.5, -0.2, 0.05, -0.8)}</div>
      <canvas class="cv" id="c${uid}" style="height:280px"></canvas><div class="outs" id="o${uid}"></div>${note("能量零點取在導帶底 Ec，往下是能隙內。這是 Sentaurus 一類 TCAD 裡常見的「指數尾態＋高斯深態」寫法；數值為示意。")}</div>`;
    const draw = () => {
      const p = Object.assign({}, P.DOS_DEFAULT, { WTA: +$(root, "#w" + uid).value, NTA: Math.pow(10, +$(root, "#n" + uid).value), NGA: Math.pow(10, +$(root, "#g" + uid).value), EGA: +$(root, "#e" + uid).value, NTD: 0 });
      const E = P.range(-3, 0, 0.01), tot = E.map(e => P.dos(e, p).total), tl = E.map(e => P.dos(e, p).tail), gs = E.map(e => P.dos(e, p).gauss);
      const pl = Plot($(root, "#c" + uid), { x: [-3, 0], y: [1e10, 1e22], ylog: true, ystep: 2, xl: "E − Ec（eV）", yl: "g(E)（cm⁻³eV⁻¹）", m: { l: 58 } });
      pl.line(E, gs, COL.violet, 1.5, [5, 3]); pl.line(E, tl, COL.copper, 1.5, [5, 3]); pl.line(E, tot, COL.cyan, 2.4); pl.legend([["總和", COL.cyan], ["尾態", COL.copper], ["高斯深態", COL.violet]]);
      const Nt = p.NTA * p.WTA, Ng = p.NGA * 0.2 * Math.sqrt(Math.PI);
      $(root, "#o" + uid).innerHTML = `<span class="chip2">尾態總量 ≈ NTA×WTA <b>${sci(Nt, 1)} cm⁻³</b></span><span class="chip2">高斯總量 ≈ NGA×σ×√π <b>${sci(Ng, 1)} cm⁻³</b></span><span class="chip2">Ec 下 0.2 eV 的尾態是 Ec 處的 <b>${(100 * Math.exp(-0.2 / p.WTA)).toFixed(2)} %</b></span>`;
    };
    bindSliders(root, ["w" + uid, "n" + uid, "g" + uid, "e" + uid], { ["w" + uid]: v => v.toFixed(3), ["n" + uid]: v => v.toFixed(1), ["g" + uid]: v => v.toFixed(1), ["e" + uid]: v => v.toFixed(2) }, draw);
    draw();
  };

  /* ============ u07：RRAM 迴滯（compliance 決定 LRS） ============ */
  W.rram = function (root) {
    const uid = ++UID;
    root.innerHTML = `<div class="wg"><div class="ctl">${slider("i" + uid, "Compliance 電流 Icc", -5, -2.7, 0.05, -4)}${slider("s" + uid, "Set 電壓 Vset（V）", 0.4, 1.4, 0.05, 0.8)}
      <label class="ck"><input type="checkbox" id="f${uid}"><span><b>先做 forming</b><small>第一次掃描需要更高電壓</small></span></label></div>
      <div class="two"><canvas class="cv" id="a${uid}" style="height:300px"></canvas><canvas class="cv" id="b${uid}" style="height:300px"></canvas></div>
      <div class="outs" id="o${uid}"></div>${note("左：一個完整迴圈 0 → +Vmax → 0 → −Vmax → 0（|I| 對數軸）。右：LRS 電阻隨 Icc 的變化（R_LRS ≈ Vc/Icc，Vc 取 0.2 V 的經驗常數）。")}</div>`;
    const draw = () => {
      const Icc = Math.pow(10, +$(root, "#i" + uid).value), Vset = +$(root, "#s" + uid).value, virgin = $(root, "#f" + uid).checked;
      const sw = P.rramSweep({ Icc, Vset, virgin, Vmax: virgin ? 2.8 : 1.6 }), Rl = P.rramReadLRS(sw, 0.1), n = sw.V.length;
      const vm = Math.max.apply(null, sw.V), vn = Math.min.apply(null, sw.V), seg = []; let a = 0;
      const cuts = [sw.V.indexOf(vm), sw.V.length]; const iu = sw.V.indexOf(vm), il = sw.V.indexOf(vn);
      const pl = Plot($(root, "#a" + uid), { x: [Math.floor(vn * 2) / 2, Math.ceil(vm * 2) / 2], y: [1e-12, 1e-2], ylog: true, ystep: 2, xl: "電壓（V）", yl: "|I|（A）", m: { l: 58 } });
      const ab = sw.I.map(v => Math.max(Math.abs(v), 1e-13));
      [[0, iu, COL.copper], [iu, sw.V.findIndex((v, i) => i > iu && v < 0), COL.cyan], [sw.V.findIndex((v, i) => i > iu && v < 0), il, COL.violet], [il, n - 1, COL.green]].forEach(([s, e, col]) => pl.line(sw.V.slice(s, e + 1), ab.slice(s, e + 1), col, 2.2));
      pl.hline(Icc, COL.red, [6, 4]); pl.text("compliance", pl.m.l + 6, pl.Y(Icc) - 4, COL.red); pl.legend([["上掃 set", COL.copper], ["下掃", COL.cyan], ["負向 reset", COL.violet], ["回掃", COL.green]]);
      const ic = P.range(-5, -2.7, 0.05).map(e => Math.pow(10, e)), rs = ic.map(i => P.rramLRS(i, 0.2));
      const pr = Plot($(root, "#b" + uid), { x: [-5, -2.7], y: [1e2, 1e5], ylog: true, xl: "log₁₀(Icc / A)", yl: "R_LRS（Ω）", xticks: [-5, -4.5, -4, -3.5, -3], m: { l: 58 } });
      pr.line(ic.map(Math.log10), rs, COL.cyan, 2.2); pr.dot(Math.log10(Icc), Rl, COL.copper, 6);
      $(root, "#o" + uid).innerHTML = `<span class="chip2">LRS 電阻（0.1 V） <b>${eng(Rl, "Ω")}</b></span><span class="chip2">HRS 電阻 <b>${eng(sw.Rhrs, "Ω")}</b></span><span class="chip2">開關比 <b>${sci(sw.Rhrs / Rl, 1)}</b></span><span class="chip2">Reset 電壓 <b>−${sw.VresetEff.toFixed(2)} V</b></span>` + (virgin ? `<span class="chip2">Forming 後才進入正常迴圈</span>` : "");
    };
    bindSliders(root, ["i" + uid, "s" + uid], { ["i" + uid]: v => eng(Math.pow(10, v), "A"), ["s" + uid]: v => v.toFixed(2) + " V" }, draw);
    $(root, "#f" + uid).onchange = draw; draw();
  };

  /* ============ u07：HZO 鐵電 P-E 與循環 ============ */
  W.hzo = function (root) {
    const uid = ++UID;
    root.innerHTML = `<div class="wg"><div class="ctl">${slider("e" + uid, "最大電場 Emax（MV/cm）", 1, 4, 0.1, 3)}${slider("n" + uid, "循環次數（log₁₀）", 0, 11, 0.1, 4)}</div>
      <div class="two"><canvas class="cv" id="a${uid}" style="height:280px"></canvas><canvas class="cv" id="b${uid}" style="height:280px"></canvas></div><div class="outs" id="o${uid}"></div>
      ${note("左：P-E 迴滯，Pr 是 E = 0 時殘留的極化。右：循環次數的影響，先 wake-up（Pr 上升），再疲勞（Pr 下降）。曲線為示意模型。")}</div>`;
    const draw = () => {
      const Em = +$(root, "#e" + uid).value, ln = +$(root, "#n" + uid).value, n = Math.pow(10, ln), H = P.HZO_DEFAULT, Pr = P.hzoPr(n, H), sc = Pr / (H.Ps * Math.tanh(H.Ec / H.delta));
      const lp = P.hzoPE(Em, { Ps: H.Ps * sc, Ec: H.Ec, delta: H.delta }), a = Plot($(root, "#a" + uid), { x: [-4, 4], y: [-30, 30], xl: "E（MV/cm）", yl: "P（µC/cm²）", m: { l: 52 } });
      a.line(lp.E, lp.P, COL.cyan, 2.2); a.dot(0, lp.Pr, COL.copper, 5); a.dot(0, -lp.Pr, COL.copper, 5);
      const xs = P.range(0, 11, 0.1), ys = xs.map(x => P.hzoPr(Math.pow(10, x), H)), b = Plot($(root, "#b" + uid), { x: [0, 11], y: [0, 26], xl: "log₁₀（循環次數）", yl: "Pr（µC/cm²）", m: { l: 52 } });
      b.line(xs, ys, COL.violet, 2.2); b.dot(ln, Pr, COL.copper, 6);
      $(root, "#o" + uid).innerHTML = `<span class="chip2">Pr（目前） <b>${Pr.toFixed(1)} µC/cm²</b></span><span class="chip2">2Pr <b>${(2 * Pr).toFixed(1)} µC/cm²</b></span><span class="chip2">矯頑場 Ec <b>${H.Ec.toFixed(1)} MV/cm</b></span>`;
    };
    bindSliders(root, ["e" + uid, "n" + uid], { ["e" + uid]: v => v.toFixed(1), ["n" + uid]: v => sci(Math.pow(10, v), 0) }, draw);
    draw();
  };

  /* ============ u08：感測器響應曲線 ============ */
  W.sensor = function (root) {
    const uid = ++UID, sp = { Smax: 100, ka: 0.004, kd: 0.02 };
    root.innerHTML = `<div class="wg"><div class="ctl">${slider("c" + uid, "氣體濃度 C（ppm）", 0, 2, 0.05, 1)}${slider("t" + uid, "通氣時間（s）", 60, 400, 10, 240)}${slider("p" + uid, "pH 感測：溶液 pH", 2, 12, 0.1, 7)}</div>
      <div class="two"><canvas class="cv" id="a${uid}" style="height:270px"></canvas><canvas class="cv" id="b${uid}" style="height:270px"></canvas></div><div class="outs" id="o${uid}"></div>
      ${note("模型：dθ/dt = ka·C(1−θ) − kd·θ。通氣時 τ = 1/(ka·C + kd)，t90 = τ·ln10；恢復時 t90 = ln10/kd。圖中紅點是用數值積分找到的 t90，與公式吻合。pH 感測以 25 °C 的 Nernst 理論斜率計算。")}</div>`;
    const draw = () => {
      const C = Math.pow(10, +$(root, "#c" + uid).value), te = +$(root, "#t" + uid).value, pH = +$(root, "#p" + uid).value, tEnd = te + 400, m = P.sensorModel(C, sp);
      const sim = P.sensorSim(C, sp, 20, 20 + te, tEnd, 0.5), a = Plot($(root, "#a" + uid), { x: [0, tEnd], y: [0, 100], xl: "時間（s）", yl: "響應（%）", m: { l: 48 } });
      a.c.fillStyle = "rgba(79,209,224,.08)"; a.c.fillRect(a.X(20), a.m.t, a.X(20 + te) - a.X(20), a.ph);
      a.line(sim.t, sim.r, COL.cyan, 2.2); a.text("通氣", a.X(20) + 6, a.m.t + 14, COL.cyan);
      const t90n = P.numericT90(sim, 20, 0.9 * m.theta);
      if (isFinite(t90n) && 20 + t90n < 20 + te) { a.dot(20 + t90n, 90 * m.theta, COL.red, 5); a.vline(20 + t90n, COL.red); }
      const Cs = P.range(0, 100, 1), Rs = Cs.map(c => P.sensorModel(c, sp).Rss), b = Plot($(root, "#b" + uid), { x: [0, 100], y: [0, 100], xl: "濃度（ppm）", yl: "穩態響應（%）", m: { l: 48 } });
      b.line(Cs, Rs, COL.violet, 2.2); b.dot(C, m.Rss, COL.copper, 6);
      const V = 0.2 - P.nernstSlope(298.15) * (pH - 7) / 1000;
      $(root, "#o" + uid).innerHTML = `<span class="chip2">τ <b>${m.tau.toFixed(1)} s</b></span><span class="chip2">穩態響應 <b>${m.Rss.toFixed(1)} %</b></span><span class="chip2">響應 t90 <b>${m.t90.toFixed(1)} s</b>${isFinite(t90n) ? `（數值 ${t90n.toFixed(1)} s）` : "（通氣時間不夠長）"}</span><span class="chip2">恢復 t90 <b>${m.t90rec.toFixed(1)} s</b></span><span class="chip2">pH ${pH.toFixed(1)}：電位 <b>${(V * 1000).toFixed(0)} mV</b>（斜率 ${P.nernstSlope(298.15).toFixed(2)} mV/pH）</span>`;
    };
    bindSliders(root, ["c" + uid, "t" + uid, "p" + uid], { ["c" + uid]: v => Math.pow(10, v).toFixed(1) + " ppm", ["t" + uid]: v => v + " s", ["p" + uid]: v => v.toFixed(1) }, draw);
    draw();
  };

  /* ============ u09：步驟 0 檢查表 ============ */
  W.pccheck = function (root) {
    const uid = ++UID;
    root.innerHTML = `<div class="wg"><div class="ctl">
      <label class="sl"><span>作業系統</span><select id="os${uid}"><option>macOS</option><option>Linux</option><option>Windows（建議用 WSL2）</option></select></label>
      ${slider("ram" + uid, "實體記憶體（GB）", 4, 128, 4, 16)}${slider("dk" + uid, "Docker 可配記憶體（GB）", 2, 64, 1, 8)}${slider("ds" + uid, "可用磁碟（GB）", 5, 500, 5, 20)}</div>
      <div class="ctl">${[["gpu", "有 GPU（可加速本地模型）"], ["up", "能 24 小時開機（或定時喚醒）"], ["net", "校內網路與防火牆已確認可用"], ["acl", "已列出誰能登入、誰管理"]].map(([k, t]) => `<label class="ck"><input type="checkbox" data-k="${k}"><span><b>${t}</b></span></label>`).join("")}</div>
      <div class="outs" id="o${uid}"></div>${note("門檻是建議值：記憶體 ≥ 16 GB、Docker 可配 ≥ 8 GB、磁碟 ≥ 20 GB；沒有 GPU 仍可用較小的模型。實際以選定的元件為準。")}</div>`;
    const draw = () => {
      const ram = +$(root, "#ram" + uid).value, dk = +$(root, "#dk" + uid).value, ds = +$(root, "#ds" + uid).value, ck = {}; root.querySelectorAll("[data-k]").forEach(e => ck[e.dataset.k] = e.checked);
      const rows = [[ram >= 16, `記憶體 ${ram} GB`, "建議 ≥ 16 GB"], [dk >= 8 && dk <= ram * 0.75, `Docker 可配 ${dk} GB`, "建議 ≥ 8 GB 且不超過實體的 75 %"], [ds >= 20, `磁碟 ${ds} GB`, "建議 ≥ 20 GB"], [ck.up, "24 小時開機", "Agent 要能隨時回應與排程"], [ck.net, "校內網路／防火牆", "先確認連得上、對外開放哪些埠"], [ck.acl, "登入與管理名單", "決定角色權限的起點"]];
      const bad = rows.filter(r => !r[0]).length;
      $(root, "#o" + uid).innerHTML = rows.map(r => `<span class="chip2 ${r[0] ? "ok" : "ng"}" title="${esc(r[2])}">${r[0] ? "✓" : "✗"} ${esc(r[1])}</span>`).join("") + `<span class="chip2 ${ck.gpu ? "ok" : "mid"}">${ck.gpu ? "有 GPU：可跑較大的本地模型" : "無 GPU：改用小模型或較慢的 CPU 推論"}</span><span class="chip2 ${bad ? "ng" : "ok"}"><b>${bad ? `還有 ${bad} 項待處理` : "可以開始架設"}</b></span>`;
    };
    bindSliders(root, ["ram" + uid, "dk" + uid, "ds" + uid], { ["ram" + uid]: v => v + " GB", ["dk" + uid]: v => v + " GB", ["ds" + uid]: v => v + " GB" }, draw);
    root.querySelectorAll("[data-k]").forEach(e => e.onchange = draw); draw();
  };

  /* ============ u11：貫穿劇情，連起各種資料找原因（虛構資料） ============ */
  W.story = function (root) {
    const uid = ++UID, D = P.storyData(2611);
    const SER = [
      { k: "vth", n: "Vth（V）", c: COL.cyan, v: D.vth }, { k: "ioff", n: "漏電 Ioff（log）", c: COL.red, v: D.ioff.map(Math.log10) }, { k: "tip", n: "針尖使用次數", c: COL.copper, v: D.tip },
      { k: "door", n: "黑箱門開啟（分鐘）", c: COL.violet, v: D.door }, { k: "hum", n: "濕度（%）", c: COL.green, v: D.hum }
    ];
    root.innerHTML = `<div class="wg"><div class="ctl">${SER.map(s => `<label class="ck"><input type="checkbox" data-k="${s.k}" ${s.k === "vth" || s.k === "ioff" ? "checked" : ""}><span><b style="color:${s.c}">${esc(s.n)}</b></span></label>`).join("")}</div>
      <canvas class="cv" id="c${uid}" style="height:270px"></canvas><div class="outs" id="o${uid}"></div><div id="r${uid}"></div>
      <button class="btn sm" id="b${uid}">找關聯：計算相關係數 r</button>${note("全部是虛構的假資料（批次 L2026-11，14 天）。每條線各自縮放到 0–1 以便比較；虛線是針尖壽命（8,000 次）。相關不等於因果，但它告訴我們先查哪裡。")}</div>`;
    const draw = () => {
      const on = SER.filter(s => $(root, `[data-k=${s.k}]`).checked), pl = Plot($(root, "#c" + uid), { x: [1, 14], y: [0, 1], xl: "第幾天", yl: "縮放後（0–1）", xticks: [1, 3, 5, 7, 9, 11, 13], m: { l: 50 } });
      const i8 = D.tip.findIndex(v => v >= D.life); if (i8 >= 0) { pl.vline(D.day[i8], COL.copper); pl.text("針尖超過壽命", pl.X(D.day[i8]) + 4, pl.m.t + 14, COL.copper); }
      on.forEach(s => { const mn = Math.min.apply(null, s.v), mx = Math.max.apply(null, s.v); pl.line(D.day, s.v.map(v => (v - mn) / (mx - mn)), s.c, 2.2); });
      $(root, "#o" + uid).innerHTML = `<span class="chip2">Vth：${D.vth[0].toFixed(2)} → ${D.vth[13].toFixed(2)} V</span><span class="chip2">Ioff：${sci(D.ioff[0], 1)} → ${sci(D.ioff[13], 1)} A（單日起伏大）</span>`;
    };
    root.querySelectorAll("[data-k]").forEach(e => e.onchange = draw);
    $(root, "#b" + uid).onclick = () => {
      const dV = D.vth.map(v => v - 1.2), lg = D.ioff.map(Math.log10), rows = [["Vth 漂移", dV], ["漏電（log Ioff）", lg]], fac = [["針尖使用次數", D.tip], ["黑箱門開啟分鐘數", D.door], ["濕度", D.hum]];
      $(root, "#r" + uid).innerHTML = `<div class="rtab"><div></div>${fac.map(f => `<div class="rh">${f[0]}</div>`).join("")}${rows.map(r => `<div class="rh">${r[0]}</div>` + fac.map(f => { const rr = P.pearson(f[1], r[1]), a = Math.abs(rr); return `<div class="rc" style="background:rgba(${rr > 0 ? "240,161,74" : "79,209,224"},${(a * 0.7).toFixed(2)})">r = ${rr.toFixed(2)}${a > 0.8 ? " ◀ 強" : a < 0.3 ? "（弱）" : ""}</div>`; }).join("")).join("")}</div><p class="muted" style="font-size:13.5px">Vth 漂移跟針尖使用次數走；漏電跟門開啟的時間走；濕度兩邊都不像。兩個原因疊在一起，所以只看單一條線很難發現。</p>`;
    };
    draw();
  };

  /* ============ u12：提案、角色與稽核 ============ */
  W.approval = function (root) {
    const uid = ++UID, prop = [
      { id: "P-001", t: "更換探針座 2 的針尖", why: "針尖使用 11,659 次，超過 8,000 次壽命；第 14 天 Vth 比前四天平均高 0.36 V。", act: "預約換針 → 換針後重測 L2026-11 的 3 個元件" },
      { id: "P-002", t: "檢查黑箱門封條並加遮光墊", why: "門開啟時間與漏電相關 r = 0.98。", act: "建立維護工單 → 週五前完成" },
      { id: "P-003", t: "通知負責學生暫停使用探針座 2", why: "避免更多資料受影響。", act: "發送通知（草稿）" }
    ], state = { role: "學生", st: {}, log: [] };
    root.innerHTML = `<div class="wg"><div class="ctl"><label class="sl"><span>目前登入角色</span><select id="r${uid}"><option>學生</option><option>助理</option><option>老師</option></select></label></div>
      <div id="p${uid}"></div><h4 style="margin:14px 0 6px">稽核紀錄</h4><ol class="audit" id="a${uid}"></ol>${note("Agent 只能「提案」。核准需要老師角色；其他角色的嘗試也會被記錄。全部是虛構示範。")}</div>`;
    const logAdd = s => { state.log.unshift(new Date().toLocaleTimeString("zh-TW", { hour12: false }) + "　" + s); };
    const draw = () => {
      $(root, "#p" + uid).innerHTML = prop.map(p => { const s = state.st[p.id]; return `<div class="card prop ${s || ""}"><div><b>${p.id}｜${esc(p.t)}</b><p class="muted" style="margin:4px 0">依據：${esc(p.why)}</p><p style="margin:0;font-size:13.5px">動作：${esc(p.act)}</p></div><div class="pbtn">${s ? `<span class="chip2 ${s === "ok" ? "ok" : "ng"}">${s === "ok" ? "已核准，已排入執行" : "已退回"}</span>` : `<button class="btn sm pri" data-a="ok" data-i="${p.id}">核准</button> <button class="btn sm" data-a="no" data-i="${p.id}">退回</button>`}</div></div>`; }).join("");
      $(root, "#a" + uid).innerHTML = state.log.length ? state.log.map(l => `<li>${esc(l)}</li>`).join("") : `<li class="muted">還沒有紀錄。Agent 產生的 3 件提案已寫入。</li>`;
      root.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
        const id = b.dataset.i, ok = b.dataset.a === "ok";
        if (state.role !== "老師") { logAdd(`【拒絕】${state.role} 嘗試${ok ? "核准" : "退回"} ${id}：權限不足`); toastW("權限不足：只有老師角色可以核准或退回"); }
        else { state.st[id] = ok ? "ok" : "no"; logAdd(`【${ok ? "核准" : "退回"}】老師 ${ok ? "核准" : "退回"} ${id}${ok ? "，已排入執行" : ""}`); }
        draw();
      });
    };
    function toastW(t) { const d = document.createElement("div"); d.className = "wtoast"; d.textContent = t; root.querySelector(".wg").appendChild(d); setTimeout(() => d.remove(), 2200); }
    $(root, "#r" + uid).onchange = e => { state.role = e.target.value; logAdd(`切換角色：${state.role}`); draw(); };
    logAdd("Agent 產生提案 P-001、P-002、P-003（待核准）"); draw();
  };
})();
