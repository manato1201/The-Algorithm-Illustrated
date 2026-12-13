import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import { fieldFrame, type FieldArrow, type FieldFrame, type FieldMeta, type FieldOutline } from "./field.ts";

import { RENDER_FIELD, RENDER_FIELD_META } from "./field-render.ts";
import { MORE_FIELD_1_META, MORE_FIELD_1_VISUALIZERS } from "./more-field-1-visualizers.ts";
import { MORE_FIELD_2_META, MORE_FIELD_2_VISUALIZERS } from "./more-field-2-visualizers.ts";
import { ZUKAN4_B08_META, ZUKAN4_B08_VISUALIZERS } from "./zukan4-b08-visualizers.ts";

export type { FieldFrame, FieldMeta } from "./field.ts";
export * from "./field-render.ts";

/**
 * 画像のマスの型(kind = "field")のレジストリ。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// パーリンノイズ(2 次元): 格子 4×2 区画・格子点 5×3 個の勾配・1 区画を 4×4 マスで標本化
// ---------------------------------------------------------------------------

export const PERLIN_CELLS_X = 4;
export const PERLIN_CELLS_Y = 2;
export const PERLIN_SAMPLES = 4;
export const PERLIN_SEED = 7;
/** 単位ベクトルの勾配のとき、2 次元のパーリンノイズの値は ±√2/2 に収まる。 */
export const PERLIN_LIMIT = Math.SQRT1_2;
export const perlinFade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

/** 格子点 (i, j) の勾配(固定シードで角度を決めた単位ベクトル)。gradients[j][i]。 */
export function perlinGradients(): [number, number][][] {
  const rng = makeLcg(PERLIN_SEED);
  return Array.from({ length: PERLIN_CELLS_Y + 1 }, () =>
    Array.from({ length: PERLIN_CELLS_X + 1 }, () => {
      const angle = rng() * Math.PI * 2;
      return [Math.cos(angle), Math.sin(angle)] as [number, number];
    }),
  );
}

export type PerlinParts = { corners: { i: number; j: number; offset: [number, number]; dot: number }[]; u: number; v: number; value: number };

/** 格子の座標 (px, py) のノイズ値と、その内訳(4 隅の内積・補間の重み)。 */
export function perlinAt(gradients: [number, number][][], px: number, py: number): PerlinParts {
  const i0 = Math.min(Math.floor(px), PERLIN_CELLS_X - 1);
  const j0 = Math.min(Math.floor(py), PERLIN_CELLS_Y - 1);
  const corners = [
    [i0, j0],
    [i0 + 1, j0],
    [i0, j0 + 1],
    [i0 + 1, j0 + 1],
  ].map(([i, j]) => {
    const offset: [number, number] = [px - i, py - j];
    const g = gradients[j][i];
    return { i, j, offset, dot: g[0] * offset[0] + g[1] * offset[1] };
  });
  const u = perlinFade(px - i0);
  const v = perlinFade(py - j0);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const value = lerp(lerp(corners[0].dot, corners[1].dot, u), lerp(corners[2].dot, corners[3].dot, u), v);
  return { corners, u, v, value };
}

/** マス (r, c) の中心の、格子の座標。 */
export const perlinSamplePoint = (r: number, c: number): [number, number] => [(c + 0.5) / PERLIN_SAMPLES, (r + 0.5) / PERLIN_SAMPLES];

export type PerlinRun = { frames: FieldFrame[]; values: number[][]; gradients: [number, number][][] };

