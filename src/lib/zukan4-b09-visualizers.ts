import {
  hannWindow, makeRng, panel, round, signalFrame,
  type SignalFrame, type SignalMeta, type SignalPanel,
} from "./signal-math.ts";
import { rangeOf, seriesFrames, type SeriesSpec } from "./series-frames.ts";

/**
 * zukan4 b09 バッチ(20件): 変換・フィルタバンク・スペクトル推定・音響特徴量。
 * 全て固定入力・固定シードで実際の計算を行う。y範囲は全フレーム固定。
 * 横軸の意味は各パネルの xLabel と開始フレームの説明文の両方に明記する。
 */

type Role = "input" | "state" | "output";
type Cpx = { re: number; im: number };

const frames = (series: SeriesSpec[], texts: string[], startText: string, endText: string): SignalFrame[] =>
  seriesFrames({ series, texts, startText, endText });

/** 全ステップで同じ全体像を見せるパネル(入力波形など)。 */
const snap = (
  id: string, title: string, role: Role, values: readonly number[],
  range: [number, number], steps: number, style: "line" | "stem", xLabel: string,
): SeriesSpec => ({
  id, title, role, style, range, xLabel,
  snapshots: Array.from({ length: steps }, () => [...values]),
});

/** ステップごとに全体が入れ替わるパネル(累積再構成・平均スペクトルなど)。 */
const snapSeq = (
  id: string, title: string, role: Role, snapshots: readonly (readonly number[])[],
  range: [number, number], style: "line" | "stem", xLabel: string,
): SeriesSpec => ({ id, title, role, style, range, xLabel, snapshots });

const prog = (
  id: string, title: string, role: Role, values: readonly number[],
  range: [number, number], style: "line" | "stem", xLabel: string,
  reference?: readonly number[],
): SeriesSpec => ({ id, title, role, style, range, xLabel, values, reference });

/**
 * 目視改善用パネル: 全点ハイライト(発光の密集)を避け、注目する1点だけに印を付ける。
 * パネル数を2〜3枚に絞り、冗長な系列は reference の重ね描きや説明文へ寄せる。
 */
type Mark = "comparing" | "pivot" | "swapping" | "settled";
const view = (
  id: string, title: string, values: readonly number[], range: [number, number],
  style: "line" | "stem", xLabel: string,
  mark?: { index: number; kind: Mark }, reference?: readonly number[],
): SignalPanel => panel(id, title, values, {
  range, style, xLabel, reference,
  highlight: mark ? { [mark.index]: mark.kind } : {},
});
/** count点目まで確定した系列(残りは未描画)。 */
const upto = (values: readonly number[], count: number): number[] =>
  values.map((v, i) => (i < count ? v : Number.NaN));

const mag = (c: Cpx): number => Math.hypot(c.re, c.im);
const dftOf = (x: readonly number[]): Cpx[] => {
  const n = x.length;
  return Array.from({ length: n }, (_, k) => {
    let re = 0; let im = 0;
    for (let t = 0; t < n; t++) {
      const a = (-2 * Math.PI * k * t) / n;
      re += x[t] * Math.cos(a); im += x[t] * Math.sin(a);
    }
    return { re, im };
  });
};
const argmax = (a: readonly number[]): number => a.indexOf(Math.max(...a));

// ===========================================================================
// DCT-II(正規直交): 係数を1つずつ確定し、累積再構成が入力へ近づく
// ===========================================================================
export const DCT_N = 16;
export const dctInput = (): number[] =>
  Array.from({ length: DCT_N }, (_, n) =>
    0.8 + Math.cos((Math.PI * 2 * (2 * n + 1)) / (2 * DCT_N)) +
    0.4 * Math.cos((Math.PI * 5 * (2 * n + 1)) / (2 * DCT_N)));
function dctSteps(): SignalFrame[] {
  const x = dctInput(); const n = DCT_N;
  const coeff = Array.from({ length: n }, (_, k) => {
    const scale = Math.sqrt((k === 0 ? 1 : 2) / n);
    let s = 0;
    for (let t = 0; t < n; t++) s += x[t] * Math.cos((Math.PI * k * (2 * t + 1)) / (2 * n));
    return scale * s;
  });
  const recons = coeff.map((_, upto) =>
    Array.from({ length: n }, (_, t) => {
      let s = 0;
      for (let k = 0; k <= upto; k++)
        s += Math.sqrt((k === 0 ? 1 : 2) / n) * coeff[k] * Math.cos((Math.PI * k * (2 * t + 1)) / (2 * n));
      return s;
    }));
  const range = rangeOf(x, 0.15, [0]);
  return frames([
    snap("x", "入力 x[n](直流0.8+余弦k=2+余弦k=5)", "input", x, range, n, "stem", "サンプル n"),
    prog("coeff", "DCT係数 X[k](正規直交化済み)", "output", coeff, rangeOf(coeff, 0.15, [0]), "stem", "係数番号 k"),
    snapSeq("recon", "係数0..kまでの累積再構成", "state", recons, range, "line", "サンプル n"),
  ], coeff.map((v, k) => {
    const err = Math.sqrt(recons[k].reduce((s, r, t) => s + (r - x[t]) ** 2, 0) / n);
    return `k=${k}: X[${k}]=${round(v, 3)}。ここまでの再構成RMS誤差は${round(err, 4)}${Math.abs(v) > 0.5 ? "(大きな係数=信号の主成分)" : "(ほぼ0=この周波数成分は無い)"}`;
  }),
  "初期状態: 上段・下段の横軸はサンプル番号n(0〜15)、中段の横軸は係数番号k(周波数の低さ順)。入力は直流0.8と余弦2成分の和で、係数が少数に集中するかを見る",
  `結論: 係数はX[0]=${round(coeff[0], 3)}、X[2]=${round(coeff[2], 3)}、X[5]=${round(coeff[5], 3)}の3つだけが非ゼロで、残り13個は0。全係数での再構成誤差は0、エネルギーも保存される`);
}

// ===========================================================================
// チャープZ変換: 単位円の弧の一部を細かく評価するズームDFT
// ===========================================================================
export const CHIRP_Z = { n: 32, m: 25, f0: 0.06, f1: 0.16, tone: 0.11 };
export const chirpZInput = (): number[] =>
  Array.from({ length: CHIRP_Z.n }, (_, t) =>
    Math.sin(2 * Math.PI * CHIRP_Z.tone * t) + 0.5 * Math.sin(2 * Math.PI * 0.19 * t));
function chirpZSteps(): SignalFrame[] {
  const x = chirpZInput(); const { m, f0, f1 } = CHIRP_Z;
  const freqs = Array.from({ length: m }, (_, k) => f0 + ((f1 - f0) * k) / (m - 1));
  const spectrum = freqs.map((f) => {
    let re = 0; let im = 0;
    x.forEach((v, t) => { const a = -2 * Math.PI * f * t; re += v * Math.cos(a); im += v * Math.sin(a); });
    return Math.hypot(re, im);
  });
  const peak = argmax(spectrum);
  return frames([
    snap("x", "入力 x[n](0.11と0.19 cycles/sampleの正弦波)", "input", x, rangeOf(x, 0.15, [0]), m, "stem", "サンプル n"),
    prog("freq", "評価周波数 f[k](0.06〜0.16を25点)", "state", freqs, [0.04, 0.18], "stem", "評価点 k"),
    prog("mag", "|X(f[k])|(弧の上だけを細かく評価)", "output", spectrum, [0, Math.max(...spectrum) * 1.15], "stem", "評価点 k"),
  ], freqs.map((f, k) => `k=${k}: f=${round(f, 4)} cycles/sampleで |X|=${round(spectrum[k], 3)}${k === peak ? "(ピーク=真の周波数0.11に最も近い評価点)" : ""}`),
  "初期状態: 上段の横軸はサンプル番号n(0〜31)、中段・下段の横軸は評価点k(0〜24)。通常DFTのビン間隔1/32=0.03125より細かく、0.06〜0.16の帯域だけを25点で評価する",
  `結論: ピークはk=${peak}(f=${round(freqs[peak], 4)})で|X|=${round(spectrum[peak], 3)}。帯域外の0.19の成分は評価せず、関心帯域だけを約7.5倍細かく見られた`);
}

// ===========================================================================
// スプリットラディックスFFT: 偶数ビンは基数2、奇数ビンは基数4型に分ける
// ===========================================================================
export const SPLIT_RADIX_N = 32;
export const splitRadixInput = (): number[] =>
  Array.from({ length: SPLIT_RADIX_N }, (_, t) =>
    Math.sin((2 * Math.PI * 3 * t) / SPLIT_RADIX_N) + 0.5 * Math.sin((2 * Math.PI * 7 * t) / SPLIT_RADIX_N));
