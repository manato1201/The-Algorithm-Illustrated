import { makeRng, round, type SignalFrame, type SignalMeta } from "./signal-math.ts";
import { rangeOf, seriesFrames, type SeriesSpec } from "./series-frames.ts";

/**
 * signal-1 バッチ(22件): ペーシング制御・信号処理・制御・音響効果の可視化。
 * 全て固定入力・固定シードで実際の計算をシミュレートする。パネル2〜4枚、y範囲は全フレーム固定。
 */

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const mean = (a: readonly number[]): number => a.reduce((s, v) => s + v, 0) / a.length;
const rmsOf = (a: readonly number[]): number => Math.sqrt(mean(a.map((v) => v * v)));
function gaussian(rng: () => number): number {
  return Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
}
type Cpx = { re: number; im: number };
/** 反復型の基数2 FFT(長さは2のべき乗)。invert=trueで逆変換(1/N込み)。 */
export function fftPow2(input: readonly Cpx[], invert = false): Cpx[] {
  const n = input.length;
  const a: Cpx[] = input.map((v) => ({ ...v }));
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [a[i], a[j]] = [a[j], a[i]];
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((invert ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cwr = 1;
      let cwi = 0;
      for (let j = 0; j < len / 2; j++) {
        const u = a[i + j];
        const v = a[i + j + len / 2];
        const vr = v.re * cwr - v.im * cwi;
        const vi = v.re * cwi + v.im * cwr;
        a[i + j] = { re: u.re + vr, im: u.im + vi };
        a[i + j + len / 2] = { re: u.re - vr, im: u.im - vi };
        const nwr = cwr * wr - cwi * wi;
        cwi = cwr * wi + cwi * wr;
        cwr = nwr;
      }
    }
  }
  if (invert) for (const v of a) { v.re /= n; v.im /= n; }
  return a;
}
const frames = (series: SeriesSpec[], texts: string[], startText: string, endText: string): SignalFrame[] =>
  seriesFrames({ series, texts, startText, endText });

// ===========================================================================
// AIディレクター: 理想テンションカーブとの差で出現強度を決める
// ===========================================================================
export const AI_DIRECTOR = { steps: 60, cycle: 60, base: 5, seed: 7 };
export function aiDirectorRun() {
  const { steps, cycle, base, seed } = AI_DIRECTOR;
  const rng = makeRng(seed);
  const target: number[] = []; const tension: number[] = []; const spawn: number[] = [];
  let t = 0.5;
  for (let k = 0; k < steps; k++) {
    const tgt = base * (0.5 + 0.5 * Math.sin((2 * Math.PI * k) / cycle - Math.PI / 2));
    const s = clamp(0.5 + (tgt - t) / (2 * base), 0, 1);
    target.push(tgt); tension.push(t); spawn.push(s);
    // 出現が多いほど緊張は上がり、自然減衰と被弾の揺らぎ(固定シード)も入る
    t = clamp(t + 1.1 * s - 0.85 * (t / base) + 0.18 * gaussian(rng), 0, base * 1.2);
  }
  return { target, tension, spawn };
}
function aiDirectorSteps(): SignalFrame[] {
  const r = aiDirectorRun();
  const err = r.target.map((v, k) => Math.abs(v - r.tension[k]));
  return frames([
    { id: "target", title: "理想テンションカーブ(山と谷の波)", role: "input", values: r.target, range: [0, 6.5] },
    { id: "tension", title: "推定テンション(薄線=理想カーブ)", role: "state", values: r.tension, reference: r.target, range: [0, 6.5] },
    { id: "spawn", title: "出現強度 0.5+(目標−現在)/(2·基準)", role: "output", values: r.spawn, range: [0, 1.1] },
  ], r.target.map((v, k) => `時刻${k}: 目標${round(v, 2)}・現在${round(r.tension[k], 2)} → 差${round(v - r.tension[k], 2)}から出現強度${round(r.spawn[k], 3)}${r.spawn[k] > 0.55 ? "(敵を増やして盛り上げる)" : r.spawn[k] < 0.45 ? "(出現を抑えて小休止を作る)" : "(ほぼ維持)"}`),
  `初期状態: テンション0.50、理想カーブは周期${AI_DIRECTOR.cycle}で0〜${AI_DIRECTOR.base}を往復する。差が正なら敵を増やし、負なら抑える`,
  `結論: 平均|目標−現在|=${round(mean(err), 2)}で波に追従し、出現強度は${round(Math.min(...r.spawn), 2)}〜${round(Math.max(...r.spawn), 2)}の範囲で盛り上がりと小休止を交互に作った`);
}

// ===========================================================================
// Bluestein: 素数長13のDFTをチャープ畳み込み(長さ32のFFT)に帰着
// ===========================================================================
export const BLUESTEIN_N = 13;
export const bluesteinInput = (): number[] =>
  Array.from({ length: BLUESTEIN_N }, (_, n) => Math.sin((2 * Math.PI * 2 * n) / BLUESTEIN_N) + 0.5 * Math.sin((2 * Math.PI * 5 * n) / BLUESTEIN_N));
export function bluesteinRun() {
  const x = bluesteinInput(); const n = BLUESTEIN_N; const m = 32;
  const chirp: Cpx[] = Array.from({ length: n }, (_, k) => {
    const a = (-Math.PI * k * k) / n; return { re: Math.cos(a), im: Math.sin(a) };
  });
  const aSeq: Cpx[] = Array.from({ length: m }, (_, k) =>
    k < n ? { re: x[k] * chirp[k].re, im: x[k] * chirp[k].im } : { re: 0, im: 0 });
  const bSeq: Cpx[] = Array.from({ length: m }, (_, k) => {
    const idx = k < n ? k : k - m; // b[-(n-1)..n-1] を巡回配置
    if (Math.abs(idx) >= n) return { re: 0, im: 0 };
    const ang = (Math.PI * idx * idx) / n; return { re: Math.cos(ang), im: Math.sin(ang) };
  });
  const fa = fftPow2(aSeq); const fb = fftPow2(bSeq);
  const prod = fa.map((v, k) => ({ re: v.re * fb[k].re - v.im * fb[k].im, im: v.re * fb[k].im + v.im * fb[k].re }));
  const conv = fftPow2(prod, true);
  const spectrum = Array.from({ length: n }, (_, k) => ({
    re: conv[k].re * chirp[k].re - conv[k].im * chirp[k].im,
    im: conv[k].re * chirp[k].im + conv[k].im * chirp[k].re,
  }));
  return { x, chirpRe: chirp.map((c) => c.re), spectrum, magnitude: spectrum.map((c) => Math.hypot(c.re, c.im)) };
}
function bluesteinSteps(): SignalFrame[] {
  const r = bluesteinRun();
  const peak = r.magnitude.indexOf(Math.max(...r.magnitude));
  return frames([
    { id: "x", title: "入力 x[n](長さ13=素数。2周期+5周期の正弦波)", role: "input", style: "stem", values: r.x, range: rangeOf(r.x, 0.1, [0]), xLabel: "サンプル n" },
    { id: "chirp", title: "チャープ cos(−πn²/13)(xに掛ける)", role: "state", style: "stem", values: r.chirpRe, range: [-1.15, 1.15], xLabel: "サンプル n" },
    { id: "mag", title: "|X[k]|(畳み込み長32のFFT→チャープを掛け戻す)", role: "output", style: "stem", values: r.magnitude, range: [0, Math.max(...r.magnitude) * 1.15], xLabel: "周波数ビン k" },
  ], r.x.map((v, k) => `k=${k}: x=${round(v, 3)}、チャープ実部${round(r.chirpRe[k], 3)} → 畳み込み経由で X[${k}]=${round(r.spectrum[k].re, 3)}${r.spectrum[k].im >= 0 ? "+" : "−"}${round(Math.abs(r.spectrum[k].im), 3)}j、|X|=${round(r.magnitude[k], 3)}`),
  `初期状態: 長さ${BLUESTEIN_N}(素数)は通常のFFTで分割できない。恒等式2kn=k²+n²−(k−n)²でDFTを畳み込みに書き換え、32点にゼロ埋めしてFFTする`,
  `結論: |X|のピークはk=${peak}で${round(r.magnitude[peak], 3)}(=13/2、振幅1の成分)、次点k=5・8で${round(r.magnitude[5], 3)}(=13/4)。素数長でもDFTが得られた`);
}

// ===========================================================================
// DWT: Haarウェーブレットで2レベル分解
// ===========================================================================
export const dwtInput = (): number[] =>
  Array.from({ length: 32 }, (_, n) => (n < 16 ? 1 : 2.5) + 0.4 * Math.sin((2 * Math.PI * n) / 8) + (n === 24 ? 2 : 0));
