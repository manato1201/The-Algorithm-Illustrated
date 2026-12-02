import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import { fieldFrame, type FieldFrame, type FieldLine, type FieldMeta, type FieldOutline, type FieldPoint } from "./field.ts";

/**
 * field 型のうち、画像を作る 2 件(ウォーリーノイズ・Z バッファ)。
 * 座標はマスの単位(x = 列、y = 行。左上が (0, 0)、マス (r, c) の中心は (c+0.5, r+0.5))。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// ウォーリーノイズ(2 次元): セルごとに特徴点を 1 つ置き、各マスの値 = いちばん近い特徴点までの距離(F1)
// ---------------------------------------------------------------------------

export const WORLEY_CELL = 4;
export const WORLEY_CELLS_X = 3;
export const WORLEY_CELLS_Y = 2;
export const WORLEY_COLS = WORLEY_CELL * WORLEY_CELLS_X;
export const WORLEY_ROWS = WORLEY_CELL * WORLEY_CELLS_Y;
export const WORLEY_SEED = 11;
/** 濃淡の範囲(固定)。このシードの最大の F1 は約 4.06(verify が範囲内かを確かめる)。理論上の上限はセルの対角 √2·セル ≒ 5.66。 */
export const WORLEY_LIMIT = 4.5;
/** 見せるマス(自分のセルの隣の 8 セルまでしか調べなくてよいことが分かる、角のセルの中のマス)。 */
export const WORLEY_SAMPLE = { r: 2, c: 2 };

export type WorleyPoint = { x: number; y: number; cx: number; cy: number };

/** セル (cx, cy) の特徴点(固定シードの乱数でセルの内側に置く)。points[cy][cx]。 */
export function worleyPoints(): WorleyPoint[][] {
  const rng = makeLcg(WORLEY_SEED);
  return Array.from({ length: WORLEY_CELLS_Y }, (_, cy) =>
    Array.from({ length: WORLEY_CELLS_X }, (_, cx) => ({
      x: (cx + rng()) * WORLEY_CELL,
      y: (cy + rng()) * WORLEY_CELL,
      cx,
      cy,
    })),
  );
}

/** マス (r, c) の中心から、自分のセルと隣の 8 セルにある特徴点まで。 */
export function worleyCandidates(points: WorleyPoint[][], r: number, c: number): WorleyPoint[] {
  const cx = Math.floor(c / WORLEY_CELL);
  const cy = Math.floor(r / WORLEY_CELL);
  const out: WorleyPoint[] = [];
  for (let j = cy - 1; j <= cy + 1; j++)
    for (let i = cx - 1; i <= cx + 1; i++) if (j >= 0 && j < WORLEY_CELLS_Y && i >= 0 && i < WORLEY_CELLS_X) out.push(points[j][i]);
  return out;
}

const worleyDistance = (p: WorleyPoint, r: number, c: number): number => Math.hypot(p.x - (c + 0.5), p.y - (r + 0.5));

export function worleyNearest(points: WorleyPoint[][], r: number, c: number): { point: WorleyPoint; distance: number } {
  let best: WorleyPoint | null = null;
  let distance = Infinity;
  for (const p of worleyCandidates(points, r, c)) {
    const d = worleyDistance(p, r, c);
    if (d < distance) {
      distance = d;
      best = p;
    }
  }
  return { point: best as WorleyPoint, distance };
}

/** マスの中心から特徴点への線。始点を、マスの数字(中心に書く)を避けて少し点の側へずらす。 */
function worleyLink(r: number, c: number, p: WorleyPoint, state: StateColorKey, dashed: boolean): FieldLine {
  const cx = c + 0.5;
  const cy = r + 0.5;
  const d = Math.hypot(p.x - cx, p.y - cy) || 1;
  const off = Math.min(0.34, d * 0.45) / d;
  return { x1: cx + (p.x - cx) * off, y1: cy + (p.y - cy) * off, x2: p.x, y2: p.y, state, dashed };
}

export type WorleyRun = { frames: FieldFrame[]; values: number[][]; points: WorleyPoint[][] };