function splitRadixFft(x: readonly Cpx[]): { spectrum: Cpx[]; mults: number } {
  const n = x.length;
  if (n === 1) return { spectrum: [...x], mults: 0 };
  if (n === 2)
    return { spectrum: [{ re: x[0].re + x[1].re, im: x[0].im + x[1].im }, { re: x[0].re - x[1].re, im: x[0].im - x[1].im }], mults: 0 };
  const q = n / 4;
  const even: Cpx[] = new Array<Cpx>(n / 2);
  const odd1: Cpx[] = []; const odd3: Cpx[] = [];
  let mults = 0;
  for (let i = 0; i < q; i++) {
    const a = x[i]; const b = x[i + q]; const c = x[i + 2 * q]; const d = x[i + 3 * q];
    even[i] = { re: a.re + c.re, im: a.im + c.im };
    even[i + q] = { re: b.re + d.re, im: b.im + d.im };
    const u = { re: a.re - c.re, im: a.im - c.im };
    const v = { re: b.re - d.re, im: b.im - d.im };
    // (u - jv) と (u + jv) に回転因子 W^i, W^3i を掛ける
    const p = { re: u.re + v.im, im: u.im - v.re };
    const s = { re: u.re - v.im, im: u.im + v.re };
    const ang = (-2 * Math.PI * i) / n;
    const w = { re: Math.cos(ang), im: Math.sin(ang) };
    const w3 = { re: Math.cos(3 * ang), im: Math.sin(3 * ang) };
    odd1.push({ re: p.re * w.re - p.im * w.im, im: p.re * w.im + p.im * w.re });
    odd3.push({ re: s.re * w3.re - s.im * w3.im, im: s.re * w3.im + s.im * w3.re });
    if (i > 0) mults += 2;
  }
  const e = splitRadixFft(even); const o1 = splitRadixFft(odd1); const o3 = splitRadixFft(odd3);
  const spectrum: Cpx[] = new Array<Cpx>(n);
  for (let k = 0; k < n / 2; k++) spectrum[2 * k] = e.spectrum[k];
  for (let k = 0; k < q; k++) { spectrum[4 * k + 1] = o1.spectrum[k]; spectrum[4 * k + 3] = o3.spectrum[k]; }
  return { spectrum, mults: mults + e.mults + o1.mults + o3.mults };
}
function splitRadixSteps(): SignalFrame[] {
  const x = splitRadixInput();
  const { spectrum, mults } = splitRadixFft(x.map((re) => ({ re, im: 0 })));
  const magnitude = spectrum.map(mag);
  const radix2Mults = 34; // 基数2も同じ数え方(±1,±jとの乗算を除く)で数えた N=32 の値
  const source = (k: number): string =>
    k % 2 === 0 ? "偶数ビン: 長さ16の部分DFTから" : k % 4 === 1 ? "k≡1 (mod 4): 長さ8の部分DFT+回転因子W^i" : "k≡3 (mod 4): 長さ8の部分DFT+回転因子W^3i";
  const magRange: [number, number] = [0, Math.max(...magnitude) * 1.15];
  const xPanel = (): SignalPanel =>
    view("x", "入力 x[n](3周期+7周期)", x, rangeOf(x, 0.15, [0]), "line", "サンプル n");
  return [
    signalFrame(
      "初期状態: 上段はサンプルn(0〜31)、下段は周波数ビンk(0〜31)。偶数ビンは基数2型、奇数ビンは基数4型に分けて計算する",
      xPanel(),
      view("mag", "|X[k]|", upto(magnitude, 0), magRange, "stem", "ビン k"),
    ),
    ...magnitude.map((v, k) => signalFrame(
      `k=${k}: |X[${k}]|=${round(v, 3)}。${source(k)}`,
      xPanel(),
      view("mag", "|X[k]|", upto(magnitude, k + 1), magRange, "stem", "ビン k",
        { index: k, kind: "swapping" }),
    )),
    signalFrame(
      `結論: ピークはk=3で${round(magnitude[3], 1)}、次点k=7で${round(magnitude[7], 1)}とDFTに一致。自明でない回転因子乗算は${mults}回で、同じ数え方の基数2の${radix2Mults}回より少ない`,
      xPanel(),
      view("mag", "|X[k]|", magnitude, magRange, "stem", "ビン k",
        { index: 3, kind: "settled" }),
    ),
  ];
}

// ===========================================================================
// 分数次フーリエ変換: 時間-周波数平面を45度回転した軸への射影
// ===========================================================================
export const FRFT = { n: 64, m: 48, alphaDeg: 45, center: 1.2 };
export const frftInput = (): { t: number[]; re: number[]; im: number[] } => {
  const t = Array.from({ length: FRFT.n }, (_, i) => -4 + (8 * i) / (FRFT.n - 1));
  return {
    t,
    re: t.map((v) => Math.exp((-v * v) / 2) * Math.cos(FRFT.center * v)),
    im: t.map((v) => Math.exp((-v * v) / 2) * Math.sin(FRFT.center * v)),
  };
};
function frftMagnitude(alphaDeg: number): { u: number[]; magnitude: number[] } {
  const { t, re, im } = frftInput();
  const alpha = (alphaDeg * Math.PI) / 180;
  const cot = 1 / Math.tan(alpha); const csc = 1 / Math.sin(alpha);
  const dt = t[1] - t[0];
  // 前因子 sqrt((1-j cotα)/(2π)) の絶対値は大きさにだけ効くので、位相は落としてよい
  const prefMag = Math.hypot(1, cot) ** 0.5 / Math.sqrt(2 * Math.PI);
  const u = Array.from({ length: FRFT.m }, (_, i) => -4 + (8 * i) / (FRFT.m - 1));
  const magnitude = u.map((uu) => {
    let sr = 0; let si = 0;
    for (let i = 0; i < t.length; i++) {
      const phase = ((uu * uu + t[i] * t[i]) * cot) / 2 - uu * t[i] * csc;
      const c = Math.cos(phase); const s = Math.sin(phase);
      sr += re[i] * c - im[i] * s; si += re[i] * s + im[i] * c;
    }
    return prefMag * Math.hypot(sr, si) * dt;
  });
  return { u, magnitude };
}
function frftSteps(): SignalFrame[] {
  const { re } = frftInput();
  const half = frftMagnitude(FRFT.alphaDeg);
  const full = frftMagnitude(90);
  const peakHalf = argmax(half.magnitude); const peakFull = argmax(full.magnitude);
  const range: [number, number] = [0, Math.max(...half.magnitude, ...full.magnitude) * 1.15];
  return frames([
    snap("x", "入力 Re x(t)(ガウス包絡×中心角周波数ω0=1.2の複素正弦波)", "input", re, [-1.15, 1.15], FRFT.m, "line", "時刻 t"),
    prog("half", "|F^0.5(u)|(45度回転した軸への射影)", "output", half.magnitude, range, "stem", "回転軸座標 u"),
    snap("full", "|F^1(u)|=通常のフーリエ変換(比較用)", "state", full.magnitude, range, FRFT.m, "stem", "周波数 u"),
  ], half.u.map((u, k) => `u=${round(u, 2)}: |F^0.5|=${round(half.magnitude[k], 3)}${k === peakHalf ? `(ピーク。1.2·sin45°=${round(1.2 * Math.SQRT1_2, 3)}付近)` : ""}`),
  "初期状態: 上段の横軸は時刻t(-4〜4)、中段の横軸は45度回転した軸の座標u(-4〜4)、下段の横軸は周波数u。次数0.5は時間と周波数の中間の見方になる",
  `結論: ピークはu=${round(half.u[peakHalf], 2)}(通常FTではu=${round(full.u[peakFull], 2)})。中心角周波数ω0=1.2が sin45° 倍の位置へ移り、エネルギーは保存される`);
}

// ===========================================================================
// 経験的モード分解(EMD): 包絡線の平均を引くふるい分けでIMFを取り出す
// ===========================================================================
export const EMD_N = 96;
export const emdInput = (): number[] =>
  Array.from({ length: EMD_N }, (_, i) =>
    0.6 * Math.sin((2 * Math.PI * 8 * i) / EMD_N) + Math.sin((2 * Math.PI * 1.5 * i) / EMD_N + 0.5));