function haarLevel(x: readonly number[]): { ca: number[]; cd: number[] } {
  const ca: number[] = []; const cd: number[] = [];
  for (let i = 0; i < x.length / 2; i++) {
    ca.push((x[2 * i] + x[2 * i + 1]) / Math.SQRT2);
    cd.push((x[2 * i] - x[2 * i + 1]) / Math.SQRT2);
  }
  return { ca, cd };
}
export function dwtRun() {
  const x = dwtInput(); const l1 = haarLevel(x); const l2 = haarLevel(l1.ca);
  return { x, ca1: l1.ca, cd1: l1.cd, ca2: l2.ca, cd2: l2.cd };
}
function dwtSteps(): SignalFrame[] {
  const r = dwtRun();
  const reveal = (vals: number[], count: number): number[] => vals.map((v, i) => (i < count ? v : Number.NaN));
  const snap = (vals: number[], per: number): number[][] =>
    Array.from({ length: 16 }, (_, k) => reveal(vals, Math.min(vals.length, Math.floor((k + 1) / per))));
  return frames([
    { id: "x", title: "入力(段差+正弦波+位置24のスパイク)", role: "input", style: "stem", range: rangeOf(r.x, 0.1, [0]), snapshots: Array.from({ length: 16 }, () => r.x), xLabel: "サンプル n" },
    { id: "ca1", title: "近似cA1=(偶数+奇数)/√2(16個)", role: "state", style: "stem", range: rangeOf(r.ca1, 0.1, [0]), snapshots: snap(r.ca1, 1), xLabel: "係数番号" },
    { id: "cd1", title: "詳細cD1=(偶数−奇数)/√2(急な変化の場所で大きい)", role: "output", style: "stem", range: rangeOf(r.cd1, 0.1, [0]), snapshots: snap(r.cd1, 1), xLabel: "係数番号" },
    { id: "ca2", title: "第2レベル近似cA2(cA1を再分解、8個)", role: "state", style: "stem", range: rangeOf(r.ca2, 0.1, [0]), snapshots: snap(r.ca2, 2), xLabel: "係数番号" },
  ], Array.from({ length: 16 }, (_, k) =>
    `組${k}: (x[${2 * k}],x[${2 * k + 1}])=(${round(r.x[2 * k], 2)},${round(r.x[2 * k + 1], 2)}) → cA1=${round(r.ca1[k], 3)}、cD1=${round(r.cd1[k], 3)}${Math.abs(r.cd1[k]) > 0.8 ? "(急な変化を検出)" : ""}`),
  `初期状態: 32サンプルを隣接2個ずつ、平均側(cA)と差分側(cD)に分け、cAだけをもう1段分解する`,
  `結論: エネルギー保存 Σx²=${round(r.x.reduce((s, v) => s + v * v, 0), 2)}=ΣcA1²+ΣcD1²。最大|cD1|=${round(Math.max(...r.cd1.map(Math.abs)), 2)}はスパイク位置、cA2は${r.ca2.length}個まで圧縮された粗い傾向を表す`);
}

// ===========================================================================
// DDA: 実力のEMA推定から難易度倍率を滑らかに調整
// ===========================================================================
export const DDA = { steps: 50, alpha: 0.15, target: 0.7, lo: 0.6, hi: 1.4, seed: 11 };
export function ddaRun() {
  const { steps, alpha, target, lo, hi, seed } = DDA;
  const rng = makeRng(seed);
  const perf: number[] = []; const skill: number[] = []; const difficulty: number[] = [];
  let est = target;
  for (let k = 0; k < steps; k++) {
    // 上達(0.45→0.9)した後に疲労で落ちるプレイヤー+揺らぎ
    const baseSkill = k < 30 ? 0.45 + (0.45 * k) / 30 : 0.9 - (0.35 * (k - 30)) / 20;
    const p = clamp(baseSkill + 0.12 * gaussian(rng), 0, 1);
    est = alpha * p + (1 - alpha) * est;
    perf.push(p); skill.push(est); difficulty.push(clamp(1 + (est - target), lo, hi));
  }
  return { perf, skill, difficulty };
}
function ddaSteps(): SignalFrame[] {
  const r = ddaRun();
  return frames([
    { id: "perf", title: "観測パフォーマンス(0=失敗〜1=完璧)", role: "input", style: "stem", values: r.perf, range: [0, 1.1] },
    { id: "skill", title: `実力推定 EMA(α=${DDA.alpha}、薄線=目標${DDA.target})`, role: "state", values: r.skill, reference: r.skill.map(() => DDA.target), range: [0, 1.1] },
    { id: "diff", title: `難易度倍率(1+推定−目標、${DDA.lo}〜${DDA.hi}にクランプ)`, role: "output", values: r.difficulty, reference: r.difficulty.map(() => 1), range: [0.5, 1.5] },
  ], r.perf.map((p, k) => `時刻${k}: 成績${round(p, 2)} → 推定${round(r.skill[k], 3)}(1回では${round(Math.abs(DDA.alpha * (p - (k ? r.skill[k - 1] : DDA.target))), 3)}しか動かない)→ 難易度×${round(r.difficulty[k], 3)}`),
  `初期状態: 推定=目標${DDA.target}、難易度×1.00。成績の瞬間的なブレをEMAでならしてから倍率に変える`,
  `結論: 上達に合わせて難易度は最大×${round(Math.max(...r.difficulty), 3)}まで上がり、疲労後は×${round(r.difficulty[r.difficulty.length - 1], 3)}へ緩やかに戻った。1ステップの変化は最大${round(Math.max(...r.difficulty.slice(1).map((v, k) => Math.abs(v - r.difficulty[k]))), 3)}で気づかれにくい`);
}

// ===========================================================================
// EKF: 距離・方位の非線形観測で2次元位置を追跡(ヤコビアン使用)
// ===========================================================================
export const EKF = { steps: 40, dt: 0.2, vx: 0.8, vy: 0.45, rangeNoise: 0.15, bearingNoise: 0.03, q: 0.002, seed: 3 };
export function ekfRun() {
  const { steps, dt, vx, vy, rangeNoise, bearingNoise, q, seed } = EKF;
  const rng = makeRng(seed);
  const truthX: number[] = []; const truthY: number[] = []; const zRange: number[] = [];
  const estX: number[] = []; const estY: number[] = []; const trace: number[] = []; const innov: number[] = [];
  let x = [0.6, -0.4]; // 初期推定はずれている
  let p = [[1, 0], [0, 1]];
  for (let k = 0; k < steps; k++) {
    const tx = 1 + vx * k * dt; const ty = 2 + vy * k * dt;
    const trueRange = Math.hypot(tx, ty); const trueBearing = Math.atan2(ty, tx);
    const zr = trueRange + rangeNoise * gaussian(rng);
    const zb = trueBearing + bearingNoise * gaussian(rng);
    // 予測(等速モデル、速度は既知入力)
    if (k > 0) x = [x[0] + vx * dt, x[1] + vy * dt];
    p = [[p[0][0] + q, p[0][1]], [p[1][0], p[1][1] + q]];
    // 更新: h(x)=[√(x²+y²), atan2(y,x)]、H=ヤコビアン
    const r0 = Math.hypot(x[0], x[1]);
    const h = [[x[0] / r0, x[1] / r0], [-x[1] / (r0 * r0), x[0] / (r0 * r0)]];
    const y = [zr - r0, zb - Math.atan2(x[1], x[0])];
    const hp = [
      [h[0][0] * p[0][0] + h[0][1] * p[1][0], h[0][0] * p[0][1] + h[0][1] * p[1][1]],
      [h[1][0] * p[0][0] + h[1][1] * p[1][0], h[1][0] * p[0][1] + h[1][1] * p[1][1]],
    ];
    const s = [
      [hp[0][0] * h[0][0] + hp[0][1] * h[0][1] + rangeNoise ** 2, hp[0][0] * h[1][0] + hp[0][1] * h[1][1]],
      [hp[1][0] * h[0][0] + hp[1][1] * h[0][1], hp[1][0] * h[1][0] + hp[1][1] * h[1][1] + bearingNoise ** 2],
    ];
    const det = s[0][0] * s[1][1] - s[0][1] * s[1][0];
    const sInv = [[s[1][1] / det, -s[0][1] / det], [-s[1][0] / det, s[0][0] / det]];
    const phT = [
      [p[0][0] * h[0][0] + p[0][1] * h[0][1], p[0][0] * h[1][0] + p[0][1] * h[1][1]],
      [p[1][0] * h[0][0] + p[1][1] * h[0][1], p[1][0] * h[1][0] + p[1][1] * h[1][1]],
    ];
    const gain = phT.map((row) => [
      row[0] * sInv[0][0] + row[1] * sInv[1][0],
      row[0] * sInv[0][1] + row[1] * sInv[1][1],
    ]);
    x = [x[0] + gain[0][0] * y[0] + gain[0][1] * y[1], x[1] + gain[1][0] * y[0] + gain[1][1] * y[1]];
    const kh = gain.map((row) => [
      row[0] * h[0][0] + row[1] * h[1][0],
      row[0] * h[0][1] + row[1] * h[1][1],
    ]);
    p = [
      [(1 - kh[0][0]) * p[0][0] - kh[0][1] * p[1][0], (1 - kh[0][0]) * p[0][1] - kh[0][1] * p[1][1]],
      [-kh[1][0] * p[0][0] + (1 - kh[1][1]) * p[1][0], -kh[1][0] * p[0][1] + (1 - kh[1][1]) * p[1][1]],
    ];
    truthX.push(tx); truthY.push(ty); zRange.push(zr);
    estX.push(x[0]); estY.push(x[1]); trace.push(p[0][0] + p[1][1]); innov.push(y[0]);
  }
  return { truthX, truthY, zRange, estX, estY, trace, innov };
}
function ekfSteps(): SignalFrame[] {
  const r = ekfRun();
  const err = r.estX.map((v, k) => Math.hypot(v - r.truthX[k], r.estY[k] - r.truthY[k]));
  const posRange = rangeOf([...r.truthX, ...r.truthY, ...r.estX, ...r.estY], 0.08);
  return frames([
    { id: "z", title: "距離観測 z(方位も同時に観測)", role: "input", values: r.zRange, range: rangeOf(r.zRange, 0.1, [0]) },
    { id: "ex", title: "推定x(薄線=真のx)", role: "output", values: r.estX, reference: r.truthX, range: posRange },
    { id: "ey", title: "推定y(薄線=真のy)", role: "state", values: r.estY, reference: r.truthY, range: posRange },
    { id: "trace", title: "共分散のトレース tr(P)(不確かさ)", role: "state", values: r.trace, range: rangeOf(r.trace, 0.1, [0]) },
  ], r.zRange.map((z, k) => `時刻${k}: 距離観測${round(z, 2)}、残差${round(r.innov[k], 3)} → 推定(${round(r.estX[k], 2)},${round(r.estY[k], 2)})、真値との誤差${round(err[k], 3)}、tr(P)=${round(r.trace[k], 4)}`),
  `初期状態: 推定(0.60,−0.40)は真値(1.00,2.00)から${round(Math.hypot(0.4, 2.4), 2)}ずれ、P=I。非線形観測h(x)=[距離,方位]をヤコビアンHで線形化して更新する`,
  `結論: 誤差は最終${round(err[err.length - 1], 3)}まで縮み、tr(P)は2.00→${round(r.trace[r.trace.length - 1], 4)}。線形化の近似で通常のカルマンフィルタの枠組みが使えた`);
}