export function perlinRun(): PerlinRun {
  const gradients = perlinGradients();
  const rows = PERLIN_CELLS_Y * PERLIN_SAMPLES;
  const cols = PERLIN_CELLS_X * PERLIN_SAMPLES;
  const values: (number | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null));
  const full = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => perlinAt(gradients, ...perlinSamplePoint(r, c)).value));
  const snapshot = () => values.map((row) => [...row]);
  const arrows = (active: Set<string> = new Set(), state: StateColorKey = "comparing"): FieldArrow[] =>
    gradients.flatMap((row, j) =>
      row.map((g, i) => ({
        x: i * PERLIN_SAMPLES,
        y: j * PERLIN_SAMPLES,
        dx: g[0] * 1.25,
        dy: g[1] * 1.25,
        state: active.has(`${i},${j}`) ? state : ("pivot" as StateColorKey),
      })),
    );
  const cellOutlines = (ci: number, cj: number, state: StateColorKey): FieldOutline[] => {
    const out: FieldOutline[] = [];
    for (let r = cj * PERLIN_SAMPLES; r < (cj + 1) * PERLIN_SAMPLES; r++)
      for (let c = ci * PERLIN_SAMPLES; c < (ci + 1) * PERLIN_SAMPLES; c++) out.push({ r, c, state });
    return out;
  };

  const frames: FieldFrame[] = [
    fieldFrame({
      description: `格子点(${PERLIN_CELLS_X + 1}×${PERLIN_CELLS_Y + 1} 個)ごとに、向きだけを乱数で決めた長さ 1 の勾配ベクトルを置く(シード ${PERLIN_SEED})。マスの値はまだ無い`,
      values: snapshot(),
      arrows: arrows(),
      readout: [
        { label: "格子の区画", value: `${PERLIN_CELLS_X} × ${PERLIN_CELLS_Y}` },
        { label: "1 区画のマス", value: `${PERLIN_SAMPLES} × ${PERLIN_SAMPLES}` },
        { label: "値の範囲", value: `±√2/2 ≈ ±${fmt(PERLIN_LIMIT, 3)}` },
      ],
    }),
  ];

  // 1 マスの内訳: 4 隅の勾配と、隅からの差分ベクトルの内積を、fade の重みで混ぜる
  const ex = { r: 1, c: 2 };
  const [epx, epy] = perlinSamplePoint(ex.r, ex.c);
  const parts = perlinAt(gradients, epx, epy);
  const corners0 = new Set(parts.corners.map((k) => `${k.i},${k.j}`));
  frames.push(
    fieldFrame({
      description: `例: マス(行${ex.r}, 列${ex.c})の値。囲む 4 隅それぞれで「勾配 · 隅からの差分」の内積をとり、fade(t)=6t⁵−15t⁴+10t³ の重みで混ぜる → ${fmt(parts.value, 4)}`,
      values: snapshot(),
      arrows: arrows(corners0),
      outlines: [{ r: ex.r, c: ex.c, state: "pivot" }],
      lines: parts.corners.map((k) => ({
        x1: k.i * PERLIN_SAMPLES,
        y1: k.j * PERLIN_SAMPLES,
        x2: ex.c + 0.5,
        y2: ex.r + 0.5,
        state: "comparing" as StateColorKey,
        dashed: true,
      })),
      points: [{ x: ex.c + 0.5, y: ex.r + 0.5, state: "pivot" }],
      readout: [
        ...parts.corners.map((k) => ({ label: `隅(${k.i},${k.j}) の内積`, value: fmt(k.dot, 4) })),
        { label: "重み u, v", value: `${fmt(parts.u, 3)}, ${fmt(parts.v, 3)}` },
        { label: "値", value: fmt(parts.value, 4) },
      ],
    }),
  );

  for (let cj = 0; cj < PERLIN_CELLS_Y; cj++) {
    for (let ci = 0; ci < PERLIN_CELLS_X; ci++) {
      const active = new Set([`${ci},${cj}`, `${ci + 1},${cj}`, `${ci},${cj + 1}`, `${ci + 1},${cj + 1}`]);
      frames.push(
        fieldFrame({
          description: `区画(${ci}, ${cj}): この区画のマスは、囲む 4 つの格子点の勾配だけで決まる`,
          values: snapshot(),
          arrows: arrows(active),
          outlines: cellOutlines(ci, cj, "comparing"),
          readout: [...active].map((key) => {
            const [i, j] = key.split(",").map(Number);
            const g = gradients[j][i];
            return { label: `勾配(${i},${j})`, value: `(${fmt(g[0], 2)}, ${fmt(g[1], 2)})` };
          }),
        }),
      );
      let lo = Infinity;
      let hi = -Infinity;
      for (let r = cj * PERLIN_SAMPLES; r < (cj + 1) * PERLIN_SAMPLES; r++) {
        for (let c = ci * PERLIN_SAMPLES; c < (ci + 1) * PERLIN_SAMPLES; c++) {
          values[r][c] = full[r][c];
          lo = Math.min(lo, full[r][c]);
          hi = Math.max(hi, full[r][c]);
        }
      }
      frames.push(
        fieldFrame({
          description: `区画(${ci}, ${cj}) の ${PERLIN_SAMPLES * PERLIN_SAMPLES} マスを計算した(最小 ${fmt(lo, 3)}・最大 ${fmt(hi, 3)})。隣の区画とは格子点の勾配を共有するので、境目でなめらかにつながる`,
          values: snapshot(),
          arrows: arrows(active, "settled"),
          outlines: cellOutlines(ci, cj, "swapping"),
          readout: [
            { label: "最小", value: fmt(lo, 4) },
            { label: "最大", value: fmt(hi, 4) },
          ],
        }),
      );
    }
  }

  const flat = full.flat();
  frames.push(
    fieldFrame({
      description: `全 ${rows * cols} マスを計算した。値は ${fmt(Math.min(...flat), 3)}〜${fmt(Math.max(...flat), 3)}(±√2/2 の内側)。格子点ちょうどの位置では値が 0 になる`,
      values: snapshot(),
      arrows: arrows(new Set(gradients.flatMap((row, j) => row.map((_, i) => `${i},${j}`))), "settled"),
      readout: [
        { label: "最小", value: fmt(Math.min(...flat), 4) },
        { label: "最大", value: fmt(Math.max(...flat), 4) },
      ],
    }),
  );
  return { frames, values: full, gradients };
}