function envelope(x: readonly number[], maxima: boolean): number[] {
  const idx = [0];
  for (let i = 1; i < x.length - 1; i++) {
    if (maxima ? x[i] >= x[i - 1] && x[i] > x[i + 1] : x[i] <= x[i - 1] && x[i] < x[i + 1]) idx.push(i);
  }
  idx.push(x.length - 1);
  return x.map((_, i) => {
    let j = 0;
    while (j < idx.length - 2 && idx[j + 1] < i) j++;
    const a = idx[j]; const b = idx[j + 1];
    return x[a] + ((x[b] - x[a]) * (i - a)) / Math.max(1, b - a);
  });
}
function emdSteps(): SignalFrame[] {
  const x = emdInput(); const iterations = 12;
  let h = [...x];
  const hs: number[][] = []; const means: number[][] = []; const residues: number[][] = [];
  const meanMax: number[] = [];
  for (let it = 0; it < iterations; it++) {
    const up = envelope(h, true); const lo = envelope(h, false);
    const mean = up.map((v, i) => (v + lo[i]) / 2);
    h = h.map((v, i) => v - mean[i]);
    hs.push([...h]); means.push(mean);
    residues.push(x.map((v, i) => v - h[i]));
    meanMax.push(Math.max(...mean.map(Math.abs)));
  }
  const range = rangeOf(x, 0.15, [0]);
  return frames([
    snap("x", "入力 x[n](速い成分8周期+遅い成分1.5周期)", "input", x, range, iterations, "line", "サンプル n"),
    snapSeq("imf", "ふるい分け中の h(→IMF1になる)", "output", hs, range, "line", "サンプル n"),
    snapSeq("mean", "上下包絡線の平均(これを引く)", "state", means, rangeOf(means.flat(), 0.2, [0]), "line", "サンプル n"),
    snapSeq("residue", "残差 x−h(遅い成分が残る)", "state", residues, range, "line", "サンプル n"),
  ], hs.map((_, it) => `反復${it + 1}: 包絡線平均の最大絶対値は${round(meanMax[it], 4)}。これを引いてhを上下対称に近づける`),
  "初期状態: 全パネルの横軸はサンプル番号n(0〜95)。基底を決めず、極大・極小を結ぶ包絡線の平均を繰り返し引いて、速い振動だけを取り出す",
  `結論: ${iterations}回のふるい分けで包絡線平均は最大${round(meanMax[iterations - 1], 4)}まで小さくなり、hは速い成分(振幅0.6・8周期)のIMF、残差は遅い成分になった`);
}

// ===========================================================================
// 連続ウェーブレット変換: Morletウェーブレットのスケールを変えて走査
// ===========================================================================
export const CWT = { n: 128, scales: [2, 3, 4, 6, 8, 12, 16, 24], omega0: 6 };
export const cwtInput = (): number[] =>
  Array.from({ length: CWT.n }, (_, i) =>
    i < 64 ? Math.sin((2 * Math.PI * i) / 16) : Math.sin((2 * Math.PI * (i - 64)) / 6));
function cwtSteps(): SignalFrame[] {
  const x = cwtInput(); const { scales, omega0 } = CWT;
  const scalograms = scales.map((a) => {
    const half = Math.ceil(4 * a);
    return x.map((_, b) => {
      let re = 0; let im = 0;
      for (let t = Math.max(0, b - half); t <= Math.min(x.length - 1, b + half); t++) {
        const s = (t - b) / a;
        const env = Math.exp((-s * s) / 2) / Math.sqrt(a);
        re += x[t] * env * Math.cos(omega0 * s);
        im -= x[t] * env * Math.sin(omega0 * s);
      }
      return Math.hypot(re, im);
    });
  });
  const energy = scalograms.map((row) => row.reduce((s, v) => s + v * v, 0));
  const period = (a: number): number => (4 * Math.PI * a) / (omega0 + Math.sqrt(2 + omega0 * omega0)); // Morlet(ω0=6)で約1.03a
  const range: [number, number] = [0, Math.max(...scalograms.flat()) * 1.1];
  return frames([
    snap("x", "入力 x[n](前半: 周期16、後半: 周期6)", "input", x, [-1.15, 1.15], scales.length, "line", "サンプル n"),
    snapSeq("w", "|W(a,b)|(いまのスケールaでの応答)", "output", scalograms, range, "line", "位置 b(サンプル)"),
    prog("energy", "スケールごとのエネルギー Σ_b|W|²", "state", energy, [0, Math.max(...energy) * 1.15], "stem", "スケール番号(小→大)"),
  ], scales.map((a, i) => {
    const row = scalograms[i];
    const peakB = argmax(row);
    return `スケールa=${a}(対応周期≈${round(period(a), 1)}サンプル): 応答のピークはb=${peakB}で${round(row[peakB], 2)}、エネルギー${round(energy[i], 1)}`;
  }),
  "初期状態: 上段の横軸はサンプル番号n、中段の横軸はウェーブレットを置く位置b(サンプル)、下段の横軸はスケール番号(左ほど小さい=高い周波数)。前半は周期16、後半は周期6の正弦波",
  `結論: 大きいスケール(a=16付近)は前半の周期16に、小さいスケール(a=6付近)は後半の周期6に強く応答し、周波数の時間変化が読み取れた`);
}

// ===========================================================================
// 定Q変換(CQT): 1オクターブ12分割、窓長が周波数に反比例する
// ===========================================================================
export const CQT = { fs: 2000, n: 256, fmin: 65.406, bins: 36, chord: [130.813, 164.814, 195.998] };
export const cqtInput = (): number[] =>
  Array.from({ length: CQT.n }, (_, t) =>
    CQT.chord.reduce((s, f) => s + Math.sin((2 * Math.PI * f * t) / CQT.fs), 0) / CQT.chord.length);
function cqtSteps(): SignalFrame[] {
  const x = cqtInput(); const { fs, fmin, bins } = CQT;
  const q = 1 / (2 ** (1 / 12) - 1);
  const freqs = Array.from({ length: bins }, (_, k) => fmin * 2 ** (k / 12));
  const magnitude = freqs.map((f) => {
    const len = Math.min(x.length, Math.max(8, Math.ceil((q * fs) / f)));
    const win = hannWindow(len);
    const start = Math.floor((x.length - len) / 2);
    let re = 0; let im = 0; let wSum = 0;
    for (let i = 0; i < len; i++) {
      const a = (-2 * Math.PI * f * (start + i)) / fs;
      re += x[start + i] * win[i] * Math.cos(a);
      im += x[start + i] * win[i] * Math.sin(a);
      wSum += win[i];
    }
    return (2 * Math.hypot(re, im)) / wSum;
  });
  const top = [...magnitude.keys()].sort((a, b) => magnitude[b] - magnitude[a]).slice(0, 3).sort((a, b) => a - b);
  return frames([
    snap("x", "入力 x[n](C3+E3+G3の和音、fs=2000Hz)", "input", x, rangeOf(x, 0.15, [0]), bins, "line", "サンプル n"),
    prog("freq", "ビン中心周波数 f[k](半音ごとに×2^(1/12))", "state", freqs, [0, Math.max(...freqs) * 1.1], "stem", "ビン k(半音単位)"),
    prog("mag", "|X[k]|(窓長∝1/f、低域側は信号長で切り詰め)", "output", magnitude, [0, Math.max(...magnitude) * 1.15], "stem", "ビン k(半音単位)"),
  ], freqs.map((f, k) => `k=${k}: f=${round(f, 1)}Hz、窓長${Math.min(x.length, Math.max(8, Math.ceil((q * fs) / f)))}サンプルで |X|=${round(magnitude[k], 3)}${top.includes(k) ? "(和音の構成音)" : ""}`),
  "初期状態: 上段の横軸はサンプル番号n(0〜255)、中段・下段の横軸はビンk(半音単位、0=C2)。周波数が低いほど長い窓を使い相対帯域幅Q≈16.8を狙うが、低域側13ビン(k≤12、必要窓長258〜515)は窓が信号長256で切り詰められQを維持できない",
  `結論: 大きいビンはk=${top.join(", ")}(${top.map((k) => `${round(freqs[k], 1)}Hz`).join(", ")})で、C3・E3・G3の構成音と一致した`);
}

// ===========================================================================
// メルスペクトログラム: STFTの振幅をメル尺度の三角フィルタで束ねる
// ===========================================================================
export const MEL = { fs: 4000, n: 512, frame: 128, hop: 64, bands: 16 };
export const melInput = (): number[] =>
  Array.from({ length: MEL.n }, (_, t) =>
    Math.sin((2 * Math.PI * (t < 256 ? 220 : 880) * t) / MEL.fs));