// ===========================================================================
// フィードフォワード: 逆モデルで先回り+PD補正 vs PDのみ
// ===========================================================================
export const FEEDFORWARD = { steps: 60, dt: 0.1, mass: 2, friction: 0.4, kp: 30, kd: 8 };
export function feedforwardRun() {
  const { steps, dt, mass, friction, kp, kd } = FEEDFORWARD;
  const target: number[] = []; const xFf: number[] = []; const xPd: number[] = []; const uFf: number[] = [];
  const traj = (t: number) => ({
    x: Math.sin(t), v: Math.cos(t), a: -Math.sin(t),
  });
  let sf = { x: 0, v: 1 }; let sp = { x: 0, v: 1 };
  for (let k = 0; k < steps; k++) {
    const d = traj(k * dt);
    const ff = mass * d.a + friction * d.v; // 逆モデル: m·a_d + c·v_d
    const uF = ff + kp * (d.x - sf.x) + kd * (d.v - sf.v);
    const uP = kp * (d.x - sp.x) + kd * (d.v - sp.v);
    target.push(d.x); xFf.push(sf.x); xPd.push(sp.x); uFf.push(ff);
    sf = { x: sf.x + sf.v * dt, v: sf.v + ((uF - friction * sf.v) / mass) * dt };
    sp = { x: sp.x + sp.v * dt, v: sp.v + ((uP - friction * sp.v) / mass) * dt };
  }
  return { target, xFf, xPd, uFf };
}
function feedforwardSteps(): SignalFrame[] {
  const r = feedforwardRun();
  const errFf = rmsOf(r.xFf.map((v, k) => v - r.target[k]));
  const errPd = rmsOf(r.xPd.map((v, k) => v - r.target[k]));
  const posRange = rangeOf([...r.target, ...r.xFf, ...r.xPd], 0.1);
  return frames([
    { id: "uff", title: "フィードフォワード入力 u_ff=m·a_d+c·v_d(先回り)", role: "input", values: r.uFf, range: rangeOf(r.uFf, 0.1, [0]) },
    { id: "xff", title: "FF+PDの位置(薄線=目標軌道 sin t)", role: "output", values: r.xFf, reference: r.target, range: posRange },
    { id: "xpd", title: "PDのみの位置(薄線=目標。遅れて追う)", role: "state", values: r.xPd, reference: r.target, range: posRange },
  ], r.target.map((v, k) => `時刻${round(k * FEEDFORWARD.dt, 1)}: 目標${round(v, 3)}、u_ff=${round(r.uFf[k], 3)}を先に印加 → FF誤差${round(r.xFf[k] - v, 4)}、PDのみ誤差${round(r.xPd[k] - v, 3)}`),
  `初期状態: 質量${FEEDFORWARD.mass}・摩擦${FEEDFORWARD.friction}の物体が目標sin tを追う。逆モデルで必要な力を先回り計算し、PD(Kp=${FEEDFORWARD.kp},Kd=${FEEDFORWARD.kd})は残りのズレだけ直す`,
  `結論: 追従誤差RMSはFF+PD=${round(errFf, 4)}、PDのみ=${round(errPd, 4)}で約${round(errPd / Math.max(errFf, 1e-9), 1)}倍の改善。誤差が生じる前に補償するのが効いた`);
}

// ===========================================================================
// フォルマント合成: パルス列音源+3つの共振フィルタ(母音「あ」)
// ===========================================================================
export const FORMANT = {
  fs: 8000, steps: 96, pitch: 125,
  formants: [{ f: 700, bw: 80, g: 1 }, { f: 1220, bw: 100, g: 0.6 }, { f: 2600, bw: 150, g: 0.3 }],
};
export function formantRun() {
  const { fs, steps, pitch, formants } = FORMANT;
  const period = Math.round(fs / pitch);
  const source = Array.from({ length: steps }, (_, n) => (n % period === 0 ? 1 : 0));
  const bands = formants.map(({ f, bw, g }) => {
    const r = Math.exp((-Math.PI * bw) / fs);
    const theta = (2 * Math.PI * f) / fs;
    const a1 = 2 * r * Math.cos(theta); const a2 = -r * r;
    const gain = g * (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * theta) + r * r);
    const y: number[] = []; let y1 = 0; let y2 = 0;
    for (const xn of source) {
      const yn = gain * xn + a1 * y1 + a2 * y2;
      y.push(yn); y2 = y1; y1 = yn;
    }
    return y;
  });
  const output = source.map((_, n) => bands.reduce((s, b) => s + b[n], 0));
  // スペクトル: 512サンプル合成して32ビン(0〜4000Hz)に集約
  const longSource = Array.from({ length: 512 }, (_, n) => (n % period === 0 ? 1 : 0));
  const longOut = formants.map(({ f, bw, g }) => {
    const r = Math.exp((-Math.PI * bw) / fs); const theta = (2 * Math.PI * f) / fs;
    const a1 = 2 * r * Math.cos(theta); const a2 = -r * r;
    const gain = g * (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * theta) + r * r);
    const y: number[] = []; let y1 = 0; let y2 = 0;
    for (const xn of longSource) { const yn = gain * xn + a1 * y1 + a2 * y2; y.push(yn); y2 = y1; y1 = yn; }
    return y;
  }).reduce((acc, b) => acc.map((v, n) => v + b[n]), new Array<number>(512).fill(0));
  const spec = fftPow2(longOut.map((v) => ({ re: v, im: 0 })));
  const spectrum = Array.from({ length: 32 }, (_, i) => {
    let m = 0;
    for (let j = 0; j < 8; j++) m = Math.max(m, Math.hypot(spec[i * 8 + j].re, spec[i * 8 + j].im));
    return m / 512;
  });
  return { source, bands, output, spectrum };
}
function formantSteps(): SignalFrame[] {
  const r = formantRun();
  const peakBin = r.spectrum.indexOf(Math.max(...r.spectrum));
  return frames([
    { id: "src", title: `音源: ${FORMANT.pitch}Hzパルス列(声帯振動)`, role: "input", style: "stem", values: r.source, range: [-0.15, 1.15], xLabel: "サンプル n" },
    { id: "f1", title: "F1=700Hz共振器の出力(パルスごとに減衰振動)", role: "state", values: r.bands[0], range: rangeOf(r.bands[0], 0.1, [0]), xLabel: "サンプル n" },
    { id: "out", title: "合成出力 F1+F2(1220Hz)+F3(2600Hz)", role: "output", values: r.output, range: rangeOf(r.output, 0.1, [0]), xLabel: "サンプル n" },
    { id: "spec", title: "スペクトル(32ビン、1ビン=125Hz。山がフォルマント)", role: "state", style: "stem", range: [0, Math.max(...r.spectrum) * 1.15], snapshots: r.source.map(() => r.spectrum), xLabel: "周波数ビン(×125Hz)" },
  ], r.source.map((v, n) => `サンプル${n}: 音源${v === 1 ? "パルス1" : "0"} → F1出力${round(r.bands[0][n], 3)}、合成${round(r.output[n], 3)}${v === 1 ? "(声帯が閉じて共振器を叩く)" : "(共振が減衰しながら鳴り続ける)"}`),
  `初期状態: ${FORMANT.pitch}Hzのパルス列を、母音「あ」のフォルマント700/1220/2600Hzの共振フィルタ3段(並列)に通す`,
  `結論: スペクトルの最大ピークはビン${peakBin}(約${peakBin * 125}Hz付近、F1に対応)。少数の共鳴周波数パラメータだけで母音らしい音が合成できた`);
}

// ===========================================================================
// H∞制御: γを下げながらリカッチ方程式の解の存在を二分探索的に確認
// ===========================================================================
export const HINF = { a: 0.2, q: 1, gammas: Array.from({ length: 24 }, (_, i) => 3 - (i * 1.95) / 23) };
export function hinfRun() {
  const { a, q, gammas } = HINF;
  // スカラー系 ẋ=ax+u+w、z=[√q x, u]。リカッチ: 2aP+(γ⁻²−1)P²+q=0、K=−P
  const p: number[] = []; const gain: number[] = []; const pole: number[] = [];
  for (const gamma of gammas) {
    const c = 1 / (gamma * gamma) - 1;
    const disc = 4 * a * a - 4 * c * q;
    const root = (-2 * a - Math.sqrt(Math.max(disc, 0))) / (2 * c); // 正の解
    p.push(root); gain.push(-root); pole.push(a - root);
  }
  return { gammas, p, gain, pole };
}
function hinfSteps(): SignalFrame[] {
  const r = hinfRun();
  const last = r.gammas.length - 1;
  return frames([
    { id: "gamma", title: "試すγ(小さいほど厳しい頑健性要求)", role: "input", style: "stem", values: r.gammas, range: [0, 3.3], xLabel: "γの試行番号" },
    { id: "p", title: "リカッチ解 P(γ→1で発散=解が消える境界)", role: "state", style: "stem", values: r.p, range: [0, Math.max(...r.p) * 1.1], xLabel: "γの試行番号" },
    { id: "pole", title: "閉ループ極 a−P(負なら安定)", role: "output", values: r.pole, reference: r.pole.map(() => 0), range: rangeOf(r.pole, 0.1, [0]), xLabel: "γの試行番号" },
  ], r.gammas.map((g, k) => `試行${k}: γ=${round(g, 3)} → リカッチ解P=${round(r.p[k], 3)}、ゲインK=${round(r.gain[k], 3)}、閉ループ極${round(r.pole[k], 3)}(${r.pole[k] < 0 ? "安定" : "不安定"})`),
  `初期状態: 不安定なスカラー系(a=${HINF.a})に外乱wが入る。γ=3から下げていき、リカッチ方程式2aP+(γ⁻²−1)P²+q=0の正定解が存在する限界を探す`,
  `結論: γ=${round(r.gammas[last], 2)}でも解P=${round(r.p[last], 2)}が存在し極は${round(r.pole[last], 2)}。γ→1でPが発散するのが達成可能な頑健性の限界で、最悪ケースの増幅はγ以下に保証される`);
}

