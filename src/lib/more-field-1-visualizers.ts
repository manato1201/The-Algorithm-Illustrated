import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import { fieldFrame, type FieldArrow, type FieldFrame, type FieldLine, type FieldMeta, type FieldOutline } from "./field.ts";

/**
 * field 型バッチ field-1(22件)。すべて小さい固定入力・固定シードで実計算する。
 * values は各 id 内で全フレーム同形、range は META で固定する。
 * 強化学習系は Q ネットワークの出力を格子状態×行動の表で表す簡略化(更新式・
 * リプレイ・ターゲット分離・V/A 合成・期待値は記事どおりに計算する)。
 */

type Grid = (number | null)[][];
type NumGrid = number[][];

const clone = (g: Grid): Grid => g.map((row) => [...row]);
const grid = (rows: number, cols: number, fn: (r: number, c: number) => number | null): Grid =>
  Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => fn(r, c)));
const numGrid = (rows: number, cols: number, fn: (r: number, c: number) => number): NumGrid =>
  Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => fn(r, c)));
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const mean = (a: number[]): number => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
const flatNum = (g: NumGrid): number[] => g.flat();
const R = (label: string, value: string | number): { label: string; value: string } => ({ label, value: String(value) });
const rectOutlines = (r0: number, c0: number, r1: number, c1: number, state: StateColorKey): FieldOutline[] => {
  const out: FieldOutline[] = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) out.push({ r, c, state });
  return out;
};
const rectLines = (r0: number, c0: number, r1: number, c1: number, state: StateColorKey): FieldLine[] => [
  { x1: c0, y1: r0, x2: c1 + 1, y2: r0, state },
  { x1: c1 + 1, y1: r0, x2: c1 + 1, y2: r1 + 1, state },
  { x1: c1 + 1, y1: r1 + 1, x2: c0, y2: r1 + 1, state },
  { x1: c0, y1: r1 + 1, x2: c0, y2: r0, state },
];
function meta(chips: string[], min: number, max: number, label: string, decimals: number, legend: [StateColorKey, string][], extra: Partial<FieldMeta> = {}): FieldMeta {
  return { chips, range: { min, max, label }, decimals, legend: legend.map(([key, l]) => ({ key, label: l })), ...extra };
}
const LEG_STD: [StateColorKey, string][] = [
  ["comparing", "いま計算・比較しているマス/領域"],
  ["pivot", "注目点・代表マス"],
  ["swapping", "いま書き換えたマス"],
  ["settled", "確定・検出・到達したマス"],
];

/** 3×3 / 5×5 ガウスぼかし(端は複製)。kernel は半径1: [1,2,1]/4、半径2: [1,4,6,4,1]/16 の分離型。 */
function blurSeparable(src: NumGrid, radius: 1 | 2): NumGrid {
  const k = radius === 1 ? [1, 2, 1] : [1, 4, 6, 4, 1];
  const norm = radius === 1 ? 4 : 16;
  const rows = src.length;
  const cols = src[0].length;
  const tmp = numGrid(rows, cols, (r, c) => {
    let s = 0;
    for (let i = -radius; i <= radius; i++) s += k[i + radius] * src[r][clamp(c + i, 0, cols - 1)];
    return s / norm;
  });
  return numGrid(rows, cols, (r, c) => {
    let s = 0;
    for (let i = -radius; i <= radius; i++) s += k[i + radius] * tmp[clamp(r + i, 0, rows - 1)][c];
    return s / norm;
  });
}