const hzToMel = (f: number): number => 2595 * Math.log10(1 + f / 700);
const melToHz = (m: number): number => 700 * (10 ** (m / 2595) - 1);
function melSteps(): SignalFrame[] {
  const x = melInput(); const { fs, frame, hop, bands } = MEL;
  const win = hannWindow(frame);
  const centers = Array.from({ length: bands }, (_, i) =>
    melToHz((hzToMel(fs / 2) * (i + 1)) / (bands + 1)));
  const edges = [0, ...centers, fs / 2];
  const frameCount = Math.floor((x.length - frame) / hop) + 1;
  const melFrames: number[][] = [];
  for (let fr = 0; fr < frameCount; fr++) {
    const seg = Array.from({ length: frame }, (_, i) => x[fr * hop + i] * win[i]);
    const spec = dftOf(seg).slice(0, frame / 2 + 1).map((c) => mag(c) ** 2);
    melFrames.push(centers.map((_, b) => {
      let s = 0;
      for (let k = 0; k < spec.length; k++) {
        const f = (k * fs) / frame;
        const w = f <= edges[b] || f >= edges[b + 2] ? 0
          : f < edges[b + 1] ? (f - edges[b]) / (edges[b + 1] - edges[b])
          : (edges[b + 2] - f) / (edges[b + 2] - edges[b + 1]);
        s += w * spec[k];
      }
      return Math.log10(s + 1e-9);
    }));
  }
  const peakBand = melFrames.map((row) => argmax(row));
  const range = rangeOf(melFrames.flat(), 0.1);
  // 入力は220→880Hzの境目(サンプル256)を含む128点だけ見せる(全512点は密集する)
  const excerpt = x.slice(192, 320);
  const xPanel = (fr: number): SignalPanel => view(
    "x", "入力(220→880Hzの境目)", excerpt, [-1.15, 1.15], "line", "サンプル192〜319",
    { index: Math.min(127, Math.max(0, fr * hop + 64 - 192)), kind: "comparing" });
  const melPanel = (fr: number, kind: Mark): SignalPanel => view(
    "mel", "メル帯域エネルギー log10", melFrames[fr], range, "stem", "帯域(低→高)",
    { index: peakBand[fr], kind });
  return [
    signalFrame(
      "初期状態: 上段は音高が切り替わる境目を含む入力128点、下段は16のメル帯域(左が低域)。低域ほど細かく、高域ほど粗く束ねる",
      xPanel(0), melPanel(0, "swapping")),
    ...melFrames.map((row, fr) => signalFrame(
      `フレーム${fr}(サンプル${fr * hop}〜): ピークは帯域${peakBand[fr]}(中心${round(centers[peakBand[fr]], 0)}Hz)、値${round(row[peakBand[fr]], 2)}`,
      xPanel(fr), melPanel(fr, "swapping"))),
    signalFrame(
      `結論: ピーク帯域は前半の${peakBand[0]}(中心${round(centers[peakBand[0]], 0)}Hz)から後半の${peakBand[frameCount - 1]}(中心${round(centers[peakBand[frameCount - 1]], 0)}Hz)へ移り、音高の変化を追えた`,
      xPanel(frameCount - 1), melPanel(frameCount - 1, "settled")),
  ];
}

// ===========================================================================
// ガンマトーンフィルタバンク: 聴覚フィルタを模した帯域分割
// ===========================================================================
export const GAMMATONE = { fs: 8000, n: 512, channels: 12, fLow: 200, fHigh: 4000, tone: 1000 };
export const gammatoneInput = (): number[] =>
  Array.from({ length: GAMMATONE.n }, (_, t) => Math.sin((2 * Math.PI * GAMMATONE.tone * t) / GAMMATONE.fs));
const erbRate = (f: number): number => 21.4 * Math.log10((4.37 * f) / 1000 + 1);
const erbRateInv = (e: number): number => ((10 ** (e / 21.4) - 1) * 1000) / 4.37;
function gammatoneSteps(): SignalFrame[] {
  const x = gammatoneInput(); const { fs, channels, fLow, fHigh } = GAMMATONE;
  const centers = Array.from({ length: channels }, (_, i) =>
    erbRateInv(erbRate(fLow) + ((erbRate(fHigh) - erbRate(fLow)) * i) / (channels - 1)));
  const tapLen = 256;
  const outputs = centers.map((fc) => {
    const erb = 24.7 * ((4.37 * fc) / 1000 + 1);
    const b = 1.019 * erb;
    const g = Array.from({ length: tapLen }, (_, t) => {
      const s = t / fs;
      return s ** 3 * Math.exp(-2 * Math.PI * b * s) * Math.cos(2 * Math.PI * fc * s);
    });
    const norm = Math.sqrt(g.reduce((s, v) => s + v * v, 0));
    const taps = g.map((v) => v / norm);
    return x.map((_, n) => {
      let s = 0;
      for (let k = 0; k < tapLen && k <= n; k++) s += taps[k] * x[n - k];
      return s;
    });
  });
  const rms = outputs.map((row) => {
    const tail = row.slice(256);
    return Math.sqrt(tail.reduce((s, v) => s + v * v, 0) / tail.length);
  });
  const peak = argmax(rms);
  // RMSの比は最大:最小で約3000倍あり、線形尺度では1本のスパイクにしか見えない。
  // 全チャンネルを最初から対数尺度(最大比dB+80。80=0dB、50=-30dB)で常時表示し、
  // どのフレームでも帯域選択の山の形が読めるようにする。○印は最大チャンネル。
  const dbOf = (i: number): number => 20 * Math.log10(rms[i] / rms[peak]);
  const rmsDb = rms.map((_, i) => 80 + dbOf(i));
  const rmsRange: [number, number] = [0, 88];
  const rmsRef = rmsDb.map((v, i) => (i === peak ? v : Number.NaN));
  // 出力波形は定常部の32点(1000Hzの4周期)を振幅1に正規化する。実振幅は
  // チャンネル間で3000倍違うため、大きさの比較は上段のRMSと説明文で行う。
  const outPanel = (i: number): SignalPanel => {
    const seg = outputs[i].slice(320, 352);
    const amp = Math.max(...seg.map(Math.abs));
    return view(
      "out", `チャンネル${i}の出力波形(振幅1に正規化)`, seg.map((v) => v / amp),
      [-1.15, 1.15], "line", "サンプル320〜351(1000Hzの4周期)");
  };
  const rmsPanel = (i: number, kind: Mark): SignalPanel => view(
    "rms", "チャンネル別RMS対数尺度[dB・最大比+80]", rmsDb, rmsRange, "stem",
    "チャンネル(低→高)", { index: i, kind }, rmsRef);
  // ピーク近傍から順に見る(途中のどの時点でも山の中心付近を確認済みにしておく)
  const order = centers.map((_, i) => i)
    .sort((a, b) => Math.abs(a - peak) - Math.abs(b - peak) || a - b);
  return [
    signalFrame(
      "初期状態: 上段は全12チャンネルの出力RMSを対数尺度(最大チャンネルが80=0dB、目盛り50が-30dB、○が最大)で表示し、下段は最大チャンネルの出力波形(振幅1に正規化)。中心周波数はERB尺度で等間隔で、1000Hzの音がどのチャンネルに集まるかをピーク近傍から順に見る",
      rmsPanel(peak, "comparing"), outPanel(peak)),
    ...order.map((i) => signalFrame(
      `チャンネル${i}: fc=${round(centers[i], 0)}Hz、ERB帯域幅${round(24.7 * ((4.37 * centers[i]) / 1000 + 1), 0)}Hz、出力RMS=${rms[i].toPrecision(3)}、最大比${round(dbOf(i), 1)}dB${i === peak ? "(1000Hzに最も近く最大)" : ""}。下段はこのチャンネルの波形を振幅1に拡大したもので、実振幅の大小は上段で比べる`,
      rmsPanel(i, "swapping"), outPanel(i))),
    signalFrame(
      `結論: RMS最大はチャンネル${peak}(fc=${round(centers[peak], 0)}Hz)で${rms[peak].toPrecision(3)}。隣のチャンネルは${round(dbOf(peak - 1), 1)}dBと${round(dbOf(peak + 1), 1)}dB、2つ隣は${round(dbOf(peak - 2), 1)}dBと${round(dbOf(peak + 2), 1)}dBまで下がり、1000Hzの音はピーク近傍のチャンネルに集中して現れた`,
      rmsPanel(peak, "settled"), outPanel(peak)),
  ];
}