// ===========================================================================
// ハース効果: 右チャンネルだけ遅延させて音像を広げる
// ===========================================================================
export const HAAS = { fs: 8000, steps: 96, delaySamples: 24, freq: 500 };
export function haasRun() {
  const { fs, steps, delaySamples, freq } = HAAS;
  const mono = Array.from({ length: steps }, (_, n) =>
    Math.sin((2 * Math.PI * freq * n) / fs) * Math.exp(-n / 45) + 0.5 * Math.sin((2 * Math.PI * 1000 * n) / fs) * Math.exp(-n / 30));
  const left = [...mono];
  const right = mono.map((_, n) => (n >= delaySamples ? mono[n - delaySamples] : 0));
  const monoSum = left.map((v, n) => (v + right[n]) / 2);
  const diff = left.map((v, n) => (v - right[n]) / 2);
  return { mono, left, right, monoSum, diff };
}
function haasSteps(): SignalFrame[] {
  const r = haasRun();
  const d = HAAS.delaySamples;
  const range = rangeOf([...r.left, ...r.right], 0.1, [0]);
  return frames([
    { id: "left", title: "左 L[n]=x[n](遅延なし、先に届く)", role: "input", values: r.left, range, xLabel: "サンプル n" },
    { id: "right", title: `右 R[n]=x[n−${d}](${round((d / HAAS.fs) * 1000, 1)}ms遅延)`, role: "output", values: r.right, reference: r.left, range, xLabel: "サンプル n" },
    { id: "sum", title: "モノラル合算(L+R)/2(コムフィルタで痩せる)", role: "state", values: r.monoSum, reference: r.left, range, xLabel: "サンプル n" },
  ], r.left.map((v, n) => `サンプル${n}: L=${round(v, 3)}、R=${round(r.right[n], 3)}${n < d ? "(右はまだ無音)" : `(左の${d}サンプル前と同値)`}、合算${round(r.monoSum[n], 3)}`),
  `初期状態: モノラル音源を左右に複製し、右だけ${d}サンプル(${round((d / HAAS.fs) * 1000, 1)}ms、ハース効果の1〜30ms範囲)遅らせる`,
  `結論: 方向は先行する左に定位したまま広がりが得られる。一方モノラル合算のRMSは${round(rmsOf(r.monoSum), 3)}(原音${round(rmsOf(r.left), 3)})に落ち、遅延の逆数間隔で打ち消し合うコムフィルタ効果が出た`);
}

// ===========================================================================
// ヒルベルト変換: 解析信号からエンベロープを取り出す
// ===========================================================================
export const HILBERT = { steps: 64, carrierPeriod: 8, modPeriod: 64 };
export function hilbertRun() {
  const { steps, carrierPeriod, modPeriod } = HILBERT;
  const envelope = Array.from({ length: steps }, (_, n) => 0.65 + 0.35 * Math.cos((2 * Math.PI * n) / modPeriod));
  const x = envelope.map((e, n) => e * Math.cos((2 * Math.PI * n) / carrierPeriod));
  const spec = fftPow2(x.map((v) => ({ re: v, im: 0 })));
  const analyticSpec = spec.map((v, k) => {
    if (k === 0 || k === steps / 2) return v;
    return k < steps / 2 ? { re: 2 * v.re, im: 2 * v.im } : { re: 0, im: 0 };
  });
  const analytic = fftPow2(analyticSpec, true);
  const hilbert = analytic.map((c) => c.im);
  const estEnvelope = analytic.map((c) => Math.hypot(c.re, c.im));
  return { x, hilbert, envelope, estEnvelope };
}
function hilbertSteps(): SignalFrame[] {
  const r = hilbertRun();
  const err = rmsOf(r.estEnvelope.map((v, k) => v - r.envelope[k]));
  return frames([
    { id: "x", title: "入力: 振幅変調された搬送波", role: "input", values: r.x, range: [-1.15, 1.15], xLabel: "サンプル n" },
    { id: "h", title: "ヒルベルト変換 x̂(全成分を90°ずらした直交ペア)", role: "state", values: r.hilbert, range: [-1.15, 1.15], xLabel: "サンプル n" },
    { id: "env", title: "エンベロープ |z|=√(x²+x̂²)(薄線=真の変調)", role: "output", values: r.estEnvelope, reference: r.envelope, range: [0, 1.2], xLabel: "サンプル n" },
  ], r.x.map((v, n) => `サンプル${n}: x=${round(v, 3)}、x̂=${round(r.hilbert[n], 3)} → |z|=${round(r.estEnvelope[n], 3)}(真のエンベロープ${round(r.envelope[n], 3)})`),
  `初期状態: 周期${HILBERT.carrierPeriod}の搬送波を周期${HILBERT.modPeriod}で振幅変調した信号。FFTで正の周波数を2倍・負を0にして解析信号z=x+jx̂を作る`,
  `結論: 推定エンベロープと真の変調のRMS誤差は${round(err, 4)}。絶対値+ローパスの近似なしに、音量の変化だけを正確に取り出せた`);
}

// ===========================================================================
// LQR: 離散リカッチ方程式を反復して最適ゲインを求め、二重積分器を制御
// ===========================================================================
export const LQR = { dt: 0.1, steps: 60, qPos: 10, qVel: 1, r: 1, x0: 1.5 };
export function lqrSolve() {
  const { dt, qPos, qVel, r } = LQR;
  // A=[[1,dt],[0,1]], B=[dt²/2, dt]ᵀ、DARE: P=Q+AᵀPA−AᵀPB(R+BᵀPB)⁻¹BᵀPA
  const b = [(dt * dt) / 2, dt];
  let p = [[qPos, 0], [0, qVel]];
  for (let iter = 0; iter < 2000; iter++) {
    const pa = [
      [p[0][0], dt * p[0][0] + p[0][1]],
      [p[1][0], dt * p[1][0] + p[1][1]],
    ];
    const atpa = [
      [pa[0][0], pa[0][1]],
      [dt * pa[0][0] + pa[1][0], dt * pa[0][1] + pa[1][1]],
    ];
    const pb = [p[0][0] * b[0] + p[0][1] * b[1], p[1][0] * b[0] + p[1][1] * b[1]];
    const atpb = [pb[0], dt * pb[0] + pb[1]];
    const denom = r + b[0] * pb[0] + b[1] * pb[1];
    const next = [
      [qPos + atpa[0][0] - (atpb[0] * atpb[0]) / denom, atpa[0][1] - (atpb[0] * atpb[1]) / denom],
      [atpa[1][0] - (atpb[1] * atpb[0]) / denom, qVel + atpa[1][1] - (atpb[1] * atpb[1]) / denom],
    ];
    const delta = Math.max(Math.abs(next[0][0] - p[0][0]), Math.abs(next[1][1] - p[1][1]));
    p = next;
    if (delta < 1e-12) break;
  }
  const pb = [p[0][0] * b[0] + p[0][1] * b[1], p[1][0] * b[0] + p[1][1] * b[1]];
  const denom = r + b[0] * pb[0] + b[1] * pb[1];
  const gain = [pb[0] / denom, (dt * pb[0] + pb[1]) / denom]; // K=(R+BᵀPB)⁻¹BᵀPA
  return { p, gain };
}
export function lqrRun() {
  const { dt, steps, qPos, qVel, r, x0 } = LQR;
  const { gain } = lqrSolve();
  const pos: number[] = []; const vel: number[] = []; const u: number[] = []; const cost: number[] = [];
  let x = x0; let v = 0; let total = 0;
  for (let k = 0; k < steps; k++) {
    const uu = -(gain[0] * x + gain[1] * v);
    total += qPos * x * x + qVel * v * v + r * uu * uu;
    pos.push(x); vel.push(v); u.push(uu); cost.push(total);
    x = x + dt * v + ((dt * dt) / 2) * uu;
    v = v + dt * uu;
  }
  return { pos, vel, u, cost, gain };
}
function lqrSteps(): SignalFrame[] {
  const r = lqrRun();
  return frames([
    { id: "pos", title: "位置 x(u=−Kxで原点へ)", role: "output", values: r.pos, reference: r.pos.map(() => 0), range: rangeOf(r.pos, 0.1, [0]) },
    { id: "vel", title: "速度 v", role: "state", values: r.vel, reference: r.vel.map(() => 0), range: rangeOf(r.vel, 0.1, [0]) },
    { id: "u", title: `操作量 u=−(${round(r.gain[0], 2)}·x+${round(r.gain[1], 2)}·v)`, role: "input", values: r.u, range: rangeOf(r.u, 0.1, [0]) },
    { id: "cost", title: "累積コスト Σ(10x²+v²+u²)", role: "state", values: r.cost, range: rangeOf(r.cost, 0.05, [0]) },
  ], r.pos.map((x, k) => `時刻${k}: x=${round(x, 3)}、v=${round(r.vel[k], 3)} → u=${round(r.u[k], 3)}、累積コスト${round(r.cost[k], 2)}`),
  `初期状態: 二重積分器がx=${LQR.x0}から出発。Q=diag(${LQR.qPos},${LQR.qVel})・R=${LQR.r}のDAREを解いた最適ゲインK=[${round(r.gain[0], 3)},${round(r.gain[1], 3)}]を使う(手調整なし)`,
  `結論: 位置は最終${round(r.pos[r.pos.length - 1], 4)}まで収束し、総コストは${round(r.cost[r.cost.length - 1], 2)}。「状態のずれ」と「入力の大きさ」のバランスを数式で決めればゲインは自動で決まる`);
}