export function worleyRun(): WorleyRun {
  const points = worleyPoints();
  const flat = points.flat();
  const values: (number | null)[][] = Array.from({ length: WORLEY_ROWS }, () => Array(WORLEY_COLS).fill(null));
  const snapshot = () => values.map((row) => [...row]);
  const full = Array.from({ length: WORLEY_ROWS }, (_, r) => Array.from({ length: WORLEY_COLS }, (_, c) => worleyNearest(points, r, c).distance));

  // セルの境目(薄い点線)
  const borders: FieldLine[] = [];
  for (let i = 1; i < WORLEY_CELLS_X; i++) borders.push({ x1: i * WORLEY_CELL, y1: 0, x2: i * WORLEY_CELL, y2: WORLEY_ROWS, state: "idle", dashed: true });
  for (let j = 1; j < WORLEY_CELLS_Y; j++) borders.push({ x1: 0, y1: j * WORLEY_CELL, x2: WORLEY_COLS, y2: j * WORLEY_CELL, state: "idle", dashed: true });
  const dots = (state: (p: WorleyPoint) => StateColorKey): FieldPoint[] => flat.map((p) => ({ x: p.x, y: p.y, state: state(p) }));

  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${WORLEY_CELLS_X}×${WORLEY_CELLS_Y} 個のセル(1 セル ${WORLEY_CELL}×${WORLEY_CELL} マス)に、特徴点を 1 つずつ固定シード ${WORLEY_SEED} の乱数で置く。各マスの値は「いちばん近い特徴点までの距離」(F1)。マスはまだ空`,
      values: snapshot(),
      lines: borders,
      points: dots(() => "pivot"),
      readout: [
        { label: "画像", value: `${WORLEY_COLS} × ${WORLEY_ROWS} マス` },
        { label: "特徴点", value: `${flat.length} 個(セルに 1 つ)` },
        { label: "値の範囲", value: `0 〜 ${fmt(WORLEY_LIMIT, 1)}(固定)` },
      ],
    }),
  ];

  // 1 マスの例: 候補は自分のセルと隣のセルの点だけ。そのうち最も近い点へのリンクを引く
  const { r: sr, c: sc } = WORLEY_SAMPLE;
  const cand = worleyCandidates(points, sr, sc);
  const near = worleyNearest(points, sr, sc);
  values[sr][sc] = near.distance;
  frames.push(
    fieldFrame({
      description: `例: マス(行${sr}, 列${sc})。自分のセルと隣のセルにある特徴点 ${cand.length} 個までの距離を測り、いちばん近い点(距離 ${fmt(near.distance, 3)})が値になる。さらに遠いセルの点は、自分のセルの点よりも必ず遠いので調べなくてよい`,
      values: snapshot(),
      outlines: [{ r: sr, c: sc, state: "pivot" }],
      lines: [
        ...borders,
        ...cand.map((p) => worleyLink(sr, sc, p, p === near.point ? "settled" : "comparing", p !== near.point)),
      ],
      points: dots((p) => (p === near.point ? "settled" : cand.includes(p) ? "comparing" : "idle")),
      readout: cand.map((p) => ({ label: `セル(${p.cx},${p.cy}) の点まで`, value: `${fmt(worleyDistance(p, sr, sc), 3)}${p === near.point ? "  ← 最小" : ""}` })),
    }),
  );

  for (let r = 0; r < WORLEY_ROWS; r++) {
    const links: FieldLine[] = [];
    let lo = Infinity;
    let hi = -Infinity;
    const used = new Set<WorleyPoint>();
    for (let c = 0; c < WORLEY_COLS; c++) {
      const n = worleyNearest(points, r, c);
      values[r][c] = n.distance;
      used.add(n.point);
      lo = Math.min(lo, n.distance);
      hi = Math.max(hi, n.distance);
      links.push(worleyLink(r, c, n.point, "comparing", true));
    }
    const outlines: FieldOutline[] = Array.from({ length: WORLEY_COLS }, (_, c) => ({ r, c, state: "swapping" as StateColorKey }));
    frames.push(
      fieldFrame({
        description: `行 ${r} の ${WORLEY_COLS} マスを計算(最小 ${fmt(lo, 3)}・最大 ${fmt(hi, 3)})。各マスから、いちばん近い特徴点へ線を引いた(使った点は ${used.size} 個)`,
        values: snapshot(),
        outlines,
        lines: links,
        points: dots((p) => (used.has(p) ? "comparing" : "idle")),
        readout: [
          { label: "最小", value: fmt(lo, 3) },
          { label: "最大", value: fmt(hi, 3) },
          { label: "計算したマス", value: `${(r + 1) * WORLEY_COLS} / ${WORLEY_ROWS * WORLEY_COLS}` },
        ],
      }),
    );
  }

  const all = full.flat();
  const nearZero = flat.map((p) => ({ p, r: Math.min(WORLEY_ROWS - 1, Math.floor(p.y)), c: Math.min(WORLEY_COLS - 1, Math.floor(p.x)) }));
  frames.push(
    fieldFrame({
      description: `全 ${all.length} マスを計算した(最小 ${fmt(Math.min(...all), 3)}・最大 ${fmt(Math.max(...all), 3)})。特徴点の近くは暗い谷、点から遠いセルの境目は明るい尾根になり、細胞のような模様ができる`,
      values: snapshot(),
      outlines: nearZero.map(({ r, c }) => ({ r, c, state: "settled" as StateColorKey })),
      points: dots(() => "settled"),
      readout: [
        { label: "最小", value: fmt(Math.min(...all), 3) },
        { label: "最大", value: fmt(Math.max(...all), 3) },
      ],
    }),
  );
  return { frames, values: full, points };
}

export const worleyNoiseSteps = (): FieldFrame[] => worleyRun().frames;

// ---------------------------------------------------------------------------
// Z バッファ: 12×8 マスの画面に、三角形 2 つと長方形 1 つを順に描く。マスごとの深度と、残った面
// ---------------------------------------------------------------------------

export const ZB_COLS = 12;
export const ZB_ROWS = 8;
/** 深度のクリア値(いちばん遠い)。小さいほど手前。 */
export const ZB_FAR = 1;

export type ZPrimitive = {
  id: string;
  name: string;
  kind: "triangle" | "rectangle";
  /** 頂点(マスの座標)。長方形は左上から時計回りの 4 頂点。 */
  verts: [number, number][];
  /** 頂点ごとの深度(三角形は頂点から補間する。長方形は一定)。 */
  depths: number[];
};

/** 描く順に A → B → C。A は斜めに傾いた面で、B(平らな面)の手前を通り抜ける。 */
export const ZB_PRIMS: ZPrimitive[] = [
  { id: "A", name: "A(傾いた三角形)", kind: "triangle", verts: [[0.5, 0.6], [11.4, 1.2], [3.2, 7.5]], depths: [0.85, 0.2, 0.62] },
  { id: "B", name: "B(平らな長方形)", kind: "rectangle", verts: [[4, 2], [9, 2], [9, 6], [4, 6]], depths: [0.5, 0.5, 0.5, 0.5] },
  { id: "C", name: "C(奥へ傾く三角形)", kind: "triangle", verts: [[6.6, 0.5], [11.6, 4.5], [5.6, 7.6]], depths: [0.3, 0.7, 0.9] },
];

const cross2 = (a: readonly number[], b: readonly number[], p: readonly number[]) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/** マスの中心 (x, y) が図形の内側か(辺の上も内側)。頂点の回り方に依らない。 */
export function zbInside(prim: ZPrimitive, x: number, y: number): boolean {
  let pos = 0;
  let neg = 0;
  prim.verts.forEach((v, i) => {
    const c = cross2(v, prim.verts[(i + 1) % prim.verts.length], [x, y]);
    if (c > 0) pos++;
    else if (c < 0) neg++;
  });
  return !(pos > 0 && neg > 0);
}

/** 図形の、(x, y) での深度。三角形は重心座標で頂点の深度を補間、長方形は一定。 */
export function zbDepth(prim: ZPrimitive, x: number, y: number): number {
  if (prim.kind === "rectangle") return prim.depths[0];
  const [a, b, c] = prim.verts;
  const area = cross2(a, b, c);
  const wa = cross2(b, c, [x, y]) / area;
  const wb = cross2(c, a, [x, y]) / area;
  const wc = cross2(a, b, [x, y]) / area;
  return wa * prim.depths[0] + wb * prim.depths[1] + wc * prim.depths[2];
}

/** 指定の順に描いたときの最終の深度と、残った面の番号(なければ −1)。 */
export function zbResult(order: number[] = ZB_PRIMS.map((_, i) => i)): { depth: number[][]; winner: number[][] } {
  const depth = Array.from({ length: ZB_ROWS }, () => Array<number>(ZB_COLS).fill(ZB_FAR));
  const winner = Array.from({ length: ZB_ROWS }, () => Array<number>(ZB_COLS).fill(-1));
  for (const pi of order) {
    const prim = ZB_PRIMS[pi];
    for (let r = 0; r < ZB_ROWS; r++) {
      for (let c = 0; c < ZB_COLS; c++) {
        if (!zbInside(prim, c + 0.5, r + 0.5)) continue;
        const z = zbDepth(prim, c + 0.5, r + 0.5);
        if (z < depth[r][c]) {
          depth[r][c] = z;
          winner[r][c] = pi;
        }
      }
    }
  }
  return { depth, winner };
}

export type ZBufferRun = {
  frames: FieldFrame[];
  depth: number[][];
  winner: number[][];
  /** 図形ごとの、覆ったマスの数・上書きしたマスの数・捨てたマスの数。 */
  stats: { covered: number; written: number; rejected: number }[];
};

export function zBufferRun(): ZBufferRun {
  const depth: number[][] = Array.from({ length: ZB_ROWS }, () => Array<number>(ZB_COLS).fill(ZB_FAR));
  const tags: (string | null)[][] = Array.from({ length: ZB_ROWS }, () => Array<string | null>(ZB_COLS).fill(null));
  const snap = () => depth.map((row) => [...row]);
  const tagSnap = () => tags.map((row) => [...row]);
  const stats: ZBufferRun["stats"] = [];
  const edges = (prim: ZPrimitive, state: StateColorKey): FieldLine[] =>
    prim.verts.map((v, i) => {
      const w = prim.verts[(i + 1) % prim.verts.length];
      return { x1: v[0], y1: v[1], x2: w[0], y2: w[1], state };
    });
  const vertexPoints = (prim: ZPrimitive, state: StateColorKey): FieldPoint[] =>
    prim.verts.map((v, i) => ({ x: v[0], y: v[1], state, label: prim.kind === "triangle" ? fmt(prim.depths[i], 2) : i === 0 ? fmt(prim.depths[0], 2) : undefined }));

  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${ZB_COLS}×${ZB_ROWS} マスの画面。深度バッファをすべて最も遠い値 ${ZB_FAR} で埋める。図形を 1 つずつ描き、マスの中心の深度がバッファより手前(小さい)ときだけ、深度と残す面を上書きする`,
      values: snap(),
      tags: tagSnap(),
      readout: [
        { label: "深度", value: "小さいほど手前(0 = いちばん手前)" },
        { label: "描く順", value: ZB_PRIMS.map((p) => p.id).join(" → ") },
        { label: "上書きの条件", value: "z_新 < z_バッファ" },
      ],
    }),
  ];

  ZB_PRIMS.forEach((prim) => {
    const covered: { r: number; c: number; z: number }[] = [];
    for (let r = 0; r < ZB_ROWS; r++) for (let c = 0; c < ZB_COLS; c++) if (zbInside(prim, c + 0.5, r + 0.5)) covered.push({ r, c, z: zbDepth(prim, c + 0.5, r + 0.5) });
    frames.push(
      fieldFrame({
        description: `${prim.name}を描く。マスの中心が図形の内側にあるマスは ${covered.length} 個。深度は${prim.kind === "triangle" ? `頂点の ${prim.depths.map((d) => fmt(d, 2)).join("・")} から補間する` : `どこでも ${fmt(prim.depths[0], 2)}(平らな面)`}`,
        values: snap(),
        tags: tagSnap(),
        outlines: covered.map(({ r, c }) => ({ r, c, state: "comparing" as StateColorKey })),
        lines: edges(prim, "comparing"),
        points: vertexPoints(prim, "comparing"),
        readout: [
          { label: "図形", value: prim.name },
          { label: "覆うマス", value: String(covered.length) },
          { label: "頂点の深度", value: prim.kind === "triangle" ? prim.depths.map((d) => fmt(d, 2)).join(" / ") : fmt(prim.depths[0], 2) },
        ],
      }),
    );

    const before = snap();
    const written: FieldOutline[] = [];
    const rejected: FieldOutline[] = [];
    for (const { r, c, z } of covered) {
      if (z < depth[r][c]) {
        depth[r][c] = z;
        tags[r][c] = prim.id;
        written.push({ r, c, state: "pivot" });
      } else rejected.push({ r, c, state: "swapping" });
    }
    stats.push({ covered: covered.length, written: written.length, rejected: rejected.length });
    const w0 = written[0];
    const x0 = rejected[0];
    const example = [
      w0 ? `例: マス(行${w0.r}, 列${w0.c})は ${fmt(depth[w0.r][w0.c], 2)} < ${fmt(before[w0.r][w0.c], 2)} なので上書き` : "",
      x0 ? `マス(行${x0.r}, 列${x0.c})は ${fmt(covered.find((k) => k.r === x0.r && k.c === x0.c)!.z, 2)} ≧ ${fmt(depth[x0.r][x0.c], 2)} なので捨てる` : "",
    ].filter(Boolean);
    frames.push(
      fieldFrame({
        description: `${prim.id} の深度テスト: ${written.length} マスは手前なので深度と面を上書き、${rejected.length} マスはすでに手前の面があるので捨てる。${example.join("。")}`,
        values: snap(),
        tags: tagSnap(),
        outlines: [...written, ...rejected],
        lines: edges(prim, "idle"),
        readout: [
          { label: "上書き", value: `${written.length} マス` },
          { label: "捨てた", value: `${rejected.length} マス` },
          { label: "いま残っている面", value: ZB_PRIMS.map((p) => `${p.id}=${tags.flat().filter((t) => t === p.id).length}`).join(" ") },
        ],
      }),
    );
  });

  const reversed = zbResult([2, 1, 0]);
  const finalDepth = depth;
  const orderFree = reversed.depth.every((row, r) => row.every((v, c) => Math.abs(v - finalDepth[r][c]) < 1e-12));
  const winnerCells: FieldOutline[] = [];
  tags.forEach((row, r) => row.forEach((t, c) => t && winnerCells.push({ r, c, state: "settled" })));
  const counts = ZB_PRIMS.map((p) => tags.flat().filter((t) => t === p.id).length);
  frames.push(
    fieldFrame({
      description: `完了: 各マスで、いちばん手前の面だけが残った(${ZB_PRIMS.map((p, i) => `${p.id}=${counts[i]}マス`).join("・")}、どの面にも覆われない ${ZB_ROWS * ZB_COLS - counts.reduce((a, b) => a + b, 0)} マスは遠景のまま)。描く順を C → B → A に変えても、最終の深度は${orderFree ? "完全に同じ" : "異なる"}。奥から手前へ並べ替えなくてよい`,
      values: snap(),
      tags: tagSnap(),
      outlines: winnerCells,
      readout: [
        ...ZB_PRIMS.map((p, i) => ({ label: `面 ${p.id} が残ったマス`, value: String(counts[i]) })),
        { label: "描く順を逆にした結果", value: orderFree ? "深度が同じ" : "異なる" },
      ],
    }),
  );
  return { frames, depth: finalDepth, winner: tags.map((row) => row.map((t) => (t === null ? -1 : ZB_PRIMS.findIndex((p) => p.id === t)))), stats };
}

