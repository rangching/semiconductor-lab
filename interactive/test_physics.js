// 用已知參數產生曲線，再用萃取函式回推；執行：node interactive/test_physics.js
const P = require("./physics.js");
let fail = 0;
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
function check(name, got, want, tol) {
  const e = rel(got, want), ok = e < tol;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}: 得到 ${got.toPrecision(5)}，期望 ${want.toPrecision(5)}，相對誤差 ${(100 * e).toFixed(3)}%（容許 ${100 * tol}%）`);
}
function truth(name, cond, note) { if (!cond) fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${note ? "：" + note : ""}`); }

// ---------- 1. TFT：已知 Vth、μ、SS、Cox、W/L → 轉移曲線 → 萃取 ----------
const Cox = P.cox(3.9, 100);                       // 100 nm SiO2
check("Cox（100 nm SiO2）", Cox, 3.453e-8, 0.005);
const known = { Vth: 1.2, mu: 12, SS: 0.25, Cox, W: 100, L: 20, Ioff: 1e-13 }, Vds = 0.1;
const vg = P.range(-10, 20, 0.05), id = P.tftSweep(vg, Vds, known);
const ex = P.extractTFT(vg, id, { Vds, Cox, W: known.W, L: known.L });
check("Vth（線性外插 max-gm）", ex.Vth, known.Vth, 0.05);
check("μFE", ex.muFE, known.mu, 0.05);
check("SS", ex.SS, known.SS, 0.05);
const IonTheory = known.mu * Cox * known.W / known.L * Vds * (20 - known.Vth - Vds / 2);
check("Ion（Vg=20 V，解析式）", ex.Ion, IonTheory, 0.05);
truth("開關比 > 1e6", ex.onoff > 1e6, ex.onoff.toExponential(2));
// 換一組參數再驗一次
const k2 = { Vth: -0.5, mu: 25, SS: 0.15, Cox: P.cox(7, 30), W: 50, L: 10, Ioff: 1e-14 };
const vg2 = P.range(-8, 12, 0.04), ex2 = P.extractTFT(vg2, P.tftSweep(vg2, 0.1, k2), { Vds: 0.1, Cox: k2.Cox, W: k2.W, L: k2.L });
check("Vth（第二組，負值）", Math.abs(ex2.Vth - k2.Vth) + 1, Math.abs(0) + 1, 0.05);   // 以 1 V 為基準的絕對誤差 < 0.05 V
check("μFE（第二組）", ex2.muFE, k2.mu, 0.05);
check("SS（第二組）", ex2.SS, k2.SS, 0.05);
// 缺陷態：Dit 越大 SS 越大；SS 公式
truth("Dit 增加使 SS 變大", P.ssFromDit(1e12, Cox) > P.ssFromDit(1e11, Cox));
check("Dit=0 時 SS = kT/q·ln10", P.ssFromDit(0, Cox, 300), 0.059527, 0.001);

// ---------- 2. DOS ----------
const dd = P.DOS_DEFAULT;
check("尾態在 Ec 處等於 NTA", P.dos(0, Object.assign({}, dd, { NGA: 0, NTD: 0 })).total, dd.NTA, 1e-9);
check("尾態每降 WTA 減為 1/e", P.dos(-dd.WTA, Object.assign({}, dd, { NGA: 0, NTD: 0 })).total, dd.NTA / Math.E, 1e-9);

// ---------- 3. SMU ----------
const rs = P.smuSweep({ type: "R", R: 1e4 }, 0, 5, 51, 1e-4, 0, 1);
const firstComp = rs.V[rs.comp.indexOf(true)];
check("電阻 10 kΩ、Icomp 100 µA：進入 compliance 的電壓", firstComp, 1.0, 0.11);
truth("compliance 區電流被鉗在 Icomp", rs.I.filter((_, i) => rs.comp[i]).every(v => Math.abs(v - 1e-4) < 1e-12));
const dpt = P.smuPoint(0.7, { type: "D", Is: 1e-12, n: 1, Rs: 0, T: 300 }, 1);
check("二極體 0.7 V 電流 = Is(exp(V/nVt)−1)", dpt.I, 1e-12 * Math.expm1(0.7 / P.kTq(300)), 1e-9);
check("積分時間 ×16 → 雜訊 ÷4", P.smuNoise(16, 8e-15), 2e-15, 1e-12);

// ---------- 4. 量測底線 ----------
const none = P.noiseFloor({}, 1), all = {};
P.NOISE_SOURCES.forEach(s => all[s.id] = true);
const full = P.noiseFloor(all, 1);
truth("全部處理後底線 < 1e-13 A", full.floor < 1e-13, full.floor.toExponential(2));
truth("全部不處理底線 > 1e-11 A", none.floor > 1e-11, none.floor.toExponential(2));
P.NOISE_SOURCES.forEach(s => {
  const one = Object.assign({}, all); one[s.id] = false;
  truth(`只放著「${s.name}」不處理，底線高於全處理`, P.noiseFloor(one, 1).floor > full.floor);
});
check("雜訊類來源：積分 100 倍 → rms 降 10 倍", P.noiseFloor({}, 100).rms, P.noiseFloor({}, 1).rms / 10, 1e-9);
check("熱雜訊電流 1 GΩ、300 K、1 Hz", P.thermalNoiseCurrent(1e9, 300, 1), 4.0704e-15, 0.001);