// ===========================================================================
// MPC: ホライズン先まで予測し、入力制約付きで毎ステップ最適化
// ===========================================================================
export const MPC = { steps: 40, dt: 0.2, horizon: 8, uMax: 1.5, target: 2, disturbAt: 22, disturb: 0.9 };
export function mpcRun() {
  const { steps, dt, horizon, uMax, target, disturbAt, disturb } = MPC;
  const pos: number[] = []; const vel: number[] = []; const u: number[] = [];
  const predicted: number[][] = [];
  let x = 0; let v = 0;
  const rollout = (us: readonly number[], x0: number, v0: number): { xs: number[]; vs: number[] } => {
    const xs = [x0]; const vs = [v0]; let cx = x0; let cv = v0;
    for (const uu of us) { cx = cx + dt * cv + 0.5 * dt * dt * uu; cv = cv + dt * uu; xs.push(cx); vs.push(cv); }
    return { xs, vs };
  };
  const costOf = (us: readonly number[], x0: number, v0: number): number => {
    const { xs, vs } = rollout(us, x0, v0);
    let c = 0;
    for (let i = 1; i < xs.length; i++) c += 4 * (xs[i] - target) ** 2 + 0.5 * vs[i] ** 2;
    for (const uu of us) c += 0.1 * uu * uu;
    return c;
  };
  for (let k = 0; k < steps; k++) {
    // 射影勾配法(数値勾配)で制約 |u|≤uMax の中で入力列を最適化
    let us = new Array<number>(horizon).fill(0);
    for (let iter = 0; iter < 120; iter++) {
      const grad = us.map((_, i) => {
        const e = 1e-5; const up = [...us]; up[i] += e;
        return (costOf(up, x, v) - costOf(us, x, v)) / e;
      });
      us = us.map((uu, i) => clamp(uu - 0.08 * grad[i], -uMax, uMax));
    }
    predicted.push(rollout(us, x, v).xs);
    pos.push(x); vel.push(v); u.push(us[0]); // 最初の1ステップだけ適用
    const applied = us[0] + (k === disturbAt ? disturb : 0); // 外乱は予測にない
    x = x + dt * v + 0.5 * dt * dt * applied;
    v = v + dt * applied;
  }
  return { pos, vel, u, predicted };
}
function mpcSteps(): SignalFrame[] {
  const r = mpcRun();
  return frames([
    { id: "pos", title: `位置(目標${MPC.target}、時刻${MPC.disturbAt}に外乱)`, role: "output", values: r.pos, reference: r.pos.map(() => MPC.target), range: rangeOf(r.pos, 0.1, [0, MPC.target]) },
    { id: "u", title: `操作量 u(|u|≤${MPC.uMax}の制約を最適化に内蔵)`, role: "input", values: r.u, range: [-MPC.uMax * 1.15, MPC.uMax * 1.15] },
    { id: "pred", title: `予測ホライズン${MPC.horizon}ステップの位置予測`, role: "state", style: "stem", range: rangeOf(r.predicted.flat(), 0.1, [0, MPC.target]), snapshots: r.predicted, xLabel: "予測ステップ" },
  ], r.pos.map((x, k) => `時刻${k}: x=${round(x, 3)}、v=${round(r.vel[k], 3)} → ${MPC.horizon}先まで予測して最適化し、最初のu=${round(r.u[k], 3)}だけ適用(予測の終端${round(r.predicted[k][MPC.horizon], 3)})${k === MPC.disturbAt ? "。ここで予測外の外乱が入る" : ""}`),
  `初期状態: x=0から目標${MPC.target}へ。毎ステップ${MPC.horizon}先までのコストを|u|≤${MPC.uMax}の制約付きで最適化し、最初の1手だけ実行して計算し直す`,
  `結論: 外乱を受けても再計算で軌道修正し、最終位置${round(r.pos[r.pos.length - 1], 3)}(目標${MPC.target})、|u|の最大は${round(Math.max(...r.u.map(Math.abs)), 3)}で制約を一度も破らなかった`);
}

// ===========================================================================
// フェイザー: オールパス4段+LFOでノッチを掃引
// ===========================================================================
export const PHASER = { steps: 96, stages: 4, lfoPeriod: 96 };
export function phaserRun() {
  const { steps, stages, lfoPeriod } = PHASER;
  const dry = Array.from({ length: steps }, (_, n) =>
    Math.sin((2 * Math.PI * n) / 16) + 0.6 * Math.sin((2 * Math.PI * n) / 8) + 0.3 * Math.sin((2 * Math.PI * n) / 5.33));
  const coeff = Array.from({ length: steps }, (_, n) => 0.55 * Math.sin((2 * Math.PI * n) / lfoPeriod));
  const state = Array.from({ length: stages }, () => ({ xPrev: 0, yPrev: 0 }));
  const wet: number[] = []; const output: number[] = [];
  for (let n = 0; n < steps; n++) {
    let s = dry[n];
    for (const st of state) {
      const y = -coeff[n] * s + st.xPrev + coeff[n] * st.yPrev;
      st.xPrev = s; st.yPrev = y; s = y;
    }
    wet.push(s); output.push((dry[n] + s) / 2);
  }
  return { dry, wet, output, coeff };
}
function phaserSteps(): SignalFrame[] {
  const r = phaserRun();
  const range = rangeOf([...r.dry, ...r.output], 0.1, [0]);
  return frames([
    { id: "dry", title: "ドライ信号(倍音を含む)", role: "input", values: r.dry, range, xLabel: "サンプル n" },
    { id: "wet", title: `オールパス${PHASER.stages}段通過後(振幅は同じで位相だけずれる)`, role: "state", values: r.wet, range: rangeOf(r.wet, 0.1, [0]), xLabel: "サンプル n" },
    { id: "out", title: "出力(ドライ+ウェット)/2: ノッチで一部が打ち消し合う", role: "output", values: r.output, range, xLabel: "サンプル n" },
    { id: "lfo", title: "LFOで揺らすオールパス係数 a", role: "state", values: r.coeff, range: [-0.7, 0.7], xLabel: "サンプル n" },
  ], r.dry.map((v, n) => `サンプル${n}: a=${round(r.coeff[n], 3)}、ドライ${round(v, 3)}+ウェット${round(r.wet[n], 3)} → 出力${round(r.output[n], 3)}`),
  `初期状態: オールパスフィルタ${PHASER.stages}段を縦列にし、係数aをLFO(周期${PHASER.lfoPeriod})で揺らしながらドライと混ぜる`,
  `結論: 出力RMS${round(rmsOf(r.output), 3)}はドライ${round(rmsOf(r.dry), 3)}より小さく、位相が180°ずれた周波数のノッチがLFOで掃引される「シュワシュワ」が生まれる`);
}

// ===========================================================================
// PSOLA: グレインの配置間隔だけ変えてピッチを上げる(長さは保持)
// ===========================================================================
export const PSOLA = { steps: 96, period: 16, synthPeriod: 11 };
export function psolaRun() {
  const { steps, period, synthPeriod } = PSOLA;
  const input = Array.from({ length: steps }, (_, n) =>
    Math.sin((2 * Math.PI * n) / period) + 0.4 * Math.sin((4 * Math.PI * n) / period));
  const grainSize = period * 2;
  const window = Array.from({ length: grainSize }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (grainSize - 1)));
  const output = new Array<number>(steps).fill(0);
  const weight = new Array<number>(steps).fill(0);
  const centers: number[] = [];
  for (let center = 0; center < steps; center += synthPeriod) {
    centers.push(center);
    const srcCenter = Math.round(center / period) * period; // 最寄りの分析ピッチマーク
    for (let i = 0; i < grainSize; i++) {
      const dst = center - period + i;
      const src = srcCenter - period + i;
      if (dst >= 0 && dst < steps && src >= 0 && src < steps) {
        output[dst] += window[i] * input[src];
        weight[dst] += window[i];
      }
    }
  }
  const normalized = output.map((v, n) => (weight[n] > 1e-6 ? v / Math.max(weight[n], 0.35) : 0));
  return { input, output: normalized, weight, centers };
}
function psolaSteps(): SignalFrame[] {
  const r = psolaRun();
  const range = rangeOf([...r.input, ...r.output], 0.1, [0]);
  return frames([
    { id: "in", title: `入力(ピッチ周期${PSOLA.period}サンプル)`, role: "input", values: r.input, range, xLabel: "サンプル n" },
    { id: "out", title: `出力(配置間隔${PSOLA.synthPeriod}、長さは同じ${PSOLA.steps})`, role: "output", values: r.output, range, xLabel: "サンプル n" },
    { id: "weight", title: "窓の重なり合計(継ぎ目を滑らかにする重み)", role: "state", values: r.weight, range: rangeOf(r.weight, 0.1, [0]), xLabel: "サンプル n" },
  ], r.input.map((v, n) => `サンプル${n}: 入力${round(v, 3)} → 出力${round(r.output[n], 3)}(グレイン中心は${r.centers.join(",")}の${r.centers.length}個、窓重み${round(r.weight[n], 2)})`),
  `初期状態: 周期${PSOLA.period}の音声を2周期分のハニング窓グレインに切り、配置間隔だけ${PSOLA.synthPeriod}に詰めて重ね合わせる`,
  `結論: 長さ${PSOLA.steps}サンプルのまま周期が約${PSOLA.synthPeriod}になり、ピッチは約${round(PSOLA.period / PSOLA.synthPeriod, 2)}倍。グレインの中身(音色)は変えていない`);
}