// ===========================================================================
// A特性フィルタ: 人の聴感に合わせた周波数重み付け
// ===========================================================================
export const A_WEIGHT = { points: 33, fLow: 31.5, fHigh: 16000, levelDb: 80 };
export function aWeightDb(f: number): number {
  const ra = (12194 ** 2 * f ** 4) /
    ((f * f + 20.6 ** 2) * Math.sqrt((f * f + 107.7 ** 2) * (f * f + 737.9 ** 2)) * (f * f + 12194 ** 2));
  return 20 * Math.log10(ra) + 2.0;
}
function aWeightSteps(): SignalFrame[] {
  const { points, fLow, fHigh, levelDb } = A_WEIGHT;
  const freqs = Array.from({ length: points }, (_, i) => fLow * (fHigh / fLow) ** (i / (points - 1)));
  const response = freqs.map(aWeightDb);
  const weighted = response.map((v) => levelDb + v);
  return frames([
    prog("response", "A特性の応答 [dB](1000Hzで0dB)", "output", response, [-42, 4], "line", "周波数点(対数間隔)"),
    snap("flat", "入力スペクトル(全周波数80dBの平坦な音)", "input", freqs.map(() => levelDb), [36, 86], points, "line", "周波数点(対数間隔)"),
    prog("weighted", "重み付け後 [dB](聴感に近い分布)", "state", weighted, [36, 86], "line", "周波数点(対数間隔)"),
  ], freqs.map((f, i) => `f=${round(f, 0)}Hz: 応答${round(response[i], 2)}dB → 80dBの音は${round(weighted[i], 2)}dBとして数える`),
  "初期状態: 全パネルの横軸は周波数点(31.5Hz〜16kHzを対数間隔に33点)。低音と高音は同じ物理量でも小さく聞こえるため、重みを下げて数える",
  `結論: 応答は100Hz付近で約-19dB、1000Hzで0dB、4000Hz付近で約+1dB。平坦な80dBの音でも聴感上は中域が支配的になる`);
}

// ===========================================================================
// LUFSラウドネス測定: 絶対・相対ゲートで無音部を除いて積分する
// ===========================================================================
export const LUFS_BLOCKS_DB: number[] = [
  ...Array.from({ length: 8 }, () => -48),
  ...Array.from({ length: 24 }, (_, i) => -23 + 2 * Math.sin(i * 1.1)),
  ...Array.from({ length: 8 }, () => -35),
];
function lufsSteps(): SignalFrame[] {
  const loud = LUFS_BLOCKS_DB;
  const z = loud.map((l) => 10 ** ((l + 0.691) / 10));
  const integrate = (zs: readonly number[]): number =>
    -0.691 + 10 * Math.log10(zs.reduce((s, v) => s + v, 0) / zs.length);
  const ungated = integrate(z);
  const threshold = Math.max(-70, ungated - 10);
  const included = loud.map((l) => l > threshold);
  const gated = integrate(z.filter((_, i) => included[i]));
  const running = loud.map((_, i) => {
    const zs = z.slice(0, i + 1).filter((_, j) => included[j]);
    return zs.length > 0 ? integrate(zs) : Number.NaN;
  });
  const includedCount = included.filter(Boolean).length;
  // 閾値は別パネルにせず、ブロック列へ薄い横線(reference)として重ねる
  const thresholdLine = loud.map(() => threshold);
  const blocksPanel = (i: number): SignalPanel => view(
    "blocks", "ブロック別 [LUFS](横線=ゲート閾値)", upto(loud, i + 1), [-55, -15],
    "line", "ブロック(時間順)", { index: i, kind: "comparing" }, thresholdLine);
  const runningPanel = (i: number, kind: Mark): SignalPanel => view(
    "running", "積分値 [LUFS](通過分のみ)", upto(running, i + 1), [-30, -15],
    "line", "ブロック(時間順)",
    Number.isFinite(running[i]) ? { index: i, kind } : undefined);
  return [
    signalFrame(
      "初期状態: 上段は400ms窓ごとのラウドネスと相対ゲート閾値(全体-10LU)の横線、下段は閾値を超えたブロックだけの積分値。静かな冒頭と末尾を除く",
      view("blocks", "ブロック別 [LUFS](横線=ゲート閾値)", upto(loud, 0), [-55, -15],
        "line", "ブロック(時間順)", undefined, thresholdLine),
      view("running", "積分値 [LUFS](通過分のみ)", upto(running, 0), [-30, -15],
        "line", "ブロック(時間順)")),
    ...loud.map((l, i) => signalFrame(
      `ブロック${i}: ${round(l, 1)}LUFS ${included[i] ? "→ ゲート通過、積分に含める" : "→ 閾値以下、積分から除外"}`,
      blocksPanel(i), runningPanel(i, "swapping"))),
    signalFrame(
      `結論: ゲートなし${round(ungated, 2)}LUFSに対し、閾値${round(threshold, 2)}LUFSで${includedCount}/40ブロックを残した積分値は${round(gated, 2)}LUFS`,
      view("blocks", "ブロック別 [LUFS](横線=ゲート閾値)", loud, [-55, -15],
        "line", "ブロック(時間順)", undefined, thresholdLine),
      view("running", "積分値 [LUFS](通過分のみ)", running, [-30, -15],
        "line", "ブロック(時間順)", { index: loud.length - 1, kind: "settled" })),
  ];
}

// ===========================================================================
// ポリフェーズ間引き: FIRをM本の枝に分け、出力点だけ計算する
// ===========================================================================
export const POLYPHASE = { n: 64, taps: 32, factor: 4, cutoff: 0.125 };
export const polyphaseInput = (): number[] =>
  Array.from({ length: POLYPHASE.n }, (_, t) =>
    Math.sin((2 * Math.PI * 2 * t) / POLYPHASE.n) + 0.8 * Math.sin((2 * Math.PI * 20 * t) / POLYPHASE.n));
export function windowedSincLowpass(taps: number, cutoff: number): number[] {
  const mid = (taps - 1) / 2;
  const h = Array.from({ length: taps }, (_, i) => {
    const d = i - mid;
    const sinc = d === 0 ? 2 * cutoff : Math.sin(2 * Math.PI * cutoff * d) / (Math.PI * d);
    return sinc * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (taps - 1)));
  });
  const sum = h.reduce((s, v) => s + v, 0);
  return h.map((v) => v / sum);
}
function polyphaseSteps(): SignalFrame[] {
  const x = polyphaseInput(); const { taps, factor, cutoff } = POLYPHASE;
  const h = windowedSincLowpass(taps, cutoff);
  const outLen = Math.floor(x.length / factor);
  // 出力mは入力位置 factor*m + taps-1 を中心に、枝 p = (factor*m - k) mod factor ごとに分けて加算
  const branchSums: number[][] = [];
  const output: number[] = [];
  for (let m = 0; m < outLen; m++) {
    const center = factor * m + taps - 1;
    const branches = new Array<number>(factor).fill(0);
    for (let k = 0; k < taps; k++) {
      const idx = center - k;
      if (idx >= 0 && idx < x.length) branches[((idx % factor) + factor) % factor] += h[k] * x[idx];
    }
    branchSums.push(branches);
    output.push(branches.reduce((s, v) => s + v, 0));
  }
  const yRange = rangeOf(output, 0.2, [0]);
  const xPanel = (m: number): SignalPanel => view(
    "x", "入力 x[n](低周波+高周波)", x, rangeOf(x, 0.15, [0]), "line",
    "サンプル n(印=残す位置)", { index: factor * m, kind: "comparing" });
  return [
    signalFrame(
      "初期状態: 上段は入力64点(印が4点に1つの残す位置)、下段は間引き出力16点。FIR係数を4本の枝に分け、残す出力点だけを計算する",
      xPanel(0),
      view("y", "出力 y[m](4点に1点)", upto(output, 0), yRange, "stem", "出力 m")),
    ...output.map((v, m) => signalFrame(
      `m=${m}: 枝ごとの部分和[${branchSums[m].map((b) => round(b, 3)).join(", ")}]を足して y=${round(v, 3)}。捨てる3点は計算しない`,
      xPanel(m),
      view("y", "出力 y[m](4点に1点)", upto(output, m + 1), yRange, "stem", "出力 m",
        { index: m, kind: "swapping" }))),
    signalFrame(
      `結論: 出力16点は低周波成分だけが残り、折り返すはずの高周波成分はFIRで抑えられた。乗算は出力点あたり32回で、素朴な全点計算の1/4`,
      xPanel(outLen - 1),
      view("y", "出力 y[m](4点に1点)", output, yRange, "stem", "出力 m",
        { index: argmax(output), kind: "settled" })),
  ];
}

// ===========================================================================
// CICフィルタ: 積分器と櫛形フィルタだけで間引く(乗算なし)
// ===========================================================================
export const CIC = { n: 96, ratio: 8, stages: 3 };
export const cicInput = (): number[] =>
  Array.from({ length: CIC.n }, (_, t) => 1 + 0.5 * Math.sin((2 * Math.PI * 3 * t) / CIC.n));