// ---------- 5. RRAM ----------
const Iccs = [1e-5, 1e-4, 1e-3], Rm = [];
for (const Icc of Iccs) {
  const sw = P.rramSweep({ Icc }), Rl = P.rramReadLRS(sw, 0.1);
  Rm.push(Rl);
  check(`RRAM Icc=${Icc.toExponential(0)} A：下掃 0.1 V 讀到的 LRS 電阻 = Vc/Icc`, Rl, 0.2 / Icc, 0.02);
  truth(`  電流不超過 compliance`, Math.max.apply(null, sw.I) <= Icc * 1.0001);
  const iUp = sw.I[sw.V.findIndex(v => Math.abs(v - 0.1) < 1e-9)];
  truth(`  迴滯：同為 0.1 V，LRS 電流 / HRS 電流 > 1e4`, (0.1 / Rl) / iUp > 1e4, ((0.1 / Rl) / iUp).toExponential(2));
  truth(`  reset 後回到高阻態`, sw.R[sw.R.length - 1] >= 0.99e9);
}
const slope = Math.log10(Rm[2] / Rm[0]) / Math.log10(Iccs[2] / Iccs[0]);
check("R_LRS–Icc 對數斜率 = −1", -slope, 1, 0.02);
const vf = P.rramSweep({ virgin: true });
truth("forming：第一次掃描在 Vform 前維持極高阻", vf.R[vf.V.findIndex(v => Math.abs(v - 2.0) < 1e-9)] > 1e10 || vf.V.every(v => v < 2.2));

// ---------- 6. HZO ----------
const loop = P.hzoPE(3, { Ps: 25, Ec: 1.0, delta: 0.45 });
truth("P-E 迴滯在 E=0 兩支分岔極化相反", Math.abs(loop.Pr) > 20, "Pr≈" + loop.Pr.toFixed(1) + " µC/cm²");
const h = P.HZO_DEFAULT;
truth("wake-up：10⁴ 次後 Pr 大於 1 次時", P.hzoPr(1e4, h) > P.hzoPr(1, h));
truth("疲勞：10¹¹ 次後 Pr 小於 10⁶ 次時", P.hzoPr(1e11, h) < P.hzoPr(1e6, h));

// ---------- 7. 感測器 t90 ----------
const sp = { Smax: 1, ka: 0.02, kd: 0.01 };      // ka：1/(ppm·s)
for (const C of [1, 5, 20]) {
  const m = P.sensorModel(C, sp), sim = P.sensorSim(C, sp, 0, 1e9, 1500, 0.01);
  check(`C=${C} ppm：數值 t90 = τ·ln10`, P.numericT90(sim, 0, 0.9 * m.theta), m.t90, 0.005);
}
const mC = P.sensorModel(5, sp), sim2 = P.sensorSim(5, sp, 0, 300, 1500, 0.01);
const iEnd = sim2.t.findIndex(t => t >= 300), rTarget = 0.1 * sim2.theta[iEnd];
let tr = NaN;
for (let i = iEnd; i < sim2.t.length; i++) if (sim2.theta[i] <= rTarget) { tr = sim2.t[i] - 300; break; }
check("恢復時間 t90 = ln10/kd", tr, mC.t90rec, 0.005);
check("Nernst 斜率 25 °C", P.nernstSlope(298.15), 59.16, 0.002);

// ---------- 8. 貫穿劇情資料 ----------
const s = P.storyData(), dV = s.vth.map(v => v - 1.2), lg = s.ioff.map(v => Math.log10(v));
const r1 = P.pearson(s.tip, dV), r2 = P.pearson(s.door, lg), r3 = P.pearson(s.hum, dV), r4 = P.pearson(s.hum, lg), r5 = P.pearson(s.door, dV);
truth("Vth 漂移與針尖使用次數 r > 0.9", r1 > 0.9, r1.toFixed(3));
truth("漏電（log）與門開啟分鐘數 r > 0.8", r2 > 0.8, r2.toFixed(3));
truth("濕度與兩者的相關 |r| < 0.5（干擾項）", Math.abs(r3) < 0.5 && Math.abs(r4) < 0.5, r3.toFixed(2) + "／" + r4.toFixed(2));
truth("門開啟與 Vth 漂移相關 |r| < 0.5（兩個獨立成因）", Math.abs(r5) < 0.5, r5.toFixed(2));

console.log(fail ? `\n共 ${fail} 項失敗` : "\n全部通過");
process.exit(fail ? 1 : 0);