// ===========================================================================
// ポアソン出現ペース: 指数分布の待ち時間でスポーン
// ===========================================================================
export const POISSON = { lambda: 0.8, count: 40, seed: 19 };
export function poissonRun() {
  const { lambda, count, seed } = POISSON;
  const rng = makeRng(seed);
  const intervals: number[] = []; const times: number[] = []; const rate: number[] = [];
  let t = 0;
  for (let k = 0; k < count; k++) {
    const wait = -Math.log(1 - rng()) / lambda;
    t += wait;
    intervals.push(wait); times.push(t); rate.push((k + 1) / t);
  }
  return { intervals, times, rate };
}
function poissonSteps(): SignalFrame[] {
  const r = poissonRun();
  return frames([
    { id: "wait", title: "出現間隔(指数分布。薄線=平均1/λ)", role: "input", style: "stem", values: r.intervals, reference: r.intervals.map(() => 1 / POISSON.lambda), range: [0, Math.max(...r.intervals) * 1.1], xLabel: "出現番号" },
    { id: "time", title: "累積時刻(出現タイミング)", role: "state", values: r.times, range: rangeOf(r.times, 0.05, [0]), xLabel: "出現番号" },
    { id: "rate", title: `実測出現率(薄線=λ=${POISSON.lambda}/秒)`, role: "output", values: r.rate, reference: r.rate.map(() => POISSON.lambda), range: rangeOf(r.rate, 0.1, [POISSON.lambda]), xLabel: "出現番号" },
  ], r.intervals.map((w, k) => `出現${k + 1}: 待ち時間${round(w, 2)}秒(=−ln(1−u)/${POISSON.lambda})、累積${round(r.times[k], 2)}秒、実測率${round(r.rate[k], 3)}/秒`),
  `初期状態: 平均出現率λ=${POISSON.lambda}/秒(平均間隔${round(1 / POISSON.lambda, 2)}秒)。一様乱数uから待ち時間−ln(1−u)/λを生成する`,
  `結論: ${POISSON.count}回の平均間隔は${round(mean(r.intervals), 3)}秒(理論${round(1 / POISSON.lambda, 3)}秒)、実測率は${round(r.rate[r.rate.length - 1], 3)}/秒へ収束。短い間隔と長い間隔が混ざる自然な揺らぎになった`);
}

// ===========================================================================
// 心理音響マスキング: 閾値以下の帯域にビットを割かない
// ===========================================================================
export const MASKING = { bins: 32, budget: 96 };
export function maskingRun() {
  const { bins, budget } = MASKING;
  // スペクトル(dB): 2つの強いマスカー(ビン8, 20)+弱い成分
  const spectrum = Array.from({ length: bins }, (_, i) => {
    const peak = (c: number, h: number, w: number) => h - ((i - c) ** 2) / w;
    return Math.max(-70, peak(8, -6, 0.8), peak(20, -12, 1.2), peak(14, -38, 0.5), -58 + 5 * Math.sin(i * 1.7));
  });
  // マスキング閾値: マスカーから離れるほど下がる拡散関数(簡略モデル)
  const threshold = Array.from({ length: bins }, (_, i) => {
    let t = -48; // 絶対聴覚閾値(静寂でもこれ以下は聞こえない)
    for (const c of [8, 20]) t = Math.max(t, spectrum[c] - 14 - 7 * Math.abs(i - c));
    return t;
  });
  const excess = spectrum.map((v, i) => Math.max(0, v - threshold[i]));
  const totalExcess = excess.reduce((s, v) => s + v, 0);
  const bits = excess.map((e) => (e <= 0 ? 0 : Math.max(1, Math.round((budget * e) / totalExcess))));
  const quantized = spectrum.map((v, i) => (bits[i] === 0 ? -80 : v));
  return { spectrum, threshold, excess, bits, quantized };
}
function maskingSteps(): SignalFrame[] {
  const r = maskingRun();
  const zeroBins = r.bits.filter((b) => b === 0).length;
  return frames([
    { id: "spec", title: "スペクトル(dB。強い成分=マスカー)", role: "input", style: "stem", values: r.spectrum, range: [-85, 5], xLabel: "周波数ビン" },
    { id: "thr", title: "マスキング閾値(これ以下は聞こえない)", role: "state", values: r.threshold, reference: r.spectrum, range: [-85, 5], xLabel: "周波数ビン" },
    { id: "bits", title: "割り当てビット(閾値以下は0)", role: "output", style: "stem", values: r.bits, range: [0, Math.max(...r.bits) * 1.15], xLabel: "周波数ビン" },
  ], r.spectrum.map((v, i) => `ビン${i}: 信号${round(v, 1)}dB、閾値${round(r.threshold[i], 1)}dB → 超過${round(r.excess[i], 1)}dB、ビット${r.bits[i]}${r.bits[i] === 0 ? "(聞こえないので割らない)" : ""}`),
  `初期状態: ${MASKING.bins}ビンのスペクトルに強いマスカーが2つ。拡散関数で閾値カーブを作り、超過分に比例して総${MASKING.budget}ビットを配る`,
  `結論: ${zeroBins}ビンは閾値以下でビット0、合計${r.bits.reduce((s, v) => s + v, 0)}ビットを聞こえる成分に集中。量子化ノイズを閾値の下に隠すのが知覚符号化の核心`);
}

// ===========================================================================
// ラバーバンドAI: 差に比例した速度補正(クランプ+平滑化)
// ===========================================================================
export const RUBBER = { steps: 60, dt: 0.5, k: 0.02, maxAdj: 0.3, smoothing: 0.15 };
export function rubberRun(withBand = true) {
  const { steps, dt, k, maxAdj, smoothing } = RUBBER;
  const player: number[] = []; const cpu: number[] = []; const gap: number[] = []; const adj: number[] = [];
  let xp = 0; let xc = 0; let a = 0;
  for (let t = 0; t < steps; t++) {
    const playerSpeed = t < 25 ? 12 : t < 40 ? 8.5 : 11; // 独走→失速→回復
    const target = withBand ? clamp(k * (xp - xc), -maxAdj, maxAdj) : 0;
    a = a + (target - a) * smoothing;
    player.push(xp); cpu.push(xc); gap.push(xp - xc); adj.push(a);
    xp += playerSpeed * dt;
    xc += 10 * (1 + a) * dt;
  }
  return { player, cpu, gap, adj };
}
function rubberSteps(): SignalFrame[] {
  const r = rubberRun(true);
  const noBand = rubberRun(false);
  return frames([
    { id: "pos", title: "プレイヤー位置(薄線=CPU位置)", role: "input", values: r.player, reference: r.cpu, range: rangeOf([...r.player, ...r.cpu], 0.05, [0]) },
    { id: "gap", title: "差(正=プレイヤーが先行)", role: "state", values: r.gap, reference: r.gap.map(() => 0), range: rangeOf([...r.gap, ...noBand.gap], 0.1, [0]) },
    { id: "adj", title: `CPU速度補正(±${RUBBER.maxAdj}にクランプ、平滑化)`, role: "output", values: r.adj, reference: r.adj.map(() => 0), range: [-0.38, 0.38] },
  ], r.gap.map((g, t) => `時刻${t}: 差${round(g, 1)} → 目標補正${round(clamp(RUBBER.k * g, -RUBBER.maxAdj, RUBBER.maxAdj), 3)}を平滑化して${round(r.adj[t], 3)}、CPU速度${round(10 * (1 + r.adj[t]), 2)}`),
  `初期状態: プレイヤーが独走(速度12)し、CPU基準速度は10。差に比例する補正を±${RUBBER.maxAdj}でクランプし、緩やかに適用する`,
  `結論: 差の最大は${round(Math.max(...r.gap.map(Math.abs)), 1)}で、補正なしなら${round(Math.max(...noBand.gap.map(Math.abs)), 1)}まで開いた。ゴムひものように引き戻して接戦を保つ`);
}