function cicSteps(): SignalFrame[] {
  const x = cicInput(); const { ratio, stages } = CIC;
  // 積分器3段(入力レート)
  let stage = [...x];
  for (let s = 0; s < stages; s++) {
    let acc = 0;
    stage = stage.map((v) => (acc += v));
  }
  // 間引き(位置 ratio-1, 2ratio-1, ...)してから櫛形3段(出力レート)
  let decimated = stage.filter((_, i) => i % ratio === ratio - 1);
  for (let s = 0; s < stages; s++) {
    decimated = decimated.map((v, i) => v - (i > 0 ? decimated[i - 1] : 0));
  }
  const gain = ratio ** stages;
  const output = decimated.map((v) => v / gain);
  // 等価FIR: 長さratioの箱型をstages回畳み込んだ係数
  let equiv = [1];
  for (let s = 0; s < stages; s++) {
    const next = new Array<number>(equiv.length + ratio - 1).fill(0);
    equiv.forEach((v, i) => { for (let k = 0; k < ratio; k++) next[i + k] += v; });
    equiv = next;
  }
  return frames([
    snap("x", "入力 x[n](直流1+正弦波、96サンプル)", "input", x, rangeOf(x, 0.2, [0]), output.length, "line", "サンプル n"),
    snap("equiv", "等価FIR係数(箱型8点の3回畳み込み、和=512)", "state", equiv, [0, Math.max(...equiv) * 1.15], output.length, "stem", "タップ番号 k"),
    prog("y", "出力 y[m](8分の1に間引き、512で正規化)", "output", output, rangeOf(output, 0.2, [0]), "stem", "出力番号 m"),
  ], output.map((v, m) => `m=${m}: 積分器3段→8点に1点→櫛形3段で y=${round(v, 3)}(正規化前${round(decimated[m], 1)})`),
  "初期状態: 上段の横軸は入力サンプルn(0〜95)、中段の横軸は等価FIRのタップ番号k(0〜21)、下段の横軸は出力番号m(0〜11)。乗算を使わず加減算だけで間引く",
  `結論: 出力は直流1を中心に滑らかな波形となり、等価FIRの係数和は${equiv.reduce((s, v) => s + v, 0)}(=8³)。箱型の畳み込みと等しいことが分かる`);
}

// ===========================================================================
// 窓関数法FIR設計: 理想特性の逆変換に窓を掛けて有限長にする
// ===========================================================================
export const FIR_DESIGN = { taps: 31, fs: 8000, cutoffHz: 1000, points: 33 };
function firDesignSteps(): SignalFrame[] {
  const { taps, fs, cutoffHz, points } = FIR_DESIGN;
  const h = windowedSincLowpass(taps, cutoffHz / fs);
  const freqs = Array.from({ length: points }, (_, i) => (fs / 2) * (i / (points - 1)));
  const responseDb = freqs.map((f) => {
    let re = 0; let im = 0;
    h.forEach((v, k) => {
      const a = (-2 * Math.PI * f * k) / fs;
      re += v * Math.cos(a); im += v * Math.sin(a);
    });
    return Math.max(-80, 20 * Math.log10(Math.max(1e-6, Math.hypot(re, im))));
  });
  const ideal = freqs.map((f) => (f <= cutoffHz ? 0 : -60));
  const at = (f: number): number => responseDb[Math.round((f / (fs / 2)) * (points - 1))];
  return frames([
    snap("h", "FIR係数 h[k](31タップ、ハミング窓)", "state", h, rangeOf(h, 0.2, [0]), points, "stem", "タップ番号 k"),
    snap("ideal", "理想特性(1000Hz以下0dB、以上は遮断)", "input", ideal, [-85, 5], points, "line", "周波数点(0〜4000Hz)"),
    prog("response", "実現した周波数応答 [dB](下限-80dB)", "output", responseDb, [-85, 5], "line", "周波数点(0〜4000Hz)"),
  ], freqs.map((f, i) => `f=${round(f, 0)}Hz: 応答${round(responseDb[i], 2)}dB${f === cutoffHz ? "(遮断周波数では約-6dB)" : ""}`),
  "初期状態: 上段の横軸はタップ番号k(0〜30)、中段・下段の横軸は周波数点(0〜4000Hzを33点)。無限に続くsincを31タップで切り、窓で端をなだらかにする",
  `結論: 500Hzで${round(at(500), 2)}dB、2000Hzで${round(at(2000), 1)}dB。遷移帯域と引き換えに、阻止域は約-50dB台まで抑えられた`);
}

// ===========================================================================
// カイザー窓: βで主ローブ幅とサイドローブのトレードオフを調整
// ===========================================================================
export const KAISER = { n: 64, beta: 8.6, betaAlt: 4.0 };
export function besselI0(x: number): number {
  let sum = 1; let term = 1;
  for (let k = 1; k < 60; k++) {
    term *= (x / (2 * k)) ** 2;
    sum += term;
    if (term < 1e-15 * sum) break;
  }
  return sum;
}
export function kaiserWindow(n: number, beta: number): number[] {
  const denom = besselI0(beta);
  return Array.from({ length: n }, (_, i) => {
    const r = (2 * i) / (n - 1) - 1;
    return besselI0(beta * Math.sqrt(Math.max(0, 1 - r * r))) / denom;
  });
}
function kaiserSteps(): SignalFrame[] {
  const { n, beta, betaAlt } = KAISER;
  const w = kaiserWindow(n, beta);
  const wAlt = kaiserWindow(n, betaAlt);
  const padded = [...w, ...new Array<number>(192).fill(0)];
  const spectrumDb = dftOf(padded).slice(0, 65).map((c) => Math.max(-100, 20 * Math.log10(Math.max(1e-9, mag(c) / (n / 2)))));
  const sidelobe = Math.max(...spectrumDb.slice(12)) - Math.max(...spectrumDb); // ピーク基準の相対値
  return frames([
    prog("w", `カイザー窓 w[n](β=${beta})`, "output", w, [0, 1.1], "line", "サンプル n"),
    snap("wAlt", `比較: β=${betaAlt}の窓(端が太い)`, "state", wAlt, [0, 1.1], n, "line", "サンプル n"),
    snap("spectrum", "窓のスペクトル [dB](256点ゼロ埋め、下限-100dB)", "state", spectrumDb, [-105, 5], n, "line", "周波数ビン k"),
  ], w.map((v, i) => `n=${i}: w=${round(v, 4)}${i === 0 ? `(端の値=1/I0(β)=${round(1 / besselI0(beta), 4)})` : ""}`),
  "初期状態: 上2段の横軸はサンプル番号n(0〜63)、下段の横軸は周波数ビンk(0〜64)。βを大きくすると端が細くなり、サイドローブが下がる代わりに主ローブが広がる",
  `結論: β=${beta}では端の値${round(w[0], 4)}、中心1.0、主ローブ外(k≥12)の最大値はピーク比${round(sidelobe, 1)}dB。β=${betaAlt}より漏れを強く抑えられる`);
}