export const perlinNoiseSteps = (): FieldFrame[] => perlinRun().frames;

// ---------------------------------------------------------------------------
// ブレゼンハムの線分: (1,1) → (14,6)、整数の誤差項 D だけで y を上げるか決める
// ---------------------------------------------------------------------------

export const BRESENHAM_COLS = 16;
export const BRESENHAM_ROWS = 8;
export const BRESENHAM_FROM: readonly [number, number] = [1, 1];
export const BRESENHAM_TO: readonly [number, number] = [14, 6];

export type BresenhamRun = { frames: FieldFrame[]; pixels: [number, number][]; errors: number[] };

export function bresenhamRun(): BresenhamRun {
  const [x0, y0] = BRESENHAM_FROM;
  const [x1, y1] = BRESENHAM_TO;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const rowOf = (y: number) => BRESENHAM_ROWS - 1 - y;
  const ideal = (x: number) => y0 + (dy / dx) * (x - x0);
  const values: (number | null)[][] = Array.from({ length: BRESENHAM_ROWS }, () => Array(BRESENHAM_COLS).fill(null));
  const notes: (string | null)[] = Array(BRESENHAM_COLS).fill(null);
  const snapshot = () => values.map((row) => [...row]);
  const line = { x1: x0 + 0.5, y1: rowOf(y0) + 0.5, x2: x1 + 0.5, y2: rowOf(y1) + 0.5, state: "idle" as StateColorKey, dashed: true, label: "理想の線" };
  const ends = [
    { x: x0 + 0.5, y: rowOf(y0) + 0.5, state: "pivot" as StateColorKey },
    { x: x1 + 0.5, y: rowOf(y1) + 0.5, state: "pivot" as StateColorKey },
  ];
  const pixels: [number, number][] = [[x0, y0]];
  const errors: number[] = [];
  let D = 2 * dy - dx;
  let y = y0;
  values[rowOf(y0)][x0] = Math.abs(ideal(x0) - y0);
  notes[x0] = "始点";
  const chosen = (): FieldOutline[] => pixels.map(([px, py]) => ({ r: rowOf(py), c: px, state: "settled" as StateColorKey }));

  const frames: FieldFrame[] = [
    fieldFrame({
      description: `(${x0},${y0}) から (${x1},${y1}) へ線を引く。dx=${dx}、dy=${dy}(傾き ${fmt(dy / dx, 3)} < 1 なので x を 1 ずつ進める)。誤差項の初期値 D = 2dy − dx = ${D}`,
      values: snapshot(),
      outlines: chosen(),
      lines: [line],
      points: ends,
      columnNotes: [...notes],
      readout: [
        { label: "dx, dy", value: `${dx}, ${dy}` },
        { label: "D₀ = 2dy − dx", value: String(D) },
        { label: "D の増分", value: `上げない: +2dy = +${2 * dy} / 上げる: +2(dy−dx) = ${2 * (dy - dx)}` },
      ],
    }),
  ];

  for (let x = x0 + 1; x <= x1; x++) {
    const before = D;
    errors.push(before);
    const up = D > 0;
    const lowDist = Math.abs(ideal(x) - y);
    const highDist = Math.abs(ideal(x) - (y + 1));
    values[rowOf(y)][x] = lowDist;
    values[rowOf(y + 1)][x] = highDist;
    if (up) {
      y++;
      D += 2 * (dy - dx);
    } else {
      D += 2 * dy;
    }
    notes[x] = String(before);
    const other = up ? y - 1 : y + 1;
    const outlines = [...chosen(), { r: rowOf(other), c: x, state: "comparing" as StateColorKey }, { r: rowOf(y), c: x, state: "pivot" as StateColorKey }];
    pixels.push([x, y]);
    frames.push(
      fieldFrame({
        description: `x=${x}: D=${before} ${up ? "> 0 → 線は上のマスに近い。y を 1 上げる" : "≦ 0 → 線は下のマスに近い。y はそのまま"}(候補の距離 下 ${fmt(lowDist, 3)}・上 ${fmt(highDist, 3)})。D を ${up ? `${2 * (dy - dx)}` : `+${2 * dy}`} して ${D}`,
        values: snapshot(),
        outlines,
        lines: [line],
        points: ends,
        columnNotes: [...notes],
        readout: [
          { label: "D(判断に使う値)", value: String(before) },
          { label: "選んだマス", value: `(${x}, ${y})` },
          { label: "次の D", value: String(D) },
        ],
      }),
    );
  }

  frames.push(
    fieldFrame({
      description: `${pixels.length} マスで線ができた。足し算と比較だけ(浮動小数点も割り算も使わない)で、どの列でも理想の線から 0.5 以内のマスを選んでいる`,
      values: snapshot(),
      outlines: pixels.map(([px, py]) => ({ r: rowOf(py), c: px, state: "settled" as StateColorKey })),
      lines: [line],
      points: ends,
      columnNotes: [...notes],
      readout: [
        { label: "マスの数", value: String(pixels.length) },
        { label: "最大の距離", value: fmt(Math.max(...pixels.map(([px, py]) => Math.abs(ideal(px) - py))), 3) },
      ],
    }),
  );
  return { frames, pixels, errors };
}