// ===========================================================================
// Schönhage-Strassen: 桁を係数とみなしFFT畳み込み+繰り上げ
// ===========================================================================
export const SCHONHAGE = { a: "12345678", b: "87654321", base: 10, fftSize: 16 };
export function schonhageRun() {
  const { a, b, base, fftSize } = SCHONHAGE;
  const digitsA = [...a].reverse().map(Number);
  const digitsB = [...b].reverse().map(Number);
  const pad = (d: number[]) => Array.from({ length: fftSize }, (_, i) => ({ re: d[i] ?? 0, im: 0 }));
  const fa = fftPow2(pad(digitsA)); const fb = fftPow2(pad(digitsB));
  const prod = fa.map((v, k) => ({ re: v.re * fb[k].re - v.im * fb[k].im, im: v.re * fb[k].im + v.im * fb[k].re }));
  const conv = fftPow2(prod, true).map((c) => Math.round(c.re));
  const carried: number[] = []; let carry = 0;
  for (const c of conv) {
    const total = c + carry;
    carried.push(total % base);
    carry = Math.floor(total / base);
  }
  const product = [...carried].reverse().join("").replace(/^0+(?=\d)/, "");
  const aPadded = Array.from({ length: fftSize }, (_, i) => digitsA[i] ?? 0);
  const bPadded = Array.from({ length: fftSize }, (_, i) => digitsB[i] ?? 0);
  return { digitsA, digitsB, aPadded, bPadded, conv, carried, product };
}
function schonhageSteps(): SignalFrame[] {
  const r = schonhageRun();
  return frames([
    { id: "a", title: `A=${SCHONHAGE.a}の桁(下位から)`, role: "input", style: "stem", values: r.aPadded, range: [0, 10], xLabel: "桁位置" },
    { id: "conv", title: "FFT畳み込み係数(繰り上げ前)", role: "state", style: "stem", values: r.conv, range: [0, Math.max(...r.conv) * 1.1], xLabel: "桁位置" },
    { id: "digits", title: "繰り上げ後の桁(積の十進表記)", role: "output", style: "stem", values: r.carried, range: [0, 10], xLabel: "桁位置" },
  ], r.conv.map((c, k) => `桁${k}: 畳み込み係数${c} → 繰り上げ処理で桁${r.carried[k]}(下位から読む)`),
  `初期状態: ${SCHONHAGE.a}×${SCHONHAGE.b}の各桁を多項式係数とみなし、${SCHONHAGE.fftSize}点FFTで周波数領域へ移して要素ごとに掛け、逆FFTで畳み込みを得る`,
  `結論: 繰り上げ後の積は${r.product}。畳み込みをFFTに帰着させることで、巨大な整数でもほぼn log nで掛け算できる`);
}

// ===========================================================================
// シュレーダーリバーブ: 並列コム4本+直列オールパス2段
// ===========================================================================
export const SCHROEDER = { steps: 96, combDelays: [11, 13, 17, 19], combGain: 0.72, apDelays: [5, 3], apGain: 0.5 };
export function schroederRun() {
  const { steps, combDelays, combGain, apDelays, apGain } = SCHROEDER;
  const input = Array.from({ length: steps }, (_, n) =>
    n < 16 ? Math.sin((2 * Math.PI * n) / 8) * Math.exp(-n / 8) : 0);
  const combSum = new Array<number>(steps).fill(0);
  for (const d of combDelays) {
    const y = new Array<number>(steps).fill(0);
    for (let n = 0; n < steps; n++) {
      y[n] = input[n] + combGain * (n - d >= 0 ? y[n - d] : 0);
      combSum[n] += y[n] / combDelays.length;
    }
  }
  let signal = combSum;
  for (const d of apDelays) {
    const src = signal; const y = new Array<number>(steps).fill(0);
    for (let n = 0; n < steps; n++) {
      y[n] = -apGain * src[n] + (n - d >= 0 ? src[n - d] : 0) + apGain * (n - d >= 0 ? y[n - d] : 0);
    }
    signal = y;
  }
  const output = input.map((v, n) => 0.5 * v + 0.5 * signal[n]);
  return { input, combSum, wet: signal, output };
}
function schroederSteps(): SignalFrame[] {
  const r = schroederRun();
  const tail = rmsOf(r.output.slice(64));
  const range = rangeOf([...r.input, ...r.output, ...r.combSum], 0.1, [0]);
  return frames([
    { id: "in", title: "入力(短い音。16サンプルで止まる)", role: "input", values: r.input, range, xLabel: "サンプル n" },
    { id: "comb", title: `並列コム${SCHROEDER.combDelays.length}本の和(密な反射)`, role: "state", values: r.combSum, range, xLabel: "サンプル n" },
    { id: "out", title: "出力(直接音+オールパス2段後の残響)", role: "output", values: r.output, range, xLabel: "サンプル n" },
  ], r.input.map((v, n) => `サンプル${n}: 入力${round(v, 3)}、コム和${round(r.combSum[n], 3)} → 出力${round(r.output[n], 3)}${n >= 16 ? "(入力は止まっても反射が残る)" : ""}`),
  `初期状態: 遅延${SCHROEDER.combDelays.join("/")}のコムフィルタ(ゲイン${SCHROEDER.combGain})を並列にし、オールパス2段を直列にかける`,
  `結論: 入力停止後も残響が続き、末尾32サンプルのRMSは${round(tail, 4)}まで指数的に減衰。少数の遅延線だけで部屋の響きを近似できた`);
}

// ===========================================================================
// スライディングモード制御: 面s=v+λeへ引き戻す切替制御(境界層付き)
// ===========================================================================
export const SLIDING = { steps: 60, dt: 0.05, lambda: 2, k: 6, epsilon: 0.15, target: 1 };
export function slidingRun() {
  const { steps, dt, lambda, k, epsilon, target } = SLIDING;
  const pos: number[] = []; const surf: number[] = []; const u: number[] = []; const disturb: number[] = [];
  let x = 0; let v = 0;
  for (let t = 0; t < steps; t++) {
    const e = x - target;
    const s = v + lambda * e;
    const d = 1.2 * Math.sin(t * 0.35); // モデル外の外乱
    const uu = -lambda * v - k * Math.tanh(s / epsilon); // 等価制御+切替項(境界層)
    pos.push(x); surf.push(s); u.push(uu); disturb.push(d);
    v += (uu + d) * dt;
    x += v * dt;
  }
  return { pos, surf, u, disturb };
}
function slidingSteps(): SignalFrame[] {
  const r = slidingRun();
  return frames([
    { id: "pos", title: `位置(目標${SLIDING.target}、外乱あり)`, role: "output", values: r.pos, reference: r.pos.map(() => SLIDING.target), range: rangeOf(r.pos, 0.1, [0, SLIDING.target]) },
    { id: "s", title: `スライディング面 s=v+${SLIDING.lambda}e(0に張り付く)`, role: "state", values: r.surf, reference: r.surf.map(() => 0), range: rangeOf(r.surf, 0.1, [0]) },
    { id: "u", title: `操作量 u=−λv−${SLIDING.k}·tanh(s/${SLIDING.epsilon})`, role: "input", values: r.u, range: rangeOf(r.u, 0.1, [0]) },
    { id: "d", title: "外乱(モデルにない力)", role: "input", values: r.disturb, range: rangeOf(r.disturb, 0.1, [0]) },
  ], r.pos.map((x, t) => `時刻${t}: x=${round(x, 3)}、s=${round(r.surf[t], 3)} → u=${round(r.u[t], 3)}(外乱${round(r.disturb[t], 2)}を切替項が打ち消す)`),
  `初期状態: 面s=v+${SLIDING.lambda}(x−${SLIDING.target})=0を設計し、sの符号で強く引き戻す。signの代わりtanh(s/ε)でチャタリングを抑える`,
  `結論: 最終位置${round(r.pos[r.pos.length - 1], 3)}、|s|は最大${round(Math.max(...r.surf.map(Math.abs)), 2)}から${round(Math.abs(r.surf[r.surf.length - 1]), 3)}へ。外乱があっても面上を滑って目標へ収束した`);
}

// ===========================================================================
// サブバンド符号化: 4帯域に分割し、エネルギー比例でビット配分して量子化
// ===========================================================================
export const SUBBAND = { steps: 64, bands: 4, totalBits: 24 };
export function subbandRun() {
  const { steps, bands, totalBits } = SUBBAND;
  const input = Array.from({ length: steps }, (_, n) =>
    Math.sin((2 * Math.PI * 2 * n) / steps) + 0.7 * Math.sin((2 * Math.PI * 9 * n) / steps) + 0.25 * Math.sin((2 * Math.PI * 24 * n) / steps));
  const spec = fftPow2(input.map((v) => ({ re: v, im: 0 })));
  const bandSignals: number[][] = [];
  const bandWidth = steps / 2 / bands; // 正の周波数を4分割
  for (let b = 0; b < bands; b++) {
    const masked = spec.map((v, k) => {
      const freq = k <= steps / 2 ? k : steps - k;
      const inBand = freq >= b * bandWidth && (b === bands - 1 ? freq <= steps / 2 : freq < (b + 1) * bandWidth);
      return inBand ? v : { re: 0, im: 0 };
    });
    bandSignals.push(fftPow2(masked, true).map((c) => c.re));
  }
  const energies = bandSignals.map((s) => mean(s.map((v) => v * v)));
  const totalEnergy = energies.reduce((s, v) => s + v, 0);
  const bits = energies.map((e) => Math.max(1, Math.round((totalBits * e) / totalEnergy)));
  // 量子化: ビット数に応じた段数で各帯域信号を丸める
  const quantizedBands = bandSignals.map((s, b) => {
    const peak = Math.max(...s.map(Math.abs), 1e-9);
    const levels = 2 ** bits[b];
    const stepSize = (2 * peak) / levels;
    return s.map((v) => Math.round(v / stepSize) * stepSize);
  });
  const reconstructed = input.map((_, n) => quantizedBands.reduce((s, b) => s + b[n], 0));
  const exact = input.map((_, n) => bandSignals.reduce((s, b) => s + b[n], 0));
  return { input, bandSignals, energies, bits, reconstructed, exact };
}
function subbandSteps(): SignalFrame[] {
  const r = subbandRun();
  const err = rmsOf(r.reconstructed.map((v, n) => v - r.input[n]));
  const range = rangeOf([...r.input, ...r.reconstructed], 0.1, [0]);
  return frames([
    { id: "in", title: "入力(低・中・高の成分を含む)", role: "input", values: r.input, range, xLabel: "サンプル n" },
    { id: "energy", title: "帯域エネルギー(低→高の4帯域)", role: "state", style: "stem", range: [0, Math.max(...r.energies) * 1.15], snapshots: r.input.map(() => r.energies), xLabel: "帯域番号" },
    { id: "bits", title: `割り当てビット(合計${r.bits.reduce((s, v) => s + v, 0)})`, role: "state", style: "stem", range: [0, Math.max(...r.bits) * 1.15], snapshots: r.input.map(() => r.bits), xLabel: "帯域番号" },
    { id: "out", title: "量子化後の再構成(薄線=原信号)", role: "output", values: r.reconstructed, reference: r.input, range, xLabel: "サンプル n" },
  ], r.input.map((v, n) => `サンプル${n}: 入力${round(v, 3)} → 再構成${round(r.reconstructed[n], 3)}(帯域ビット[${r.bits.join(",")}]、エネルギー[${r.energies.map((e) => round(e, 3)).join(",")}])`),
  `初期状態: ${SUBBAND.steps}サンプルを周波数で${SUBBAND.bands}帯域に分割し、エネルギー比例で合計約${SUBBAND.totalBits}ビットを配って各帯域を量子化する`,
  `結論: 量子化前は帯域の和が原信号と一致(完全再構成)、量子化後のRMS誤差は${round(err, 4)}。聞こえにくい帯域を粗くするのが圧縮の要点`);
}