// ===========================================================================
// ウェルチ法: 区間ごとのピリオドグラムを平均して分散を下げる
// ===========================================================================
export const WELCH = { n: 512, segment: 64, hop: 32, seed: 5, toneBin: 8 };
export const welchInput = (): number[] => {
  const rng = makeRng(WELCH.seed);
  return Array.from({ length: WELCH.n }, (_, t) =>
    Math.sin((2 * Math.PI * WELCH.toneBin * t) / WELCH.segment) +
    0.7 * (rng() * 2 - 1));
};
function welchSteps(): SignalFrame[] {
  const x = welchInput(); const { segment, hop } = WELCH;
  const win = hannWindow(segment);
  const winPower = win.reduce((s, v) => s + v * v, 0);
  const segments = Math.floor((x.length - segment) / hop) + 1;
  const periodograms: number[][] = [];
  for (let s = 0; s < segments; s++) {
    const seg = Array.from({ length: segment }, (_, i) => x[s * hop + i] * win[i]);
    periodograms.push(dftOf(seg).slice(0, segment / 2 + 1).map((c) => mag(c) ** 2 / winPower));
  }
  const cumulative = periodograms.map((_, s) =>
    periodograms[0].map((__, k) =>
      periodograms.slice(0, s + 1).reduce((sum, p) => sum + p[k], 0) / (s + 1)));
  const finalAvg = cumulative[segments - 1];
  const range: [number, number] = [0, Math.max(...periodograms.flat()) * 1.1];
  // 入力は先頭128点だけ。いまの区間は平均へ○印(reference)で重ね、対応を1枚で見せる
  const xPanel = (): SignalPanel => view(
    "x", "入力(周期8の正弦波+雑音)", x.slice(0, 128), rangeOf(x, 0.15, [0]),
    "line", "サンプル0〜127");
  const avgPanel = (s: number, kind: Mark): SignalPanel => view(
    "average", "平均スペクトル(○=いまの区間)", cumulative[s], range, "stem",
    "ビン k", { index: argmax(cumulative[s]), kind }, periodograms[s]);
  return [
    signalFrame(
      "初期状態: 上段は入力の先頭128点、下段は区間ピリオドグラムの平均(棒)と、いまの区間そのもの(○印)。64点区間を32ずつずらして15区間平均する",
      xPanel(), avgPanel(0, "swapping")),
    ...periodograms.map((p, s) => signalFrame(
      `区間${s}: ピークはビン${argmax(p)}で${round(Math.max(...p), 2)}。${s + 1}区間の平均ではビン${argmax(cumulative[s])}が${round(Math.max(...cumulative[s]), 2)}`,
      xPanel(), avgPanel(s, "swapping"))),
    signalFrame(
      `結論: 平均後のピークはビン${argmax(finalAvg)}(=周期8の正弦波)で${round(Math.max(...finalAvg), 2)}。単区間のばらつきが平均で均され、雑音の床が滑らかになった`,
      xPanel(), avgPanel(segments - 1, "settled")),
  ];
}