export const bresenhamSteps = (): FieldFrame[] => bresenhamRun().frames;

// ---------------------------------------------------------------------------

export const FIELD_VISUALIZERS: Record<string, () => FieldFrame[]> = {
  "perlin-noise": perlinNoiseSteps,
  "bresenham-line-algorithm": bresenhamSteps,
  ...RENDER_FIELD,
  // more-field-*-visualizers.ts(可視化未対応379件のうち格子型43件)
  ...MORE_FIELD_1_VISUALIZERS,
  ...MORE_FIELD_2_VISUALIZERS,
  ...ZUKAN4_B08_VISUALIZERS,
};

export const FIELD_META: Record<string, FieldMeta> = {
  "perlin-noise": {
    chips: ["2 次元", `格子 ${PERLIN_CELLS_X}×${PERLIN_CELLS_Y} 区画`, `1 区画 ${PERLIN_SAMPLES}×${PERLIN_SAMPLES} マス`, "fade 6t⁵−15t⁴+10t³", `シード ${PERLIN_SEED}`],
    range: { min: -PERLIN_LIMIT, max: PERLIN_LIMIT, label: "ノイズの値" },
    decimals: 2,
    axisLabel: { x: "x(マス)", y: "y(マス)" },
    legend: [
      { key: "pivot", label: "格子点の勾配ベクトル・例のマス" },
      { key: "comparing", label: "いま使う 4 つの勾配・計算する区画" },
      { key: "swapping", label: "いま値を書いた区画" },
      { key: "settled", label: "使い終えた勾配" },
    ],
  },
  "bresenham-line-algorithm": {
    chips: [`(${BRESENHAM_FROM.join(",")}) → (${BRESENHAM_TO.join(",")})`, "整数の誤差項 D", "0 ≦ 傾き ≦ 1", "マスの数値 = 理想の線との縦の距離"],
    range: { min: 0, max: 1.5, label: "理想の線との縦の距離(近いほど明るい)", reverse: true },
    decimals: 2,
    xLabels: Array.from({ length: BRESENHAM_COLS }, (_, i) => String(i)),
    yLabels: Array.from({ length: BRESENHAM_ROWS }, (_, r) => String(BRESENHAM_ROWS - 1 - r)),
    axisLabel: { x: "x", y: "y" },
    columnNotesLabel: "D",
    legend: [
      { key: "pivot", label: "いま選んだマス・端点" },
      { key: "comparing", label: "選ばなかった候補" },
      { key: "settled", label: "線になったマス" },
    ],
  },
  ...RENDER_FIELD_META,
  ...MORE_FIELD_1_META,
  ...MORE_FIELD_2_META,
  ...ZUKAN4_B08_META,
};