// ===========================================================================
// UKF: シグマ点を非線形関数へ直接通して平均・共分散を伝播
// ===========================================================================
export const UKF = { steps: 40, q: 0.01, r: 0.04, kappa: 1, seed: 5 };
/** 1次元のシグマ点(中心+左右)と重み。重み和=1、再構成した平均・分散が元に戻る。 */
export function sigmaPoints(meanValue: number, variance: number, kappa = UKF.kappa): { points: number[]; weights: number[] } {
  const spread = Math.sqrt((1 + kappa) * variance);
  return {
    points: [meanValue, meanValue + spread, meanValue - spread],
    weights: [kappa / (1 + kappa), 1 / (2 * (1 + kappa)), 1 / (2 * (1 + kappa))],
  };
}
export function ukfRun() {
  const { steps, q, r, kappa, seed } = UKF;
  const rng = makeRng(seed);
  const truth: number[] = []; const z: number[] = []; const est: number[] = [];
  const variance: number[] = []; const sigmaSnap: number[][] = [];
  const f = (x: number): number => x + 0.12 * Math.sin(x) + 0.05; // 非線形な状態遷移
  const h = (x: number): number => x + 0.1 * x * x; // 非線形な観測
  let trueX = 0.5; let m = 0; let p = 1;
  for (let k = 0; k < steps; k++) {
    trueX = f(trueX);
    const zk = h(trueX) + Math.sqrt(r) * gaussian(rng);
    // 予測: シグマ点をfへ通して平均・分散を再構成
    const sp = sigmaPoints(m, p, kappa);
    const propagated = sp.points.map(f);
    m = propagated.reduce((s, v, i) => s + sp.weights[i] * v, 0);
    p = propagated.reduce((s, v, i) => s + sp.weights[i] * (v - m) ** 2, 0) + q;
    // 更新: シグマ点をhへ通し、交差共分散からゲインを作る
    const sp2 = sigmaPoints(m, p, kappa);
    const observed = sp2.points.map(h);
    const zMean = observed.reduce((s, v, i) => s + sp2.weights[i] * v, 0);
    const zVar = observed.reduce((s, v, i) => s + sp2.weights[i] * (v - zMean) ** 2, 0) + r;
    const cross = sp2.points.reduce((s, v, i) => s + sp2.weights[i] * (v - m) * (observed[i] - zMean), 0);
    const gain = cross / zVar;
    m = m + gain * (zk - zMean);
    p = p - gain * gain * zVar;
    truth.push(trueX); z.push(zk); est.push(m); variance.push(p);
    sigmaSnap.push(sigmaPoints(m, Math.max(p, 1e-9), kappa).points);
  }
  return { truth, z, est, variance, sigmaSnap };
}
function ukfSteps(): SignalFrame[] {
  const r = ukfRun();
  const err = r.est.map((v, k) => Math.abs(v - r.truth[k]));
  const range = rangeOf([...r.truth, ...r.est, ...r.z], 0.1, [0]);
  return frames([
    { id: "z", title: "観測 z=h(x)+雑音(h(x)=x+0.1x²)", role: "input", values: r.z, range },
    { id: "est", title: "推定(薄線=真の状態)", role: "output", values: r.est, reference: r.truth, range },
    { id: "var", title: "推定の分散 P", role: "state", values: r.variance, range: rangeOf(r.variance, 0.1, [0]) },
    { id: "sigma", title: "シグマ点3個(中心と±√((1+κ)P))", role: "state", style: "stem", range, snapshots: r.sigmaSnap, xLabel: "シグマ点番号" },
  ], r.z.map((zk, k) => `時刻${k}: 観測${round(zk, 3)} → シグマ点を非線形関数へ通して推定${round(r.est[k], 3)}(真値${round(r.truth[k], 3)}、誤差${round(err[k], 3)})、P=${round(r.variance[k], 4)}`),
  `初期状態: 推定0・分散1から開始。ヤコビアンは使わず、平均±√((1+κ)P)のシグマ点3個を非線形な遷移・観測へ直接通す`,
  `結論: 最終誤差${round(err[err.length - 1], 3)}、分散は1→${round(r.variance[r.variance.length - 1], 4)}。線形化なしに平均・共分散を伝播できた`);
}

export const MORE_SIGNAL_1_VISUALIZERS: Record<string, () => SignalFrame[]> = {
  "ai-director-pacing": aiDirectorSteps,
  "bluestein-fft": bluesteinSteps,
  "discrete-wavelet-transform": dwtSteps,
  "dynamic-difficulty-adjustment": ddaSteps,
  "extended-kalman-filter": ekfSteps,
  "feedforward-control": feedforwardSteps,
  "formant-synthesis": formantSteps,
  "h-infinity-control": hinfSteps,
  "haas-effect-stereo-widening": haasSteps,
  "hilbert-transform": hilbertSteps,
  "lqr-control": lqrSteps,
  "model-predictive-control": mpcSteps,
  "phaser-effect": phaserSteps,
  "pitch-shifting-psola": psolaSteps,
  "poisson-process-spawn-pacing": poissonSteps,
  "psychoacoustic-masking-mp3-coding": maskingSteps,
  "rubber-band-ai": rubberSteps,
  "schonhage-strassen": schonhageSteps,
  "schroeder-reverb": schroederSteps,
  "sliding-mode-control": slidingSteps,
  "subband-coding": subbandSteps,
  "unscented-kalman-filter": ukfSteps,
};

export const MORE_SIGNAL_1_META: Record<string, SignalMeta> = {
  "ai-director-pacing": { chips: ["周期60", "基準テンション5", "固定シード"] },
  "bluestein-fft": { chips: ["長さ13(素数)", "畳み込み長32", "チャープZ"] },
  "discrete-wavelet-transform": { chips: ["32サンプル", "Haar", "2レベル"] },
  "dynamic-difficulty-adjustment": { chips: [`α=${DDA.alpha}`, `目標${DDA.target}`, `倍率${DDA.lo}〜${DDA.hi}`] },
  "extended-kalman-filter": { chips: ["距離・方位観測", "ヤコビアン", "固定シード"] },
  "feedforward-control": { chips: [`質量${FEEDFORWARD.mass}`, `摩擦${FEEDFORWARD.friction}`, "逆モデル+PD"] },
  "formant-synthesis": { chips: ["母音「あ」", "F1/F2/F3=700/1220/2600Hz", `ピッチ${FORMANT.pitch}Hz`] },
  "h-infinity-control": { chips: ["γ: 3→1.05", "リカッチ方程式", "最悪ケース保証"] },
  "haas-effect-stereo-widening": { chips: [`遅延${round((HAAS.delaySamples / HAAS.fs) * 1000, 1)}ms`, "右チャンネルのみ", "先行音効果"] },
  "hilbert-transform": { chips: ["64サンプル", "振幅変調", "解析信号"] },
  "lqr-control": { chips: ["二重積分器", `Q=diag(${LQR.qPos},${LQR.qVel})`, `R=${LQR.r}`] },
  "model-predictive-control": { chips: [`ホライズン${MPC.horizon}`, `|u|≤${MPC.uMax}`, "レシーディングホライズン"] },
  "phaser-effect": { chips: [`オールパス${PHASER.stages}段`, "LFO掃引", "ドライ+ウェット"] },
  "pitch-shifting-psola": { chips: [`周期${PSOLA.period}→${PSOLA.synthPeriod}`, "ハニング窓グレイン", "長さ保持"] },
  "poisson-process-spawn-pacing": { chips: [`λ=${POISSON.lambda}/秒`, "指数分布", "固定シード"] },
  "psychoacoustic-masking-mp3-coding": { chips: [`${MASKING.bins}ビン`, `総${MASKING.budget}ビット`, "マスカー2つ"] },
  "rubber-band-ai": { chips: [`補正±${RUBBER.maxAdj}`, "クランプ+平滑化", "レース想定"] },
  "schonhage-strassen": { chips: [`${SCHONHAGE.a}×${SCHONHAGE.b}`, `FFT${SCHONHAGE.fftSize}点`, "繰り上げ処理"] },
  "schroeder-reverb": { chips: ["コム4本並列", "オールパス2段直列", `ゲイン${SCHROEDER.combGain}`] },
  "sliding-mode-control": { chips: [`λ=${SLIDING.lambda}`, `K=${SLIDING.k}`, "境界層tanh"] },
  "subband-coding": { chips: [`${SUBBAND.bands}帯域`, `約${SUBBAND.totalBits}ビット`, "エネルギー比例配分"] },
  "unscented-kalman-filter": { chips: ["シグマ点3個", `κ=${UKF.kappa}`, "ヤコビアン不要"] },
};