// ===========================================================================
// バーグ法: 前向き・後向き予測誤差の両方から反射係数を決めるAR推定
// ===========================================================================
export const BURG = { n: 256, order: 10, seed: 3 };
export const burgInput = (): number[] => {
  const rng = makeRng(BURG.seed);
  const x: number[] = [];
  let y1 = 0; let y2 = 0;
  for (let i = 0; i < BURG.n; i++) {
    const noise = Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
    const y = 1.2 * y1 - 0.6 * y2 + 0.5 * noise;
    x.push(y); y2 = y1; y1 = y;
  }
  return x;
};
function burgSteps(): SignalFrame[] {
  const x = burgInput(); const { order } = BURG;
  let ef = [...x]; let eb = [...x];
  let a = [1];
  let error = x.reduce((s, v) => s + v * v, 0) / x.length;
  const reflections: number[] = []; const errors: number[] = []; const spectra: number[][] = [];
  for (let m = 1; m <= order; m++) {
    let num = 0; let den = 0;
    for (let i = m; i < x.length; i++) {
      num += -2 * ef[i] * eb[i - 1];
      den += ef[i] ** 2 + eb[i - 1] ** 2;
    }
    const k = num / den;
    reflections.push(k);
    const next = [...a, 0];
    for (let i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
    next[m] = k;
    a = next;
    const efNext = [...ef]; const ebNext = [...eb];
    for (let i = m; i < x.length; i++) {
      efNext[i] = ef[i] + k * eb[i - 1];
      ebNext[i] = eb[i - 1] + k * ef[i];
    }
    ef = efNext; eb = ebNext;
    error *= 1 - k * k;
    errors.push(error);
    spectra.push(Array.from({ length: 65 }, (_, bin) => {
      const w = (Math.PI * bin) / 64;
      let re = 0; let im = 0;
      a.forEach((coef, i) => { re += coef * Math.cos(w * i); im -= coef * Math.sin(w * i); });
      return error / Math.max(1e-12, re * re + im * im);
    }));
  }
  const finalSpec = spectra[order - 1];
  return frames([
    snap("x", "入力 x[n](共振するAR(2)過程+雑音)", "input", x, rangeOf(x, 0.15, [0]), order, "line", "サンプル n"),
    snapSeq("spectrum", "ARスペクトル σ²/|A(e^{jω})|²(いまの次数)", "output", spectra, [0, Math.max(...spectra.flat()) * 1.1], "line", "周波数ビン(0〜π)"),
    prog("reflection", "反射係数 k_m(|k|<1で安定)", "state", reflections, [-1, 1], "stem", "次数 m"),
    prog("error", "予測誤差分散 σ²", "state", errors, [0, Math.max(...errors) * 1.2], "stem", "次数 m"),
  ], reflections.map((k, i) =>
    `次数${i + 1}: 反射係数k=${round(k, 3)}、予測誤差分散は${round(errors[i], 3)}に減少`),
  "初期状態: 上段の横軸はサンプル番号n、中段の横軸は周波数ビン(0〜πを65点)、下2段の横軸はAR次数m(1〜10)。自己相関を経由せず、予測誤差から直接係数を決める",
  `結論: 次数${order}で誤差分散は${round(errors[order - 1], 3)}、スペクトルのピークはビン${argmax(finalSpec)}付近。反射係数は全て|k|<1で安定性が保たれた`);
}

// ===========================================================================
// レビンソン・ダービン法: テプリッツ方程式を次数を上げながら解く
// ===========================================================================
export const LEVINSON = { n: 256, order: 10, seed: 3 };
export const levinsonInput = (): number[] => burgInput();
function levinsonSteps(): SignalFrame[] {
  const x = levinsonInput(); const { order } = LEVINSON;
  const r = Array.from({ length: order + 1 }, (_, lag) => {
    let s = 0;
    for (let i = lag; i < x.length; i++) s += x[i] * x[i - lag];
    return s / x.length;
  });
  let a = [1];
  let error = r[0];
  const reflections: number[] = []; const errors: number[] = []; const coeffSeq: number[][] = [];
  for (let m = 1; m <= order; m++) {
    let acc = r[m];
    for (let i = 1; i < m; i++) acc += a[i] * r[m - i];
    const k = -acc / error;
    reflections.push(k);
    const next = [...a, 0];
    for (let i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
    next[m] = k;
    a = next;
    error *= 1 - k * k;
    errors.push(error);
    coeffSeq.push([...a, ...new Array<number>(order + 1 - a.length).fill(0)]);
  }
  // 入力波形パネルは廃止し、次数mでそろう3系列(係数・反射係数・誤差)だけを残す
  const coeffRange = rangeOf(coeffSeq.flat(), 0.1, [0]);
  const errRange: [number, number] = [0, Math.max(...errors) * 1.15];
  const panels = (i: number, kind: Mark): SignalPanel[] => [
    view("coeff", "AR係数 a[i]", coeffSeq[i], coeffRange, "stem", "係数 i",
      { index: i + 1, kind }),
    view("reflection", "反射係数 k_m", upto(reflections, i + 1), [-1, 1], "stem",
      "次数 m", { index: i, kind: "pivot" }),
    view("error", "誤差分散 E_m", upto(errors, i + 1), errRange, "stem",
      "次数 m", { index: i, kind: "pivot" }),
  ];
  return [
    signalFrame(
      "初期状態: 上段はAR係数a[0..10]、中段・下段は次数mごとの反射係数と誤差分散。自己相関のテプリッツ行列を、次数を1つずつ上げながら解く",
      ...panels(0, "swapping")),
    ...reflections.map((k, i) => signalFrame(
      `次数${i + 1}: k=${round(k, 3)}、誤差分散E=${round(errors[i], 3)}。前次数の解を再利用してO(p²)で進む`,
      ...panels(i, "swapping"))),
    signalFrame(
      `結論: 次数${order}の係数は[${a.map((v) => round(v, 2)).join(", ")}]、誤差分散${round(errors[order - 1], 3)}。真のAR係数[1, -1.2, 0.6]に近い形が得られた`,
      view("coeff", "AR係数 a[i]", coeffSeq[order - 1], coeffRange, "stem", "係数 i",
        { index: 1, kind: "settled" }),
      view("reflection", "反射係数 k_m", reflections, [-1, 1], "stem", "次数 m"),
      view("error", "誤差分散 E_m", errors, errRange, "stem", "次数 m",
        { index: order - 1, kind: "settled" })),
  ];
}

// ===========================================================================
// クロマ特徴量: スペクトルを12の音名クラスへ折り畳む
// ===========================================================================
export const CHROMA = { fs: 8000, n: 1024, chord: [261.626, 329.628, 391.995] };
export const chromaInput = (): number[] =>
  Array.from({ length: CHROMA.n }, (_, t) =>
    CHROMA.chord.reduce((s, f) =>
      s + Math.sin((2 * Math.PI * f * t) / CHROMA.fs) +
      0.4 * Math.sin((4 * Math.PI * f * t) / CHROMA.fs), 0));
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function chromaSteps(): SignalFrame[] {
  const x = chromaInput(); const { fs, n } = CHROMA;
  const win = hannWindow(n);
  const spectrum = dftOf(x.map((v, i) => v * win[i]))
    .slice(0, n / 2 + 1).map(mag);
  const chroma = new Array<number>(12).fill(0);
  spectrum.forEach((v, k) => {
    const f = (k * fs) / n;
    if (f < 50) return;
    const midi = Math.round(69 + 12 * Math.log2(f / 440));
    chroma[((midi % 12) + 12) % 12] += v;
  });
  const sum = chroma.reduce((s, v) => s + v, 0);
  const normalized = chroma.map((v) => v / sum);
  const top = [...normalized.keys()].sort((a, b) => normalized[b] - normalized[a]).slice(0, 3).sort((a, b) => a - b);
  const displaySpec = spectrum.slice(0, 257);
  return frames([
    snap("spectrum", "振幅スペクトル(0〜2000Hz、C4+E4+G4+倍音)", "input", displaySpec, [0, Math.max(...displaySpec) * 1.1], 12, "stem", "周波数ビン k"),
    prog("chroma", "クロマ(12音名クラス、和=1に正規化)", "output", normalized, [0, Math.max(...normalized) * 1.15], "stem", "音名クラス(0=C)"),
  ], normalized.map((v, i) =>
    `${NOTE_NAMES[i]}: ${round(v, 3)}${top.includes(i) ? "(和音の構成音)" : ""}`),
  "初期状態: 上段の横軸は周波数ビンk(0〜256で0〜2000Hz)、下段の横軸は音名クラス(0=C、1=C#、…、11=B)。オクターブ違いの音を同じクラスへ足し合わせる",
  `結論: 大きいクラスは${top.map((i) => NOTE_NAMES[i]).join("・")}で、Cメジャーコードの構成音と一致。オクターブに依らない和音の指紋が得られた`);
}

// ===========================================================================
// オンセット検出(スペクトラルフラックス): 増えた周波数成分だけを数える
// ===========================================================================
export const ONSET = { fs: 8000, n: 2048, frame: 256, hop: 128, notes: [512, 1024, 1536], freqs: [440, 554.365, 659.255] };
export const onsetInput = (): number[] =>
  Array.from({ length: ONSET.n }, (_, t) => {
    let s = 0;
    ONSET.notes.forEach((start, i) => {
      if (t >= start) s += Math.exp(-(t - start) / 300) * Math.sin((2 * Math.PI * ONSET.freqs[i] * (t - start)) / ONSET.fs);
    });
    return s;
  });
function onsetSteps(): SignalFrame[] {
  const x = onsetInput(); const { frame, hop } = ONSET;
  const win = hannWindow(frame);
  const frameCount = Math.floor((x.length - frame) / hop) + 1;
  const mags: number[][] = [];
  for (let fr = 0; fr < frameCount; fr++) {
    const seg = Array.from({ length: frame }, (_, i) => x[fr * hop + i] * win[i]);
    mags.push(dftOf(seg).slice(0, frame / 2 + 1).map(mag));
  }
  const flux = mags.map((row, fr) => {
    if (fr === 0) return 0;
    let s = 0;
    row.forEach((v, k) => { s += Math.max(0, v - mags[fr - 1][k]); });
    return s;
  });
  const maxFlux = Math.max(...flux);
  const normalized = flux.map((v) => v / maxFlux);
  const threshold = normalized.map((_, fr) => {
    const around = normalized.slice(Math.max(0, fr - 2), Math.min(frameCount, fr + 3));
    return (around.reduce((s, v) => s + v, 0) / around.length) * 1.4 + 0.08;
  });
  const detected = normalized.map((v, fr) =>
    v > threshold[fr] && (fr === 0 || v >= normalized[fr - 1]) &&
    (fr === frameCount - 1 || v >= normalized[fr + 1]) ? 1 : 0);
  const detectedFrames = detected.flatMap((v, fr) => (v === 1 ? [fr] : []));
  const displayX = x.filter((_, i) => i % 8 === 0);
  return frames([
    snap("x", "入力 x[n](3つの音が順に鳴る、8点に1点表示)", "input", displayX, rangeOf(x, 0.15, [0]), frameCount, "line", "サンプル n/8"),
    prog("flux", "スペクトラルフラックス(正規化)", "output", normalized, [0, 1.1], "stem", "フレーム番号"),
    prog("threshold", "適応閾値(近傍平均×1.4+0.08)", "state", threshold, [0, 1.1], "stem", "フレーム番号"),
    prog("detected", "検出したオンセット(1=検出)", "state", detected, [0, 1.2], "stem", "フレーム番号"),
  ], normalized.map((v, fr) =>
    `フレーム${fr}(サンプル${fr * hop}〜): フラックス${round(v, 3)}、閾値${round(threshold[fr], 3)}${detected[fr] === 1 ? " → オンセット検出" : ""}`),
  "初期状態: 上段の横軸はサンプル番号nを8で割った位置、下3段の横軸はフレーム番号(256サンプル窓を128ずつずらす)。前フレームより増えた周波数成分だけを合計する",
  `結論: オンセットはフレーム${detectedFrames.join(", ")}で検出され、真の発音位置512・1024・1536サンプルを含む窓のフレームに対応した`);
}

export const ZUKAN4_B09_VISUALIZERS: Record<string, () => SignalFrame[]> = {
  "discrete-cosine-transform": dctSteps,
  "chirp-z-transform": chirpZSteps,
  "split-radix-fft": splitRadixSteps,
  "fractional-fourier-transform": frftSteps,
  "empirical-mode-decomposition": emdSteps,
  "continuous-wavelet-transform": cwtSteps,
  "constant-q-transform": cqtSteps,
  "mel-spectrogram": melSteps,
  "gammatone-filterbank": gammatoneSteps,
  "a-weighting-filter": aWeightSteps,
  "loudness-lufs-measurement": lufsSteps,
  "polyphase-filter-decimation": polyphaseSteps,
  "cic-filter": cicSteps,
  "fir-window-design": firDesignSteps,
  "kaiser-window": kaiserSteps,
  "welch-periodogram-method": welchSteps,
  "burg-spectral-estimation": burgSteps,
  "levinson-durbin-algorithm": levinsonSteps,
  "chroma-feature-extraction": chromaSteps,
  "onset-detection-spectral-flux": onsetSteps,
};

export const ZUKAN4_B09_META: Record<string, SignalMeta> = {
  "discrete-cosine-transform": { chips: ["16サンプル", "DCT-II正規直交", "累積再構成"] },
  "chirp-z-transform": { chips: ["32サンプル", "0.06〜0.16を25点", "ズームDFT"] },
  "split-radix-fft": { chips: ["32点", "偶数=基数2/奇数=基数4型", "乗算26回"] },
  "fractional-fourier-transform": { chips: ["次数0.5", "45度回転", "ガウス波束"] },
  "empirical-mode-decomposition": { chips: ["96サンプル", "ふるい分け12回", "線形包絡線"] },
  "continuous-wavelet-transform": { chips: ["Morlet ω0=6", "スケール8種", "周期16→6"] },
  "constant-q-transform": { chips: ["半音36ビン", "Q≈16.8", "C3+E3+G3"] },
  "mel-spectrogram": { chips: ["fs=4000Hz", "16帯域", "220→880Hz"] },
  "gammatone-filterbank": { chips: ["12チャンネル", "ERB等間隔", "1000Hz入力"] },
  "a-weighting-filter": { chips: ["31.5Hz〜16kHz", "1000Hzで0dB", "対数33点"] },
  "loudness-lufs-measurement": { chips: ["40ブロック", "相対ゲート-10LU", "BS.1770方式"] },
  "polyphase-filter-decimation": { chips: ["64→16サンプル", "FIR32タップ", "4枝"] },
  "cic-filter": { chips: ["R=8", "3段", "乗算なし"] },
  "fir-window-design": { chips: ["31タップ", "遮断1000Hz", "ハミング窓"] },
  "kaiser-window": { chips: ["64サンプル", "β=8.6", "I0級数"] },
  "welch-periodogram-method": { chips: ["512サンプル", "64サンプル×15区間", "50%重なり"] },
  "burg-spectral-estimation": { chips: ["次数10", "AR(2)過程", "前後予測誤差"] },
  "levinson-durbin-algorithm": { chips: ["次数10", "テプリッツ方程式", "O(p²)"] },
  "chroma-feature-extraction": { chips: ["12音名クラス", "C4+E4+G4", "和=1正規化"] },
  "onset-detection-spectral-flux": { chips: ["15フレーム", "半波整流フラックス", "適応閾値"] },
};
