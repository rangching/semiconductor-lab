/* ============================================================
 *  Physics：半導體實驗室學習網頁的計算核心（瀏覽器 window.Physics／node module.exports）
 *  所有互動圖都呼叫這裡，數值由公式即時算出，不是手繪曲線。
 *  單位：電壓 V、電流 A、長度 cm（Cox 為 F/cm²、遷移率為 cm²/Vs、W/L 為無因次比）。
 *  教科書層級模型，所有參數皆為虛構示意值。
 * ============================================================ */
(function (root) {
  "use strict";
  const q = 1.602176634e-19, kB = 1.380649e-23, eps0 = 8.8541878128e-14; // eps0：F/cm
  const LN10 = Math.LN10;
  const kTq = T => kB * (T || 300) / q;                   // 熱電壓 V

  // ---------- 小工具 ----------
  function range(a, b, step) {
    const n = Math.round(Math.abs(b - a) / step), s = b >= a ? step : -step, out = [];
    for (let i = 0; i <= n; i++) out.push(+(a + s * i).toFixed(10));
    return out;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function pearson(x, y) {
    const n = x.length;
    let mx = 0, my = 0;
    for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; }
    mx /= n; my /= n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { const dx = x[i] - mx, dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return sxy / Math.sqrt(sxx * syy);
  }

  // ---------- 薄膜 TFT（IGZO 類：n 型、線性＋次臨界統一模型） ----------
  // Cox = κ ε0 / t；t 以 nm 輸入
  function cox(kappa, t_nm) { return kappa * eps0 / (t_nm * 1e-7); }

  // 統一模型：Id = (k/2)[Veff(Vgs)² − Veff(Vgs−Vds)²] + Ioff，k = μ Cox W/L
  // Veff(x) = a·ln(1+exp((x−Vth)/a))，a = 2·SS/ln10：
  //   強反轉 → 三極管區 k[(Vgs−Vth)Vds − Vds²/2]；次臨界 → 斜率恰為 SS。
  function tftId(Vgs, Vds, p) {
    const a = 2 * p.SS / LN10, k = p.mu * p.Cox * p.W / p.L;
    const veff = x => { const z = (x - p.Vth) / a; return a * (z > 30 ? z : Math.log1p(Math.exp(z))); };
    const v1 = veff(Vgs), v2 = veff(Vgs - Vds);
    return k / 2 * (v1 * v1 - v2 * v2) + (p.Ioff || 0);
  }
  function tftSweep(vgs, Vds, p) { return vgs.map(v => tftId(v, Vds, p)); }

  // 萃取：線性外插法（最大 gm 處切線與 Vg 軸交點，再扣 Vds/2）、μFE、SS、開關比
  function extractTFT(vg, id, o) {
    const n = vg.length, gm = new Array(n).fill(NaN);
    for (let i = 1; i < n - 1; i++) gm[i] = (id[i + 1] - id[i - 1]) / (vg[i + 1] - vg[i - 1]);
    let im = 1;
    const idTop = Math.max.apply(null, id);
    for (let i = 1; i < n - 1; i++) if (id[i] > 0.02 * idTop && (id[im] <= 0.02 * idTop || gm[i] > gm[im])) im = i;
    const gmax = gm[im];
    const Vth = vg[im] - id[im] / gmax - o.Vds / 2;
    const muFE = gmax * o.L / (o.W * o.Cox * o.Vds);
    const idmax = Math.max.apply(null, id);
    let ss = Infinity;
    for (let i = 1; i < n - 1; i++) {
      if (id[i] > 0 && id[i - 1] > 0 && id[i + 1] > 0 && id[i] < 0.01 * idmax) {
        const d = (Math.log10(id[i + 1]) - Math.log10(id[i - 1])) / (vg[i + 1] - vg[i - 1]);
        if (d > 0 && 1 / d < ss) ss = 1 / d;
      }
    }
    const pos = id.filter(v => v > 0), Ion = idmax, Ioff = Math.min.apply(null, pos);
    return { Vth, muFE, SS: ss, Ion, Ioff, onoff: Ion / Ioff, gmmax: gmax, VgAtGm: vg[im] };
  }

  // 界面／缺陷態對 SS 與 Vth 的影響
  function ssFromDit(Dit, Coxv, T) { return kTq(T) * LN10 * (1 + q * Dit / Coxv); }   // V/dec
  function vthShiftFromCharge(Nfixed, Coxv) { return -q * Nfixed / Coxv; }            // 正電荷使 Vth 往負移

  // 能隙態密度（相對導帶底 Ec 的能量 E，單位 eV，隙內為負）：尾態＋高斯深態
  function dos(E, p) {
    const tail = p.NTA * Math.exp(E / p.WTA) + (p.NTD || 0) * Math.exp((-p.Eg - E) / p.WTD);
    const gs = p.NGA * Math.exp(-Math.pow((E - p.EGA) / p.SGA, 2));
    return { tail, gauss: gs, total: tail + gs };
  }
  const DOS_DEFAULT = { NTA: 1e19, WTA: 0.03, NTD: 1e19, WTD: 0.1, Eg: 3.0, NGA: 1e17, EGA: -0.8, SGA: 0.2 };

  // ---------- SMU 掃描（電阻、二極體；含 compliance、積分時間雜訊） ----------
  function diodeI(V, d) {                         // 含串聯電阻 Rs 的二極體電流（牛頓法／二分法）
    const nVt = d.n * kTq(d.T);
    if (V <= 0 || !d.Rs) return d.Is * Math.expm1(V / nVt);
    let lo = 0, hi = V / d.Rs;                    // 電流不會超過 V/Rs
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2, g = nVt * Math.log(mid / d.Is + 1) + mid * d.Rs - V;
      if (g > 0) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  function diodeVd(I, d) { return d.n * kTq(d.T) * Math.log(I / d.Is + 1); }
  // 單點：SMU 強制電壓 Vforce，量測電流；超過 Icomp 就改成定電流（compliance）
  function smuPoint(Vforce, dut, Icomp) {
    let I;
    if (dut.type === "R") I = Vforce / dut.R; else I = diodeI(Vforce, dut);
    if (Math.abs(I) > Icomp) {
      const s = I < 0 ? -1 : 1, Ic = s * Icomp;
      const Vd = dut.type === "R" ? Ic * dut.R : (s > 0 ? diodeVd(Icomp, dut) + Icomp * (dut.Rs || 0) : Vforce);
      return { I: Ic, Vdut: Vd, comp: true };
    }
    return { I, Vdut: Vforce, comp: false };
  }
  function smuNoise(tint_ms, sigma1ms) { return sigma1ms / Math.sqrt(Math.max(tint_ms, 1e-3)); } // ∝ 1/√積分時間
  function smuSweep(dut, v0, v1, n, Icomp, sigma, seed) {
    const rng = mulberry32(seed || 1), V = [], I = [], C = [], Vd = [];
    for (let i = 0; i < n; i++) {
      const v = v0 + (v1 - v0) * i / (n - 1), pt = smuPoint(v, dut, Icomp);
      V.push(v); Vd.push(pt.Vdut); C.push(pt.comp);
      I.push(pt.I + (pt.comp ? 0 : (sigma || 0) * gauss(rng)));
    }
    return { V, I, comp: C, Vdut: Vd };
  }

  // ---------- 量測底線：各雜訊來源（示意量級，非實測） ----------
  const NOISE_SOURCES = [
    { id: "light", name: "環境光（黑箱門沒關緊）", kind: "offset", amp: 2e-11, fix: 1e-4, fixName: "關門遮光" },
    { id: "vib", name: "地板振動（線材微震）", kind: "noise", amp: 5e-13, fix: 5e-3, fixName: "隔振台" },
    { id: "emi", name: "電源 60 Hz 電磁耦合", kind: "noise", amp: 2e-12, fix: 2e-3, fixName: "金屬屏蔽＋接地" },
    { id: "cable", name: "一般同軸線漏電（受潮）", kind: "offset", amp: 1e-12, fix: 1e-3, fixName: "三軸線＋guard" },
    { id: "env", name: "溫濕度漂移", kind: "offset", amp: 3e-13, fix: 0.03, fixName: "控溫控濕" }
  ];
  const INSTR_NOISE = 3e-15;                       // 儀器本身的雜訊（A rms，1 ms 積分）
  // fixed：{id:true} 表示該來源已處理。回傳 rms、offset 與有效底線（|offset| + 3σ）
  function noiseFloor(fixed, tint_ms) {
    const f = Math.sqrt(Math.max(tint_ms || 1, 1e-3));
    let var_ = (INSTR_NOISE / f) * (INSTR_NOISE / f), off = 0;
    for (const s of NOISE_SOURCES) {
      const a = s.amp * (fixed && fixed[s.id] ? s.fix : 1);
      if (s.kind === "noise") var_ += (a / f) * (a / f); else off += a;
    }
    const rms = Math.sqrt(var_);
    return { rms, offset: off, floor: off + 3 * rms };
  }
  function noiseTrace(fixed, tint_ms, n, signal, seed) {
    const nf = noiseFloor(fixed, tint_ms), rng = mulberry32(seed || 7), out = [];
    for (let i = 0; i < n; i++) out.push(signal + nf.offset + nf.rms * gauss(rng));
    return out;
  }
  function thermalNoiseCurrent(R, T, B) { return Math.sqrt(4 * kB * T / R * B); }  // A

  // ---------- RRAM：compliance 決定 LRS 電阻的行為模型 ----------
  // R_LRS ≈ Vc / Icc（文獻常見的 R_LRS ∝ 1/Icc 經驗關係）；Vc 為經驗常數
  function rramLRS(Icc, Vc) { return (Vc === undefined ? 0.2 : Vc) / Icc; }
  function rramSweep(opt) {
    const p = Object.assign({ Icc: 1e-4, Vset: 0.8, Vreset: 0.6, Vform: 2.2, Rhrs: 1e9, Vc: 0.2, virgin: false, dV: 0.01, Vmax: 1.5, dVr: 0.04, Rvirgin: 1e11 }, opt);
    const VresetEff = Math.max(0.2, p.Vreset * (1 + 0.15 * Math.log10(p.Icc / 1e-4)));  // Icc 大 → 燈絲粗 → 較難 reset
    const Vmin = -(VresetEff + 0.75), Rl = rramLRS(p.Icc, p.Vc);
    const seq = range(0, p.Vmax, p.dV).concat(range(p.Vmax - p.dV, 0, p.dV), range(-p.dV, Vmin, p.dV), range(Vmin + p.dV, 0, p.dV));
    let R = p.virgin ? p.Rvirgin : p.Rhrs, virgin = !!p.virgin, hrsNow = true;
    const V = [], I = [], Rs = [], comp = [];
    for (const v of seq) {
      if (v > 0 && R > Rl * 1.001 && hrsNow && v >= (virgin ? p.Vform : p.Vset)) { R = Rl; virgin = false; hrsNow = false; }
      if (v < 0 && !virgin && -v >= VresetEff && R < p.Rhrs) {
        R = Math.min(p.Rhrs, Math.max(R, Rl * Math.exp((-v - VresetEff) / p.dVr)));
        if (R >= p.Rhrs * 0.999) hrsNow = true;
      }
      let i = v / R, c = false;
      if (v > 0 && i > p.Icc) { i = p.Icc; c = true; }
      V.push(v); I.push(i); Rs.push(R); comp.push(c);
    }
    return { V, I, R: Rs, comp, Rlrs: Rl, VresetEff, Icc: p.Icc, Rhrs: p.Rhrs };
  }
  // 從下掃（Vmax→0）讀 0.1 V 的電阻
  function rramReadLRS(sw, Vread) {
    const vr = Vread || 0.1, half = sw.V.indexOf(Math.max.apply(null, sw.V));
    let best = -1, bd = 1e9;
    for (let i = half; i < sw.V.length && sw.V[i] >= 0; i++) { const d = Math.abs(sw.V[i] - vr); if (d < bd) { bd = d; best = i; } }
    return sw.V[best] / sw.I[best];
  }

  // ---------- HZO 鐵電：P-E 迴滯、wake-up、疲勞 ----------
  function hzoPE(Emax, p) {                        // E：MV/cm，P：µC/cm²
    const up = E => p.Ps * Math.tanh((E - p.Ec) / p.delta), dn = E => p.Ps * Math.tanh((E + p.Ec) / p.delta);
    const E = [], P = [], n = 120;
    for (let i = 0; i <= n; i++) { const e = -Emax + 2 * Emax * i / n; E.push(e); P.push(up(e)); }
    for (let i = 0; i <= n; i++) { const e = Emax - 2 * Emax * i / n; E.push(e); P.push(dn(e)); }
    return { E, P, Pr: dn(0), Ec: p.Ec };
  }
  // 循環 n 次的剩餘極化：先 wake-up 上升，後疲勞下降
  function hzoPr(n, p) {
    const q0 = p.Pr0 + (p.Pr1 - p.Pr0) * (1 - Math.exp(-n / p.nw));
    return q0 / (1 + Math.pow(n / p.Nf, p.b));
  }
  const HZO_DEFAULT = { Ps: 25, Ec: 1.0, delta: 0.45, Pr0: 8, Pr1: 22, nw: 2e3, Nf: 3e9, b: 0.5 };

  // ---------- 感測器：一階（Langmuir）吸附動力學 ----------
  function sensorModel(C, p) {                     // C：濃度；ka（1/(濃度·s)）、kd（1/s）
    const kon = p.ka * C, tau = 1 / (kon + p.kd), theta = kon / (kon + p.kd);
    return { tau, theta, Rss: p.Smax * theta, t90: tau * LN10, tauD: 1 / p.kd, t90rec: LN10 / p.kd };
  }
  // RK4 數值積分 dθ/dt = ka·C(t)(1−θ) − kd·θ；C 在 [t0,t1) 通入
  function sensorSim(C, p, t0, t1, tEnd, dt) {
    const t = [], r = [], th = [];
    let x = 0;
    const f = (tt, y) => (tt >= t0 && tt < t1 ? p.ka * C : 0) * (1 - y) - p.kd * y;
    for (let tt = 0; tt <= tEnd + 1e-9; tt += dt) {
      t.push(tt); th.push(x); r.push(p.Smax * x);
      const k1 = f(tt, x), k2 = f(tt + dt / 2, x + dt / 2 * k1), k3 = f(tt + dt / 2, x + dt / 2 * k2), k4 = f(tt + dt, x + dt * k3);
      x += dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    return { t, r, theta: th };
  }
  function numericT90(sim, t0, level) {            // 通氣後第一次達到 level×穩態 的時間（線性內插）
    for (let i = 1; i < sim.t.length; i++) {
      if (sim.t[i] > t0 && sim.theta[i] >= level) {
        const f = (level - sim.theta[i - 1]) / (sim.theta[i] - sim.theta[i - 1]);
        return sim.t[i - 1] + f * (sim.t[i] - sim.t[i - 1]) - t0;
      }
    }
    return NaN;
  }
  function nernstSlope(T) { return kTq(T) * LN10 * 1000; }          // mV/pH
  function lod(sigma, slope) { return 3 * sigma / slope; }          // 3σ 偵測極限

  // ---------- 貫穿劇情（虛構）：批次 L2026-11 兩週資料 ----------
  // 兩個獨立成因：針尖超過壽命 → Vth 漂移；門縫漏光次數 → 漏電變大；濕度是干擾項
  function storyData(seed) {
    const rng = mulberry32(seed || 2611), days = 14, d = [], tip = [], door = [], hum = [], vth = [], ioff = [], mu = [];
    const life = 8000, tipEnd = 6200 + 420 * (days - 1);
    for (let i = 0; i < days; i++) {
      d.push(i + 1);
      const N = Math.round(6200 + 420 * i + 40 * gauss(rng));
      tip.push(N);
      const dm = Math.max(2, Math.round((i % 3 === 0 ? 30 : 6) + 3 * gauss(rng)));
      door.push(dm);
      hum.push(+(48 + 6 * Math.sin(i * 1.7 + 0.5) + 2 * gauss(rng)).toFixed(1));
      const over = Math.max(0, (N - life) / (tipEnd - life));
      vth.push(+(1.2 + 0.35 * Math.pow(over, 1.2) + 0.008 * gauss(rng)).toFixed(3));
      ioff.push(+(1e-13 * (1 + 0.45 * dm) * Math.exp(0.1 * gauss(rng))).toExponential(3) * 1);
      mu.push(+(12 * (1 - 0.15 * over) + 0.1 * gauss(rng)).toFixed(2));
    }
    return { day: d, tip, door, hum, vth, ioff, mu, life };
  }

  const Physics = {
    constants: { q, kB, eps0 }, kTq, range, mulberry32, gauss, pearson,
    cox, tftId, tftSweep, extractTFT, ssFromDit, vthShiftFromCharge, dos, DOS_DEFAULT,
    smuPoint, smuSweep, smuNoise, diodeI, diodeVd,
    NOISE_SOURCES, INSTR_NOISE, noiseFloor, noiseTrace, thermalNoiseCurrent,
    rramLRS, rramSweep, rramReadLRS, hzoPE, hzoPr, HZO_DEFAULT,
    sensorModel, sensorSim, numericT90, nernstSlope, lod, storyData
  };
  if (typeof module !== "undefined" && module.exports) module.exports = Physics;
  root.Physics = Physics;
})(typeof window !== "undefined" ? window : globalThis);