export const zBufferSteps = (): FieldFrame[] => zBufferRun().frames;

// ---------------------------------------------------------------------------

export const RENDER_FIELD: Record<string, () => FieldFrame[]> = {
  "worley-noise": worleyNoiseSteps,
  "z-buffer": zBufferSteps,
};

export const RENDER_FIELD_META: Record<string, FieldMeta> = {
  "worley-noise": {
    chips: [`${WORLEY_COLS}×${WORLEY_ROWS} マス`, `セル ${WORLEY_CELLS_X}×${WORLEY_CELLS_Y}(1 セル ${WORLEY_CELL}×${WORLEY_CELL})`, "セルに特徴点 1 つ", "値 = 最も近い点までの距離 F1", `シード ${WORLEY_SEED}`],
    range: { min: 0, max: WORLEY_LIMIT, label: "最も近い特徴点までの距離 F1(近いほど暗い)" },
    decimals: 1,
    xLabels: Array.from({ length: WORLEY_COLS }, (_, i) => String(i)),
    yLabels: Array.from({ length: WORLEY_ROWS }, (_, i) => String(i)),
    axisLabel: { x: "x(マス)", y: "y(マス)" },
    legend: [
      { key: "pivot", label: "特徴点・例のマス" },
      { key: "comparing", label: "距離を測る点・計算した行の最近点への線" },
      { key: "swapping", label: "いま値を書いた行" },
      { key: "settled", label: "いちばん近い点・特徴点を含むマス" },
    ],
  },
  "z-buffer": {
    chips: [`${ZB_COLS}×${ZB_ROWS} マス`, `図形 ${ZB_PRIMS.length} つ(${ZB_PRIMS.map((p) => p.id).join("・")})を順に描く`, "深度は小さいほど手前", `遠景 = ${ZB_FAR}`, "上書き: z_新 < z_バッファ"],
    range: { min: 0, max: 1, label: "深度 z(小さいほど手前・明るい)", reverse: true },
    decimals: 2,
    xLabels: Array.from({ length: ZB_COLS }, (_, i) => String(i)),
    yLabels: Array.from({ length: ZB_ROWS }, (_, i) => String(i)),
    axisLabel: { x: "x(マス)", y: "y(マス)" },
    tagsLabel: "マス左下の文字 = そのマスに残った面",
    overwrites: true,
    legend: [
      { key: "comparing", label: "いま描く図形が覆うマス・頂点(数字 = 頂点の深度)" },
      { key: "pivot", label: "手前だったので上書きしたマス" },
      { key: "swapping", label: "奥なので捨てたマス" },
      { key: "settled", label: "完成した画面で面が残ったマス" },
    ],
  },
};