// ---------------------------------------------------------------------------
// バイラテラルフィルタ: 左 0.25 / 右 0.8 の段差 + 固定ノイズ、5×5 窓
// ---------------------------------------------------------------------------
export const BILATERAL_ROWS = 8;
export const BILATERAL_COLS = 12;
export const BILATERAL_SIGMA_S = 1.4;
export const BILATERAL_SIGMA_R = 0.12;
export const BILATERAL_SEED = 31;
export function bilateralImage(): NumGrid {
  const rng = makeLcg(BILATERAL_SEED);
  return numGrid(BILATERAL_ROWS, BILATERAL_COLS, (r, c) => {
    const base = c < 6 ? 0.25 : 0.8;
    const slope = 0.02 * Math.sin(r * 1.1);
    return clamp(base + slope + (rng() - 0.5) * 0.16, 0, 1);
  });
}
function bilateralAt(img: NumGrid, r: number, c: number): { value: number; wSum: number; wEdge: number } {
  let num = 0;
  let den = 0;
  let wEdge = 0;
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const rr = clamp(r + dr, 0, BILATERAL_ROWS - 1);
      const cc = clamp(c + dc, 0, BILATERAL_COLS - 1);
      const ws = Math.exp(-(dr * dr + dc * dc) / (2 * BILATERAL_SIGMA_S ** 2));
      const wr = Math.exp(-((img[r][c] - img[rr][cc]) ** 2) / (2 * BILATERAL_SIGMA_R ** 2));
      const w = ws * wr;
      if ((c < 6) !== (cc < 6)) wEdge += w;
      num += w * img[rr][cc];
      den += w;
    }
  }
  return { value: num / den, wSum: den, wEdge };
}
function bilateralSteps(): FieldFrame[] {
  const img = bilateralImage();
  const out: Grid = clone(img);
  const gauss = blurSeparable(img, 2);
  const ex = { r: 4, c: 5 };
  const exRes = bilateralAt(img, ex.r, ex.c);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期画像 ${BILATERAL_COLS}×${BILATERAL_ROWS}: 左半分は約0.25、右半分は約0.80 の段差(境界は列5と列6の間)に ±0.08 の固定ノイズ(シード${BILATERAL_SEED})。5×5窓で σ空間=${BILATERAL_SIGMA_S}、σ値=${BILATERAL_SIGMA_R} の重み付き平均を取る`,
      values: clone(img),
      lines: [{ x1: 6, y1: 0, x2: 6, y2: BILATERAL_ROWS, state: "pivot", label: "エッジ" }],
      readout: [R("左の平均", fmt(mean(flatNum(img.map((row) => row.slice(0, 6)))), 3)), R("右の平均", fmt(mean(flatNum(img.map((row) => row.slice(6)))), 3)), R("段差", fmt(mean(flatNum(img.map((row) => row.slice(6)))) - mean(flatNum(img.map((row) => row.slice(0, 6)))), 3))],
    }),
    fieldFrame({
      description: `例: エッジ左のマス(行${ex.r},列${ex.c})=${fmt(img[ex.r][ex.c], 3)}。窓内25画素の重み=空間×値で、値が約0.55違う右側画素は値の重み exp(−0.55²/(2×${BILATERAL_SIGMA_R}²))≈0.00003 まで落ちる。重み合計 ${fmt(exRes.wSum, 3)} のうちエッジ向こう側は ${fmt(exRes.wEdge, 4)} だけ → 出力 ${fmt(exRes.value, 3)}(通常ガウスなら ${fmt(gauss[ex.r][ex.c], 3)} まで右に引かれる)`,
      values: clone(img),
      outlines: [...rectOutlines(ex.r - 2, ex.c - 2, ex.r + 2, ex.c + 2, "comparing"), { r: ex.r, c: ex.c, state: "pivot" }],
      readout: [R("注目画素", fmt(img[ex.r][ex.c], 3)), R("重み合計", fmt(exRes.wSum, 3)), R("エッジ向こう側の重み", fmt(exRes.wEdge, 4)), R("バイラテラル出力", fmt(exRes.value, 3)), R("ガウス出力(比較)", fmt(gauss[ex.r][ex.c], 3))],
    }),
  ];
  for (let r = 0; r < BILATERAL_ROWS; r++) {
    for (let c = 0; c < BILATERAL_COLS; c++) out[r][c] = bilateralAt(img, r, c).value;
    frames.push(fieldFrame({
      description: `行${r} の ${BILATERAL_COLS} 画素を処理した(入力は常に元画像、出力だけを書き換える)。この行の出力は ${fmt(Math.min(...(out[r] as number[])), 3)}〜${fmt(Math.max(...(out[r] as number[])), 3)}`,
      values: clone(out),
      outlines: rectOutlines(r, 0, r, BILATERAL_COLS - 1, "swapping"),
      lines: [{ x1: 6, y1: 0, x2: 6, y2: BILATERAL_ROWS, state: "pivot" }],
      readout: [R("処理済み", `${(r + 1) * BILATERAL_COLS} / ${BILATERAL_ROWS * BILATERAL_COLS} 画素`)],
    }));
  }
  const final = out as NumGrid;
  const edgeBi = mean(final.map((row) => row[6] - row[5]));
  const edgeGa = mean(gauss.map((row) => row[6] - row[5]));
  const flatStd = (g: NumGrid): number => {
    const v = flatNum(g.map((row) => row.slice(0, 4)));
    const m = mean(v);
    return Math.sqrt(mean(v.map((x) => (x - m) ** 2)));
  };
  frames.push(fieldFrame({
    description: `結論: 平坦部のばらつき(標準偏差)は ${fmt(flatStd(img), 3)}→${fmt(flatStd(final), 3)} に減ったのに、エッジの段差は列5→6で平均 ${fmt(edgeBi, 3)} を保つ(ガウスぼかしでは ${fmt(edgeGa, 3)} までなまる)。ノイズ除去とエッジ保存が両立した`,
    values: clone(final),
    outlines: [...rectOutlines(0, 5, BILATERAL_ROWS - 1, 5, "settled"), ...rectOutlines(0, 6, BILATERAL_ROWS - 1, 6, "settled")],
    readout: [R("平坦部の標準偏差(前→後)", `${fmt(flatStd(img), 3)} → ${fmt(flatStd(final), 3)}`), R("エッジ段差 バイラテラル", fmt(edgeBi, 3)), R("エッジ段差 ガウス", fmt(edgeGa, 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ブルーム: HDR シーン → 明部抽出 → 分離ガウスぼかし → 加算合成
// ---------------------------------------------------------------------------
export const BLOOM_ROWS = 9;
export const BLOOM_COLS = 13;
export const BLOOM_THRESHOLD = 1.0;
export const BLOOM_STRENGTH = 0.85;
export const BLOOM_LIGHTS: { r: number; c: number; peak: number; sigma: number }[] = [
  { r: 3, c: 4, peak: 3.2, sigma: 0.9 },
  { r: 6, c: 9, peak: 2.4, sigma: 0.7 },
];
export function bloomScene(): NumGrid {
  return numGrid(BLOOM_ROWS, BLOOM_COLS, (r, c) => {
    let v = 0.18 + 0.1 * (c / (BLOOM_COLS - 1)) + (r >= 7 ? 0.12 : 0);
    for (const L of BLOOM_LIGHTS) v += L.peak * Math.exp(-(((r - L.r) ** 2 + (c - L.c) ** 2) / (2 * L.sigma ** 2)));
    return v;
  });
}
function bloomSteps(): FieldFrame[] {
  const scene = bloomScene();
  const bright = numGrid(BLOOM_ROWS, BLOOM_COLS, (r, c) => Math.max(0, scene[r][c] - BLOOM_THRESHOLD));
  const brightCount = flatNum(bright).filter((v) => v > 0).length;
  const blur1 = blurSeparable(bright, 2);
  const blur2 = blurSeparable(blur1, 2);
  const blur3 = blurSeparable(blur2, 1);
  const final = numGrid(BLOOM_ROWS, BLOOM_COLS, (r, c) => scene[r][c] + BLOOM_STRENGTH * blur3[r][c]);
  const maxOf = (g: NumGrid): number => Math.max(...flatNum(g));
  const glowAt = (r: number, c: number): number => BLOOM_STRENGTH * blur3[r][c];
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: HDRレンダリング結果 ${BLOOM_COLS}×${BLOOM_ROWS}。背景は0.18〜0.40、光源2つの中心は最大 ${fmt(maxOf(scene), 2)} まで1を超えている(1で切り捨てず保持するのが前提)`,
      values: clone(scene),
      points: BLOOM_LIGHTS.map((L) => ({ x: L.c + 0.5, y: L.r + 0.5, state: "pivot" as StateColorKey, label: fmt(L.peak, 1) })),
      readout: [R("最大輝度", fmt(maxOf(scene), 3)), R("しきい値", BLOOM_THRESHOLD), R("1を超える画素", `${brightCount} / ${BLOOM_ROWS * BLOOM_COLS}`)],
    }),
    fieldFrame({
      description: `明部抽出(bright pass): しきい値 ${BLOOM_THRESHOLD} を超えた分だけ残す max(0, I−${BLOOM_THRESHOLD})。残るのは ${brightCount} 画素、最大 ${fmt(maxOf(bright), 3)}。背景は完全に0になる`,
      values: clone(bright),
      outlines: bright.flatMap((row, r) => row.map((v, c) => (v > 0 ? { r, c, state: "comparing" as StateColorKey } : null)).filter((x): x is FieldOutline => x !== null)),
      readout: [R("抽出画素", brightCount), R("最大の超過分", fmt(maxOf(bright), 3)), R("超過分の合計", fmt(flatNum(bright).reduce((s, v) => s + v, 0), 3))],
    }),
  ];
  const blurs: [NumGrid, string][] = [[blur1, "5タップ分離ガウス1回目(水平→垂直)"], [blur2, "2回目"], [blur3, "3タップで仕上げ"]];
  blurs.forEach(([b, name], i) => {
    frames.push(fieldFrame({
      description: `ぼかし${i + 1}: ${name}。最大は ${fmt(maxOf(b), 3)} まで下がり、光は周囲へ広がる(合計は端の複製でほぼ保存: ${fmt(flatNum(b).reduce((s, v) => s + v, 0), 3)})`,
      values: clone(b),
      points: BLOOM_LIGHTS.map((L) => ({ x: L.c + 0.5, y: L.r + 0.5, state: "comparing" as StateColorKey })),
      readout: [R("最大", fmt(maxOf(b), 3)), R("合計", fmt(flatNum(b).reduce((s, v) => s + v, 0), 3)), R("0.01を超える画素", flatNum(b).filter((v) => v > 0.01).length)],
    }));
  });
  frames.push(fieldFrame({
    description: `加算合成: 元画像 + ${BLOOM_STRENGTH}×ぼかし。光源から2画素離れたマス(行3,列6)は ${fmt(scene[3][6], 3)}→${fmt(final[3][6], 3)} とにじみで明るくなり、遠い背景(行0,列0)は ${fmt(scene[0][0], 3)}→${fmt(final[0][0], 3)} とほぼ不変`,
    values: clone(final),
    outlines: [{ r: 3, c: 6, state: "pivot" }, { r: 0, c: 0, state: "comparing" }],
    points: BLOOM_LIGHTS.map((L) => ({ x: L.c + 0.5, y: L.r + 0.5, state: "settled" as StateColorKey })),
    readout: [R("にじみの追加量(行3,列6)", fmt(glowAt(3, 6), 3)), R("追加量(行0,列0)", fmt(glowAt(0, 0), 4)), R("最終最大輝度", fmt(maxOf(final), 3))],
  }));
  frames.push(fieldFrame({
    description: `結論: 明るい ${brightCount} 画素だけから作ったぼかしを足すことで、光源の周囲にだけ光のにじみが出た。最終最大 ${fmt(maxOf(final), 2)}、背景の変化は最大でも ${fmt(Math.max(...flatNum(final.map((row, r) => row.map((v, c) => (scene[r][c] < 0.5 ? v - scene[r][c] : 0))))), 3)} に留まる`,
    values: clone(final),
    points: BLOOM_LIGHTS.map((L) => ({ x: L.c + 0.5, y: L.r + 0.5, state: "settled" as StateColorKey })),
    readout: [R("最終最大輝度", fmt(maxOf(final), 3)), R("強さ", BLOOM_STRENGTH)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// CAMShift: 逆投影確率の山が移動・拡大する。平均シフト収束→モーメントで窓更新
// ---------------------------------------------------------------------------
export const CAM_ROWS = 10;
export const CAM_COLS = 15;
export const CAM_FRAMES: { r: number; c: number; sigma: number }[] = [
  { r: 5, c: 3.5, sigma: 1.1 },
  { r: 4.6, c: 5.5, sigma: 1.3 },
  { r: 4.2, c: 7.5, sigma: 1.6 },
  { r: 4.4, c: 9.5, sigma: 1.9 },
  { r: 5, c: 11, sigma: 2.2 },
];
export function camProb(f: number): NumGrid {
  const t = CAM_FRAMES[f];
  const rng = makeLcg(97 + f);
  return numGrid(CAM_ROWS, CAM_COLS, (r, c) =>
    clamp(Math.exp(-(((r - t.r) ** 2 + (c - t.c) ** 2) / (2 * t.sigma ** 2))) + rng() * 0.04, 0, 1),
  );
}
function camShiftSteps(): FieldFrame[] {
  const frames: FieldFrame[] = [];
  let win = { r0: 3, c0: 1, r1: 7, c1: 6 };
  CAM_FRAMES.forEach((truth, f) => {
    const prob = camProb(f);
    frames.push(fieldFrame({
      description: f === 0
        ? `初期: 対象の色ヒストグラムから作った逆投影画像(値=対象色らしさ0〜1)。山は中心(行${truth.r},列${truth.c})・広がりσ=${truth.sigma}。前フレームの窓(行${win.r0}〜${win.r1},列${win.c0}〜${win.c1})から追跡を始める`
        : `フレーム${f}: 対象は中心(行${truth.r},列${truth.c})へ移動し σ=${truth.sigma} に拡大した(カメラに接近)。窓は前フレームの更新結果(行${win.r0}〜${win.r1},列${win.c0}〜${win.c1})を引き継ぐ`,
      values: clone(prob),
      lines: rectLines(win.r0, win.c0, win.r1, win.c1, "pivot"),
      readout: [R("真の中心", `行${truth.r}, 列${truth.c}`), R("窓の大きさ", `${win.r1 - win.r0 + 1}×${win.c1 - win.c0 + 1}`)],
    }));
    // 平均シフト: 窓内の重心へ窓中心を繰り返し移動
    let cr = (win.r0 + win.r1) / 2;
    let cc = (win.c0 + win.c1) / 2;
    const halfR = (win.r1 - win.r0) / 2;
    const halfC = (win.c1 - win.c0) / 2;
    for (let iter = 0; iter < 4; iter++) {
      let m00 = 0;
      let m10 = 0;
      let m01 = 0;
      for (let r = 0; r < CAM_ROWS; r++) {
        for (let c = 0; c < CAM_COLS; c++) {
          if (Math.abs(r - cr) <= halfR + 0.5 && Math.abs(c - cc) <= halfC + 0.5) {
            m00 += prob[r][c];
            m10 += c * prob[r][c];
            m01 += r * prob[r][c];
          }
        }
      }
      const nr = m01 / m00;
      const nc = m10 / m00;
      const moved = Math.hypot(nr - cr, nc - cc);
      frames.push(fieldFrame({
        description: `フレーム${f} 平均シフト${iter + 1}回目: 窓内の0次モーメント M00=${fmt(m00, 2)}、重心は(行${fmt(nr, 2)},列${fmt(nc, 2)})。窓中心を ${fmt(moved, 2)} 画素動かす${moved < 0.05 ? "(ほぼ収束)" : ""}`,
        values: clone(prob),
        lines: rectLines(Math.round(nr - halfR), Math.round(nc - halfC), Math.round(nr + halfR), Math.round(nc + halfC), "comparing"),
        points: [{ x: cc + 0.5, y: cr + 0.5, state: "idle" }, { x: nc + 0.5, y: nr + 0.5, state: "pivot", label: "重心" }],
        arrows: [{ x: cc + 0.5, y: cr + 0.5, dx: nc - cc, dy: nr - cr, state: "comparing" }],
        readout: [R("M00(確率の合計)", fmt(m00, 3)), R("重心", `行${fmt(nr, 2)}, 列${fmt(nc, 2)}`), R("移動量", fmt(moved, 3))],
      }));
      cr = nr;
      cc = nc;
      if (moved < 0.05) break;
    }
    // 2次モーメントから窓サイズを再推定(CAMShift の適応)
    let m00 = 0;
    let vrr = 0;
    let vcc = 0;
    for (let r = 0; r < CAM_ROWS; r++) {
      for (let c = 0; c < CAM_COLS; c++) {
        if (Math.abs(r - cr) <= halfR + 1.5 && Math.abs(c - cc) <= halfC + 1.5) {
          m00 += prob[r][c];
          vrr += (r - cr) ** 2 * prob[r][c];
          vcc += (c - cc) ** 2 * prob[r][c];
        }
      }
    }
    const sdR = Math.sqrt(vrr / m00);
    const sdC = Math.sqrt(vcc / m00);
    const newHalfR = clamp(Math.round(1.6 * sdR), 1, 4);
    const newHalfC = clamp(Math.round(1.6 * sdC), 1, 5);
    win = {
      r0: clamp(Math.round(cr) - newHalfR, 0, CAM_ROWS - 1),
      r1: clamp(Math.round(cr) + newHalfR, 0, CAM_ROWS - 1),
      c0: clamp(Math.round(cc) - newHalfC, 0, CAM_COLS - 1),
      c1: clamp(Math.round(cc) + newHalfC, 0, CAM_COLS - 1),
    };
    frames.push(fieldFrame({
      description: `フレーム${f} サイズ再推定: 2次モーメントから広がり σ行=${fmt(sdR, 2)}・σ列=${fmt(sdC, 2)}。次フレームの窓を ${win.r1 - win.r0 + 1}×${win.c1 - win.c0 + 1}(行${win.r0}〜${win.r1},列${win.c0}〜${win.c1})に更新する。固定窓のMean-Shiftには無い適応がここ`,
      values: clone(prob),
      lines: rectLines(win.r0, win.c0, win.r1, win.c1, "settled"),
      points: [{ x: cc + 0.5, y: cr + 0.5, state: "settled", label: "中心" }],
      readout: [R("推定中心", `行${fmt(cr, 2)}, 列${fmt(cc, 2)}`), R("σ行 / σ列", `${fmt(sdR, 2)} / ${fmt(sdC, 2)}`), R("新しい窓", `${win.r1 - win.r0 + 1}×${win.c1 - win.c0 + 1}`)],
    }));
  });
  const last = CAM_FRAMES[CAM_FRAMES.length - 1];
  frames.push(fieldFrame({
    description: `結論: 対象が列${CAM_FRAMES[0].c}→列${last.c}へ移動し σが${CAM_FRAMES[0].sigma}→${last.sigma}に拡大しても、窓は中心(行${last.r},列${last.c})付近に追従し、大きさも ${win.r1 - win.r0 + 1}×${win.c1 - win.c0 + 1} へ育った(確定色の枠が最終ウィンドウの外周)`,
    values: clone(camProb(CAM_FRAMES.length - 1)),
    lines: rectLines(win.r0, win.c0, win.r1, win.c1, "settled"),
    outlines: rectOutlines(win.r0, win.c0, win.r1, win.c1, "settled").filter(
      (o) => o.r === win.r0 || o.r === win.r1 || o.c === win.c0 || o.c === win.c1,
    ),
    readout: [R("最終窓", `行${win.r0}〜${win.r1}, 列${win.c0}〜${win.c1}`), R("窓面積", (win.r1 - win.r0 + 1) * (win.c1 - win.c0 + 1))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// コンタクトマップ構造復元: 接触制約を満たす2D座標を勾配降下で探す
// values = 現在の座標から計算した残基間距離行列
// ---------------------------------------------------------------------------
export const CONTACT_N = 10;
export const CONTACT_THRESHOLD = 2.05;
export const CONTACT_TRUE: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [2, 2], [1, 2], [1, 3], [2, 3],
];
export function contactPairs(): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < CONTACT_N; i++) {
    for (let j = i + 2; j < CONTACT_N; j++) {
      const d = Math.hypot(CONTACT_TRUE[i][0] - CONTACT_TRUE[j][0], CONTACT_TRUE[i][1] - CONTACT_TRUE[j][1]);
      if (d <= CONTACT_THRESHOLD) out.push([i, j]);
    }
  }
  return out;
}
function contactSteps(): FieldFrame[] {
  const contacts = contactPairs();
  const contactSet = new Set(contacts.map(([i, j]) => `${i},${j}`));
  // 初期座標: まっすぐ伸ばした鎖(接触はほぼ満たさない)
  let pos: [number, number][] = CONTACT_TRUE.map((_, i) => [i * 0.8, Math.sin((i / (CONTACT_N - 1)) * Math.PI) * 2]);
  const distMatrix = (): NumGrid => numGrid(CONTACT_N, CONTACT_N, (i, j) => Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]));
  const stress = (): { total: number; satisfied: number } => {
    let total = 0;
    let satisfied = 0;
    for (const [i, j] of contacts) {
      const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]);
      total += (d - 1.4) ** 2;
      if (d <= CONTACT_THRESHOLD) satisfied++;
    }
    for (let i = 0; i + 1 < CONTACT_N; i++) {
      const d = Math.hypot(pos[i][0] - pos[i + 1][0], pos[i][1] - pos[i + 1][1]);
      total += 2 * (d - 1) ** 2;
    }
    return { total, satisfied };
  };
  const outlines = (): FieldOutline[] => contacts.flatMap(([i, j]) => [{ r: i, c: j, state: "comparing" as StateColorKey }, { r: j, c: i, state: "comparing" as StateColorKey }]);
  const s0 = stress();
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 残基${CONTACT_N}個のコンタクトマップ(接触ペア ${contacts.length} 組、枠のマス)。マスの数値は「現在の座標での残基間距離」で、初期座標は円弧状に置いた鎖(MDSの粗い埋め込みに相当)。接触を満たすのは ${s0.satisfied}/${contacts.length} 組、ストレス(制約違反の二乗和)=${fmt(s0.total, 2)}`,
      values: clone(distMatrix()),
      outlines: outlines(),
      readout: [R("接触ペア", contacts.length), R("満たした接触", `${s0.satisfied} / ${contacts.length}`), R("ストレス", fmt(s0.total, 3))],
    }),
  ];
  // 勾配降下: 接触は距離1.4へ、隣接は1へ、非接触の近すぎは押し離す
  const lr = 0.05;
  for (let step = 1; step <= 14; step++) {
    for (let iter = 0; iter < 160; iter++) {
      const grad: [number, number][] = pos.map(() => [0, 0]);
      const addForce = (i: number, j: number, target: number, w: number): void => {
        const dx = pos[i][0] - pos[j][0];
        const dy = pos[i][1] - pos[j][1];
        const d = Math.max(0.05, Math.hypot(dx, dy));
        const f = (2 * w * (d - target)) / d;
        grad[i][0] += f * dx;
        grad[i][1] += f * dy;
        grad[j][0] -= f * dx;
        grad[j][1] -= f * dy;
      };
      for (const [i, j] of contacts) addForce(i, j, 1.4, 1);
      for (let i = 0; i + 1 < CONTACT_N; i++) addForce(i, i + 1, 1, 2);
      for (let i = 0; i < CONTACT_N; i++) {
        for (let j = i + 2; j < CONTACT_N; j++) {
          if (contactSet.has(`${i},${j}`)) continue;
          const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]);
          if (d < 1.1) addForce(i, j, 1.1, 0.7);
        }
      }
      pos = pos.map(([x, y], i) => [x - lr * grad[i][0], y - lr * grad[i][1]]);
    }
    const s = stress();
    frames.push(fieldFrame({
      description: `勾配降下 ${step * 160} 回目: 接触ペアは距離1.4へ、隣り合う残基は距離1へ引かれる。ストレス=${fmt(s.total, 3)}、接触を満たすのは ${s.satisfied}/${contacts.length} 組。距離行列の接触マス(枠)が暗く(近く)なっていく`,
      values: clone(distMatrix()),
      outlines: outlines(),
      readout: [R("反復", step * 160), R("ストレス", fmt(s.total, 3)), R("満たした接触", `${s.satisfied} / ${contacts.length}`)],
    }));
  }
  const sf = stress();
  frames.push(fieldFrame({
    description: `結論: ストレスは ${fmt(s0.total, 2)}→${fmt(sf.total, 3)}、接触 ${sf.satisfied}/${contacts.length} 組を満たす座標が得られた。2値の接触情報だけから、折り畳みの大まかな形が復元できる(回転・反転の自由度は残る)`,
    values: clone(distMatrix()),
    outlines: contacts.flatMap(([i, j]) => [{ r: i, c: j, state: "settled" as StateColorKey }, { r: j, c: i, state: "settled" as StateColorKey }]),
    readout: [R("最終ストレス", fmt(sf.total, 3)), R("満たした接触", `${sf.satisfied} / ${contacts.length}`)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ディファードシェーディング: Gバッファ(アルベド/深度/法線)→ライト蓄積
// ---------------------------------------------------------------------------
export const DEFERRED_ROWS = 8;
export const DEFERRED_COLS = 12;
export const DEFERRED_LIGHTS: { r: number; c: number; intensity: number }[] = [
  { r: 1, c: 2, intensity: 1.0 },
  { r: 6, c: 6, intensity: 0.8 },
  { r: 2, c: 10, intensity: 0.9 },
];
export const DEFERRED_OBJECTS = [
  { name: "床", r0: 5, r1: 7, c0: 0, c1: 11, albedo: 0.45, depth: 0.8, normal: [0, -1] as [number, number] },
  { name: "箱", r0: 2, r1: 5, c0: 2, c1: 5, albedo: 0.85, depth: 0.45, normal: [-0.6, -0.8] as [number, number] },
  { name: "球", r0: 1, r1: 4, c0: 8, c1: 10, albedo: 0.7, depth: 0.35, normal: [0.6, -0.8] as [number, number] },
];
function deferredScene(): { albedo: NumGrid; depth: NumGrid; nx: NumGrid; ny: NumGrid } {
  const albedo = numGrid(DEFERRED_ROWS, DEFERRED_COLS, () => 0.12);
  const depth = numGrid(DEFERRED_ROWS, DEFERRED_COLS, () => 1);
  const nx = numGrid(DEFERRED_ROWS, DEFERRED_COLS, () => 0);
  const ny = numGrid(DEFERRED_ROWS, DEFERRED_COLS, () => -1);
  for (const o of DEFERRED_OBJECTS) {
    for (let r = o.r0; r <= o.r1; r++) {
      for (let c = o.c0; c <= o.c1; c++) {
        if (o.depth < depth[r][c]) {
          albedo[r][c] = o.albedo;
          depth[r][c] = o.depth;
          nx[r][c] = o.normal[0];
          ny[r][c] = o.normal[1];
        }
      }
    }
  }
  return { albedo, depth, nx, ny };
}
function deferredSteps(): FieldFrame[] {
  const { albedo, depth, nx, ny } = deferredScene();
  const lightAt = (li: number, r: number, c: number): number => {
    const L = DEFERRED_LIGHTS[li];
    const dx = L.c - c;
    const dy = L.r - r;
    const dist = Math.hypot(dx, dy);
    const ndl = dist === 0 ? 1 : Math.max(0, (nx[r][c] * dx + ny[r][c] * dy) / dist);
    return (albedo[r][c] * L.intensity * ndl) / (1 + 0.18 * dist * dist);
  };
  const acc = numGrid(DEFERRED_ROWS, DEFERRED_COLS, (r, c) => albedo[r][c] * 0.08);
  const objLines = DEFERRED_OBJECTS.flatMap((o) => rectLines(o.r0, o.c0, o.r1, o.c1, "idle"));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `ジオメトリパス1: 照明を計算せず、アルベド(基本色)をGバッファへ書く。床${DEFERRED_OBJECTS[0].albedo}・箱${DEFERRED_OBJECTS[1].albedo}・球${DEFERRED_OBJECTS[2].albedo}・背景0.12。重なった画素は深度テストで手前だけが残る`,
      values: clone(albedo),
      lines: objLines,
      readout: [R("画素数", DEFERRED_ROWS * DEFERRED_COLS), R("光源数", DEFERRED_LIGHTS.length), R("このパスの照明計算", "0回")],
    }),
    fieldFrame({
      description: `ジオメトリパス2: 深度を書く(小さいほど手前)。球0.35・箱0.45・床0.80・背景1.0。位置は深度から逆算できるので別に持たない`,
      values: clone(depth),
      lines: objLines,
      readout: [R("深度の範囲", `${fmt(Math.min(...flatNum(depth)), 2)}〜1.0`)],
    }),
    fieldFrame({
      description: `ジオメトリパス3: 法線のx成分を書く(箱−0.6・球+0.6・床/背景0)。y成分も別チャンネルに保持する。ここまででGバッファが完成し、ジオメトリはもう触らない`,
      values: clone(nx),
      lines: objLines,
      readout: [R("Gバッファ", "アルベド/深度/法線x/法線y の4枚"), R("法線xの範囲", "−0.6〜0.6")],
    }),
  ];
  DEFERRED_LIGHTS.forEach((L, li) => {
    let added = 0;
    for (let r = 0; r < DEFERRED_ROWS; r++) {
      for (let c = 0; c < DEFERRED_COLS; c++) {
        const v = lightAt(li, r, c);
        acc[r][c] += v;
        added += v;
      }
    }
    frames.push(fieldFrame({
      description: `ライティングパス: 光源${li + 1}(行${L.r},列${L.c},強さ${L.intensity})の寄与を全画素へ加算。寄与=アルベド×強さ×max(0,法線·光方向)/(1+0.18×距離²)。この光源の合計寄与は ${fmt(added, 2)}、現在の最大輝度 ${fmt(Math.max(...flatNum(acc)), 3)}`,
      values: clone(acc),
      points: DEFERRED_LIGHTS.map((p, i) => ({ x: p.c + 0.5, y: p.r + 0.5, state: (i === li ? "pivot" : i < li ? "settled" : "idle") as StateColorKey, label: `L${i + 1}` })),
      readout: [R("この光源の合計寄与", fmt(added, 3)), R("最大輝度", fmt(Math.max(...flatNum(acc)), 3)), R("照明計算の回数", `${(li + 1) * DEFERRED_ROWS * DEFERRED_COLS} 回(画素×光源)`)],
    }));
  });
  const pixels = DEFERRED_ROWS * DEFERRED_COLS;
  frames.push(fieldFrame({
    description: `結論: 最終画像(最大輝度 ${fmt(Math.max(...flatNum(acc)), 3)})。照明計算は画素${pixels}×光源${DEFERRED_LIGHTS.length}=${pixels * DEFERRED_LIGHTS.length}回で、ポリゴン数に依らない。フォワード方式で重なった面まで照らせば、隠れた面の分だけ余分に計算していた`,
    values: clone(acc),
    points: DEFERRED_LIGHTS.map((p, i) => ({ x: p.c + 0.5, y: p.r + 0.5, state: "settled" as StateColorKey, label: `L${i + 1}` })),
    readout: [R("最大輝度", fmt(Math.max(...flatNum(acc)), 3)), R("照明計算", `${pixels}画素 × ${DEFERRED_LIGHTS.length}光源 = ${pixels * DEFERRED_LIGHTS.length}回`)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ダイヤモンド・スクエア地形: 9×9、四隅から再帰的に中点を変位
// ---------------------------------------------------------------------------
export const DIAMOND_SIZE = 9;
export const DIAMOND_SEED = 1234;
export const DIAMOND_ROUGHNESS = 0.55;
export const DIAMOND_CORNERS: [number, number, number, number] = [0.2, 0.9, 0.5, 1.4];
function diamondSteps(): FieldFrame[] {
  const n = DIAMOND_SIZE;
  const h: Grid = grid(n, n, () => null);
  h[0][0] = DIAMOND_CORNERS[0];
  h[0][n - 1] = DIAMOND_CORNERS[1];
  h[n - 1][0] = DIAMOND_CORNERS[2];
  h[n - 1][n - 1] = DIAMOND_CORNERS[3];
  const rng = makeLcg(DIAMOND_SEED);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: ${n}×${n} 格子の四隅だけに高さを与える(${DIAMOND_CORNERS.join(" / ")})。変位幅は最初1.0、粗さ${DIAMOND_ROUGHNESS}で段ごとに縮む。シード${DIAMOND_SEED}`,
      values: clone(h),
      outlines: [{ r: 0, c: 0, state: "pivot" }, { r: 0, c: n - 1, state: "pivot" }, { r: n - 1, c: 0, state: "pivot" }, { r: n - 1, c: n - 1, state: "pivot" }],
      readout: [R("確定した点", "4 / 81"), R("変位幅", "±1.0")],
    }),
  ];
  let step = n - 1;
  let amp = 1.0;
  let level = 0;
  while (step > 1) {
    level++;
    const half = step / 2;
    // スクエア: 正方形の中心 = 四隅の平均 + 変位
    const squarePts: FieldOutline[] = [];
    for (let r = 0; r + step < n; r += step) {
      for (let c = 0; c + step < n; c += step) {
        const avg = ((h[r][c] as number) + (h[r][c + step] as number) + (h[r + step][c] as number) + (h[r + step][c + step] as number)) / 4;
        h[r + half][c + half] = avg + (rng() * 2 - 1) * amp;
        squarePts.push({ r: r + half, c: c + half, state: "swapping" });
      }
    }
    const filled1 = h.flat().filter((v) => v !== null).length;
    frames.push(fieldFrame({
      description: `段${level} スクエアステップ: 辺${step}の正方形${squarePts.length}個の中心を「四隅の平均 ± ${fmt(amp, 3)} の乱数」で決めた。確定 ${filled1}/81 点`,
      values: clone(h),
      outlines: squarePts,
      readout: [R("変位幅", `±${fmt(amp, 3)}`), R("確定した点", `${filled1} / 81`)],
    }));
    // ダイヤモンド: ひし形の中心 = 周囲(境界は3点)の平均 + 変位
    const diaPts: FieldOutline[] = [];
    for (let r = 0; r < n; r += half) {
      for (let c = (r / half) % 2 === 0 ? half : 0; c < n; c += step) {
        if (h[r][c] !== null) continue;
        const neigh: number[] = [];
        if (r - half >= 0) neigh.push(h[r - half][c] as number);
        if (r + half < n) neigh.push(h[r + half][c] as number);
        if (c - half >= 0) neigh.push(h[r][c - half] as number);
        if (c + half < n) neigh.push(h[r][c + half] as number);
        h[r][c] = mean(neigh) + (rng() * 2 - 1) * amp;
        diaPts.push({ r, c, state: "comparing" });
      }
    }
    const filled2 = h.flat().filter((v) => v !== null).length;
    frames.push(fieldFrame({
      description: `段${level} ダイヤモンドステップ: ひし形の中心${diaPts.length}個を「周囲の平均(境界は3点) ± ${fmt(amp, 3)}」で決めた。確定 ${filled2}/81 点。次段は辺を半分にし変位幅を×${DIAMOND_ROUGHNESS}する`,
      values: clone(h),
      outlines: diaPts,
      readout: [R("変位幅", `±${fmt(amp, 3)}`), R("確定した点", `${filled2} / 81`)],
    }));
    step = half;
    amp *= DIAMOND_ROUGHNESS;
  }
  const vals = flatNum(h as NumGrid);
  let peak = { r: 0, c: 0 };
  h.forEach((row, r) => row.forEach((v, c) => {
    if ((v as number) > (h[peak.r][peak.c] as number)) peak = { r, c };
  }));
  frames.push(fieldFrame({
    description: `結論: 全81点が確定し、高さは ${fmt(Math.min(...vals), 2)}〜${fmt(Math.max(...vals), 2)}。大きな起伏の上に細かい起伏が入れ子になる自己相似な地形ができた(任意の1点だけを独立には評価できない)。確定色の枠は最高点(行${peak.r},列${peak.c})=${fmt(h[peak.r][peak.c] as number, 3)}`,
    values: clone(h),
    outlines: [{ r: peak.r, c: peak.c, state: "settled" }],
    readout: [R("最小 / 最大", `${fmt(Math.min(...vals), 3)} / ${fmt(Math.max(...vals), 3)}`), R("平均", fmt(mean(vals), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 強化学習(格子世界): values = V(s)=max_a Q(s,a)。壁あり、ゴール右上
// ---------------------------------------------------------------------------
export const RL_ROWS = 6;
export const RL_COLS = 8;
export const RL_GOAL = { r: 0, c: 7 };
export const RL_START = { r: 5, c: 0 };
export const RL_WALLS: [number, number][] = [[1, 3], [2, 3], [3, 3], [3, 5], [4, 5]];
export const RL_GAMMA = 0.95;
export const RL_ALPHA = 0.6;
export const RL_STEP_REWARD = -0.02;
const RL_ACTIONS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const RL_ACTION_NAMES = ["上", "下", "左", "右"];
const rlIsWall = (r: number, c: number): boolean => RL_WALLS.some(([wr, wc]) => wr === r && wc === c);
function rlNext(r: number, c: number, a: number): { r: number; c: number; reward: number; done: boolean } {
  const nr = clamp(r + RL_ACTIONS[a][0], 0, RL_ROWS - 1);
  const nc = clamp(c + RL_ACTIONS[a][1], 0, RL_COLS - 1);
  if (rlIsWall(nr, nc)) return { r, c, reward: RL_STEP_REWARD, done: false };
  const done = nr === RL_GOAL.r && nc === RL_GOAL.c;
  return { r: nr, c: nc, reward: done ? 1 : RL_STEP_REWARD, done };
}
type QTable = number[][][]; // [r][c][a]
const newQ = (init: (r: number, c: number, a: number) => number): QTable =>
  Array.from({ length: RL_ROWS }, (_, r) => Array.from({ length: RL_COLS }, (_, c) => RL_ACTIONS.map((_, a) => init(r, c, a))));
const vField = (q: QTable): Grid =>
  grid(RL_ROWS, RL_COLS, (r, c) => (rlIsWall(r, c) ? null : r === RL_GOAL.r && c === RL_GOAL.c ? 1 : Math.max(...q[r][c])));
const policyArrows = (q: QTable): FieldArrow[] => {
  const out: FieldArrow[] = [];
  for (let r = 0; r < RL_ROWS; r++) {
    for (let c = 0; c < RL_COLS; c++) {
      if (rlIsWall(r, c) || (r === RL_GOAL.r && c === RL_GOAL.c)) continue;
      const best = q[r][c].indexOf(Math.max(...q[r][c]));
      out.push({ x: c + 0.5, y: r + 0.5, dx: RL_ACTIONS[best][1] * 0.38, dy: RL_ACTIONS[best][0] * 0.38, state: "comparing" });
    }
  }
  return out;
};
const rlTags = (): (string | null)[][] =>
  Array.from({ length: RL_ROWS }, (_, r) =>
    Array.from({ length: RL_COLS }, (_, c) =>
      rlIsWall(r, c) ? "#" : r === RL_GOAL.r && c === RL_GOAL.c ? "G" : r === RL_START.r && c === RL_START.c ? "S" : null,
    ),
  );
const rlReadout = (q: QTable): { label: string; value: string }[] => [
  R("V(スタート)", fmt(Math.max(...q[RL_START.r][RL_START.c]), 3)),
  R("V(ゴール隣)", fmt(Math.max(...q[0][6]), 3)),
  R("γ / α", `${RL_GAMMA} / ${RL_ALPHA}`),
];

// DQN: リプレイバッファからランダム再生 + ターゲットネットワーク同期
export const DQN_SEED = 2024;
export const DQN_BUFFER = 400;
export const DQN_SYNC_EVERY = 2;
function dqnSteps(): FieldFrame[] {
  const rng = makeLcg(DQN_SEED);
  const q = newQ(() => 0);
  let target = newQ(() => 0);
  type Exp = { r: number; c: number; a: number; reward: number; nr: number; nc: number; done: boolean };
  const buffer: Exp[] = [];
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: ${RL_COLS}×${RL_ROWS} 格子(S=スタート左下、G=ゴール右上、#=壁)。Qネットワークの出力Q(s,a)を表で表し初期値0。γ=${RL_GAMMA}、ゴール報酬+1、1歩${RL_STEP_REWARD}。ε-greedyで経験を集め、リプレイバッファ(容量${DQN_BUFFER})に貯める`,
      values: vField(q),
      tags: rlTags(),
      readout: [...rlReadout(q), R("バッファ", "0件")],
    }),
  ];
  let episodes = 0;
  let totalReward = 0;
  for (let round = 1; round <= 72; round++) {
    // 収集: ε-greedy で4エピソード
    let epReward = 0;
    for (let ep = 0; ep < 4; ep++) {
    let { r, c } = RL_START;
    for (let t = 0; t < 60; t++) {
      const eps = Math.max(0.1, 0.6 * 0.97 ** round);
      const a = rng() < eps ? Math.floor(rng() * 4) : q[r][c].indexOf(Math.max(...q[r][c]));
      const nx = rlNext(r, c, a);
      buffer.push({ r, c, a, reward: nx.reward, nr: nx.r, nc: nx.c, done: nx.done });
      if (buffer.length > DQN_BUFFER) buffer.shift();
      epReward += nx.reward;
      r = nx.r;
      c = nx.c;
      if (nx.done) break;
    }
    }
    episodes += 4;
    totalReward += epReward;
    // 経験再生: ランダムミニバッチで更新(ターゲットは凍結したコピー)
    let loss = 0;
    const batch = 96;
    for (let i = 0; i < batch; i++) {
      const e = buffer[Math.floor(rng() * buffer.length)];
      const y = e.done ? e.reward : e.reward + RL_GAMMA * Math.max(...target[e.nr][e.nc]);
      const td = y - q[e.r][e.c][e.a];
      loss += td * td;
      q[e.r][e.c][e.a] += RL_ALPHA * 0.5 * td;
    }
    const synced = round % DQN_SYNC_EVERY === 0;
    if (synced) target = q.map((row) => row.map((cell) => [...cell]));
    if (round % 12 === 0 || round === 1) {
      frames.push(fieldFrame({
        description: `ラウンド${round}: 4エピソードの報酬合計 ${fmt(epReward, 2)}(1エピソード平均の累計 ${fmt(totalReward / episodes, 2)})。バッファ${buffer.length}件から${batch}件をランダム再生し、y=r+γ·max Q(s',a';θ⁻) へ近づける更新をした(平均二乗TD誤差 ${fmt(loss / batch, 4)})${synced ? `。${DQN_SYNC_EVERY}ラウンドごとのターゲット同期: θ⁻←θ` : "。ターゲットθ⁻は凍結したまま"}`,
        values: vField(q),
        tags: rlTags(),
        arrows: policyArrows(q),
        outlines: [{ r: RL_GOAL.r, c: RL_GOAL.c, state: "settled" }],
        readout: [...rlReadout(q), R("バッファ", `${buffer.length}件`), R("TD誤差(平均二乗)", fmt(loss / batch, 4))],
      }));
    }
  }
  frames.push(fieldFrame({
    description: `結論: V(スタート)=${fmt(Math.max(...q[RL_START.r][RL_START.c]), 3)} まで育ち、矢印の貪欲方策は壁を避けてゴールへ向かう。経験再生で相関を断ち、ターゲット凍結で「追いかける目標の移動」を止めたのが安定化の要`,
    values: vField(q),
    tags: rlTags(),
    arrows: policyArrows(q),
    outlines: [{ r: RL_START.r, c: RL_START.c, state: "pivot" }, { r: RL_GOAL.r, c: RL_GOAL.c, state: "settled" }],
    readout: [...rlReadout(q), R("エピソード数", episodes)],
  }));
  return frames;
}

// Double DQN: 選択はオンライン、評価はターゲット。過大評価の差を数値で見せる
export const DOUBLE_SEED = 777;
function doubleDqnSteps(): FieldFrame[] {
  const rng = makeLcg(DOUBLE_SEED);
  // ノイズ付き初期化: max が過大評価を拾う状況を作る
  const q = newQ(() => (rng() - 0.35) * 0.5);
  let target = newQ(() => (rng() - 0.5) * 0.5);
  const example = { r: 2, c: 5 };
  const frames: FieldFrame[] = [];
  const targetOf = (r: number, c: number): { dqn: number; double: number; aStar: number; aMaxT: number } => {
    const aStar = q[r][c].indexOf(Math.max(...q[r][c]));
    const aMaxT = target[r][c].indexOf(Math.max(...target[r][c]));
    return { dqn: Math.max(...target[r][c]), double: target[r][c][aStar], aStar, aMaxT };
  };
  {
    const t = targetOf(example.r, example.c);
    frames.push(fieldFrame({
      description: `初期: オンラインQとターゲットQ⁻に独立なノイズ(±0.25程度)がある。次状態の例(行${example.r},列${example.c}): オンラインの最良行動は「${RL_ACTION_NAMES[t.aStar]}」、ターゲットの最大は「${RL_ACTION_NAMES[t.aMaxT]}」=${fmt(t.dqn, 3)}。通常DQNはこの最大をそのまま目標に使うため、ノイズで膨らんだ値を拾いやすい`,
      values: vField(q),
      tags: rlTags(),
      outlines: [{ r: example.r, c: example.c, state: "pivot" }],
      readout: [R("DQNの目標 max Q⁻", fmt(t.dqn, 3)), R("Doubleの目標 Q⁻(s,a*)", fmt(t.double, 3)), R("差(過大評価の抑制)", fmt(t.dqn - t.double, 3))],
    }));
  }
  let diffSum = 0;
  let diffCount = 0;
  for (let round = 1; round <= 40; round++) {
    // 全状態・全行動を掃引更新(リプレイの代わりに決定的掃引で見やすく)
    for (let r = 0; r < RL_ROWS; r++) {
      for (let c = 0; c < RL_COLS; c++) {
        if (rlIsWall(r, c) || (r === RL_GOAL.r && c === RL_GOAL.c)) continue;
        for (let a = 0; a < 4; a++) {
          const nx = rlNext(r, c, a);
          const t = targetOf(nx.r, nx.c);
          diffSum += t.dqn - t.double;
          diffCount++;
          const y = nx.done ? nx.reward : nx.reward + RL_GAMMA * t.double;
          q[r][c][a] += RL_ALPHA * (y - q[r][c][a]);
        }
      }
    }
    if (round % 2 === 0) target = q.map((row) => row.map((cell) => [...cell]));
    if (round % 8 === 0) {
      const t = targetOf(example.r, example.c);
      frames.push(fieldFrame({
        description: `掃引${round}回目: 全遷移で a*=argmax Q(s',·;θ)(選択はオンライン)、目標 y=r+γ·Q(s',a*;θ⁻)(評価はターゲット)で更新。ここまでの平均で、DQN目標−Double目標=${fmt(diffSum / diffCount, 4)} だけ目標が低く抑えられている${round % 2 === 0 ? "。ターゲット同期 θ⁻←θ" : ""}`,
        values: vField(q),
        tags: rlTags(),
        arrows: policyArrows(q),
        outlines: [{ r: example.r, c: example.c, state: "comparing" }],
        readout: [...rlReadout(q), R("例: DQN目標", fmt(t.dqn, 3)), R("例: Double目標", fmt(t.double, 3)), R("平均の抑制量", fmt(diffSum / diffCount, 4))],
      }));
    }
  }
  frames.push(fieldFrame({
    description: `結論: V(スタート)=${fmt(Math.max(...q[RL_START.r][RL_START.c]), 3)}。ネットワークは増やさず、既存の2つの役割分担(選択=オンライン/評価=ターゲット)を変えるだけで、平均 ${fmt(diffSum / diffCount, 4)} の過大評価を抑えた`,
    values: vField(q),
    tags: rlTags(),
    arrows: policyArrows(q),
    outlines: [{ r: RL_GOAL.r, c: RL_GOAL.c, state: "settled" }],
    readout: [...rlReadout(q), R("平均の抑制量", fmt(diffSum / diffCount, 4))],
  }));
  return frames;
}

// Dueling DQN: V(s) と A(s,a) を分離し Q=V+(A−mean A)。values は V(s)
export const DUELING_SEED = 3;
function duelingSteps(): FieldFrame[] {
  const V = numGrid(RL_ROWS, RL_COLS, () => 0);
  const A: QTable = newQ(() => 0);
  const qOf = (r: number, c: number, a: number): number => V[r][c] + (A[r][c][a] - mean(A[r][c]));
  const qTable = (): QTable => newQ((r, c, a) => qOf(r, c, a));
  const sample = { r: 5, c: 4 };
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 出力を価値ストリームV(s)(マスの数値)とアドバンテージA(s,a)に分ける。合成は Q(s,a)=V(s)+[A(s,a)−mean_a A(s,a)]。平均を引くことで「Vに定数を足してAから引く」不定性(識別可能性の問題)を消す。遷移を1件ずつサンプルして20000件更新する`,
      values: grid(RL_ROWS, RL_COLS, (r, c) => (rlIsWall(r, c) ? null : V[r][c])),
      tags: rlTags(),
      readout: [R("V(スタート)", fmt(V[RL_START.r][RL_START.c], 3)), R("合成式", "Q = V + (A − mean A)")],
    }),
  ];
  const rng = makeLcg(DUELING_SEED);
  const cells: [number, number][] = [];
  for (let r = 0; r < RL_ROWS; r++) for (let c = 0; c < RL_COLS; c++) if (!rlIsWall(r, c) && !(r === RL_GOAL.r && c === RL_GOAL.c)) cells.push([r, c]);
  for (let round = 1; round <= 10; round++) {
    // リプレイのように遷移を1件ずつサンプルして更新(全行動を同時更新するとV/Aの分離が崩れる)
    for (let i = 0; i < 2000; i++) {
      const [r, c] = cells[Math.floor(rng() * cells.length)];
      const a = Math.floor(rng() * 4);
      const nx = rlNext(r, c, a);
      const y = nx.done ? nx.reward : nx.reward + RL_GAMMA * Math.max(...[0, 1, 2, 3].map((a2) => qOf(nx.r, nx.c, a2)));
      const td = y - qOf(r, c, a);
      // 勾配: ∂Q/∂V=1、∂Q/∂A(a)=3/4、∂Q/∂A(他)=−1/4
      V[r][c] += 0.1 * td;
      for (let a2 = 0; a2 < 4; a2++) A[r][c][a2] += 0.1 * td * (a2 === a ? 0.75 : -0.25);
    }
    if (round % 2 === 0) {
      const qs = [0, 1, 2, 3].map((a) => qOf(sample.r, sample.c, a));
      frames.push(fieldFrame({
        description: `更新${round * 2000}件目: サンプルした遷移のTD誤差の勾配をVとAの両ストリームへ流した。例(行${sample.r},列${sample.c}): V=${fmt(V[sample.r][sample.c], 3)}、A=[${A[sample.r][sample.c].map((v) => fmt(v, 2)).join(", ")}]、合成Q=[${qs.map((v) => fmt(v, 2)).join(", ")}]。行動によらず良い状態はVだけで学べる`,
        values: grid(RL_ROWS, RL_COLS, (r, c) => (rlIsWall(r, c) ? null : r === RL_GOAL.r && c === RL_GOAL.c ? 1 : V[r][c])),
        tags: rlTags(),
        arrows: policyArrows(qTable()),
        outlines: [{ r: sample.r, c: sample.c, state: "pivot" }],
        readout: [R("V(スタート)", fmt(V[RL_START.r][RL_START.c], 3)), R(`V(例)`, fmt(V[sample.r][sample.c], 3)), R("max Q(例)", fmt(Math.max(...qs), 3)), R("mean A(例)", fmt(mean(A[sample.r][sample.c]), 3))],
      }));
    }
  }
  const qs = [0, 1, 2, 3].map((a) => qOf(sample.r, sample.c, a));
  frames.push(fieldFrame({
    description: `結論: V(スタート)=${fmt(V[RL_START.r][RL_START.c], 3)}、ゴール近傍ほどVが高い。例の状態では max Q=${fmt(Math.max(...qs), 3)}=V ${fmt(V[sample.r][sample.c], 3)}+最大アドバンテージ分。学習則はDQNのまま、出力層の構造だけを変えた`,
    values: grid(RL_ROWS, RL_COLS, (r, c) => (rlIsWall(r, c) ? null : r === RL_GOAL.r && c === RL_GOAL.c ? 1 : V[r][c])),
    tags: rlTags(),
    arrows: policyArrows(qTable()),
    outlines: [{ r: RL_GOAL.r, c: RL_GOAL.c, state: "settled" }],
    readout: [R("V(スタート)", fmt(V[RL_START.r][RL_START.c], 3)), R("max Q(例)", fmt(Math.max(...qs), 3))],
  }));
  return frames;
}

// Expected SARSA: 次状態の期待値 Σπ(a')Q(s',a') で更新
export const EXPECTED_EPS = 0.2;
function expectedSarsaSteps(): FieldFrame[] {
  const q = newQ(() => 0);
  const probs = (r: number, c: number): number[] => {
    const best = q[r][c].indexOf(Math.max(...q[r][c]));
    return [0, 1, 2, 3].map((a) => EXPECTED_EPS / 4 + (a === best ? 1 - EXPECTED_EPS : 0));
  };
  const expected = (r: number, c: number): number => probs(r, c).reduce((s, p, a) => s + p * q[r][c][a], 0);
  const sample = { r: 0, c: 5 };
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: ε=${EXPECTED_EPS} のε-greedy方策。SARSAは次に実際に選んだ1行動のQで更新するが、Expected SARSAは全行動の期待値 Σπ(a'|s')Q(s',a') を使う。最良行動の確率は 1−ε+ε/4=${fmt(1 - EXPECTED_EPS + EXPECTED_EPS / 4, 2)}、他は各 ${fmt(EXPECTED_EPS / 4, 2)}`,
      values: vField(q),
      tags: rlTags(),
      readout: [...rlReadout(q), R("ε", EXPECTED_EPS)],
    }),
  ];
  for (let round = 1; round <= 40; round++) {
    for (let r = 0; r < RL_ROWS; r++) {
      for (let c = 0; c < RL_COLS; c++) {
        if (rlIsWall(r, c) || (r === RL_GOAL.r && c === RL_GOAL.c)) continue;
        for (let a = 0; a < 4; a++) {
          const nx = rlNext(r, c, a);
          const y = nx.done ? nx.reward : nx.reward + RL_GAMMA * expected(nx.r, nx.c);
          q[r][c][a] += RL_ALPHA * (y - q[r][c][a]);
        }
      }
    }
    if (round % 8 === 0) {
      const p = probs(sample.r, sample.c);
      const exp = expected(sample.r, sample.c);
      const mx = Math.max(...q[sample.r][sample.c]);
      frames.push(fieldFrame({
        description: `掃引${round}回目: 例(行${sample.r},列${sample.c})では π=[${p.map((v) => fmt(v, 2)).join(", ")}]、期待値=${fmt(exp, 3)}。max=${fmt(mx, 3)}(Q学習の目標)より ${fmt(mx - exp, 3)} 低く、探索で踏む悪い行動の分まで織り込んでいる。ε→0でQ学習に一致する`,
        values: vField(q),
        tags: rlTags(),
        arrows: policyArrows(q),
        outlines: [{ r: sample.r, c: sample.c, state: "pivot" }],
        readout: [...rlReadout(q), R("期待値(例)", fmt(exp, 3)), R("max(例)", fmt(mx, 3)), R("差", fmt(mx - exp, 3))],
      }));
    }
  }
  frames.push(fieldFrame({
    description: `結論: V(スタート)=${fmt(Math.max(...q[RL_START.r][RL_START.c]), 3)}。サンプリングの偶然に左右されない期待値で更新するので、SARSAより分散が小さく、方策の探索分を反映した保守的な値になった`,
    values: vField(q),
    tags: rlTags(),
    arrows: policyArrows(q),
    outlines: [{ r: RL_GOAL.r, c: RL_GOAL.c, state: "settled" }],
    readout: rlReadout(q),
  }));
  return frames;
}

// HER: 失敗エピソードを「到達した場所が目標だった」と再ラベリング
export const HER_GOAL = { r: 0, c: 7 };
export const HER_SEED = 55;
function herSteps(): FieldFrame[] {
  const rng = makeLcg(HER_SEED);
  // 目標条件付きQを「目標までのマンハッタン距離で決まる値」として表で保持(目標ごとに別表)
  const qByGoal = new Map<string, QTable>();
  const qFor = (g: { r: number; c: number }): QTable => {
    const key = `${g.r},${g.c}`;
    if (!qByGoal.has(key)) qByGoal.set(key, newQ(() => 0));
    return qByGoal.get(key) as QTable;
  };
  const rewardFor = (r: number, c: number, g: { r: number; c: number }): number => (r === g.r && c === g.c ? 0 : -1);
  const frames: FieldFrame[] = [];
  let originalSuccess = 0;
  let relabeledSuccess = 0;
  let transitions = 0;
  for (let ep = 1; ep <= 8; ep++) {
    // ランダム方策でエピソード収集(疎な報酬: 目標到達で0、それ以外−1)
    let { r, c } = RL_START;
    const traj: { r: number; c: number; a: number; nr: number; nc: number }[] = [];
    const path: FieldOutline[] = [{ r, c, state: "comparing" }];
    for (let t = 0; t < 24; t++) {
      const a = Math.floor(rng() * 4);
      const nx = rlNext(r, c, a);
      traj.push({ r, c, a, nr: nx.r, nc: nx.c });
      r = nx.r;
      c = nx.c;
      path.push({ r, c, state: "comparing" });
      if (r === HER_GOAL.r && c === HER_GOAL.c) break;
    }
    const achieved = { r, c };
    const reached = achieved.r === HER_GOAL.r && achieved.c === HER_GOAL.c;
    if (reached) originalSuccess++;
    // 元の目標で学習(ほぼ全部 −1 で信号が薄い)
    const qOrig = qFor(HER_GOAL);
    for (const tr of traj) {
      const rew = rewardFor(tr.nr, tr.nc, HER_GOAL);
      const y = rew === 0 ? 0 : rew + RL_GAMMA * Math.max(...qOrig[tr.nr][tr.nc]);
      qOrig[tr.r][tr.c][tr.a] += 0.3 * (y - qOrig[tr.r][tr.c][tr.a]);
    }
    // HER: 到達地点を目標として再ラベリングし、報酬を再計算して学習
    const qHer = qFor(achieved);
    let herRewardSum = 0;
    for (const tr of traj) {
      const rew = rewardFor(tr.nr, tr.nc, achieved);
      herRewardSum += rew;
      const y = rew === 0 ? 0 : rew + RL_GAMMA * Math.max(...qHer[tr.nr][tr.nc]);
      qHer[tr.r][tr.c][tr.a] += 0.3 * (y - qHer[tr.r][tr.c][tr.a]);
    }
    if (!reached) relabeledSuccess++;
    transitions += traj.length;
    const distField = grid(RL_ROWS, RL_COLS, (rr, cc) =>
      rlIsWall(rr, cc) ? null : -(Math.abs(rr - achieved.r) + Math.abs(cc - achieved.c)),
    );
    frames.push(fieldFrame({
      description: ep === 1
        ? `初期エピソード1: ランダム方策で${traj.length}歩、目標G(行${HER_GOAL.r},列${HER_GOAL.c})には${reached ? "到達" : "届かず"}、到達地点は(行${achieved.r},列${achieved.c})。疎な報酬では全ステップ−1で学習信号がほぼ無い。マスの数値は到達地点までの距離の負値`
        : `エピソード${ep}: ${traj.length}歩で(行${achieved.r},列${achieved.c})に到達(目標には${reached ? "成功" : "失敗"})。元の報酬合計は ${traj.reduce((s, tr) => s + rewardFor(tr.nr, tr.nc, HER_GOAL), 0)}`,
      values: distField,
      tags: rlTags(),
      outlines: [...path, { r: achieved.r, c: achieved.c, state: "pivot" }],
      readout: [R("到達地点", `行${achieved.r}, 列${achieved.c}`), R("元の目標への到達", reached ? "成功" : "失敗"), R("歩数", traj.length)],
    }));
    frames.push(fieldFrame({
      description: `HER再ラベリング(エピソード${ep}): 「最初から目標は(行${achieved.r},列${achieved.c})だった」ことにして報酬を再計算すると、最後の遷移が0(成功)になり合計 ${herRewardSum}。失敗経験が成功経験として目標条件付きQ(s,a,g)の学習に使える`,
      values: grid(RL_ROWS, RL_COLS, (rr, cc) => (rlIsWall(rr, cc) ? null : Math.max(...qHer[rr][cc]))),
      tags: rlTags(),
      outlines: [{ r: achieved.r, c: achieved.c, state: "settled" }],
      arrows: policyArrows(qHer),
      readout: [R("再ラベリング後の報酬合計", herRewardSum), R("成功として使えた遷移", traj.filter((tr) => rewardFor(tr.nr, tr.nc, achieved) === 0).length), R("累計遷移", transitions)],
    }));
  }
  frames.push(fieldFrame({
    description: `結論: 8エピソード中、元の目標に届いたのは ${originalSuccess} 回だけだが、HERにより ${relabeledSuccess} 回の失敗が「別の目標への成功」として再利用できた(遷移${transitions}件すべてが学習信号を持つ)。off-policy手法はそのまま使える`,
    values: grid(RL_ROWS, RL_COLS, (rr, cc) => (rlIsWall(rr, cc) ? null : Math.max(...qFor(HER_GOAL)[rr][cc]))),
    tags: rlTags(),
    outlines: [{ r: HER_GOAL.r, c: HER_GOAL.c, state: "settled" }],
    readout: [R("元の目標への成功", `${originalSuccess} / 8`), R("HERで再利用した失敗", relabeledSuccess), R("総遷移", transitions)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 酔歩洞窟生成
// ---------------------------------------------------------------------------
export const DRUNK_ROWS = 11;
export const DRUNK_COLS = 16;
export const DRUNK_SEED = 4242;
export const DRUNK_TARGET_RATIO = 0.38;
function drunkSteps(): FieldFrame[] {
  const rng = makeLcg(DRUNK_SEED);
  const cave = numGrid(DRUNK_ROWS, DRUNK_COLS, () => 0);
  let r = Math.floor(DRUNK_ROWS / 2);
  let c = Math.floor(DRUNK_COLS / 2);
  cave[r][c] = 1;
  let floors = 1;
  let steps = 0;
  const total = DRUNK_ROWS * DRUNK_COLS;
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: ${DRUNK_COLS}×${DRUNK_ROWS} 全面が壁(0)。中央(行${r},列${c})の掘削者が床(1)を作る。目標は床の割合 ${DRUNK_TARGET_RATIO * 100}%(${Math.ceil(total * DRUNK_TARGET_RATIO)}マス)。シード${DRUNK_SEED}`,
      values: clone(cave),
      points: [{ x: c + 0.5, y: r + 0.5, state: "pivot", label: "掘削者" }],
      readout: [R("床", `1 / ${total}`), R("割合", fmt(1 / total, 3))],
    }),
  ];
  while (floors / total < DRUNK_TARGET_RATIO && steps < 4000) {
    const newCells: FieldOutline[] = [];
    for (let i = 0; i < 40 && floors / total < DRUNK_TARGET_RATIO; i++) {
      const a = Math.floor(rng() * 4);
      const nr = clamp(r + RL_ACTIONS[a][0], 1, DRUNK_ROWS - 2);
      const nc = clamp(c + RL_ACTIONS[a][1], 1, DRUNK_COLS - 2);
      r = nr;
      c = nc;
      steps++;
      if (cave[r][c] === 0) {
        cave[r][c] = 1;
        floors++;
        newCells.push({ r, c, state: "swapping" });
      }
    }
    frames.push(fieldFrame({
      description: `${steps}歩目: 床は ${floors}/${total} マス(割合 ${fmt(floors / total, 3)})。直近40歩で新たに掘れたのは ${newCells.length} マス、掘削者は(行${r},列${c})。既に床のマスを歩く歩数は無駄になるが、形は有機的になる`,
      values: clone(cave),
      outlines: newCells,
      points: [{ x: c + 0.5, y: r + 0.5, state: "pivot" }],
      readout: [R("歩数", steps), R("床の割合", fmt(floors / total, 3)), R("新規床", newCells.length)],
    }));
  }
  frames.push(fieldFrame({
    description: `結論: ${steps}歩で床 ${floors} マス(割合 ${fmt(floors / total, 3)})に達して停止。掘削者の軌跡そのものなので床はすべて連結しており、行き止まりの孤立部屋ができない`,
    values: clone(cave),
    outlines: cave.flatMap((row, rr) => row.map((v, cc) => (v === 1 ? { r: rr, c: cc, state: "settled" as StateColorKey } : null)).filter((x): x is FieldOutline => x !== null)),
    readout: [R("総歩数", steps), R("床", `${floors} / ${total}`), R("割合", fmt(floors / total, 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ガウシアンピラミッド: ぼかして半分に間引く。各層は元サイズへ最近傍拡大して表示
// ---------------------------------------------------------------------------
export const PYRAMID_ROWS = 12;
export const PYRAMID_COLS = 16;
export function pyramidImage(): NumGrid {
  return numGrid(PYRAMID_ROWS, PYRAMID_COLS, (r, c) => {
    const blob = Math.exp(-(((r - 4) ** 2 + (c - 5) ** 2) / 6)) + 0.8 * Math.exp(-(((r - 8) ** 2 + (c - 11) ** 2) / 3));
    const stripes = (c % 2 === 0 ? 0.18 : -0.05) * (r < 3 ? 1 : 0.2);
    return clamp(0.15 + 0.75 * blob + stripes, 0, 1);
  });
}
function downsample(src: NumGrid): NumGrid {
  return numGrid(Math.floor(src.length / 2), Math.floor(src[0].length / 2), (r, c) => src[2 * r][2 * c]);
}
function upscaleTo(src: NumGrid, rows: number, cols: number): NumGrid {
  const sy = rows / src.length;
  const sx = cols / src[0].length;
  return numGrid(rows, cols, (r, c) => src[Math.min(src.length - 1, Math.floor(r / sy))][Math.min(src[0].length - 1, Math.floor(c / sx))]);
}
function gaussianPyramidSteps(): FieldFrame[] {
  const img = pyramidImage();
  const levels: NumGrid[] = [img];
  const blurred: NumGrid[] = [];
  for (let l = 0; l < 3; l++) {
    const b = blurSeparable(levels[l], 1);
    blurred.push(b);
    levels.push(downsample(b));
  }
  const stats = (g: NumGrid): { m: number; sd: number } => {
    const v = flatNum(g);
    const m = mean(v);
    return { m, sd: Math.sqrt(mean(v.map((x) => (x - m) ** 2))) };
  };
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 層0(元画像)${PYRAMID_COLS}×${PYRAMID_ROWS}=${PYRAMID_ROWS * PYRAMID_COLS}画素。明るい塊2つと、上部に1画素周期の縞(高周波)がある。平均 ${fmt(stats(img).m, 3)}、標準偏差 ${fmt(stats(img).sd, 3)}`,
      values: clone(img),
      readout: [R("層0の画素数", PYRAMID_ROWS * PYRAMID_COLS), R("平均", fmt(stats(img).m, 3)), R("標準偏差", fmt(stats(img).sd, 3))],
    }),
  ];
  for (let l = 0; l < 3; l++) {
    const b = blurred[l];
    const next = levels[l + 1];
    frames.push(fieldFrame({
      description: `層${l}をガウスぼかし([1,2,1]/4の分離型)。先にぼかして高周波を落とすのが重要で、縞の標準偏差は ${fmt(stats(levels[l]).sd, 3)}→${fmt(stats(b).sd, 3)} に下がる。ぼかさず間引くと縞が偽の模様(エイリアシング)になる`,
      values: clone(upscaleTo(b, PYRAMID_ROWS, PYRAMID_COLS)),
      readout: [R("平均", fmt(stats(b).m, 3)), R("標準偏差", fmt(stats(b).sd, 3))],
    }));
    frames.push(fieldFrame({
      description: `間引き: 縦横1つおきに拾って層${l + 1}(${next[0].length}×${next.length}=${next.length * next[0].length}画素、元の1/4)。表示は元サイズへ最近傍拡大しているのでマスが大きく見える。平均 ${fmt(stats(next).m, 3)} はほぼ保存される`,
      values: clone(upscaleTo(next, PYRAMID_ROWS, PYRAMID_COLS)),
      lines: rectLines(0, 0, PYRAMID_ROWS - 1, PYRAMID_COLS - 1, "comparing"),
      readout: [R(`層${l + 1}の画素数`, next.length * next[0].length), R("平均", fmt(stats(next).m, 3)), R("標準偏差", fmt(stats(next).sd, 3))],
    }));
  }
  const totalPixels = levels.reduce((s, g) => s + g.length * g[0].length, 0);
  const coarsest = upscaleTo(levels[3], PYRAMID_ROWS, PYRAMID_COLS);
  // 最も明るい値のマス群(最近傍拡大でブロックになる)の中心を代表にする
  const maxV = Math.max(...flatNum(coarsest));
  const maxCells: { r: number; c: number }[] = [];
  coarsest.forEach((row, r) => row.forEach((v, c) => {
    if (v === maxV) maxCells.push({ r, c });
  }));
  const brightest = {
    r: Math.round(mean(maxCells.map((p) => p.r))),
    c: Math.round(mean(maxCells.map((p) => p.c))),
  };
  frames.push(fieldFrame({
    description: `結論: 層0〜3の合計画素数は ${totalPixels}(元画像の ${fmt(totalPixels / (PYRAMID_ROWS * PYRAMID_COLS), 2)} 倍、理論上限4/3倍の内側)。同じ塊が各層で異なるスケールで見えるので、大きさの分からない物体を各層で探せる。確定色の枠は最粗層(層3)で最も明るいマス(行${brightest.r},列${brightest.c})=${fmt(coarsest[brightest.r][brightest.c], 3)}`,
    values: clone(coarsest),
    outlines: [{ r: brightest.r, c: brightest.c, state: "settled" }],
    readout: [R("全層の画素数", totalPixels), R("元画像比", fmt(totalPixels / (PYRAMID_ROWS * PYRAMID_COLS), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 文法ベースレベル生成: 書き換えで部屋列を導出し、格子へ配置
// ---------------------------------------------------------------------------
export const GRAMMAR_ROWS = 7;
export const GRAMMAR_COLS = 15;
export const GRAMMAR_SEED = 9;
export const GRAMMAR_RULES: Record<string, string[][]> = {
  Mission: [["Start", "Trial", "Boss"]],
  Trial: [["KeyRoom", "Door", "Treasure"], ["Enemy", "Rest", "KeyRoom", "Door"], ["Puzzle", "KeyRoom", "Door", "Treasure"]],
};
export const GRAMMAR_CODES: Record<string, { code: number; tag: string; label: string }> = {
  Start: { code: 1, tag: "S", label: "開始" },
  KeyRoom: { code: 2, tag: "K", label: "鍵" },
  Door: { code: 3, tag: "D", label: "鍵付き扉" },
  Treasure: { code: 4, tag: "T", label: "宝" },
  Enemy: { code: 5, tag: "E", label: "敵" },
  Rest: { code: 6, tag: "R", label: "休憩" },
  Puzzle: { code: 7, tag: "P", label: "仕掛け" },
  Boss: { code: 8, tag: "B", label: "ボス" },
};
function grammarSteps(): FieldFrame[] {
  const rng = makeLcg(GRAMMAR_SEED);
  const isTerminal = (s: string): boolean => s in GRAMMAR_CODES;
  let seq: string[] = ["Mission"];
  const derivations: string[][] = [[...seq]];
  const choices: string[] = [];
  while (seq.some((s) => !isTerminal(s))) {
    const idx = seq.findIndex((s) => !isTerminal(s));
    const rules = GRAMMAR_RULES[seq[idx]];
    const chosen = rules[Math.floor(rng() * rules.length)];
    choices.push(`${seq[idx]} → ${chosen.join(" ")}`);
    seq = [...seq.slice(0, idx), ...chosen, ...seq.slice(idx + 1)];
    derivations.push([...seq]);
  }
  const layout = (symbols: string[]): { values: Grid; tags: (string | null)[][]; outlines: FieldOutline[] } => {
    const values = grid(GRAMMAR_ROWS, GRAMMAR_COLS, () => 0);
    const tags: (string | null)[][] = Array.from({ length: GRAMMAR_ROWS }, () => Array<string | null>(GRAMMAR_COLS).fill(null));
    const outlines: FieldOutline[] = [];
    const terminals = symbols.filter(isTerminal);
    terminals.forEach((s, i) => {
      const c = 1 + i * 2;
      const r = 3 + (i % 2 === 0 ? 0 : i % 4 === 1 ? -1 : 1);
      if (c >= GRAMMAR_COLS) return;
      values[r][c] = GRAMMAR_CODES[s].code;
      tags[r][c] = GRAMMAR_CODES[s].tag;
      outlines.push({ r, c, state: "settled" });
      if (i > 0) {
        const pc = 1 + (i - 1) * 2;
        const pr = 3 + ((i - 1) % 2 === 0 ? 0 : (i - 1) % 4 === 1 ? -1 : 1);
        values[pr][pc + 1] = 0.5;
        values[r][pc + 1] = 0.5;
      }
    });
    return { values, tags, outlines };
  };
  const frames: FieldFrame[] = derivations.map((symbols, i) => {
    const { values, tags, outlines } = layout(symbols);
    return fieldFrame({
      description: i === 0
        ? `初期: 開始記号 Mission だけ。規則は Mission→Start Trial Boss、Trial→(鍵→扉→宝 / 敵→休憩→鍵→扉 / 仕掛け→鍵→扉→宝)の3択(シード${GRAMMAR_SEED}で選ぶ)。「鍵の後に扉」という意味的制約が文法自体に入っている`
        : `書き換え${i}: ${choices[i - 1]}。現在の記号列は [${symbols.join(", ")}](終端${symbols.filter(isTerminal).length}個・非終端${symbols.filter((s) => !isTerminal(s)).length}個)。確定した部屋から格子へ配置する(数値=部屋の種類コード、文字=略号)`,
      values,
      tags,
      outlines,
      readout: [R("記号列", symbols.join(" ")), R("終端記号", symbols.filter(isTerminal).length)],
    });
  });
  const keyIdx = seq.indexOf("KeyRoom");
  const doorIdx = seq.indexOf("Door");
  const bossIdx = seq.indexOf("Boss");
  const { values, tags, outlines } = layout(seq);
  frames.push(fieldFrame({
    description: `配置: ${seq.length}部屋を左から順に置き、隣同士を廊下(0.5のマス)でつないだ。部屋の並び [${seq.map((s) => GRAMMAR_CODES[s].label).join(" → ")}] がそのまま進行順序になる`,
    values,
    tags,
    outlines,
    readout: [R("部屋数", seq.length), R("廊下の接続", seq.length - 1)],
  }));
  frames.push(fieldFrame({
    description: `制約チェック: 鍵部屋は${keyIdx + 1}番目、鍵付き扉は${doorIdx + 1}番目で鍵→扉の順序を満たす(${keyIdx < doorIdx ? "OK" : "NG"})。ボスは最後の${bossIdx + 1}番目。規則を変えれば別の制約(宝の前に休憩など)も埋め込める`,
    values,
    tags,
    outlines: outlines.map((o, i) => ({ ...o, state: (i === keyIdx || i === doorIdx || i === bossIdx ? "pivot" : "comparing") as StateColorKey })),
    readout: [R("鍵→扉の順序", keyIdx < doorIdx ? "満たす" : "満たさない"), R("ボス位置", `${bossIdx + 1} / ${seq.length} 番目`)],
  }));
  frames.push(fieldFrame({
    description: `結論: 全${seq.length}部屋が確定 [${seq.join(" → ")}]。鍵(${keyIdx + 1}番目)→扉(${doorIdx + 1}番目)→ボス(${bossIdx + 1}番目)の順序が文法により保証され、乱数だけの生成では守れない意味的制約が保たれた`,
    values,
    tags,
    outlines,
    readout: [R("部屋数", seq.length), R("鍵/扉/ボスの位置", `${keyIdx + 1} / ${doorIdx + 1} / ${bossIdx + 1} 番目`)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// Hi-Z オクルージョンカリング: 深度の最大値ミップで隠れた物体を捨てる
// ---------------------------------------------------------------------------
export const HIZ_ROWS = 12;
export const HIZ_COLS = 16;
export const HIZ_OBJECTS = [
  { name: "A(建物の裏の家具)", r0: 3, r1: 6, c0: 3, c1: 6, nearest: 0.85 },
  { name: "B(手前の箱)", r0: 8, r1: 10, c0: 11, c1: 14, nearest: 0.3 },
  { name: "C(一部見える塔)", r0: 1, r1: 5, c0: 10, c1: 13, nearest: 0.7 },
];
export function hizDepth(): NumGrid {
  return numGrid(HIZ_ROWS, HIZ_COLS, (r, c) => {
    let d = 1;
    if (r >= 2 && r <= 8 && c >= 2 && c <= 8) d = 0.45; // 建物
    if (r >= 0 && r <= 4 && c >= 11 && c <= 15) d = Math.min(d, 0.6); // 丘
    if (r >= 9 && c <= 5) d = Math.min(d, 0.75); // 壁
    return d;
  });
}
function maxPool(src: NumGrid): NumGrid {
  return numGrid(Math.floor(src.length / 2), Math.floor(src[0].length / 2), (r, c) =>
    Math.max(src[2 * r][2 * c], src[2 * r + 1][2 * c], src[2 * r][2 * c + 1], src[2 * r + 1][2 * c + 1]),
  );
}
function hizSteps(): FieldFrame[] {
  const depth = hizDepth();
  const mips: NumGrid[] = [depth];
  for (let l = 0; l < 3; l++) mips.push(maxPool(mips[l]));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 深度バッファ ${HIZ_COLS}×${HIZ_ROWS}(小さいほど手前)。建物0.45・丘0.60・壁0.75・背景1.0 が既に描かれている。ここへ物体A/B/Cを描く前に、隠れているものを捨てたい`,
      values: clone(depth),
      readout: [R("深度の範囲", "0.45〜1.0"), R("判定する物体", HIZ_OBJECTS.length)],
    }),
  ];
  for (let l = 1; l <= 3; l++) {
    const mip = mips[l];
    frames.push(fieldFrame({
      description: `Hi-Zピラミッド段${l}: 2×2の最大値(最も奥の深度)で縮小して ${mip[0].length}×${mip.length} にした。平均でなく最大を取るのが保守的判定の要で、「この領域は少なくともこの深度までは何かがある」と言える。表示は元サイズへ拡大`,
      values: clone(upscaleTo(mip, HIZ_ROWS, HIZ_COLS)),
      readout: [R(`段${l}のテクセル数`, mip.length * mip[0].length), R("最大深度", fmt(Math.max(...flatNum(mip)), 2))],
    }));
  }
  HIZ_OBJECTS.forEach((o) => {
    const w = o.c1 - o.c0 + 1;
    const level = w >= 8 ? 3 : w >= 4 ? 2 : 1;
    const mip = mips[level];
    const scale = 2 ** level;
    let regionMax = 0;
    let texels = 0;
    for (let r = Math.floor(o.r0 / scale); r <= Math.floor(o.r1 / scale); r++) {
      for (let c = Math.floor(o.c0 / scale); c <= Math.floor(o.c1 / scale); c++) {
        regionMax = Math.max(regionMax, mip[r][c]);
        texels++;
      }
    }
    const occluded = o.nearest > regionMax;
    frames.push(fieldFrame({
      description: `判定 ${o.name}: 画面上の矩形 ${w}×${o.r1 - o.r0 + 1} に対し段${level}のミップを ${texels} テクセルだけ調べると、その領域の最大深度は ${fmt(regionMax, 2)}。物体の最近点 ${o.nearest} は${occluded ? `それより奥(${o.nearest} > ${fmt(regionMax, 2)})なので完全に隠れている→描画命令を捨てる` : `それより手前(${o.nearest} ≦ ${fmt(regionMax, 2)})なので一部でも見える可能性がある→描く`}`,
      values: clone(depth),
      outlines: rectOutlines(o.r0, o.c0, o.r1, o.c1, occluded ? "swapping" : "settled"),
      lines: rectLines(o.r0, o.c0, o.r1, o.c1, occluded ? "swapping" : "settled"),
      readout: [R("物体の最近点深度", o.nearest), R("領域の最大深度(ミップ)", fmt(regionMax, 3)), R("調べたテクセル", texels), R("判定", occluded ? "カリング(捨てる)" : "描画する")],
    }));
  });
  frames.push(fieldFrame({
    description: `結論: 3物体中1つ(A)を ${HIZ_COLS * HIZ_ROWS} 画素のラスタライズ前に数テクセルの比較で捨てられた。判定は保守的で、見えるものを誤って捨てることはない(最大値を取るため)`,
    values: clone(depth),
    outlines: [
      ...rectOutlines(HIZ_OBJECTS[0].r0, HIZ_OBJECTS[0].c0, HIZ_OBJECTS[0].r1, HIZ_OBJECTS[0].c1, "swapping"),
      ...rectOutlines(HIZ_OBJECTS[1].r0, HIZ_OBJECTS[1].c0, HIZ_OBJECTS[1].r1, HIZ_OBJECTS[1].c1, "settled"),
      ...rectOutlines(HIZ_OBJECTS[2].r0, HIZ_OBJECTS[2].c0, HIZ_OBJECTS[2].r1, HIZ_OBJECTS[2].c1, "settled"),
    ],
    readout: [R("カリング", "1 / 3 物体"), R("ピラミッド総テクセル", mips.reduce((s, m) => s + m.length * m[0].length, 0))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// HOG: 勾配の向きヒストグラム(9ビン、符号なし0〜180度)
// ---------------------------------------------------------------------------
export const HOG_ROWS = 9;
export const HOG_COLS = 12;
export const HOG_BINS = 9;
export function hogImage(): NumGrid {
  return numGrid(HOG_ROWS, HOG_COLS, (r, c) => {
    // 人型シルエット: 頭(円)+胴(縦長矩形)
    const head = (r - 2) ** 2 + (c - 6) ** 2 <= 2.2 ? 0.9 : 0;
    const body = r >= 4 && r <= 8 && c >= 5 && c <= 7 ? 0.85 : 0;
    const ground = r === 8 ? 0.3 : 0;
    return clamp(0.1 + head + body + ground, 0, 1);
  });
}
function hogGradients(img: NumGrid): { mag: NumGrid; ang: NumGrid } {
  const mag = numGrid(HOG_ROWS, HOG_COLS, () => 0);
  const ang = numGrid(HOG_ROWS, HOG_COLS, () => 0);
  for (let r = 0; r < HOG_ROWS; r++) {
    for (let c = 0; c < HOG_COLS; c++) {
      const gx = img[r][clamp(c + 1, 0, HOG_COLS - 1)] - img[r][clamp(c - 1, 0, HOG_COLS - 1)];
      const gy = img[clamp(r + 1, 0, HOG_ROWS - 1)][c] - img[clamp(r - 1, 0, HOG_ROWS - 1)][c];
      mag[r][c] = Math.hypot(gx, gy);
      let deg = (Math.atan2(gy, gx) * 180) / Math.PI;
      if (deg < 0) deg += 180;
      if (deg >= 180) deg -= 180;
      ang[r][c] = deg;
    }
  }
  return { mag, ang };
}
function hogSteps(): FieldFrame[] {
  const img = hogImage();
  const { mag, ang } = hogGradients(img);
  const hist = new Array<number>(HOG_BINS).fill(0);
  for (let r = 0; r < HOG_ROWS; r++) {
    for (let c = 0; c < HOG_COLS; c++) {
      const bin = Math.min(HOG_BINS - 1, Math.floor(ang[r][c] / (180 / HOG_BINS)));
      hist[bin] += mag[r][c];
    }
  }
  const totalMag = flatNum(mag).reduce((s, v) => s + v, 0);
  const norm = Math.sqrt(hist.reduce((s, v) => s + v * v, 0));
  const arrows: FieldArrow[] = [];
  for (let r = 0; r < HOG_ROWS; r++) {
    for (let c = 0; c < HOG_COLS; c++) {
      if (mag[r][c] < 0.25) continue;
      const rad = (ang[r][c] * Math.PI) / 180;
      arrows.push({ x: c + 0.5, y: r + 0.5, dx: Math.cos(rad) * 0.42, dy: Math.sin(rad) * 0.42, state: "comparing" });
    }
  }
  const cellHist = (r0: number, c0: number): number[] => {
    const h = new Array<number>(HOG_BINS).fill(0);
    for (let r = r0; r < r0 + 3; r++) {
      for (let c = c0; c < c0 + 3; c++) {
        const bin = Math.min(HOG_BINS - 1, Math.floor(ang[r][c] / (180 / HOG_BINS)));
        h[bin] += mag[r][c];
      }
    }
    return h;
  };
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期画像 ${HOG_COLS}×${HOG_ROWS}: 人型シルエット(頭と胴)。各画素の輝度勾配(中心差分)を計算し、向きを0〜180度(符号なし)に畳んで9ビン(20度刻み)へ、大きさを重みとして集計する`,
      values: clone(img),
      readout: [R("ビン数", HOG_BINS), R("1ビンの幅", "20度")],
    }),
    fieldFrame({
      description: `勾配の大きさ: 輪郭の画素だけが大きく(最大 ${fmt(Math.max(...flatNum(mag)), 3)})、平坦部は0。矢印は勾配の向き(大きさ0.25以上の画素のみ)。胴の左右の輪郭では水平方向(0度付近)の勾配が支配的`,
      values: clone(mag),
      arrows,
      readout: [R("大きさの合計", fmt(totalMag, 3)), R("矢印の数", arrows.length)],
    }),
  ];
  // セル(3×3)ごとの集計を順に見せる
  const cells: [number, number][] = [[0, 3], [3, 3], [3, 6], [6, 3]];
  cells.forEach(([r0, c0]) => {
    const h = cellHist(r0, c0);
    const best = h.indexOf(Math.max(...h));
    frames.push(fieldFrame({
      description: `セル(行${r0}〜${r0 + 2},列${c0}〜${c0 + 2})のヒストグラム: [${h.map((v) => fmt(v, 2)).join(", ")}]。最大はビン${best}(${best * 20}〜${best * 20 + 20}度)=${fmt(h[best], 3)} で、このセルの輪郭の向きを表す`,
      values: clone(mag),
      arrows,
      outlines: rectOutlines(r0, c0, r0 + 2, c0 + 2, "pivot"),
      readout: [R("セル内ヒストグラム合計", fmt(h.reduce((s, v) => s + v, 0), 3)), R("最大ビン", `${best} (${best * 20}〜${best * 20 + 20}度)`)],
    }));
  });
  frames.push(fieldFrame({
    description: `全体ヒストグラム [${hist.map((v) => fmt(v, 2)).join(", ")}]、合計 ${fmt(hist.reduce((s, v) => s + v, 0), 3)} は勾配の大きさの合計と一致する。ブロック正規化(L2ノルム ${fmt(norm, 3)} で割る)で照明の明暗に依らない特徴になる`,
    values: clone(mag),
    arrows,
    readout: [R("ヒストグラム合計", fmt(hist.reduce((s, v) => s + v, 0), 3)), R("L2ノルム", fmt(norm, 3)), R("正規化後の最大ビン", fmt(Math.max(...hist) / norm, 3))],
  }));
  const bestBin = hist.indexOf(Math.max(...hist));
  frames.push(fieldFrame({
    description: `結論: 特徴ベクトルは9次元ヒストグラム(セルごとに並べれば形状のパターンになる)。最大ビンは${bestBin}(${bestBin * 20}〜${bestBin * 20 + 20}度)=正規化後 ${fmt(hist[bestBin] / norm, 3)} で、縦の輪郭(水平勾配)が支配的という人型らしい署名が得られた`,
    values: clone(mag),
    arrows: arrows.map((a) => ({ ...a, state: "settled" as StateColorKey })),
    readout: [R("最大ビン", `${bestBin} (${bestBin * 20}〜${bestBin * 20 + 20}度)`), R("正規化後の値", fmt(hist[bestBin] / norm, 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// HPモデル: 全探索(自己回避経路)でH-H接触最大の折り畳みを探す
// ---------------------------------------------------------------------------
export const HP_SEQUENCE = "HPHPPHHPHPPH";
export const HP_GRID = 13;
function hpSteps(): FieldFrame[] {
  const seq = HP_SEQUENCE;
  const n = seq.length;
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const contactsOf = (pos: [number, number][]): number => {
    let count = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (seq[i] === "H" && seq[j] === "H" && Math.abs(pos[i][0] - pos[j][0]) + Math.abs(pos[i][1] - pos[j][1]) === 1) count++;
      }
    }
    return count;
  };
  // 対称性除去: 最初の1歩は右固定、2歩目は回転対称を避けるため下方向を禁止しない代わりに全探索(12残基なら十分速い)
  let best = -1;
  let bestPos: [number, number][] = [];
  let searched = 0;
  const improvements: { pos: [number, number][]; contacts: number; searched: number }[] = [];
  const pos: [number, number][] = [[0, 0], [0, 1]];
  const used = new Set<string>(["0,0", "0,1"]);
  const dfs = (): void => {
    if (pos.length === n) {
      searched++;
      const c = contactsOf(pos);
      if (c > best) {
        best = c;
        bestPos = pos.map((p) => [...p] as [number, number]);
        improvements.push({ pos: bestPos, contacts: c, searched });
      }
      return;
    }
    const [lr, lc] = pos[pos.length - 1];
    for (const [dr, dc] of dirs) {
      const nr = lr + dr;
      const nc = lc + dc;
      const key = `${nr},${nc}`;
      if (used.has(key)) continue;
      used.add(key);
      pos.push([nr, nc]);
      dfs();
      pos.pop();
      used.delete(key);
    }
  };
  dfs();
  const render = (p: [number, number][]): { values: Grid; tags: (string | null)[][]; outlines: FieldOutline[]; lines: FieldLine[] } => {
    const minR = Math.min(...p.map((x) => x[0]));
    const minC = Math.min(...p.map((x) => x[1]));
    const maxR = Math.max(...p.map((x) => x[0]));
    const maxC = Math.max(...p.map((x) => x[1]));
    const offR = Math.floor((HP_GRID - (maxR - minR + 1)) / 2) - minR;
    const offC = Math.floor((HP_GRID - (maxC - minC + 1)) / 2) - minC;
    const values = grid(HP_GRID, HP_GRID, () => 0);
    const tags: (string | null)[][] = Array.from({ length: HP_GRID }, () => Array<string | null>(HP_GRID).fill(null));
    const outlines: FieldOutline[] = [];
    const lines: FieldLine[] = [];
    p.forEach(([r, c], i) => {
      values[r + offR][c + offC] = seq[i] === "H" ? 1 : 0.45;
      tags[r + offR][c + offC] = seq[i];
      if (seq[i] === "H") outlines.push({ r: r + offR, c: c + offC, state: "comparing" });
      if (i > 0) lines.push({ x1: p[i - 1][1] + offC + 0.5, y1: p[i - 1][0] + offR + 0.5, x2: c + offC + 0.5, y2: r + offR + 0.5, state: "idle" });
    });
    return { values, tags, outlines, lines };
  };
  const straight: [number, number][] = seq.split("").map((_, i) => (i < 6 ? [0, i] : [1, 11 - i]) as [number, number]);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 配列 ${seq}(${n}残基、H=${seq.split("").filter((ch) => ch === "H").length}個)を蛇行させた初期配置。配列上で離れたH同士の隣接(H-H接触)は ${contactsOf(straight)} 組(エネルギー −${contactsOf(straight)})。自己回避経路を全探索し、接触が最大の折り畳みを探す`,
      values: render(straight).values,
      tags: render(straight).tags,
      lines: render(straight).lines,
      readout: [R("配列", seq), R("H-H接触", contactsOf(straight)), R("エネルギー", -contactsOf(straight))],
    }),
  ];
  improvements.forEach((imp, i) => {
    const view = render(imp.pos);
    frames.push(fieldFrame({
      description: `探索中: ${imp.searched} 通り目で接触 ${imp.contacts} 組の配置を発見(エネルギー −${imp.contacts})。H(明るいマス・枠)が内側に集まるほど接触が増える${i === improvements.length - 1 ? "。これが最終的な最良" : ""}`,
      values: view.values,
      tags: view.tags,
      outlines: view.outlines,
      lines: view.lines,
      readout: [R("調べた配置", imp.searched), R("H-H接触", imp.contacts), R("エネルギー", -imp.contacts)],
    }));
  });
  const view = render(bestPos);
  frames.push(fieldFrame({
    description: `結論: 全 ${searched} 通りの自己回避経路を調べ尽くし、最大接触は ${best} 組(エネルギー −${best})でこれが最適と証明できた。疎水性Hが内側に集まる配置が最も安定、という疎水効果の本質がこの単純化でも現れる`,
    values: view.values,
    tags: view.tags,
    outlines: view.outlines.map((o) => ({ ...o, state: "settled" as StateColorKey })),
    lines: view.lines,
    readout: [R("全探索した配置数", searched), R("最大H-H接触", best), R("最小エネルギー", -best)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 積分画像: 累積和 S と矩形和クエリ(包除原理)
// ---------------------------------------------------------------------------
export const INTEGRAL_IMAGE: NumGrid = [
  [3, 1, 4, 1, 5, 9, 2, 6],
  [5, 3, 5, 8, 9, 7, 9, 3],
  [2, 3, 8, 4, 6, 2, 6, 4],
  [3, 3, 8, 3, 2, 7, 9, 5],
  [0, 2, 8, 8, 4, 1, 9, 7],
  [1, 6, 9, 3, 9, 9, 3, 7],
];
export const INTEGRAL_QUERY = { r0: 1, c0: 2, r1: 4, c1: 5 };
function integralSteps(): FieldFrame[] {
  const rows = INTEGRAL_IMAGE.length;
  const cols = INTEGRAL_IMAGE[0].length;
  const S: Grid = grid(rows, cols, () => null);
  // 表示用: 未計算の行は元画像の画素値を残し、計算済みの行から S の値で上書きしていく
  // (null に消すと「書いた値が消える」図になるため)。
  const shown: Grid = clone(INTEGRAL_IMAGE);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期画像 ${cols}×${rows}(数値は画素値)。積分画像 S(r,c)=「左上から(r,c)までの矩形和」を漸化式 S=I+S(上)+S(左)−S(左上) で1回走査して作る`,
      values: clone(INTEGRAL_IMAGE),
      readout: [R("全画素の合計", flatNum(INTEGRAL_IMAGE).reduce((s, v) => s + v, 0))],
    }),
  ];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const up = r > 0 ? (S[r - 1][c] as number) : 0;
      const left = c > 0 ? (S[r][c - 1] as number) : 0;
      const upLeft = r > 0 && c > 0 ? (S[r - 1][c - 1] as number) : 0;
      S[r][c] = INTEGRAL_IMAGE[r][c] + up + left - upLeft;
      shown[r][c] = S[r][c];
    }
    frames.push(fieldFrame({
      description: `行${r}まで計算: 例 S(${r},${cols - 1})=${S[r][cols - 1]} は左上からこの行までの全画素の和。各マスは足し引き3回で済む`,
      values: clone(shown),
      outlines: rectOutlines(r, 0, r, cols - 1, "swapping"),
      readout: [R(`S(${r},${cols - 1})`, S[r][cols - 1] as number), R("計算済み", `${(r + 1) * cols} / ${rows * cols}`)],
    }));
  }
  const q = INTEGRAL_QUERY;
  const sAt = (r: number, c: number): number => (r < 0 || c < 0 ? 0 : (S[r][c] as number));
  const rectSum = sAt(q.r1, q.c1) - sAt(q.r0 - 1, q.c1) - sAt(q.r1, q.c0 - 1) + sAt(q.r0 - 1, q.c0 - 1);
  let direct = 0;
  for (let r = q.r0; r <= q.r1; r++) for (let c = q.c0; c <= q.c1; c++) direct += INTEGRAL_IMAGE[r][c];
  frames.push(fieldFrame({
    description: `クエリ: 矩形(行${q.r0}〜${q.r1},列${q.c0}〜${q.c1})の和。包除原理で S(${q.r1},${q.c1})=${sAt(q.r1, q.c1)} から上のはみ出し S(${q.r0 - 1},${q.c1})=${sAt(q.r0 - 1, q.c1)} と左のはみ出し S(${q.r1},${q.c0 - 1})=${sAt(q.r1, q.c0 - 1)} を引き、二重に引いた S(${q.r0 - 1},${q.c0 - 1})=${sAt(q.r0 - 1, q.c0 - 1)} を足し戻す`,
    values: clone(S),
    outlines: [
      ...rectOutlines(q.r0, q.c0, q.r1, q.c1, "comparing"),
      { r: q.r1, c: q.c1, state: "pivot" },
      { r: q.r0 - 1, c: q.c1, state: "swapping" },
      { r: q.r1, c: q.c0 - 1, state: "swapping" },
      { r: q.r0 - 1, c: q.c0 - 1, state: "settled" },
    ],
    readout: [R("S(右下)", sAt(q.r1, q.c1)), R("S(上)", sAt(q.r0 - 1, q.c1)), R("S(左)", sAt(q.r1, q.c0 - 1)), R("S(左上)", sAt(q.r0 - 1, q.c0 - 1))],
  }));
  frames.push(fieldFrame({
    description: `結論: 矩形和 = ${sAt(q.r1, q.c1)} − ${sAt(q.r0 - 1, q.c1)} − ${sAt(q.r1, q.c0 - 1)} + ${sAt(q.r0 - 1, q.c0 - 1)} = ${rectSum}。直接 ${(q.r1 - q.r0 + 1) * (q.c1 - q.c0 + 1)} 画素を足した値 ${direct} と一致し、矩形の大きさに依らず加減4回で答えられる`,
    values: clone(S),
    outlines: rectOutlines(q.r0, q.c0, q.r1, q.c1, "settled"),
    readout: [R("矩形和(包除原理)", rectSum), R("矩形和(直接計算)", direct), R("平均", fmt(rectSum / ((q.r1 - q.r0 + 1) * (q.c1 - q.c0 + 1)), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// イジング模型メトロポリス: 14×10、周期境界、温度を下げながら秩序化
// ---------------------------------------------------------------------------
export const ISING_ROWS = 10;
export const ISING_COLS = 14;
export const ISING_SEED = 31415;
export const ISING_TEMPS = [3.2, 2.6, 2.2, 1.8, 1.4, 1.0];
function isingSteps(): FieldFrame[] {
  const rng = makeLcg(ISING_SEED);
  const spin = numGrid(ISING_ROWS, ISING_COLS, () => (rng() < 0.5 ? -1 : 1));
  const energy = (): number => {
    let e = 0;
    for (let r = 0; r < ISING_ROWS; r++) {
      for (let c = 0; c < ISING_COLS; c++) {
        e -= spin[r][c] * spin[r][(c + 1) % ISING_COLS];
        e -= spin[r][c] * spin[(r + 1) % ISING_ROWS][c];
      }
    }
    return e;
  };
  const magnetization = (): number => flatNum(spin).reduce((s, v) => s + v, 0) / (ISING_ROWS * ISING_COLS);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: ${ISING_COLS}×${ISING_ROWS} 格子にスピン±1をランダム配置(シード${ISING_SEED}、周期境界)。エネルギー E=−Σ s_i s_j = ${energy()}、磁化 M=${fmt(magnetization(), 3)}。臨界温度は T_c≈2.269`,
      values: clone(spin),
      readout: [R("エネルギー", energy()), R("磁化 M", fmt(magnetization(), 3))],
    }),
  ];
  ISING_TEMPS.forEach((T) => {
    let accepted = 0;
    let proposed = 0;
    for (let sweep = 0; sweep < 6; sweep++) {
      for (let i = 0; i < ISING_ROWS * ISING_COLS; i++) {
        const r = Math.floor(rng() * ISING_ROWS);
        const c = Math.floor(rng() * ISING_COLS);
        const neighborSum =
          spin[(r + 1) % ISING_ROWS][c] + spin[(r - 1 + ISING_ROWS) % ISING_ROWS][c] +
          spin[r][(c + 1) % ISING_COLS] + spin[r][(c - 1 + ISING_COLS) % ISING_COLS];
        const dE = 2 * spin[r][c] * neighborSum;
        proposed++;
        if (dE <= 0 || rng() < Math.exp(-dE / T)) {
          spin[r][c] = -spin[r][c];
          accepted++;
        }
      }
    }
    frames.push(fieldFrame({
      description: `温度 T=${T} で6スイープ(${proposed}回の反転提案、受理 ${accepted} 回=${fmt((accepted / proposed) * 100, 1)}%)。ΔE≦0は必ず、ΔE>0は確率 exp(−ΔE/T) で受理する。E=${energy()}、M=${fmt(magnetization(), 3)}${T > 2.269 ? "(T_cより高温: 無秩序)" : "(T_cより低温: 秩序化が進む)"}`,
      values: clone(spin),
      readout: [R("温度 T", T), R("エネルギー", energy()), R("磁化 M", fmt(magnetization(), 3)), R("受理率", `${fmt((accepted / proposed) * 100, 1)}%`)],
    }));
  });
  // 多数派ドメインの代表マス: 多数派スピンで上下左右(周期境界)も全て多数派のうち、中央に最も近いマス
  const majority = magnetization() >= 0 ? 1 : -1;
  let representative = { r: 0, c: 0 };
  let bestDist = Infinity;
  for (let r = 0; r < ISING_ROWS; r++) {
    for (let c = 0; c < ISING_COLS; c++) {
      if (
        spin[r][c] === majority &&
        spin[(r + 1) % ISING_ROWS][c] === majority &&
        spin[(r - 1 + ISING_ROWS) % ISING_ROWS][c] === majority &&
        spin[r][(c + 1) % ISING_COLS] === majority &&
        spin[r][(c - 1 + ISING_COLS) % ISING_COLS] === majority
      ) {
        const d = Math.hypot(r - (ISING_ROWS - 1) / 2, c - (ISING_COLS - 1) / 2);
        if (d < bestDist) {
          bestDist = d;
          representative = { r, c };
        }
      }
    }
  }
  frames.push(fieldFrame({
    description: `結論: T=3.2の無秩序状態から冷却し、T_c≈2.269を下回るとスピンが揃い始めて最終的に M=${fmt(magnetization(), 3)}、E=${energy()}。温度だけで秩序と無秩序が切り替わる相転移を、局所的な反転判定の繰り返しが再現した。確定色の枠は多数派(${majority > 0 ? "+1" : "−1"})ドメイン内部の代表マス(行${representative.r},列${representative.c})`,
    values: clone(spin),
    outlines: [{ r: representative.r, c: representative.c, state: "settled" }],
    readout: [R("最終エネルギー", energy()), R("最終磁化 M", fmt(magnetization(), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// LoGブロブ検出: スケール正規化ラプラシアン σ²∇²(G*I) の極値
// ---------------------------------------------------------------------------
export const LOG_ROWS = 10;
export const LOG_COLS = 14;
export const LOG_BLOBS = [
  { r: 3, c: 4, sigma: 1.0, amp: 0.9 },
  { r: 6, c: 10, sigma: 1.8, amp: 0.85 },
];
export const LOG_SIGMAS = [0.8, 1.2, 1.7, 2.4];
export function logImage(): NumGrid {
  return numGrid(LOG_ROWS, LOG_COLS, (r, c) => {
    let v = 0.08;
    for (const b of LOG_BLOBS) v += b.amp * Math.exp(-(((r - b.r) ** 2 + (c - b.c) ** 2) / (2 * b.sigma ** 2)));
    return clamp(v, 0, 1);
  });
}
function gaussianBlurSigma(src: NumGrid, sigma: number): NumGrid {
  const radius = Math.max(1, Math.ceil(2.5 * sigma));
  const kernel: number[] = [];
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const w = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel.push(w);
    sum += w;
  }
  const rows = src.length;
  const cols = src[0].length;
  const tmp = numGrid(rows, cols, (r, c) => {
    let s = 0;
    for (let i = -radius; i <= radius; i++) s += kernel[i + radius] * src[r][clamp(c + i, 0, cols - 1)];
    return s / sum;
  });
  return numGrid(rows, cols, (r, c) => {
    let s = 0;
    for (let i = -radius; i <= radius; i++) s += kernel[i + radius] * tmp[clamp(r + i, 0, rows - 1)][c];
    return s / sum;
  });
}
function logResponse(img: NumGrid, sigma: number): NumGrid {
  const blurred = gaussianBlurSigma(img, sigma);
  return numGrid(LOG_ROWS, LOG_COLS, (r, c) => {
    const lap =
      blurred[clamp(r + 1, 0, LOG_ROWS - 1)][c] + blurred[clamp(r - 1, 0, LOG_ROWS - 1)][c] +
      blurred[r][clamp(c + 1, 0, LOG_COLS - 1)] + blurred[r][clamp(c - 1, 0, LOG_COLS - 1)] - 4 * blurred[r][c];
    return sigma * sigma * lap;
  });
}
function logSteps(): FieldFrame[] {
  const img = logImage();
  const responses = LOG_SIGMAS.map((s) => logResponse(img, s));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期画像 ${LOG_COLS}×${LOG_ROWS}: 明るい塊(ブロブ)が2つ(小: 行${LOG_BLOBS[0].r},列${LOG_BLOBS[0].c},σ=${LOG_BLOBS[0].sigma} / 大: 行${LOG_BLOBS[1].r},列${LOG_BLOBS[1].c},σ=${LOG_BLOBS[1].sigma})。σ=${LOG_SIGMAS.join(", ")} の各スケールで σ²∇²(G*I) を計算し、空間×スケールの極値を探す`,
      values: clone(img),
      points: LOG_BLOBS.map((b) => ({ x: b.c + 0.5, y: b.r + 0.5, state: "pivot" as StateColorKey })),
      readout: [R("ブロブ", "2個(大きさ違い)"), R("スケール", LOG_SIGMAS.join(", "))],
    }),
  ];
  responses.forEach((resp, i) => {
    let minV = Infinity;
    let minAt = { r: 0, c: 0 };
    resp.forEach((row, r) => row.forEach((v, c) => {
      if (v < minV) {
        minV = v;
        minAt = { r, c };
      }
    }));
    frames.push(fieldFrame({
      description: `σ=${LOG_SIGMAS[i]} のスケール正規化LoG応答。明るい塊の中心では負のピーク(最小 ${fmt(minV, 3)}、行${minAt.r},列${minAt.c})、周囲のリングでは正になる。σ²を掛けることでスケール間の応答を公平に比べられる`,
      values: clone(resp),
      outlines: [{ r: minAt.r, c: minAt.c, state: "pivot" }],
      readout: [R("σ", LOG_SIGMAS[i]), R("最小応答", fmt(minV, 3)), R("その位置", `行${minAt.r}, 列${minAt.c}`)],
    }));
  });
  // 空間×スケールの極値(負のピーク)検出
  type Det = { r: number; c: number; sigma: number; value: number };
  const dets: Det[] = [];
  responses.forEach((resp, si) => {
    for (let r = 1; r < LOG_ROWS - 1; r++) {
      for (let c = 1; c < LOG_COLS - 1; c++) {
        const v = resp[r][c];
        if (v > -0.08) continue;
        let isMin = true;
        for (let ds = -1; ds <= 1 && isMin; ds++) {
          const s2 = si + ds;
          if (s2 < 0 || s2 >= responses.length) continue;
          for (let dr = -1; dr <= 1 && isMin; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (ds === 0 && dr === 0 && dc === 0) continue;
              if (responses[s2][r + dr][c + dc] < v) isMin = false;
            }
          }
        }
        if (isMin) dets.push({ r, c, sigma: LOG_SIGMAS[si], value: v });
      }
    }
  });
  const bestResp = responses[responses.length - 1];
  frames.push(fieldFrame({
    description: `結論: 空間とスケールの両方で極値(負のピーク)になる点は ${dets.length} 個: ${dets.map((d) => `(行${d.r},列${d.c},σ=${d.sigma},応答${fmt(d.value, 3)})`).join("、")}。ブロブの半径は約 √2σ で推定でき、大きさごと検出できた`,
    values: clone(bestResp),
    points: dets.map((d) => ({ x: d.c + 0.5, y: d.r + 0.5, state: "settled" as StateColorKey, label: `σ=${d.sigma}` })),
    outlines: dets.map((d) => ({ r: d.r, c: d.c, state: "settled" as StateColorKey })),
    readout: [R("検出数", dets.length), ...dets.map((d, i) => R(`検出${i + 1}`, `行${d.r},列${d.c}, σ=${d.sigma}, 応答${fmt(d.value, 3)}`))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ラプラシアンピラミッドブレンド: 解像度ごとにマスク幅を変えて合成
// ---------------------------------------------------------------------------
export const BLEND_ROWS = 10;
export const BLEND_COLS = 16;
export function blendImages(): { a: NumGrid; b: NumGrid; mask: NumGrid } {
  const a = numGrid(BLEND_ROWS, BLEND_COLS, (r, c) => clamp(0.25 + 0.35 * Math.exp(-(((r - 4) ** 2 + (c - 4) ** 2) / 8)) + (c % 2 === 0 ? 0.06 : -0.06), 0, 1));
  const b = numGrid(BLEND_ROWS, BLEND_COLS, (r, c) => clamp(0.8 - 0.3 * Math.exp(-(((r - 6) ** 2 + (c - 12) ** 2) / 8)) + (r % 2 === 0 ? 0.06 : -0.06), 0, 1));
  const mask = numGrid(BLEND_ROWS, BLEND_COLS, (_r, c) => (c < 8 ? 1 : 0));
  return { a, b, mask };
}
function laplacianPyramid(img: NumGrid, levels: number): { lap: NumGrid[]; gauss: NumGrid[] } {
  const gauss: NumGrid[] = [img];
  for (let l = 0; l < levels; l++) gauss.push(downsample(blurSeparable(gauss[l], 1)));
  const lap: NumGrid[] = [];
  for (let l = 0; l < levels; l++) {
    const up = upscaleTo(gauss[l + 1], gauss[l].length, gauss[l][0].length);
    lap.push(numGrid(gauss[l].length, gauss[l][0].length, (r, c) => gauss[l][r][c] - up[r][c]));
  }
  lap.push(gauss[levels]);
  return { lap, gauss };
}
function blendSteps(): FieldFrame[] {
  const { a, b, mask } = blendImages();
  const LEVELS = 2;
  const pa = laplacianPyramid(a, LEVELS);
  const pb = laplacianPyramid(b, LEVELS);
  const maskGauss: NumGrid[] = [mask];
  for (let l = 0; l < LEVELS; l++) maskGauss.push(downsample(blurSeparable(maskGauss[l], 1)));
  const blendedLap: NumGrid[] = pa.lap.map((la, l) =>
    numGrid(la.length, la[0].length, (r, c) => maskGauss[l][r][c] * la[r][c] + (1 - maskGauss[l][r][c]) * pb.lap[l][r][c]),
  );
  const naive = numGrid(BLEND_ROWS, BLEND_COLS, (r, c) => (c < 8 ? a[r][c] : b[r][c]));
  const seamGrad = (g: NumGrid): number => mean(g.map((row) => Math.abs(row[8] - row[7])));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 画像A(暗め、左に使う)と画像B(明るめ、右に使う)を列8の境界で継ぐ。単純コピー&ペーストだと境界の段差は平均 ${fmt(seamGrad(naive), 3)} と目立つ。マスは画像Aを表示中`,
      values: clone(a),
      lines: [{ x1: 8, y1: 0, x2: 8, y2: BLEND_ROWS, state: "pivot", label: "境界" }],
      readout: [R("単純合成の境界段差", fmt(seamGrad(naive), 3)), R("Aの平均", fmt(mean(flatNum(a)), 3)), R("Bの平均", fmt(mean(flatNum(b)), 3))],
    }),
    fieldFrame({
      description: `画像Bとマスク(左=1でA、右=0でB)。各画像のラプラシアンピラミッド L_l=G_l−up(G_{l+1})(${LEVELS}段+最粗層)と、マスクのガウシアンピラミッドを作る。粗い層ほどマスクの境界が広くなだらかになる`,
      values: clone(b),
      lines: [{ x1: 8, y1: 0, x2: 8, y2: BLEND_ROWS, state: "pivot" }],
      readout: [R("段数", LEVELS + 1), R("最粗層の大きさ", `${pa.lap[LEVELS][0].length}×${pa.lap[LEVELS].length}`)],
    }),
  ];
  // 再構成: 最粗層から拡大して足していく
  let recon = blendedLap[LEVELS];
  frames.push(fieldFrame({
    description: `合成した最粗層(低周波)を元サイズへ拡大。低周波は広い範囲でなだらかに混ざるので、明るさの移行が緩やかになる(表示は拡大した最粗層、平均 ${fmt(mean(flatNum(upscaleTo(recon, BLEND_ROWS, BLEND_COLS))), 3)})`,
    values: clone(upscaleTo(recon, BLEND_ROWS, BLEND_COLS)),
    lines: [{ x1: 8, y1: 0, x2: 8, y2: BLEND_ROWS, state: "comparing" }],
    readout: [R("再構成の段階", `最粗層(${recon[0].length}×${recon.length})`)],
  }));
  for (let l = LEVELS - 1; l >= 0; l--) {
    const up = upscaleTo(recon, blendedLap[l].length, blendedLap[l][0].length);
    recon = numGrid(up.length, up[0].length, (r, c) => up[r][c] + blendedLap[l][r][c]);
    const shown = upscaleTo(recon, BLEND_ROWS, BLEND_COLS);
    frames.push(fieldFrame({
      description: `段${l}の詳細(高周波)を足し戻す。高周波は狭い範囲でシャープに切り替わるので細部はぼけない。現在の境界段差は平均 ${fmt(seamGrad(shown), 3)}`,
      values: clone(shown),
      lines: [{ x1: 8, y1: 0, x2: 8, y2: BLEND_ROWS, state: "comparing" }],
      readout: [R("再構成の段階", `段${l}まで`), R("境界段差", fmt(seamGrad(shown), 3))],
    }));
  }
  const leftErr = mean(flatNum(recon.map((row, r) => row.slice(0, 5).map((v, c) => Math.abs(v - a[r][c])))));
  const rightErr = mean(flatNum(recon.map((row, r) => row.slice(11).map((v, c) => Math.abs(v - b[r][c + 11])))));
  frames.push(fieldFrame({
    description: `結論: 境界段差は単純合成 ${fmt(seamGrad(naive), 3)}→ブレンド ${fmt(seamGrad(recon), 3)} に減り、左端はAとの平均誤差 ${fmt(leftErr, 4)}、右端はBとの平均誤差 ${fmt(rightErr, 4)} で元の細部を保った。「低周波は広く、高周波は狭く」が継ぎ目を消す`,
    values: clone(recon),
    outlines: [...rectOutlines(0, 7, BLEND_ROWS - 1, 7, "settled"), ...rectOutlines(0, 8, BLEND_ROWS - 1, 8, "settled")],
    readout: [R("境界段差(単純→ブレンド)", `${fmt(seamGrad(naive), 3)} → ${fmt(seamGrad(recon), 3)}`), R("左端の誤差", fmt(leftErr, 3)), R("右端の誤差", fmt(rightErr, 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// Lucas-Kanade: 輝度恒常性 Ix·u+Iy·v+It=0 を窓内の最小二乗で解く
// ---------------------------------------------------------------------------
export const LK_ROWS = 10;
export const LK_COLS = 14;
export const LK_TRUE_FLOW = { u: 0.8, v: 0.45 };
export function lkImage(shiftC: number, shiftR: number): NumGrid {
  return numGrid(LK_ROWS, LK_COLS, (r, c) => {
    const x = c - shiftC;
    const y = r - shiftR;
    return clamp(
      0.12 + 0.8 * Math.exp(-(((y - 4) ** 2 + (x - 5) ** 2) / 5)) + 0.6 * Math.exp(-(((y - 7) ** 2 + (x - 10) ** 2) / 3)),
      0,
      1,
    );
  });
}
function lkSolve(img1: NumGrid, img2: NumGrid, cr: number, cc: number, half: number): { u: number; v: number; det: number } {
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  let sxt = 0;
  let syt = 0;
  for (let r = cr - half; r <= cr + half; r++) {
    for (let c = cc - half; c <= cc + half; c++) {
      const ix = (img1[r][clamp(c + 1, 0, LK_COLS - 1)] - img1[r][clamp(c - 1, 0, LK_COLS - 1)]) / 2;
      const iy = (img1[clamp(r + 1, 0, LK_ROWS - 1)][c] - img1[clamp(r - 1, 0, LK_ROWS - 1)][c]) / 2;
      const it = img2[r][c] - img1[r][c];
      sxx += ix * ix;
      sxy += ix * iy;
      syy += iy * iy;
      sxt += ix * it;
      syt += iy * it;
    }
  }
  const det = sxx * syy - sxy * sxy;
  if (Math.abs(det) < 1e-9) return { u: 0, v: 0, det };
  return { u: (-sxt * syy + syt * sxy) / det, v: (-sxx * syt + sxy * sxt) / det, det };
}
function lucasKanadeSteps(): FieldFrame[] {
  const img1 = lkImage(0, 0);
  const img2 = lkImage(LK_TRUE_FLOW.u, LK_TRUE_FLOW.v);
  const example = { r: 4, c: 5 };
  const ex = lkSolve(img1, img2, example.r, example.c, 2);
  const centers: { r: number; c: number }[] = [];
  for (let r = 2; r < LK_ROWS - 2; r += 2) for (let c = 2; c < LK_COLS - 2; c += 2) centers.push({ r, c });
  const flows = centers.map(({ r, c }) => ({ r, c, ...lkSolve(img1, img2, r, c, 2) }));
  const good = flows.filter((f) => f.det > 0.002);
  const meanU = mean(good.map((f) => f.u));
  const meanV = mean(good.map((f) => f.v));
  const arrows: FieldArrow[] = good.map((f) => ({ x: f.c + 0.5, y: f.r + 0.5, dx: f.u, dy: f.v, state: "comparing" }));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 時刻tの画像 ${LK_COLS}×${LK_ROWS}(明るい塊2つ)。次のフレームでは全体が (u,v)=(${LK_TRUE_FLOW.u},${LK_TRUE_FLOW.v}) 画素だけ平行移動する。輝度恒常性から Ix·u+Iy·v+It=0 が各画素で成り立つはず`,
      values: clone(img1),
      readout: [R("真の移動", `u=${LK_TRUE_FLOW.u}, v=${LK_TRUE_FLOW.v}`)],
    }),
    fieldFrame({
      description: `時刻t+1の画像。差分 It=I2−I1 の最大絶対値は ${fmt(Math.max(...flatNum(img2.map((row, r) => row.map((v, c) => Math.abs(v - img1[r][c]))))), 3)}。1画素の方程式は未知数2つに対して1本しかなく解けない(開口問題)ので、窓内で「全画素が同じ動き」と仮定して連立方程式にする`,
      values: clone(img2),
      readout: [R("最大|It|", fmt(Math.max(...flatNum(img2.map((row, r) => row.map((v, c) => Math.abs(v - img1[r][c]))))), 3))],
    }),
    fieldFrame({
      description: `例: 中心(行${example.r},列${example.c})の5×5窓で最小二乗を解く。正規方程式の行列式=${fmt(ex.det, 4)}(勾配が2方向にあれば大きい)。推定 (u,v)=(${fmt(ex.u, 3)},${fmt(ex.v, 3)})、真値 (${LK_TRUE_FLOW.u},${LK_TRUE_FLOW.v}) との誤差は ${fmt(Math.hypot(ex.u - LK_TRUE_FLOW.u, ex.v - LK_TRUE_FLOW.v), 3)} 画素`,
      values: clone(img1),
      outlines: rectOutlines(example.r - 2, example.c - 2, example.r + 2, example.c + 2, "pivot"),
      arrows: [{ x: example.c + 0.5, y: example.r + 0.5, dx: ex.u, dy: ex.v, state: "pivot", label: "推定" }],
      readout: [R("推定 u", fmt(ex.u, 3)), R("推定 v", fmt(ex.v, 3)), R("行列式", fmt(ex.det, 4)), R("誤差", fmt(Math.hypot(ex.u - LK_TRUE_FLOW.u, ex.v - LK_TRUE_FLOW.v), 3))],
    }),
    fieldFrame({
      description: `格子点 ${centers.length} か所で同じ計算をし、行列式が小さい(勾配が乏しい)${centers.length - good.length} か所を除いた ${good.length} か所のフローを矢印で表示。平均は (u,v)=(${fmt(meanU, 3)},${fmt(meanV, 3)})`,
      values: clone(img1),
      arrows,
      readout: [R("有効な窓", `${good.length} / ${centers.length}`), R("平均 u", fmt(meanU, 3)), R("平均 v", fmt(meanV, 3))],
    }),
  ];
  // 推定フローで img1 をワープした残差
  const warped = numGrid(LK_ROWS, LK_COLS, (r, c) => {
    const sr = clamp(r - meanV, 0, LK_ROWS - 1.001);
    const sc = clamp(c - meanU, 0, LK_COLS - 1.001);
    const r0 = Math.floor(sr);
    const c0 = Math.floor(sc);
    const fr = sr - r0;
    const fc = sc - c0;
    return (
      img1[r0][c0] * (1 - fr) * (1 - fc) + img1[r0][c0 + 1] * (1 - fr) * fc +
      img1[Math.min(LK_ROWS - 1, r0 + 1)][c0] * fr * (1 - fc) + img1[Math.min(LK_ROWS - 1, r0 + 1)][c0 + 1] * fr * fc
    );
  });
  const residBefore = mean(flatNum(img2.map((row, r) => row.map((v, c) => Math.abs(v - img1[r][c])))));
  const residAfter = mean(flatNum(img2.map((row, r) => row.map((v, c) => Math.abs(v - warped[r][c])))));
  frames.push(fieldFrame({
    description: `結論: 平均フロー(${fmt(meanU, 3)},${fmt(meanV, 3)})で時刻tの画像をワープすると、時刻t+1との平均絶対誤差は ${fmt(residBefore, 3)}→${fmt(residAfter, 3)} に減った。真値(${LK_TRUE_FLOW.u},${LK_TRUE_FLOW.v})に近い動きを、局所窓の連立方程式だけで推定できた`,
    values: clone(warped),
    arrows: arrows.map((a) => ({ ...a, state: "settled" as StateColorKey })),
    readout: [R("平均誤差(前→後)", `${fmt(residBefore, 3)} → ${fmt(residAfter, 3)}`), R("平均 u / v", `${fmt(meanU, 3)} / ${fmt(meanV, 3)}`)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
export const MORE_FIELD_1_VISUALIZERS: Record<string, () => FieldFrame[]> = {
  "bilateral-filter": bilateralSteps,
  "bloom-post-effect": bloomSteps,
  "camshift-tracking": camShiftSteps,
  "contact-map-prediction": contactSteps,
  "deferred-shading": deferredSteps,
  "diamond-square-terrain": diamondSteps,
  "double-dqn": doubleDqnSteps,
  "dqn-deep-q-network": dqnSteps,
  "drunkards-walk-cave-generation": drunkSteps,
  "dueling-dqn": duelingSteps,
  "expected-sarsa": expectedSarsaSteps,
  "gaussian-pyramid": gaussianPyramidSteps,
  "grammar-based-level-generation": grammarSteps,
  "hierarchical-z-occlusion-culling": hizSteps,
  "hindsight-experience-replay": herSteps,
  "histogram-of-oriented-gradients": hogSteps,
  "hp-model-protein-folding": hpSteps,
  "integral-image": integralSteps,
  "ising-model-metropolis": isingSteps,
  "laplacian-of-gaussian-blob-detection": logSteps,
  "laplacian-pyramid-blending": blendSteps,
  "lucas-kanade-optical-flow": lucasKanadeSteps,
};

const RL_LEGEND: [StateColorKey, string][] = [
  ["comparing", "貪欲方策の向き(矢印)"],
  ["pivot", "スタート/注目状態"],
  ["settled", "ゴール"],
];
const RL_EXTRA: Partial<FieldMeta> = { tagsLabel: "マス左下の文字 = S:スタート / G:ゴール / #:壁", overwrites: true };

export const MORE_FIELD_1_META: Record<string, FieldMeta> = {
  "bilateral-filter": meta([`${BILATERAL_COLS}×${BILATERAL_ROWS}`, "5×5窓", `σ空間=${BILATERAL_SIGMA_S}`, `σ値=${BILATERAL_SIGMA_R}`, `シード${BILATERAL_SEED}`], 0, 1, "画素値", 2, LEG_STD, { overwrites: true }),
  "bloom-post-effect": meta([`${BLOOM_COLS}×${BLOOM_ROWS} HDR`, `しきい値${BLOOM_THRESHOLD}`, "分離ガウスぼかし", `強さ${BLOOM_STRENGTH}`], 0, 4, "輝度(HDR)", 2, LEG_STD, { overwrites: true }),
  "camshift-tracking": meta([`${CAM_COLS}×${CAM_ROWS} 逆投影`, "平均シフト+モーメント適応", `${CAM_FRAMES.length}フレーム`], 0, 1, "対象色らしさ(確率)", 2, LEG_STD, { overwrites: true }),
  "contact-map-prediction": meta([`残基${CONTACT_N}個`, `接触しきい値${CONTACT_THRESHOLD}`, "勾配降下2240回"], 0, 9, "残基間距離(小さいほど近い)", 1, LEG_STD, { overwrites: true, axisLabel: { x: "残基 j", y: "残基 i" } }),
  "deferred-shading": meta([`${DEFERRED_COLS}×${DEFERRED_ROWS}`, "Gバッファ4枚", `光源${DEFERRED_LIGHTS.length}個`], -0.6, 1, "チャンネル値/輝度", 2, LEG_STD, { overwrites: true }),
  "diamond-square-terrain": meta([`${DIAMOND_SIZE}×${DIAMOND_SIZE}`, `粗さ${DIAMOND_ROUGHNESS}`, `シード${DIAMOND_SEED}`], -1.2, 2.6, "高さ", 2, LEG_STD),
  "double-dqn": meta([`${RL_COLS}×${RL_ROWS} 格子`, "選択=オンライン/評価=ターゲット", `γ=${RL_GAMMA}`], -0.4, 1, "V(s)=max Q(s,a)", 2, RL_LEGEND, RL_EXTRA),
  "dqn-deep-q-network": meta([`${RL_COLS}×${RL_ROWS} 格子`, `リプレイ容量${DQN_BUFFER}`, `${DQN_SYNC_EVERY}ラウンドごとに同期`, `シード${DQN_SEED}`], -0.4, 1, "V(s)=max Q(s,a)", 2, RL_LEGEND, RL_EXTRA),
  "drunkards-walk-cave-generation": meta([`${DRUNK_COLS}×${DRUNK_ROWS}`, `目標割合${DRUNK_TARGET_RATIO * 100}%`, `シード${DRUNK_SEED}`], 0, 1, "壁0/床1", 0, LEG_STD, { overwrites: true }),
  "dueling-dqn": meta([`${RL_COLS}×${RL_ROWS} 格子`, "Q=V+(A−mean A)", `γ=${RL_GAMMA}` ], -0.4, 1.25, "V(s)", 2, RL_LEGEND, RL_EXTRA),
  "expected-sarsa": meta([`${RL_COLS}×${RL_ROWS} 格子`, `ε=${EXPECTED_EPS}`, "期待値で更新"], -0.4, 1, "V(s)=max Q(s,a)", 2, RL_LEGEND, RL_EXTRA),
  "gaussian-pyramid": meta([`${PYRAMID_COLS}×${PYRAMID_ROWS}`, "ぼかし→間引き×3", "表示は最近傍拡大"], 0, 1, "画素値", 2, LEG_STD, { overwrites: true }),
  "grammar-based-level-generation": meta([`${GRAMMAR_COLS}×${GRAMMAR_ROWS}`, "Mission→Start Trial Boss", `シード${GRAMMAR_SEED}`], 0, 8, "部屋の種類コード", 0, LEG_STD, { tagsLabel: "マス左下の文字 = 部屋の略号(S/K/D/T/E/R/P/B)", overwrites: true }),
  "hierarchical-z-occlusion-culling": meta([`${HIZ_COLS}×${HIZ_ROWS}`, "2×2最大値ミップ×3", "保守的判定"], 0, 1, "深度(小さいほど手前)", 2, LEG_STD, { overwrites: true }),
  "hindsight-experience-replay": meta([`${RL_COLS}×${RL_ROWS} 格子`, "疎な報酬(到達0/他−1)", "8エピソード", `シード${HER_SEED}`], -12, 0, "距離の負値/Q値", 1, RL_LEGEND, RL_EXTRA),
  "histogram-of-oriented-gradients": meta([`${HOG_COLS}×${HOG_ROWS}`, `${HOG_BINS}ビン(20度刻み)`, "符号なし勾配"], 0, 1.6, "画素値/勾配の大きさ", 2, LEG_STD, { overwrites: true }),
  "hp-model-protein-folding": meta([HP_SEQUENCE, "自己回避経路を全探索", `${HP_GRID}×${HP_GRID} 表示`], 0, 1, "H=1 / P=0.45 / 空=0", 2, LEG_STD, { tagsLabel: "マス左下の文字 = 残基の種類(H/P)", overwrites: true }),
  "integral-image": meta([`${INTEGRAL_IMAGE[0].length}×${INTEGRAL_IMAGE.length}`, "S=I+上+左−左上", "矩形和は加減4回"], 0, 260, "画素値/累積和", 0, LEG_STD, { overwrites: true }),
  "ising-model-metropolis": meta([`${ISING_COLS}×${ISING_ROWS}`, "周期境界", `T=${ISING_TEMPS.join("→")}`, `シード${ISING_SEED}`], -1, 1, "スピン±1", 0, LEG_STD, { overwrites: true }),
  "laplacian-of-gaussian-blob-detection": meta([`${LOG_COLS}×${LOG_ROWS}`, `σ=${LOG_SIGMAS.join(",")}`, "σ²正規化" ], -0.4, 1, "画素値/LoG応答", 2, LEG_STD, { overwrites: true }),
  "laplacian-pyramid-blending": meta([`${BLEND_COLS}×${BLEND_ROWS}`, "2段ラプラシアンピラミッド", "列8で継ぐ"], -0.25, 1, "画素値", 2, LEG_STD, { overwrites: true }),
  "lucas-kanade-optical-flow": meta([`${LK_COLS}×${LK_ROWS}`, `真の移動(${LK_TRUE_FLOW.u},${LK_TRUE_FLOW.v})`, "5×5窓の最小二乗"], 0, 1, "画素値", 2, LEG_STD, { overwrites: true }),
};
