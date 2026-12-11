import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import { fieldFrame, type FieldFrame, type FieldLine, type FieldMeta, type FieldOutline, type FieldPoint } from "./field.ts";

/**
 * field 型の追加バッチ field-2(21 件)。
 * すべて小さい固定入力・固定シードで実際の計算を回し、values は全フレーム同じ形、
 * range は meta で固定する。座標はマス単位(x=列、y=行、左上が原点)。
 */

type Vals = (number | null)[][];
type Cell = { r: number; c: number };

const grid = (rows: number, cols: number, fill: number | null = null): Vals =>
  Array.from({ length: rows }, () => Array<number | null>(cols).fill(fill));
const snap = (v: Vals): Vals => v.map((row) => [...row]);
const cloneNum = (v: number[][]): Vals => v.map((row) => [...row]);
const outlines = (cells: Cell[], state: StateColorKey): FieldOutline[] => cells.map(({ r, c }) => ({ r, c, state }));
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const f2 = (x: number): string => fmt(x, 2);
const f3 = (x: number): string => fmt(x, 3);

// ---------------------------------------------------------------------------
// マーチングキューブ: 球の符号付き距離場。z=0 断面の格子点値を表示し、
// 3 次元セル(8 頂点・12 辺)ごとに符号パターンと辺の交差を実際に数える。
// ---------------------------------------------------------------------------

export const MC_COLS = 9; // x 方向の格子点
export const MC_ROWS = 7; // y 方向の格子点
export const MC_LAYERS = 3; // z 方向の格子点(z=-1,0,1)
export const MC_CENTER: readonly [number, number, number] = [4, 3, 0];
export const MC_RADIUS = 2.6;
export const MC_ISO = 0;

const mcSdf = (x: number, y: number, z: number): number =>
  Math.hypot(x - MC_CENTER[0], y - MC_CENTER[1], z - MC_CENTER[2]) - MC_RADIUS;
// 立方体の 8 頂点オフセットと 12 辺(頂点番号の組)
const MC_CORNERS: readonly (readonly [number, number, number])[] = [
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
];
const MC_EDGES: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7],
];

function marchingCubesSteps(): FieldFrame[] {
  const slice: number[][] = Array.from({ length: MC_ROWS }, (_, r) =>
    Array.from({ length: MC_COLS }, (_, c) => mcSdf(c, r, 0)),
  );
  const inside = slice.flat().filter((v) => v < MC_ISO).length;
  // 3 次元セルごとの符号パターン(8 ビット)と交差辺数
  type Cube = { r: number; c: number; z: number; index: number; crossings: number };
  const cubes: Cube[] = [];
  for (let z = 0; z < MC_LAYERS - 1; z++)
    for (let r = 0; r < MC_ROWS - 1; r++)
      for (let c = 0; c < MC_COLS - 1; c++) {
        const vals = MC_CORNERS.map(([dx, dy, dz]) => mcSdf(c + dx, r + dy, z - 1 + dz));
        let index = 0;
        vals.forEach((v, i) => { if (v < MC_ISO) index |= 1 << i; });
        const crossings = MC_EDGES.filter(([a, b]) => (vals[a] < MC_ISO) !== (vals[b] < MC_ISO)).length;
        cubes.push({ r, c, z, index, crossings });
      }
  const active = cubes.filter((k) => k.crossings > 0);
  const totalCross = active.reduce((a, k) => a + k.crossings, 0);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `中心(${MC_CENTER.join(",")})・半径${MC_RADIUS}の球の符号付き距離場を格子点${MC_COLS}×${MC_ROWS}×${MC_LAYERS}で標本化した(z=0断面を表示)。値<0が内側で${inside}点、等値面は値=${MC_ISO}の面`,
      values: cloneNum(slice),
      outlines: outlines(slice.flatMap((row, r) => row.map((v, c) => ({ r, c, v })).filter((k) => k.v < 0)), "settled"),
      readout: [
        { label: "内側の格子点(z=0)", value: `${inside} / ${MC_COLS * MC_ROWS}` },
        { label: "セル総数", value: String(cubes.length) },
        { label: "等値面が通るセル", value: `${active.length} 個` },
      ],
    }),
  ];
  const exCube = active[Math.floor(active.length / 2)];
  if (exCube) {
    const vals = MC_CORNERS.map(([dx, dy, dz]) => mcSdf(exCube.c + dx, exCube.r + dy, exCube.z - 1 + dz));
    frames.push(
      fieldFrame({
        description: `例: セル(行${exCube.r},列${exCube.c},z=${exCube.z - 1}〜${exCube.z})の8頂点の値は${vals.map((v) => f2(v)).join(", ")}。符号パターンは2進数${exCube.index.toString(2).padStart(8, "0")}(=${exCube.index})で、参照テーブルを引くと交差辺${exCube.crossings}本ぶんの三角形が決まる`,
        values: cloneNum(slice),
        outlines: [{ r: exCube.r, c: exCube.c, state: "pivot" }],
        readout: [
          { label: "符号パターン", value: `${exCube.index.toString(2).padStart(8, "0")} (= ${exCube.index})` },
          { label: "交差する辺", value: `${exCube.crossings} 本 / 12` },
          { label: "内側の頂点", value: `${vals.filter((v) => v < 0).length} / 8` },
        ],
      }),
    );
  }
  // z 層ごとに、面が通るセルと断面上の交差点(線形補間)を出す
  for (let z = 0; z < MC_LAYERS - 1; z++) {
    const layer = active.filter((k) => k.z === z);
    const cross = layer.reduce((a, k) => a + k.crossings, 0);
    const ex = layer[0];
    frames.push(
      fieldFrame({
        description: `z=${z - 1}〜${z}の層: ${(MC_COLS - 1) * (MC_ROWS - 1)}セルのうち${layer.length}セルで8頂点の符号が混ざり、等値面が通る。交差する辺は合計${cross}本${ex ? `(例: セル(行${ex.r},列${ex.c})は符号パターン${ex.index.toString(2).padStart(8, "0")}で交差辺${ex.crossings}本)` : ""}`,
        values: cloneNum(slice),
        outlines: outlines(layer, "comparing"),
        readout: [
          { label: "面が通るセル", value: `${layer.length} 個` },
          { label: "交差する辺", value: `${cross} 本` },
          { label: "符号パターンの種類", value: `${new Set(layer.map((k) => k.index)).size} 種 / 256` },
        ],
      }),
    );
  }
  // 断面(z=0)の等高線: セル辺上の交差点を線形補間で求めて結ぶ
  const contour: FieldLine[] = [];
  const crossPts: FieldPoint[] = [];
  for (let r = 0; r < MC_ROWS - 1; r++)
    for (let c = 0; c < MC_COLS - 1; c++) {
      const corners: [number, number, number][] = [
        [c, r, slice[r][c]], [c + 1, r, slice[r][c + 1]], [c + 1, r + 1, slice[r + 1][c + 1]], [c, r + 1, slice[r + 1][c]],
      ];
      const pts: [number, number][] = [];
      for (let i = 0; i < 4; i++) {
        const [x1, y1, v1] = corners[i];
        const [x2, y2, v2] = corners[(i + 1) % 4];
        if ((v1 < 0) !== (v2 < 0)) {
          const t = v1 / (v1 - v2);
          pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
        }
      }
      pts.forEach(([x, y]) => crossPts.push({ x, y, state: "pivot" }));
      for (let i = 0; i + 1 < pts.length; i += 2)
        contour.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], state: "settled" });
    }
  frames.push(
    fieldFrame({
      description: `交差辺ごとに両端の値で線形補間し、値=0になる位置に三角形の頂点を置く(z=0断面では交差点${crossPts.length}個を結んだ輪郭)。全層では交差辺${totalCross}本ぶんの頂点から等値面メッシュが組める`,
      values: cloneNum(slice),
      lines: contour,
      points: crossPts,
      readout: [
        { label: "面が通るセル(全層)", value: `${active.length} / ${cubes.length}` },
        { label: "交差する辺(全層)", value: `${totalCross} 本` },
        { label: "断面の交差点", value: `${crossPts.length} 個` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 迷路生成(再帰的バックトラッキング): DFS で壁を掘る。値は訪問順、線は残る壁。
// ---------------------------------------------------------------------------

export const MAZE_COLS = 10;
export const MAZE_ROWS = 7;
export const MAZE_SEED = 42;

function mazeSteps(): FieldFrame[] {
  const rng = makeLcg(MAZE_SEED);
  const total = MAZE_COLS * MAZE_ROWS;
  const order: Vals = grid(MAZE_ROWS, MAZE_COLS);
  const open = new Set<string>(); // 掘った壁 "r,c-r2,c2"(小さい方を先)
  const key = (a: Cell, b: Cell): string => {
    const s1 = `${a.r},${a.c}`;
    const s2 = `${b.r},${b.c}`;
    return s1 < s2 ? `${s1}-${s2}` : `${s2}-${s1}`;
  };
  const walls = (): FieldLine[] => {
    const out: FieldLine[] = [];
    for (let r = 0; r < MAZE_ROWS; r++)
      for (let c = 0; c < MAZE_COLS; c++) {
        if (c + 1 < MAZE_COLS && !open.has(key({ r, c }, { r, c: c + 1 })))
          out.push({ x1: c + 1, y1: r, x2: c + 1, y2: r + 1, state: "idle" });
        if (r + 1 < MAZE_ROWS && !open.has(key({ r, c }, { r: r + 1, c })))
          out.push({ x1: c, y1: r + 1, x2: c + 1, y2: r + 1, state: "idle" });
      }
    return out;
  };
  const frames: FieldFrame[] = [];
  let visited = 0;
  const stack: Cell[] = [{ r: 0, c: 0 }];
  order[0][0] = visited++;
  frames.push(
    fieldFrame({
      description: `${MAZE_COLS}×${MAZE_ROWS}=${total}マスすべて壁で仕切られた状態から開始(シード${MAZE_SEED})。マスの数値は訪問順で、開始マス(0,0)が0`,
      values: snap(order),
      lines: walls(),
      outlines: [{ r: 0, c: 0, state: "pivot" }],
      readout: [{ label: "訪問済み", value: `1 / ${total}` }, { label: "掘った壁", value: "0 枚" }],
    }),
  );
  let moves = 0;
  let backtracks = 0;
  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const nbrs = [[-1, 0], [1, 0], [0, -1], [0, 1]]
      .map(([dr, dc]) => ({ r: cur.r + dr, c: cur.c + dc }))
      .filter((n) => n.r >= 0 && n.r < MAZE_ROWS && n.c >= 0 && n.c < MAZE_COLS && order[n.r][n.c] === null);
    if (nbrs.length === 0) {
      stack.pop();
      backtracks++;
      continue;
    }
    const next = nbrs[Math.floor(rng() * nbrs.length)];
    open.add(key(cur, next));
    order[next.r][next.c] = visited++;
    stack.push(next);
    moves++;
    if (moves % 5 === 0 || visited === total) {
      frames.push(
        fieldFrame({
          description: `未訪問の隣へランダムに進んで壁を掘る: 訪問${visited}/${total}マス、掘った壁${open.size}枚、行き止まりからのバックトラック${backtracks}回。現在地は(行${next.r},列${next.c})`,
          values: snap(order),
          lines: walls(),
          outlines: [
            { r: next.r, c: next.c, state: "pivot" },
            ...stack.slice(-6, -1).map((s) => ({ r: s.r, c: s.c, state: "comparing" as StateColorKey })),
          ],
          readout: [
            { label: "訪問済み", value: `${visited} / ${total}` },
            { label: "掘った壁", value: `${open.size} 枚` },
            { label: "スタックの深さ", value: String(stack.length) },
          ],
        }),
      );
    }
  }
  frames.push(
    fieldFrame({
      description: `全${total}マスを訪問し、掘った壁は${open.size}枚=マス数−1。閉路のない全域木なので、任意の2マス間の経路はちょうど1通りだけ存在する`,
      values: snap(order),
      lines: walls(),
      outlines: [{ r: 0, c: 0, state: "settled" }, { r: MAZE_ROWS - 1, c: MAZE_COLS - 1, state: "settled" }],
      readout: [
        { label: "訪問済み", value: `${visited} / ${total}` },
        { label: "掘った壁", value: `${open.size} 枚(= ${total}−1)` },
        { label: "残った内壁", value: `${walls().length} 枚` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Mean-Shift 追跡: 密度場の上で、ガウスカーネル重み付き重心へ窓を繰り返し寄せる。
// ---------------------------------------------------------------------------

export const MS_COLS = 14;
export const MS_ROWS = 10;
export const MS_BLOB: readonly [number, number] = [9.5, 4.5]; // 対象の中心(x,y)
export const MS_START: readonly [number, number] = [4.5, 7.5];
export const MS_BANDWIDTH = 2.2;

function meanShiftSteps(): FieldFrame[] {
  const density: number[][] = Array.from({ length: MS_ROWS }, (_, r) =>
    Array.from({ length: MS_COLS }, (_, c) => {
      const d1 = Math.hypot(c + 0.5 - MS_BLOB[0], r + 0.5 - MS_BLOB[1]);
      const d2 = Math.hypot(c + 0.5 - 2.5, r + 0.5 - 2.0);
      return Math.exp(-(d1 * d1) / (2 * 1.8 * 1.8)) + 0.35 * Math.exp(-(d2 * d2) / (2 * 1.2 * 1.2));
    }),
  );
  let [cx, cy] = MS_START;
  const path: [number, number][] = [[cx, cy]];
  const frames: FieldFrame[] = [];
  const windowCells = (x: number, y: number): Cell[] => {
    const cells: Cell[] = [];
    for (let r = Math.floor(y - 2.5); r <= Math.floor(y + 2.5); r++)
      for (let c = Math.floor(x - 2.5); c <= Math.floor(x + 2.5); c++)
        if (r >= 0 && r < MS_ROWS && c >= 0 && c < MS_COLS) cells.push({ r, c });
    return cells;
  };
  const dist = (): number => Math.hypot(cx - MS_BLOB[0], cy - MS_BLOB[1]);
  frames.push(
    fieldFrame({
      description: `対象の色密度のピークは(${MS_BLOB[0]},${MS_BLOB[1]})付近。窓の初期中心(${cx},${cy})はピークから${f2(dist())}離れている。窓内の各画素を密度×ガウスカーネル(帯域幅${MS_BANDWIDTH})で重み付けした重心へ中心を移す`,
      values: cloneNum(density),
      outlines: outlines(windowCells(cx, cy), "comparing"),
      points: [{ x: cx, y: cy, state: "pivot", label: "窓の中心" }],
      readout: [
        { label: "窓の中心", value: `(${f2(cx)}, ${f2(cy)})` },
        { label: "ピークまでの距離", value: f3(dist()) },
      ],
    }),
  );
  for (let iter = 1; iter <= 12; iter++) {
    let sw = 0;
    let sx = 0;
    let sy = 0;
    for (let r = 0; r < MS_ROWS; r++)
      for (let c = 0; c < MS_COLS; c++) {
        const dx = c + 0.5 - cx;
        const dy = r + 0.5 - cy;
        if (Math.abs(dx) > 3.5 || Math.abs(dy) > 3.5) continue;
        const w = density[r][c] * Math.exp(-(dx * dx + dy * dy) / (2 * MS_BANDWIDTH * MS_BANDWIDTH));
        sw += w;
        sx += w * (c + 0.5);
        sy += w * (r + 0.5);
      }
    const nx = sx / sw;
    const ny = sy / sw;
    const shift = Math.hypot(nx - cx, ny - cy);
    frames.push(
      fieldFrame({
        description: `反復${iter}: 窓内の重み付き重心は(${f2(nx)},${f2(ny)})で、Mean-Shiftベクトルは(${f2(nx - cx)},${f2(ny - cy)})・長さ${f3(shift)}。中心を重心へ移すとピークまでの距離は${f3(Math.hypot(nx - MS_BLOB[0], ny - MS_BLOB[1]))}になる`,
        values: cloneNum(density),
        outlines: outlines(windowCells(nx, ny), "comparing"),
        arrows: [{ x: cx, y: cy, dx: nx - cx, dy: ny - cy, state: "pivot" }],
        points: [
          ...path.map(([x, y]) => ({ x, y, state: "idle" as StateColorKey })),
          { x: nx, y: ny, state: "pivot" as StateColorKey },
        ],
        readout: [
          { label: "移動量", value: f3(shift) },
          { label: "新しい中心", value: `(${f2(nx)}, ${f2(ny)})` },
          { label: "ピークまでの距離", value: f3(Math.hypot(nx - MS_BLOB[0], ny - MS_BLOB[1])) },
        ],
      }),
    );
    cx = nx;
    cy = ny;
    path.push([cx, cy]);
    if (shift < 0.01) break;
  }
  frames.push(
    fieldFrame({
      description: `移動量が0.01未満になり収束。推定位置(${f2(cx)},${f2(cy)})は真のピーク(${MS_BLOB[0]},${MS_BLOB[1]})から${f3(dist())}以内で、反復${path.length - 1}回で追跡できた`,
      values: cloneNum(density),
      outlines: outlines(windowCells(cx, cy), "settled"),
      points: [
        ...path.map(([x, y]) => ({ x, y, state: "comparing" as StateColorKey })),
        { x: MS_BLOB[0], y: MS_BLOB[1], state: "settled" as StateColorKey, label: "真のピーク" },
      ],
      readout: [
        { label: "推定位置", value: `(${f2(cx)}, ${f2(cy)})` },
        { label: "誤差", value: f3(dist()) },
        { label: "反復回数", value: String(path.length - 1) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// N-step TD: 一直線の状態列を右へ進み、終端で報酬1。行=エピソード、列=状態の V。
// ---------------------------------------------------------------------------

export const NSTEP_STATES = 10;
export const NSTEP_EPISODES = 6;
export const NSTEP_N = 3;
export const NSTEP_ALPHA = 0.5;
export const NSTEP_GAMMA = 0.9;

function nStepTdSteps(): FieldFrame[] {
  const trueV = Array.from({ length: NSTEP_STATES }, (_, s) => Math.pow(NSTEP_GAMMA, NSTEP_STATES - 1 - s));
  const v = new Array<number>(NSTEP_STATES).fill(0);
  const table: Vals = grid(NSTEP_EPISODES, NSTEP_STATES);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `状態0〜${NSTEP_STATES - 1}を右へ進み、状態${NSTEP_STATES - 1}で報酬1を受けて終了。n=${NSTEP_N}、α=${NSTEP_ALPHA}、γ=${NSTEP_GAMMA}。Vは全て0から始め、行ごとにエピソード終了時のVを記録する(真のV(0)=γ^9=${f3(trueV[0])})`,
      values: snap(table),
      readout: [
        { label: "n / α / γ", value: `${NSTEP_N} / ${NSTEP_ALPHA} / ${NSTEP_GAMMA}` },
        { label: "真の V(0)", value: f3(trueV[0]) },
        { label: "現在の V(0)", value: "0" },
      ],
    }),
  ];
  for (let ep = 0; ep < NSTEP_EPISODES; ep++) {
    // 軌跡: s=0..9、報酬は s=9 到達時(遷移 8→9)に 1、それ以外 0。更新は n ステップ遅れる
    const rewards = Array.from({ length: NSTEP_STATES }, (_, t) => (t === NSTEP_STATES - 2 ? 1 : 0)); // r_{t+1}
    let example = "";
    for (let t = 0; t < NSTEP_STATES - 1; t++) {
      const upto = Math.min(t + NSTEP_N, NSTEP_STATES - 1);
      let g = 0;
      for (let k = t; k < upto; k++) g += Math.pow(NSTEP_GAMMA, k - t) * rewards[k];
      if (upto < NSTEP_STATES - 1) g += Math.pow(NSTEP_GAMMA, NSTEP_N) * v[upto];
      if (t === 0) example = `例: V(0)のターゲット G⁽${NSTEP_N}⁾=${f3(g)}(報酬${NSTEP_N}個分+γ^${NSTEP_N}·V(${upto}))`;
      v[t] += NSTEP_ALPHA * (g - v[t]);
    }
    v[NSTEP_STATES - 1] = 1;
    for (let s = 0; s < NSTEP_STATES; s++) table[ep][s] = v[s];
    const err = Math.max(...v.map((x, s) => Math.abs(x - trueV[s])));
    frames.push(
      fieldFrame({
        description: `エピソード${ep + 1}: 各状態を、${NSTEP_N}ステップ先までの実報酬+γ^${NSTEP_N}·V(先の状態)へα=${NSTEP_ALPHA}で寄せる。${example}。V(0)=${f3(v[0])}、真値との最大誤差${f3(err)}`,
        values: snap(table),
        outlines: outlines(Array.from({ length: NSTEP_STATES }, (_, c) => ({ r: ep, c })), "swapping"),
        readout: [
          { label: "V(0)", value: f3(v[0]) },
          { label: "V(5)", value: f3(v[5]) },
          { label: "真値との最大誤差", value: f3(err) },
        ],
      }),
    );
  }
  const err = Math.max(...v.map((x, s) => Math.abs(x - trueV[s])));
  frames.push(
    fieldFrame({
      description: `${NSTEP_EPISODES}エピソード後、V(0)=${f3(v[0])}(真値${f3(trueV[0])})、最大誤差${f3(err)}まで近づいた。n=${NSTEP_N}なので報酬の情報は1回の更新で${NSTEP_N}状態ぶん遡って伝わる`,
      values: snap(table),
      outlines: outlines(Array.from({ length: NSTEP_STATES }, (_, c) => ({ r: NSTEP_EPISODES - 1, c })), "settled"),
      readout: [
        { label: "V(0) / 真値", value: `${f3(v[0])} / ${f3(trueV[0])}` },
        { label: "最大誤差", value: f3(err) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 八分木: 3D 点群を容量超過で 8 分割。表示は XY 投影(値は列ごとの点数、点のラベルは z)。
// ---------------------------------------------------------------------------

export const OCT_COLS = 12;
export const OCT_ROWS = 9;
export const OCT_POINTS = 26;
export const OCT_CAPACITY = 3;
export const OCT_MAX_DEPTH = 3;
export const OCT_SEED = 5;

type OctNode = { x0: number; y0: number; z0: number; size: number; depth: number; pts: number[]; children: OctNode[] };

function octreeSteps(): FieldFrame[] {
  const rng = makeLcg(OCT_SEED);
  // 偏った点群: 右下に密集、左上にまばら(z は 0..1 を OCT_ROWS 換算で保持)
  const pts = Array.from({ length: OCT_POINTS }, (_, i) => {
    const dense = i < 16;
    return {
      x: dense ? 7 + rng() * 4.4 : rng() * 6,
      y: dense ? 4.5 + rng() * 4 : rng() * 5,
      z: rng() * OCT_ROWS,
    };
  });
  const counts: number[][] = Array.from({ length: OCT_ROWS }, () => Array<number>(OCT_COLS).fill(0));
  pts.forEach((p) => { counts[Math.min(OCT_ROWS - 1, Math.floor(p.y))][Math.min(OCT_COLS - 1, Math.floor(p.x))]++; });
  const build = (node: OctNode): void => {
    if (node.pts.length <= OCT_CAPACITY || node.depth >= OCT_MAX_DEPTH) return;
    const h = node.size / 2;
    for (let dz = 0; dz < 2; dz++)
      for (let dy = 0; dy < 2; dy++)
        for (let dx = 0; dx < 2; dx++) {
          const child: OctNode = {
            x0: node.x0 + dx * h, y0: node.y0 + dy * h, z0: node.z0 + dz * h,
            size: h, depth: node.depth + 1, pts: [], children: [],
          };
          child.pts = node.pts.filter((i) => {
            const p = pts[i];
            const inAxis = (v: number, lo: number): boolean => v >= lo && (v < lo + h || (lo + h >= OCT_COLS && v <= lo + h));
            return inAxis(p.x, child.x0) && inAxis(p.y, child.y0) && p.z >= child.z0 && p.z < child.z0 + h * (OCT_ROWS / OCT_COLS) + 1e-9;
          });
          node.children.push(child);
        }
    node.children.forEach(build);
  };
  const root: OctNode = { x0: 0, y0: 0, z0: 0, size: OCT_COLS, depth: 0, pts: pts.map((_, i) => i), children: [] };
  build(root);
  const leavesAtDepth = (d: number): OctNode[] => {
    const out: OctNode[] = [];
    const walk = (n: OctNode): void => {
      if (n.depth === d || n.children.length === 0) { if (n.depth <= d) out.push(n); return; }
      n.children.forEach(walk);
    };
    walk(root);
    return out;
  };
  const allLeaves = leavesAtDepth(OCT_MAX_DEPTH);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `3次元空間に点${OCT_POINTS}個(シード${OCT_SEED}、右下に密集)。表示はXY投影で、マスの値はその列(x,y)にある点の数、点のラベルはz座標。容量${OCT_CAPACITY}個を超えた立方体を8分割する`,
      values: cloneNum(counts),
      points: pts.map((p) => ({ x: p.x, y: p.y, state: "pivot" as StateColorKey, label: f2(p.z) })),
      readout: [
        { label: "点の数", value: String(OCT_POINTS) },
        { label: "容量 / 最大深さ", value: `${OCT_CAPACITY} / ${OCT_MAX_DEPTH}` },
      ],
    }),
  ];
  for (let d = 1; d <= OCT_MAX_DEPTH; d++) {
    const nodes = leavesAtDepth(d);
    const lines: FieldLine[] = [];
    const seen = new Set<string>();
    nodes.forEach((n) => {
      const key = `${n.x0},${n.y0},${n.size}`;
      if (seen.has(key)) return;
      seen.add(key);
      const s = Math.min(n.size, OCT_ROWS - n.y0);
      lines.push(
        { x1: n.x0, y1: n.y0, x2: n.x0 + n.size, y2: n.y0, state: "comparing" },
        { x1: n.x0, y1: n.y0 + s, x2: n.x0 + n.size, y2: n.y0 + s, state: "comparing" },
        { x1: n.x0, y1: n.y0, x2: n.x0, y2: n.y0 + s, state: "comparing" },
        { x1: n.x0 + n.size, y1: n.y0, x2: n.x0 + n.size, y2: n.y0 + s, state: "comparing" },
      );
    });
    const split = nodes.filter((n) => n.children.length > 0).length;
    frames.push(
      fieldFrame({
        description: `深さ${d}まで分割: 葉は${nodes.length}個(うち${split}個は点が${OCT_CAPACITY}個を超えるためさらに割れる)。密集した右下だけ細かく、まばらな左上は大きな立方体のまま`,
        values: cloneNum(counts),
        lines,
        points: pts.map((p) => ({ x: p.x, y: p.y, state: "idle" as StateColorKey })),
        readout: [
          { label: "葉の数", value: String(nodes.length) },
          { label: "さらに割れる葉", value: String(split) },
          { label: "葉あたり最大点数", value: String(Math.max(...nodes.map((n) => n.pts.length))) },
        ],
      }),
    );
  }
  // 範囲検索: 右下の小さい箱だけ調べる
  const query = { x0: 8, y0: 5, x1: 11, y1: 8, z0: 0, z1: OCT_ROWS };
  const hit = pts.filter((p) => p.x >= query.x0 && p.x < query.x1 && p.y >= query.y0 && p.y < query.y1);
  const visitedLeaves = allLeaves.filter((n) => n.x0 < query.x1 && n.x0 + n.size > query.x0 && n.y0 < query.y1 && n.y0 + n.size > query.y0);
  frames.push(
    fieldFrame({
      description: `範囲検索(x ${query.x0}〜${query.x1}, y ${query.y0}〜${query.y1}): 重なる葉${visitedLeaves.length}個だけを調べ、点${hit.length}個が見つかった。全${allLeaves.length}葉のうち${allLeaves.length - visitedLeaves.length}葉は丸ごと省略できる`,
      values: cloneNum(counts),
      outlines: outlines(
        Array.from({ length: query.y1 - query.y0 }, (_, dr) =>
          Array.from({ length: query.x1 - query.x0 }, (_, dc) => ({ r: query.y0 + dr, c: query.x0 + dc }))).flat(),
        "comparing",
      ),
      points: pts.map((p) => ({ x: p.x, y: p.y, state: (hit.includes(p) ? "settled" : "idle") as StateColorKey })),
      readout: [
        { label: "見つかった点", value: `${hit.length} 個` },
        { label: "調べた葉", value: `${visitedLeaves.length} / ${allLeaves.length}` },
        { label: "最終的な葉の数", value: String(allLeaves.length) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// ORB: FAST(半径3の円周16画素で連続弧を判定)+ 強度重心の向き + BRIEF ビット列。
// ---------------------------------------------------------------------------

export const ORB_COLS = 14;
export const ORB_ROWS = 10;
export const ORB_THRESHOLD = 0.18;
export const ORB_ARC = 9;
// 合成画像: 明るい矩形と暗い矩形のコーナーを持つ
export const ORB_IMAGE: number[][] = Array.from({ length: ORB_ROWS }, (_, r) =>
  Array.from({ length: ORB_COLS }, (_, c) => {
    let v = 0.25 + 0.02 * c;
    if (r >= 2 && r <= 6 && c >= 3 && c <= 8) v = 0.9;
    if (r >= 5 && r <= 8 && c >= 9 && c <= 12) v = 0.05;
    return v;
  }),
);
const ORB_CIRCLE: readonly (readonly [number, number])[] = [
  [0, -3], [1, -3], [2, -2], [3, -1], [3, 0], [3, 1], [2, 2], [1, 3],
  [0, 3], [-1, 3], [-2, 2], [-3, 1], [-3, 0], [-3, -1], [-2, -2], [-1, -3],
];

function orbFast(r: number, c: number): { corner: boolean; brightArc: number; darkArc: number } {
  const center = ORB_IMAGE[r][c];
  const signs = ORB_CIRCLE.map(([dx, dy]) => {
    const v = ORB_IMAGE[r + dy][c + dx];
    return v > center + ORB_THRESHOLD ? 1 : v < center - ORB_THRESHOLD ? -1 : 0;
  });
  const longest = (target: number): number => {
    let best = 0;
    let run = 0;
    for (let i = 0; i < 32; i++) {
      run = signs[i % 16] === target ? run + 1 : 0;
      best = Math.max(best, Math.min(run, 16));
    }
    return best;
  };
  const brightArc = longest(1);
  const darkArc = longest(-1);
  return { corner: brightArc >= ORB_ARC || darkArc >= ORB_ARC, brightArc, darkArc };
}

function orbSteps(): FieldFrame[] {
  const corners: (Cell & { score: number })[] = [];
  for (let r = 3; r < ORB_ROWS - 3; r++)
    for (let c = 3; c < ORB_COLS - 3; c++) {
      const res = orbFast(r, c);
      if (res.corner) corners.push({ r, c, score: Math.max(res.brightArc, res.darkArc) });
    }
  const ex = corners[0] ?? { r: 3, c: 3, score: 0 };
  const exRes = orbFast(ex.r, ex.c);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${ORB_COLS}×${ORB_ROWS}の合成画像(明るい矩形と暗い矩形)。FASTは各画素で半径3の円周16画素を調べ、中心よりしきい値${ORB_THRESHOLD}以上明るい(または暗い)画素が${ORB_ARC}個以上連続すればコーナーとする`,
      values: cloneNum(ORB_IMAGE),
      readout: [
        { label: "しきい値", value: String(ORB_THRESHOLD) },
        { label: "必要な連続弧", value: `${ORB_ARC} / 16 画素` },
      ],
    }),
    fieldFrame({
      description: `例: 画素(行${ex.r},列${ex.c})の円周では明るい弧が${exRes.brightArc}個・暗い弧が${exRes.darkArc}個連続するので${exRes.corner ? "コーナー" : "コーナーではない"}。輝度比較だけなので勾配計算より速い`,
      values: cloneNum(ORB_IMAGE),
      outlines: [{ r: ex.r, c: ex.c, state: "pivot" }],
      points: ORB_CIRCLE.map(([dx, dy]) => ({ x: ex.c + dx + 0.5, y: ex.r + dy + 0.5, state: "comparing" as StateColorKey })),
      readout: [
        { label: "明るい弧", value: `${exRes.brightArc} 個` },
        { label: "暗い弧", value: `${exRes.darkArc} 個` },
        { label: "判定", value: exRes.corner ? "コーナー" : "非コーナー" },
      ],
    }),
  ];
  // 行ごとに走査して候補を集める
  const found: Cell[] = [];
  for (let r = 3; r < ORB_ROWS - 3; r++) {
    const rowCorners = corners.filter((k) => k.r === r);
    found.push(...rowCorners);
    frames.push(
      fieldFrame({
        description: `行${r}を走査: この行のコーナーは${rowCorners.length}個、累計${found.length}個。円周が画像外に出る縁3画素は調べない`,
        values: cloneNum(ORB_IMAGE),
        outlines: [
          ...outlines(found, "comparing"),
          ...outlines(Array.from({ length: ORB_COLS - 6 }, (_, i) => ({ r, c: i + 3 })), "idle"),
        ],
        readout: [{ label: "コーナー累計", value: `${found.length} 個` }],
      }),
    );
  }
  // 最も強いコーナーの向き(強度重心)と BRIEF ビット列(16 ペアを例示、実際は 256)
  const best = [...corners].sort((a, b) => b.score - a.score)[0] ?? ex;
  let mx = 0;
  let my = 0;
  for (let dr = -3; dr <= 3; dr++)
    for (let dc = -3; dc <= 3; dc++) {
      const w = ORB_IMAGE[best.r + dr][best.c + dc];
      mx += dc * w;
      my += dr * w;
    }
  const angle = Math.atan2(my, mx);
  const rng = makeLcg(9);
  const pairs = Array.from({ length: 16 }, () => ({
    a: [Math.floor(rng() * 7) - 3, Math.floor(rng() * 7) - 3] as const,
    b: [Math.floor(rng() * 7) - 3, Math.floor(rng() * 7) - 3] as const,
  }));
  const rot = (p: readonly [number, number]): [number, number] => [
    Math.round(p[0] * Math.cos(angle) - p[1] * Math.sin(angle)),
    Math.round(p[0] * Math.sin(angle) + p[1] * Math.cos(angle)),
  ];
  const bits = pairs.map(({ a, b }) => {
    const [ax, ay] = rot(a);
    const [bx, by] = rot(b);
    const va = ORB_IMAGE[clamp(best.r + ay, 0, ORB_ROWS - 1)][clamp(best.c + ax, 0, ORB_COLS - 1)];
    const vb = ORB_IMAGE[clamp(best.r + by, 0, ORB_ROWS - 1)][clamp(best.c + bx, 0, ORB_COLS - 1)];
    return va < vb ? 1 : 0;
  });
  frames.push(
    fieldFrame({
      description: `コーナー${corners.length}個を検出。最強の(行${best.r},列${best.c})ではパッチの強度重心が中心から(${f2(mx)},${f2(my)})ずれ、主方向は${f2((angle * 180) / Math.PI)}°。ペア配置をこの角度だけ回してから輝度比較すると回転に強いビット列になる(先頭16ビット: ${bits.join("")}、実際は256ビット)`,
      values: cloneNum(ORB_IMAGE),
      outlines: outlines(corners, "settled"),
      arrows: [{ x: best.c + 0.5, y: best.r + 0.5, dx: Math.cos(angle) * 2.5, dy: Math.sin(angle) * 2.5, state: "pivot", label: "主方向" }],
      lines: pairs.slice(0, 8).map(({ a, b }) => {
        const [ax, ay] = rot(a);
        const [bx, by] = rot(b);
        return { x1: best.c + ax + 0.5, y1: best.r + ay + 0.5, x2: best.c + bx + 0.5, y2: best.r + by + 0.5, state: "comparing" as StateColorKey, dashed: true };
      }),
      readout: [
        { label: "コーナー数", value: `${corners.length} 個` },
        { label: "主方向", value: `${f2((angle * 180) / Math.PI)}°` },
        { label: "BRIEF 先頭16ビット", value: bits.join("") },
        { label: "照合", value: "ハミング距離(XOR+popcount)" },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 順序ディザリング: ベイヤー4×4のしきい値でグラデーションを4階調に量子化。
// ---------------------------------------------------------------------------

export const DITHER_COLS = 16;
export const DITHER_ROWS = 8;
export const DITHER_LEVELS = 4;
export const BAYER4: readonly (readonly number[])[] = [
  [0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5],
];
export const ditherSource = (r: number, c: number): number =>
  clamp(0.08 + 0.84 * (c / (DITHER_COLS - 1)) + 0.05 * Math.sin(r / 2), 0, 1);
export const ditherQuantize = (v: number, r: number, c: number): number => {
  const t = (BAYER4[r % 4][c % 4] + 0.5) / 16;
  return clamp(Math.floor(v * (DITHER_LEVELS - 1) + t) / (DITHER_LEVELS - 1), 0, 1);
};

function ditheringSteps(): FieldFrame[] {
  const src = Array.from({ length: DITHER_ROWS }, (_, r) => Array.from({ length: DITHER_COLS }, (_, c) => ditherSource(r, c)));
  const out: Vals = cloneNum(src);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `横方向のグラデーション(${DITHER_COLS}×${DITHER_ROWS}、値${f2(Math.min(...src.flat()))}〜${f2(Math.max(...src.flat()))})を${DITHER_LEVELS}階調(0, 1/3, 2/3, 1)に落とす。ベイヤー4×4行列のしきい値を画素位置ごとにずらして丸める`,
      values: snap(out),
      readout: [
        { label: "階調数", value: String(DITHER_LEVELS) },
        { label: "平均の明るさ", value: f3(mean(src.flat())) },
      ],
    }),
  ];
  for (let band = 0; band < DITHER_ROWS / 2; band++) {
    const cells: Cell[] = [];
    for (let r = band * 2; r < band * 2 + 2; r++)
      for (let c = 0; c < DITHER_COLS; c++) {
        out[r][c] = ditherQuantize(src[r][c], r, c);
        cells.push({ r, c });
      }
    const done = out.slice(0, band * 2 + 2).flat().filter((v): v is number => v !== null);
    frames.push(
      fieldFrame({
        description: `行${band * 2}〜${band * 2 + 1}を量子化。各画素は自分の位置と値だけで決まるので並列化できる(近傍への誤差伝播なし)。処理済み部分の平均は${f3(mean(done))}`,
        values: snap(out),
        outlines: outlines(cells, "swapping"),
        readout: [
          { label: "処理済み平均", value: f3(mean(done)) },
          { label: "元の平均(同範囲)", value: f3(mean(src.slice(0, band * 2 + 2).flat())) },
        ],
      }),
    );
  }
  const flatOut = out.flat().filter((v): v is number => v !== null);
  const plain = src.flat().map((v) => Math.round(v * (DITHER_LEVELS - 1)) / (DITHER_LEVELS - 1));
  const errD = mean(flatOut.map((v, i) => Math.abs(v - src.flat()[i])));
  const errP = mean(plain.map((v, i) => Math.abs(v - src.flat()[i])));
  // 最も明るい階調になった代表マス(同点は左上優先)
  let brightest: Cell = { r: 0, c: 0 };
  out.forEach((row, r) => row.forEach((v, c) => { if (v !== null && v > (out[brightest.r][brightest.c] ?? -Infinity)) brightest = { r, c }; }));
  frames.push(
    fieldFrame({
      description: `完了: 平均${f3(mean(flatOut))}は元の${f3(mean(src.flat()))}に近く、切り上げ・切り下げがベイヤーパターンで混ざるため帯(バンディング)が目立たない。画素ごとの平均誤差は${f3(errD)}(単純丸め${f3(errP)}と同程度でも、誤差の分布が空間的に散る)。枠は最も明るい階調${f2(out[brightest.r][brightest.c] ?? 0)}になった代表マス(行${brightest.r},列${brightest.c})`,
      values: snap(out),
      outlines: [{ ...brightest, state: "settled" }],
      readout: [
        { label: "平均(元→結果)", value: `${f3(mean(src.flat()))} → ${f3(mean(flatOut))}` },
        { label: "平均絶対誤差", value: f3(errD) },
        { label: "使われた階調", value: [...new Set(flatOut)].sort().map((v) => f2(v)).join(", ") },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 部屋と通路ダンジョン: 矩形部屋を棄却サンプリングで置き、MST+ループ辺を通路にする。
// ---------------------------------------------------------------------------

export const ROOM_COLS = 18;
export const ROOM_ROWS = 12;
export const ROOM_COUNT = 6;
export const ROOM_SEED = 10;

function roomCorridorSteps(): FieldFrame[] {
  const rng = makeLcg(ROOM_SEED);
  type Room = { x: number; y: number; w: number; h: number; cx: number; cy: number };
  const rooms: Room[] = [];
  let tries = 0;
  while (rooms.length < ROOM_COUNT && tries < 200) {
    tries++;
    const w = 3 + Math.floor(rng() * 3);
    const h = 3 + Math.floor(rng() * 2);
    const x = Math.floor(rng() * (ROOM_COLS - w));
    const y = Math.floor(rng() * (ROOM_ROWS - h));
    if (rooms.some((o) => x < o.x + o.w + 1 && x + w + 1 > o.x && y < o.y + o.h + 1 && y + h + 1 > o.y)) continue;
    rooms.push({ x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2) });
  }
  const map: number[][] = Array.from({ length: ROOM_ROWS }, () => Array<number>(ROOM_COLS).fill(0));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${ROOM_COLS}×${ROOM_ROWS}のマップ(値0=壁、1=床)。重ならない矩形部屋を${ROOM_COUNT}個置く(シード${ROOM_SEED}、棄却サンプリング)`,
      values: cloneNum(map),
      readout: [{ label: "目標の部屋数", value: String(ROOM_COUNT) }, { label: "試行回数(予定)", value: `${tries} 回で配置完了` }],
    }),
  ];
  rooms.forEach((room, i) => {
    for (let r = room.y; r < room.y + room.h; r++) for (let c = room.x; c < room.x + room.w; c++) map[r][c] = 1;
    frames.push(
      fieldFrame({
        description: `部屋${i + 1}: 左上(${room.x},${room.y})・${room.w}×${room.h}、中心(${room.cx},${room.cy})。既存の部屋と1マス以上離れている候補だけを採用した`,
        values: cloneNum(map),
        outlines: outlines(
          Array.from({ length: room.h }, (_, dr) => Array.from({ length: room.w }, (_, dc) => ({ r: room.y + dr, c: room.x + dc }))).flat(),
          "swapping",
        ),
        points: rooms.slice(0, i + 1).map((o) => ({ x: o.cx + 0.5, y: o.cy + 0.5, state: "pivot" as StateColorKey })),
        readout: [{ label: "配置した部屋", value: `${i + 1} / ${rooms.length}` }, { label: "床マス", value: String(map.flat().filter((v) => v === 1).length) }],
      }),
    );
  });
  // Kruskal 法で MST
  type Edge = { a: number; b: number; d: number };
  const edges: Edge[] = [];
  for (let i = 0; i < rooms.length; i++)
    for (let j = i + 1; j < rooms.length; j++)
      edges.push({ a: i, b: j, d: Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy) });
  edges.sort((p, q) => p.d - q.d);
  const parent = rooms.map((_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const mst: Edge[] = [];
  const rest: Edge[] = [];
  for (const e of edges) {
    if (find(e.a) !== find(e.b)) { parent[find(e.a)] = find(e.b); mst.push(e); }
    else rest.push(e);
  }
  const edgeLine = (e: Edge, state: StateColorKey): FieldLine => ({
    x1: rooms[e.a].cx + 0.5, y1: rooms[e.a].cy + 0.5, x2: rooms[e.b].cx + 0.5, y2: rooms[e.b].cy + 0.5, state, dashed: true,
  });
  frames.push(
    fieldFrame({
      description: `部屋の中心同士の完全グラフ(${edges.length}辺)にクラスカル法を適用し、最小全域木の${mst.length}辺(総距離${f2(mst.reduce((a, e) => a + e.d, 0))})を選んだ。これで全部屋の連結が保証される`,
      values: cloneNum(map),
      lines: mst.map((e) => edgeLine(e, "comparing")),
      points: rooms.map((o) => ({ x: o.cx + 0.5, y: o.cy + 0.5, state: "pivot" as StateColorKey })),
      readout: [
        { label: "MST の辺", value: `${mst.length} 本(= 部屋−1)` },
        { label: "総距離", value: f2(mst.reduce((a, e) => a + e.d, 0)) },
      ],
    }),
  );
  const carve = (e: Edge): Cell[] => {
    const cells: Cell[] = [];
    let { cx: x, cy: y } = rooms[e.a];
    const tx = rooms[e.b].cx;
    const ty = rooms[e.b].cy;
    while (x !== tx) { x += Math.sign(tx - x); if (map[y][x] === 0) cells.push({ r: y, c: x }); map[y][x] = 1; }
    while (y !== ty) { y += Math.sign(ty - y); if (map[y][x] === 0) cells.push({ r: y, c: x }); map[y][x] = 1; }
    return cells;
  };
  mst.forEach((e, i) => {
    const dug = carve(e);
    frames.push(
      fieldFrame({
        description: `通路${i + 1}: 部屋${e.a + 1}→部屋${e.b + 1}をL字に掘り、新たに床になったのは${dug.length}マス`,
        values: cloneNum(map),
        outlines: outlines(dug, "swapping"),
        lines: mst.slice(i + 1).map((o) => edgeLine(o, "idle")),
        readout: [{ label: "床マス合計", value: String(map.flat().filter((v) => v === 1).length) }],
      }),
    );
  });
  const loop = rest[0];
  if (loop) {
    const dug = carve(loop);
    frames.push(
      fieldFrame({
        description: `一本道にならないよう、MST外の最短辺(部屋${loop.a + 1}↔部屋${loop.b + 1}、距離${f2(loop.d)})も通路にしてループを作った(新規床${dug.length}マス)`,
        values: cloneNum(map),
        outlines: outlines(dug, "pivot"),
        readout: [{ label: "床マス合計", value: String(map.flat().filter((v) => v === 1).length) }],
      }),
    );
  }
  // 連結性 BFS
  const seen = new Set<string>([`${rooms[0].cy},${rooms[0].cx}`]);
  const queue: Cell[] = [{ r: rooms[0].cy, c: rooms[0].cx }];
  while (queue.length) {
    const cur = queue.pop() as Cell;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const n = { r: cur.r + dr, c: cur.c + dc };
      if (n.r < 0 || n.r >= ROOM_ROWS || n.c < 0 || n.c >= ROOM_COLS) continue;
      if (map[n.r][n.c] !== 1 || seen.has(`${n.r},${n.c}`)) continue;
      seen.add(`${n.r},${n.c}`);
      queue.push(n);
    }
  }
  const floor = map.flat().filter((v) => v === 1).length;
  frames.push(
    fieldFrame({
      description: `完成: 部屋${rooms.length}個・通路${mst.length + (loop ? 1 : 0)}本・床${floor}マス。部屋1からBFSで到達できる床は${seen.size}/${floor}マスで、全ての部屋に到達できる`,
      values: cloneNum(map),
      points: rooms.map((o) => ({ x: o.cx + 0.5, y: o.cy + 0.5, state: "settled" as StateColorKey })),
      readout: [
        { label: "床マス", value: String(floor) },
        { label: "到達可能な床", value: `${seen.size} / ${floor}` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 鞍点探索: 行・列とも昇順の行列を右上から、比較のたびに1行か1列を切り捨てる。
// ---------------------------------------------------------------------------

export const SADDLE_MATRIX: number[][] = [
  [2, 5, 9, 14, 20, 27, 35, 44],
  [4, 8, 12, 18, 24, 31, 39, 48],
  [7, 11, 16, 22, 29, 36, 45, 53],
  [10, 15, 21, 28, 34, 42, 50, 59],
  [13, 19, 26, 33, 41, 49, 57, 66],
  [17, 24, 32, 40, 48, 56, 64, 73],
];
export const SADDLE_TARGET = 42;

function saddlebackSteps(): FieldFrame[] {
  const rows = SADDLE_MATRIX.length;
  const cols = SADDLE_MATRIX[0].length;
  let r = 0;
  let c = cols - 1;
  const path: Cell[] = [];
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${rows}行×${cols}列、行方向にも列方向にも昇順の行列から${SADDLE_TARGET}を探す。右上の角(行0,列${cols - 1})は「その行で最大・その列で最小」なので、1回の比較で1行か1列を丸ごと捨てられる`,
      values: cloneNum(SADDLE_MATRIX),
      outlines: [{ r, c, state: "pivot" }],
      readout: [
        { label: "目的値", value: String(SADDLE_TARGET) },
        { label: "比較回数の上限", value: `${rows + cols - 1} 回(= 行+列−1)` },
      ],
    }),
  ];
  let comparisons = 0;
  for (;;) {
    const v = SADDLE_MATRIX[r][c];
    comparisons++;
    path.push({ r, c });
    if (v === SADDLE_TARGET) {
      frames.push(
        fieldFrame({
          description: `比較${comparisons}回目: (行${r},列${c})=${v}で目的値と一致。最大${rows + cols - 1}回の比較で見つかった`,
          values: cloneNum(SADDLE_MATRIX),
          outlines: [...outlines(path.slice(0, -1), "comparing"), { r, c, state: "settled" }],
          readout: [
            { label: "見つけた位置", value: `(行${r}, 列${c})` },
            { label: "比較回数", value: `${comparisons} / 上限${rows + cols - 1}` },
          ],
        }),
      );
      break;
    }
    const eliminated: Cell[] =
      v > SADDLE_TARGET
        ? Array.from({ length: rows - r }, (_, i) => ({ r: r + i, c }))
        : Array.from({ length: c + 1 }, (_, i) => ({ r, c: i }));
    frames.push(
      fieldFrame({
        description:
          v > SADDLE_TARGET
            ? `比較${comparisons}回目: (行${r},列${c})=${v} > ${SADDLE_TARGET}。この列の下はすべて${v}以上なので列${c}を丸ごと捨て、左へ移動`
            : `比較${comparisons}回目: (行${r},列${c})=${v} < ${SADDLE_TARGET}。この行の左はすべて${v}以下なので行${r}を丸ごと捨て、下へ移動`,
        values: cloneNum(SADDLE_MATRIX),
        outlines: [...outlines(eliminated, "swapping"), ...outlines(path.slice(0, -1), "comparing"), { r, c, state: "pivot" }],
        readout: [
          { label: "現在地の値", value: String(v) },
          { label: "残りの探索範囲", value: `${rows - r} 行 × ${c + 1} 列` },
        ],
      }),
    );
    if (v > SADDLE_TARGET) c--;
    else r++;
    if (r >= rows || c < 0) break;
  }
  return frames;
}

// ---------------------------------------------------------------------------
// シェリング分居モデル: 同種の隣人割合が閾値未満の主体が空きセルへ移る。
// ---------------------------------------------------------------------------

export const SCHELLING_COLS = 14;
export const SCHELLING_ROWS = 10;
export const SCHELLING_THRESHOLD = 1 / 3;
export const SCHELLING_SEED = 23;

function schellingSteps(): FieldFrame[] {
  const rng = makeLcg(SCHELLING_SEED);
  // -1=種類A、0=空き、1=種類B
  const board: number[][] = Array.from({ length: SCHELLING_ROWS }, () =>
    Array.from({ length: SCHELLING_COLS }, () => {
      const u = rng();
      return u < 0.15 ? 0 : u < 0.575 ? -1 : 1;
    }),
  );
  const tagsOf = (): (string | null)[][] =>
    board.map((row) => row.map((v) => (v === -1 ? "A" : v === 1 ? "B" : null)));
  const stats = (): { unhappy: Cell[]; avgSame: number; counts: [number, number, number] } => {
    const unhappy: Cell[] = [];
    let sum = 0;
    let agents = 0;
    const counts: [number, number, number] = [0, 0, 0];
    for (let r = 0; r < SCHELLING_ROWS; r++)
      for (let c = 0; c < SCHELLING_COLS; c++) {
        const v = board[r][c];
        counts[v + 1]++;
        if (v === 0) continue;
        let same = 0;
        let diff = 0;
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= SCHELLING_ROWS || nc < 0 || nc >= SCHELLING_COLS) continue;
            if (board[nr][nc] === v) same++;
            else if (board[nr][nc] !== 0) diff++;
          }
        const ratio = same + diff === 0 ? 1 : same / (same + diff);
        sum += ratio;
        agents++;
        if (ratio < SCHELLING_THRESHOLD) unhappy.push({ r, c });
      }
    return { unhappy, avgSame: sum / Math.max(1, agents), counts };
  };
  const s0 = stats();
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${SCHELLING_COLS}×${SCHELLING_ROWS}に種類A${s0.counts[0]}・種類B${s0.counts[2]}・空き${s0.counts[1]}をランダム配置(シード${SCHELLING_SEED})。周囲8セルの同種割合が${f2(SCHELLING_THRESHOLD)}未満の主体は不満で、空きセルへ引っ越す。初期の同種割合の平均は${f3(s0.avgSame)}、不満は${s0.unhappy.length}人`,
      values: cloneNum(board),
      tags: tagsOf(),
      outlines: outlines(s0.unhappy, "swapping"),
      readout: [
        { label: "同種割合の平均", value: f3(s0.avgSame) },
        { label: "不満な主体", value: `${s0.unhappy.length} 人` },
        { label: "閾値", value: f2(SCHELLING_THRESHOLD) },
      ],
    }),
  ];
  for (let step = 1; step <= 14; step++) {
    const before = stats();
    if (before.unhappy.length === 0) break;
    // 不満な主体をランダム順に、ランダムな空きセルへ移す
    const orderCells = [...before.unhappy].sort(() => rng() - 0.5);
    let moved = 0;
    for (const cell of orderCells) {
      const v = board[cell.r][cell.c];
      if (v === 0) continue;
      const empties: Cell[] = [];
      board.forEach((row, r) => row.forEach((x, c) => { if (x === 0) empties.push({ r, c }); }));
      if (empties.length === 0) break;
      const dest = empties[Math.floor(rng() * empties.length)];
      board[dest.r][dest.c] = v;
      board[cell.r][cell.c] = 0;
      moved++;
    }
    const after = stats();
    frames.push(
      fieldFrame({
        description: `ステップ${step}: 不満だった${moved}人が空きセルへ移動。同種割合の平均は${f3(before.avgSame)}→${f3(after.avgSame)}、不満は${after.unhappy.length}人に${after.unhappy.length < before.unhappy.length ? "減った" : "なった"}`,
        values: cloneNum(board),
        tags: tagsOf(),
        outlines: outlines(after.unhappy, "swapping"),
        readout: [
          { label: "同種割合の平均", value: f3(after.avgSame) },
          { label: "不満な主体", value: `${after.unhappy.length} 人` },
          { label: "移動した人数", value: String(moved) },
        ],
      }),
    );
    if (after.unhappy.length === 0) break;
  }
  const end = stats();
  // 多数派グループ(A/B のうち人数が多い方)で同種の隣人割合が最も高い代表マス
  const majority = end.counts[0] >= end.counts[2] ? -1 : 1;
  let representative: Cell = { r: 0, c: 0 };
  let bestRatio = -1;
  for (let r = 0; r < SCHELLING_ROWS; r++)
    for (let c = 0; c < SCHELLING_COLS; c++) {
      if (board[r][c] !== majority) continue;
      let same = 0;
      let diff = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= SCHELLING_ROWS || nc < 0 || nc >= SCHELLING_COLS) continue;
          if (board[nr][nc] === majority) same++;
          else if (board[nr][nc] !== 0) diff++;
        }
      const ratio = same + diff === 0 ? 1 : same / (same + diff);
      if (ratio > bestRatio) { bestRatio = ratio; representative = { r, c }; }
    }
  frames.push(
    fieldFrame({
      description: `同種割合の平均は初期${f3(s0.avgSame)}から${f3(end.avgSame)}へ上がり、不満は${end.unhappy.length}人。閾値${f2(SCHELLING_THRESHOLD)}という穏やかな選好でも、はっきり分かれた居住パターンが自然に生まれる。確定枠は多数派${majority === -1 ? "A" : "B"}の代表マス(行${representative.r},列${representative.c}、同種割合${f2(bestRatio)})`,
      values: cloneNum(board),
      tags: tagsOf(),
      outlines: [...outlines(end.unhappy, "swapping"), { ...representative, state: "settled" }],
      readout: [
        { label: "同種割合の平均", value: `${f3(s0.avgSame)} → ${f3(end.avgSame)}` },
        { label: "不満な主体", value: `${end.unhappy.length} 人` },
        { label: "A / B / 空き", value: `${end.counts[0]} / ${end.counts[2]} / ${end.counts[1]}` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// SSAO: 深度バッファだけから、各画素の周囲サンプルが遮蔽される割合を数える。
// ---------------------------------------------------------------------------

export const SSAO_COLS = 16;
export const SSAO_ROWS = 10;
export const SSAO_SEED = 31;
// 深度(小さいほど手前): 奥の壁 + 手前の箱(左下) + 床の傾斜
export const SSAO_DEPTH: number[][] = Array.from({ length: SSAO_ROWS }, (_, r) =>
  Array.from({ length: SSAO_COLS }, (_, c) => {
    if (r >= 5 && r <= 8 && c >= 3 && c <= 7) return 0.35; // 箱の前面
    return 0.85 - 0.03 * r + 0.005 * c;
  }),
);
// カーネル: 半径3以内のサンプルオフセット(固定シード)
export const SSAO_KERNEL: readonly (readonly [number, number])[] = (() => {
  const rng = makeLcg(SSAO_SEED);
  return Array.from({ length: 16 }, () => {
    const a = rng() * Math.PI * 2;
    const rad = 0.8 + rng() * 2.2;
    return [Math.round(Math.cos(a) * rad), Math.round(Math.sin(a) * rad)] as const;
  });
})();
export const SSAO_BIAS = 0.04;
export const SSAO_RANGE = 0.45;

export function ssaoAt(r: number, c: number): number {
  const own = SSAO_DEPTH[r][c];
  let occluded = 0;
  let counted = 0;
  for (const [dx, dy] of SSAO_KERNEL) {
    const nr = clamp(r + dy, 0, SSAO_ROWS - 1);
    const nc = clamp(c + dx, 0, SSAO_COLS - 1);
    const sampleDepth = SSAO_DEPTH[nr][nc];
    // レンジチェック: 深度差が大きすぎるサンプルは別物体として無視
    if (Math.abs(own - sampleDepth) > SSAO_RANGE) continue;
    counted++;
    if (sampleDepth < own - SSAO_BIAS) occluded++;
  }
  return counted === 0 ? 1 : 1 - occluded / counted;
}

function ssaoSteps(): FieldFrame[] {
  const ao = Array.from({ length: SSAO_ROWS }, (_, r) => Array.from({ length: SSAO_COLS }, (_, c) => ssaoAt(r, c)));
  const values: Vals = cloneNum(SSAO_DEPTH);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `深度バッファ(${SSAO_COLS}×${SSAO_ROWS}、小さいほど手前)。左下の箱(深度0.35)が奥の壁の前に立つ。各画素で半径3以内の${SSAO_KERNEL.length}サンプルを調べ、サンプル先に手前のジオメトリがあれば遮蔽と数える`,
      values: snap(values),
      outlines: outlines(
        Array.from({ length: 4 }, (_, dr) => Array.from({ length: 5 }, (_, dc) => ({ r: 5 + dr, c: 3 + dc }))).flat(),
        "comparing",
      ),
      readout: [
        { label: "サンプル数 / 画素", value: String(SSAO_KERNEL.length) },
        { label: "バイアス / レンジ", value: `${SSAO_BIAS} / ${SSAO_RANGE}` },
      ],
    }),
  ];
  const ex = { r: 9, c: 5 }; // 箱の真下(床)
  const exAo = ao[ex.r][ex.c];
  frames.push(
    fieldFrame({
      description: `例: 箱の真下の画素(行${ex.r},列${ex.c})は深度${f2(SSAO_DEPTH[ex.r][ex.c])}。周囲サンプルの多くが箱(0.35)に当たるため遮蔽率が高く、AO係数は${f3(exAo)}まで下がる`,
      values: snap(values),
      outlines: [{ r: ex.r, c: ex.c, state: "pivot" }],
      points: SSAO_KERNEL.map(([dx, dy]) => ({
        x: clamp(ex.c + dx, 0, SSAO_COLS - 1) + 0.5,
        y: clamp(ex.r + dy, 0, SSAO_ROWS - 1) + 0.5,
        state: "comparing" as StateColorKey,
      })),
      readout: [
        { label: "この画素の深度", value: f3(SSAO_DEPTH[ex.r][ex.c]) },
        { label: "AO 係数", value: f3(exAo) },
      ],
    }),
  );
  for (let band = 0; band < SSAO_ROWS / 2; band++) {
    const cells: Cell[] = [];
    for (let r = band * 2; r < band * 2 + 2; r++)
      for (let c = 0; c < SSAO_COLS; c++) { values[r][c] = ao[r][c]; cells.push({ r, c }); }
    frames.push(
      fieldFrame({
        description: `行${band * 2}〜${band * 2 + 1}のAO係数を計算して深度表示を上書き(値=遮蔽されていない割合)。箱の接触部ほど暗くなる`,
        values: snap(values),
        outlines: outlines(cells, "swapping"),
        readout: [{ label: "この帯の AO 最小", value: f3(Math.min(...cells.map(({ r, c }) => ao[r][c]))) }],
      }),
    );
  }
  const flat = ao.flat();
  frames.push(
    fieldFrame({
      description: `完了: AO係数は${f3(Math.min(...flat))}〜${f3(Math.max(...flat))}。箱の周囲と隅だけが暗く沈み、開けた場所は1のまま。環境光にこの係数を掛けると接触陰影になる(実務ではこの後ぼかしてノイズを均す)`,
      values: cloneNum(ao),
      outlines: outlines(
        ao.flatMap((row, r) => row.map((v, c) => ({ r, c, v })).filter((k) => k.v < 0.7)),
        "settled",
      ),
      readout: [
        { label: "AO 最小 / 最大", value: `${f3(Math.min(...flat))} / ${f3(Math.max(...flat))}` },
        { label: "AO<0.7 の画素", value: `${flat.filter((v) => v < 0.7).length} 個` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// シームカービング: エネルギー→累積エネルギーDP→最小シーム除去(幅が1減る)。
// ---------------------------------------------------------------------------

export const SEAM_COLS = 12;
export const SEAM_ROWS = 9;
// 明るい円盤(被写体)+ なだらかな背景
export const SEAM_IMAGE: number[][] = Array.from({ length: SEAM_ROWS }, (_, r) =>
  Array.from({ length: SEAM_COLS }, (_, c) => {
    const d = Math.hypot(c - 7.5, r - 4);
    return clamp(0.25 + 0.03 * c + (d < 2.2 ? 0.6 : 0), 0, 1);
  }),
);
export function seamEnergy(img: number[][]): number[][] {
  const rows = img.length;
  const cols = img[0].length;
  return img.map((row, r) =>
    row.map((_, c) => {
      const left = img[r][Math.max(0, c - 1)];
      const right = img[r][Math.min(cols - 1, c + 1)];
      const up = img[Math.max(0, r - 1)][c];
      const down = img[Math.min(rows - 1, r + 1)][c];
      return Math.abs(right - left) + Math.abs(down - up);
    }),
  );
}

function seamCarvingSteps(): FieldFrame[] {
  const energy = seamEnergy(SEAM_IMAGE);
  const cum: number[][] = energy.map((row) => [...row]);
  const parent: number[][] = Array.from({ length: SEAM_ROWS }, () => Array<number>(SEAM_COLS).fill(0));
  const values: Vals = cloneNum(energy);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${SEAM_COLS}×${SEAM_ROWS}の画像(明るい円盤が被写体)から、各画素のエネルギー e=|右−左|+|下−上| を計算。円盤の縁は最大${f2(Math.max(...energy.flat()))}、平坦な背景は約0.06`,
      values: snap(values),
      readout: [
        { label: "エネルギー最大", value: f3(Math.max(...energy.flat())) },
        { label: "エネルギー平均", value: f3(mean(energy.flat())) },
      ],
    }),
  ];
  for (let r = 1; r < SEAM_ROWS; r++) {
    for (let c = 0; c < SEAM_COLS; c++) {
      let best = Infinity;
      let bp = c;
      for (const pc of [c - 1, c, c + 1]) {
        if (pc < 0 || pc >= SEAM_COLS) continue;
        if (cum[r - 1][pc] < best) { best = cum[r - 1][pc]; bp = pc; }
      }
      cum[r][c] = energy[r][c] + best;
      parent[r][c] = bp;
    }
    for (let c = 0; c < SEAM_COLS; c++) values[r][c] = cum[r][c];
    frames.push(
      fieldFrame({
        description: `累積エネルギーDP 行${r}: M=e+min(左上,真上,右上)。この行の最小は${f3(Math.min(...cum[r]))}(列${cum[r].indexOf(Math.min(...cum[r]))})で、被写体を避ける経路が安く保たれる`,
        values: snap(values),
        outlines: outlines(Array.from({ length: SEAM_COLS }, (_, c) => ({ r, c })), "swapping"),
        readout: [{ label: `行${r}の M 最小`, value: f3(Math.min(...cum[r])) }],
      }),
    );
  }
  // 経路復元
  let c = cum[SEAM_ROWS - 1].indexOf(Math.min(...cum[SEAM_ROWS - 1]));
  const seam: Cell[] = [];
  for (let r = SEAM_ROWS - 1; r >= 0; r--) {
    seam.push({ r, c });
    c = parent[r][c];
  }
  seam.reverse();
  const seamEnergyTotal = seam.reduce((a, s) => a + energy[s.r][s.c], 0);
  frames.push(
    fieldFrame({
      description: `最下行の最小M=${f3(Math.min(...cum[SEAM_ROWS - 1]))}から親をたどってシームを復元。経路のエネルギー合計は${f3(seamEnergyTotal)}で、円盤を避けて背景を通る`,
      values: cloneNum(cum),
      outlines: outlines(seam, "pivot"),
      lines: seam.slice(1).map((s, i) => ({
        x1: seam[i].c + 0.5, y1: seam[i].r + 0.5, x2: s.c + 0.5, y2: s.r + 0.5, state: "pivot" as StateColorKey,
      })),
      readout: [
        { label: "シームのエネルギー合計", value: f3(seamEnergyTotal) },
        { label: "シームの列(上から)", value: seam.map((s) => s.c).join(",") },
      ],
    }),
  );
  // 除去: 各行からシーム画素を抜き、右を詰める(余った右端列は空き列として0で埋める)
  const carved: Vals = SEAM_IMAGE.map((row, r) => {
    const cut = seam[r].c;
    const next: (number | null)[] = row.filter((_, i) => i !== cut);
    next.push(0);
    return next;
  });
  frames.push(
    fieldFrame({
      description: `シーム上の${SEAM_ROWS}画素を取り除き右側を詰めた。幅は${SEAM_COLS}→${SEAM_COLS - 1}になり(右端の値0の列が余った空き列)、被写体の円盤は歪まずに残る。これを繰り返すと目標の幅まで縮められる`,
      values: carved,
      outlines: outlines(seam.map((s) => ({ r: s.r, c: Math.min(s.c, SEAM_COLS - 2) })), "settled"),
      readout: [
        { label: "幅", value: `${SEAM_COLS} → ${SEAM_COLS - 1}` },
        { label: "除いた画素", value: `${SEAM_ROWS} 個` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// シャドウマッピング: 光源方向へのレイが遮蔽物に当たる画素を影にする。
// 表示は上面図。値は高さ→最終的に明るさ(1=光が届く、0=影)。
// ---------------------------------------------------------------------------

export const SHADOW_COLS = 15;
export const SHADOW_ROWS = 10;
export const SHADOW_BOX = { x0: 4, y0: 3, x1: 7, y1: 6, height: 2.2 } as const;
// 光の方向(地面に沿った成分): 右下へ進む。1進むごとに高さが SHADOW_DROP 下がる
export const SHADOW_LIGHT: readonly [number, number] = [1, 0.45];
export const SHADOW_DROP = 0.55;

export function shadowHeight(r: number, c: number): number {
  return c >= SHADOW_BOX.x0 && c < SHADOW_BOX.x1 && r >= SHADOW_BOX.y0 && r < SHADOW_BOX.y1 ? SHADOW_BOX.height : 0;
}
/** 地面の画素 (r,c) から光源へ向かうレイが箱に当たるか(光源は左上方向)。 */
export function shadowOccluded(r: number, c: number): boolean {
  if (shadowHeight(r, c) > 0) return false;
  for (let t = 0.25; t < 30; t += 0.25) {
    const x = c + 0.5 - SHADOW_LIGHT[0] * t;
    const y = r + 0.5 - SHADOW_LIGHT[1] * t;
    const h = SHADOW_DROP * t;
    if (x < 0 || y < 0) return false;
    if (x >= SHADOW_BOX.x0 && x < SHADOW_BOX.x1 && y >= SHADOW_BOX.y0 && y < SHADOW_BOX.y1 && h < SHADOW_BOX.height) return true;
  }
  return false;
}

function shadowMappingSteps(): FieldFrame[] {
  const heights = Array.from({ length: SHADOW_ROWS }, (_, r) => Array.from({ length: SHADOW_COLS }, (_, c) => shadowHeight(r, c)));
  const lit = Array.from({ length: SHADOW_ROWS }, (_, r) =>
    Array.from({ length: SHADOW_COLS }, (_, c) => (shadowOccluded(r, c) ? 0 : 1)),
  );
  const shadowCells = lit.flatMap((row, r) => row.map((v, c) => ({ r, c, v })).filter((k) => k.v === 0));
  const values: Vals = cloneNum(heights);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `上面図(${SHADOW_COLS}×${SHADOW_ROWS})。高さ${SHADOW_BOX.height}の箱が立ち、光は左上から方向(${SHADOW_LIGHT[0]},${SHADOW_LIGHT[1]})へ進む(進むほど高さが下がる)。第1パスでは光源視点で深度だけをシャドウマップに書く`,
      values: snap(values),
      arrows: [{ x: 0.5, y: 0.5, dx: SHADOW_LIGHT[0] * 3, dy: SHADOW_LIGHT[1] * 3, state: "pivot", label: "光の方向" }],
      outlines: outlines(heights.flatMap((row, r) => row.map((v, c) => ({ r, c, v })).filter((k) => k.v > 0)), "comparing"),
      readout: [
        { label: "箱の高さ", value: String(SHADOW_BOX.height) },
        { label: "光の方向", value: `(${SHADOW_LIGHT[0]}, ${SHADOW_LIGHT[1]})` },
      ],
    }),
  ];
  const ex = shadowCells[0] ?? { r: 5, c: 9 };
  frames.push(
    fieldFrame({
      description: `第2パス: 各画素から光源へ向かうレイをたどり、シャドウマップの最寄り深度と比較する。例: 画素(行${ex.r},列${ex.c})はレイが箱に当たるので「手前に遮る物がある」=影`,
      values: snap(values),
      outlines: [{ r: ex.r, c: ex.c, state: "pivot" }],
      lines: [{ x1: ex.c + 0.5, y1: ex.r + 0.5, x2: ex.c + 0.5 - SHADOW_LIGHT[0] * 5, y2: ex.r + 0.5 - SHADOW_LIGHT[1] * 5, state: "comparing", dashed: true, label: "光源へのレイ" }],
      readout: [
        { label: "例の画素", value: `(行${ex.r}, 列${ex.c})` },
        { label: "判定", value: "影(遮蔽あり)" },
      ],
    }),
  );
  for (let band = 0; band < SHADOW_ROWS / 2; band++) {
    const cells: Cell[] = [];
    for (let r = band * 2; r < band * 2 + 2; r++)
      for (let c = 0; c < SHADOW_COLS; c++) { values[r][c] = lit[r][c]; cells.push({ r, c }); }
    frames.push(
      fieldFrame({
        description: `行${band * 2}〜${band * 2 + 1}の深度テスト完了(値1=光が届く、0=影)。この帯の影は${cells.filter(({ r, c }) => lit[r][c] === 0).length}画素`,
        values: snap(values),
        outlines: outlines(cells.filter(({ r, c }) => lit[r][c] === 0), "swapping"),
        readout: [{ label: "影の画素(累計)", value: `${values.flat().filter((v) => v === 0).length} 個` }],
      }),
    );
  }
  frames.push(
    fieldFrame({
      description: `完了: 影は${shadowCells.length}画素で、箱の右下へ光の方向に沿って伸びる。実務では深度比較に小さなバイアスを足して自己影の縞(シャドウアクネ)を防ぐ`,
      values: cloneNum(lit),
      outlines: outlines(shadowCells, "settled"),
      arrows: [{ x: 0.5, y: 0.5, dx: SHADOW_LIGHT[0] * 3, dy: SHADOW_LIGHT[1] * 3, state: "pivot", label: "光の方向" }],
      readout: [
        { label: "影の画素", value: `${shadowCells.length} / ${SHADOW_COLS * SHADOW_ROWS}` },
        { label: "光が届く画素", value: `${SHADOW_COLS * SHADOW_ROWS - shadowCells.length} 個` },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// シェイプグラマー建築: Mass →(repeat)Floor →(split)Window/Wall。
// ---------------------------------------------------------------------------

export const GRAMMAR_COLS = 12;
export const GRAMMAR_FLOORS = 5;
export const GRAMMAR_SEED = 13;
export const GRAMMAR_WINDOW_P = 0.55;

function shapeGrammarSteps(): FieldFrame[] {
  const rng = makeLcg(GRAMMAR_SEED);
  // 値: 0=未確定(Mass/Floor)、1=壁、2=窓、3=ドア。最上行は屋根として扱うため床は下から
  const values: Vals = grid(GRAMMAR_FLOORS, GRAMMAR_COLS, 0);
  const tags: (string | null)[][] = Array.from({ length: GRAMMAR_FLOORS }, () => Array<string | null>(GRAMMAR_COLS).fill(null));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `建物全体の体積 Mass(幅${GRAMMAR_COLS}パネル×高さ${GRAMMAR_FLOORS}階)を非終端記号として置く。規則を再帰的に適用して終端記号(窓・壁)だけにする`,
      values: snap(values),
      tags: tags.map((row) => [...row]),
      readout: [{ label: "非終端記号", value: "Mass × 1" }],
    }),
    fieldFrame({
      description: `repeat規則: Massを階高で割り、${GRAMMAR_FLOORS}個の Floor に置き換えた(1行=1階)`,
      values: snap(values),
      tags: tags.map((row) => [...row]),
      outlines: outlines(Array.from({ length: GRAMMAR_FLOORS }, (_, r) => ({ r, c: 0 })), "comparing"),
      readout: [{ label: "非終端記号", value: `Floor × ${GRAMMAR_FLOORS}` }],
    }),
  ];
  let windows = 0;
  let walls = 0;
  for (let f = 0; f < GRAMMAR_FLOORS; f++) {
    const r = GRAMMAR_FLOORS - 1 - f; // 下の階から
    const cells: Cell[] = [];
    for (let c = 0; c < GRAMMAR_COLS; c++) {
      const isWindow = rng() < GRAMMAR_WINDOW_P;
      values[r][c] = isWindow ? 2 : 1;
      tags[r][c] = isWindow ? "窓" : "壁";
      if (isWindow) windows++;
      else walls++;
      cells.push({ r, c });
    }
    frames.push(
      fieldFrame({
        description: `split規則: ${f + 1}階のファサードを${GRAMMAR_COLS}パネルに分割し、確率${GRAMMAR_WINDOW_P}で Window、それ以外 Wall に置き換えた(この階の窓は${cells.filter(({ c }) => values[r][c] === 2).length}枚)`,
        values: snap(values),
        tags: tags.map((row) => [...row]),
        outlines: outlines(cells, "swapping"),
        readout: [
          { label: "窓 / 壁(累計)", value: `${windows} / ${walls}` },
          { label: "残りの Floor", value: String(GRAMMAR_FLOORS - f - 1) },
        ],
      }),
    );
  }
  // 1階中央をドアに
  const doorC = Math.floor(GRAMMAR_COLS / 2);
  if (values[GRAMMAR_FLOORS - 1][doorC] === 2) windows--;
  else walls--;
  values[GRAMMAR_FLOORS - 1][doorC] = 3;
  tags[GRAMMAR_FLOORS - 1][doorC] = "扉";
  frames.push(
    fieldFrame({
      description: `非終端記号が残っていない。1階中央をドアに置き換えて完成: 窓${windows}枚・壁${walls}枚・ドア1枚の計${GRAMMAR_FLOORS * GRAMMAR_COLS}パネル。規則とシード${GRAMMAR_SEED}を変えれば別の建物が量産できる`,
      values: snap(values),
      tags: tags.map((row) => [...row]),
      outlines: [{ r: GRAMMAR_FLOORS - 1, c: doorC, state: "settled" }],
      readout: [
        { label: "窓 / 壁 / ドア", value: `${windows} / ${walls} / 1` },
        { label: "パネル総数", value: String(GRAMMAR_FLOORS * GRAMMAR_COLS) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// SIFT: ガウスぼかし2段の差分(DoG)から極値を探し、主方向と128次元記述子を作る。
// ---------------------------------------------------------------------------

export const SIFT_COLS = 16;
export const SIFT_ROWS = 12;
export const SIFT_SIGMA1 = 1.0;
export const SIFT_SIGMA2 = 1.6;
// 明るい円盤 + 小さい明点(ノイズ候補)
export const SIFT_IMAGE: number[][] = Array.from({ length: SIFT_ROWS }, (_, r) =>
  Array.from({ length: SIFT_COLS }, (_, c) => {
    const d = Math.hypot(c - 8, r - 5.5);
    let v = 0.2 + 0.65 * Math.exp(-(d * d) / (2 * 2.4 * 2.4));
    if (r === 2 && c === 13) v = 0.95;
    return clamp(v, 0, 1);
  }),
);

function gaussianBlur(img: number[][], sigma: number): number[][] {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const kernel = Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const kSum = kernel.reduce((a, b) => a + b, 0);
  const pass = (src: number[][], horizontal: boolean): number[][] =>
    src.map((row, r) =>
      row.map((_, c) => {
        let acc = 0;
        for (let k = -radius; k <= radius; k++) {
          const rr = horizontal ? r : clamp(r + k, 0, SIFT_ROWS - 1);
          const cc = horizontal ? clamp(c + k, 0, SIFT_COLS - 1) : c;
          acc += kernel[k + radius] * src[rr][cc];
        }
        return acc / kSum;
      }),
    );
  return pass(pass(img, true), false);
}

function siftSteps(): FieldFrame[] {
  const blur1 = gaussianBlur(SIFT_IMAGE, SIFT_SIGMA1);
  const blur2 = gaussianBlur(SIFT_IMAGE, SIFT_SIGMA2);
  const dog = blur1.map((row, r) => row.map((v, c) => v - blur2[r][c]));
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${SIFT_COLS}×${SIFT_ROWS}の画像(明るい円盤+小さい明点1つ)。スケール空間としてσ=${SIFT_SIGMA1}とσ=${SIFT_SIGMA2}のガウスぼかしを作る`,
      values: cloneNum(SIFT_IMAGE),
      readout: [{ label: "σ", value: `${SIFT_SIGMA1} と ${SIFT_SIGMA2}` }],
    }),
    fieldFrame({
      description: `σ=${SIFT_SIGMA1}のぼかし: 最大${f3(Math.max(...blur1.flat()))}。細部が少し均される`,
      values: cloneNum(blur1),
      readout: [{ label: "最大値", value: f3(Math.max(...blur1.flat())) }],
    }),
    fieldFrame({
      description: `σ=${SIFT_SIGMA2}のぼかし: 最大${f3(Math.max(...blur2.flat()))}まで下がり、円盤はより広く薄くなる`,
      values: cloneNum(blur2),
      readout: [{ label: "最大値", value: f3(Math.max(...blur2.flat())) }],
    }),
  ];
  const dogMax = Math.max(...dog.flat());
  const dogMin = Math.min(...dog.flat());
  frames.push(
    fieldFrame({
      description: `DoG=ぼかし(σ=${SIFT_SIGMA1})−ぼかし(σ=${SIFT_SIGMA2})。範囲は${f3(dogMin)}〜${f3(dogMax)}で、円盤の中心付近が正の山、周囲が負の谷になる`,
      values: cloneNum(dog),
      readout: [
        { label: "DoG 最大", value: f3(dogMax) },
        { label: "DoG 最小", value: f3(dogMin) },
      ],
    }),
  );
  // 極値: 同スケール8近傍で最大/最小かつ |DoG| がしきい値以上(上下スケールは readout で言及)
  const extrema: (Cell & { v: number })[] = [];
  for (let r = 1; r < SIFT_ROWS - 1; r++)
    for (let c = 1; c < SIFT_COLS - 1; c++) {
      const v = dog[r][c];
      if (Math.abs(v) < 0.02) continue;
      let isMax = true;
      let isMin = true;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          if (dog[r + dr][c + dc] >= v) isMax = false;
          if (dog[r + dr][c + dc] <= v) isMin = false;
        }
      if (isMax || isMin) extrema.push({ r, c, v });
    }
  const best = [...extrema].sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0] ?? { r: 5, c: 8, v: dog[5][8] };
  frames.push(
    fieldFrame({
      description: `各点を同スケールの8近傍(本来は上下スケールの9+9も含め26近傍)と比較し、|DoG|≥0.02の極値を${extrema.length}個検出。最強は(行${best.r},列${best.c})でDoG=${f3(best.v)}`,
      values: cloneNum(dog),
      outlines: [...outlines(extrema, "comparing"), { r: best.r, c: best.c, state: "pivot" }],
      readout: [
        { label: "極値の数", value: `${extrema.length} 個` },
        { label: "最強の DoG", value: f3(best.v) },
      ],
    }),
  );
  // 主方向: 周囲の勾配方向ヒストグラム(8方向)と 4×4×8=128 次元記述子の要約
  const hist = new Array<number>(8).fill(0);
  const desc = new Array<number>(128).fill(0);
  for (let dr = -4; dr <= 4; dr++)
    for (let dc = -4; dc <= 4; dc++) {
      const r = clamp(best.r + dr, 1, SIFT_ROWS - 2);
      const c = clamp(best.c + dc, 1, SIFT_COLS - 2);
      const gx = blur1[r][c + 1] - blur1[r][c - 1];
      const gy = blur1[r + 1][c] - blur1[r - 1][c];
      const mag = Math.hypot(gx, gy);
      const bin = ((Math.round(((Math.atan2(gy, gx) + Math.PI) / (2 * Math.PI)) * 8) % 8) + 8) % 8;
      hist[bin] += mag;
      const cellR = clamp(Math.floor((dr + 4) / 2.25), 0, 3);
      const cellC = clamp(Math.floor((dc + 4) / 2.25), 0, 3);
      desc[(cellR * 4 + cellC) * 8 + bin] += mag;
    }
  const norm = Math.hypot(...desc) || 1;
  const mainBin = hist.indexOf(Math.max(...hist));
  frames.push(
    fieldFrame({
      description: `最強の特徴点の周囲で勾配方向ヒストグラムを作ると主方向は${mainBin * 45}°付近(ビン${mainBin})。周囲を4×4セル×8方向=128次元に集計し、長さ1に正規化したベクトルが記述子になる(正規化前のノルム${f3(norm)})`,
      values: cloneNum(SIFT_IMAGE),
      outlines: [...outlines(extrema, "settled"), { r: best.r, c: best.c, state: "pivot" }],
      arrows: [{
        x: best.c + 0.5, y: best.r + 0.5,
        dx: Math.cos((mainBin * Math.PI) / 4 - Math.PI) * 3,
        dy: Math.sin((mainBin * Math.PI) / 4 - Math.PI) * 3,
        state: "pivot", label: "主方向",
      }],
      readout: [
        { label: "特徴点", value: `${extrema.length} 個` },
        { label: "主方向ビン", value: `${mainBin}(${mainBin * 45}°付近)` },
        { label: "記述子", value: "128 次元・ノルム 1" },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 球面調和関数照明: 環境光 L(θ,φ) を l≤2 の9係数へ射影し、近似を段階的に良くする。
// 行=θ(0..π)、列=φ(0..2π)。
// ---------------------------------------------------------------------------

export const SH_ROWS = 8;
export const SH_COLS = 16;
// 明るい窓(方向 θ≈1.1, φ≈2.2)+ 空のグラデーション
export function shEnv(theta: number, phi: number): number {
  const dTheta = theta - 1.1;
  let dPhi = Math.abs(phi - 2.2);
  dPhi = Math.min(dPhi, 2 * Math.PI - dPhi);
  return 0.25 + 0.35 * Math.max(0, Math.cos(theta)) + 1.6 * Math.exp(-(dTheta * dTheta + dPhi * dPhi) / 0.18);
}
// 実SH基底 l≤2(正規化定数込みの標準形)
function shBasis(theta: number, phi: number): number[] {
  const x = Math.sin(theta) * Math.cos(phi);
  const y = Math.sin(theta) * Math.sin(phi);
  const z = Math.cos(theta);
  return [
    0.282095,
    0.488603 * y, 0.488603 * z, 0.488603 * x,
    1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y),
  ];
}

function sphericalHarmonicsSteps(): FieldFrame[] {
  const samples: { theta: number; phi: number; w: number; l: number }[] = [];
  for (let r = 0; r < SH_ROWS; r++)
    for (let c = 0; c < SH_COLS; c++) {
      const theta = ((r + 0.5) / SH_ROWS) * Math.PI;
      const phi = ((c + 0.5) / SH_COLS) * 2 * Math.PI;
      samples.push({ theta, phi, w: Math.sin(theta) * (Math.PI / SH_ROWS) * ((2 * Math.PI) / SH_COLS), l: shEnv(theta, phi) });
    }
  const coeffs = new Array<number>(9).fill(0);
  samples.forEach((s) => {
    const basis = shBasis(s.theta, s.phi);
    basis.forEach((b, i) => { coeffs[i] += s.l * b * s.w; });
  });
  const approx = (upto: number): number[][] =>
    Array.from({ length: SH_ROWS }, (_, r) =>
      Array.from({ length: SH_COLS }, (_, c) => {
        const theta = ((r + 0.5) / SH_ROWS) * Math.PI;
        const phi = ((c + 0.5) / SH_COLS) * 2 * Math.PI;
        const basis = shBasis(theta, phi);
        return basis.slice(0, upto).reduce((a, b, i) => a + coeffs[i] * b, 0);
      }),
    );
  const original = Array.from({ length: SH_ROWS }, (_, r) =>
    Array.from({ length: SH_COLS }, (_, c) => samples[r * SH_COLS + c].l),
  );
  const rmse = (gridVals: number[][]): number =>
    Math.sqrt(mean(gridVals.flatMap((row, r) => row.map((v, c) => (v - original[r][c]) ** 2))));
  const stages: { upto: number; name: string }[] = [
    { upto: 1, name: "l=0(定数項1係数)" },
    { upto: 4, name: "l≤1(4係数)" },
    { upto: 9, name: "l≤2(9係数)" },
  ];
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `環境光L(θ,φ)をθ ${SH_ROWS}段×φ ${SH_COLS}段で標本化(明るい窓+空)。最大${f2(Math.max(...original.flat()))}。これを球面調和関数の基底へ射影し、係数だけを保持する`,
      values: cloneNum(original),
      readout: [
        { label: "L の最大", value: f3(Math.max(...original.flat())) },
        { label: "保持する係数", value: "9 個(RGB なら 27 個)" },
      ],
    }),
  ];
  stages.forEach(({ upto, name }) => {
    const gridVals = approx(upto);
    frames.push(
      fieldFrame({
        description: `${name}で再構成: RMSE=${f3(rmse(gridVals))}。${upto === 1 ? "全体の平均の明るさだけ" : upto === 4 ? "明るい方向の偏りが表れる" : "窓の位置と広がりまでかなり再現できる"}。係数は ${coeffs.slice(0, upto).map((v) => f2(v)).join(", ")}`,
        values: cloneNum(gridVals),
        readout: [
          { label: "係数の数", value: String(upto) },
          { label: "RMSE", value: f3(rmse(gridVals)) },
          { label: "c₀₀", value: f3(coeffs[0]) },
        ],
      }),
    );
  });
  // 法線方向ごとの拡散光: 係数と基底の内積(積分なし)
  const normals: [string, number, number][] = [["上向き", 0.2, 0], ["窓向き", 1.1, 2.2], ["窓の反対", 1.1, 2.2 + Math.PI]];
  const irr = normals.map(([label, theta, phi]) => {
    const basis = shBasis(theta, phi);
    return { label, value: basis.reduce((a, b, i) => a + coeffs[i] * b, 0) };
  });
  const recon = approx(9);
  // 再構成で最も明るい方向のマス(窓の方向の代表)
  let brightest: Cell = { r: 0, c: 0 };
  recon.forEach((row, r) => row.forEach((v, c) => { if (v > recon[brightest.r][brightest.c]) brightest = { r, c }; }));
  frames.push(
    fieldFrame({
      description: `描画時は法線方向nで基底を評価し、係数との内積を取るだけで拡散光が得られる(積分不要)。窓向きの面は${f3(irr[1].value)}、反対向きは${f3(irr[2].value)}と、9係数でも方向差がはっきり出る。枠は再構成で最も明るい方向(行${brightest.r},列${brightest.c}、値${f3(recon[brightest.r][brightest.c])})`,
      values: cloneNum(recon),
      outlines: [{ ...brightest, state: "settled" }],
      readout: irr.map((k) => ({ label: `${k.label}の面の明るさ`, value: f3(k.value) })),
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// TD(λ): 適格度トレース。行0=V、行1=トレース e。終端で報酬1。
// ---------------------------------------------------------------------------

export const TDL_STATES = 10;
export const TDL_ALPHA = 0.4;
export const TDL_GAMMA = 0.9;
export const TDL_LAMBDA = 0.8;
export const TDL_EPISODES = 2;

function tdLambdaSteps(): FieldFrame[] {
  const trueV = Array.from({ length: TDL_STATES }, (_, s) => Math.pow(TDL_GAMMA, TDL_STATES - 1 - s));
  const v = new Array<number>(TDL_STATES).fill(0);
  const frames: FieldFrame[] = [];
  const makeValues = (e: number[]): Vals => [[...v], [...e]];
  frames.push(
    fieldFrame({
      description: `状態0〜${TDL_STATES - 1}を右へ進み終端で報酬1。α=${TDL_ALPHA}、γ=${TDL_GAMMA}、λ=${TDL_LAMBDA}。上段がV、下段が適格度トレースeで、どちらも0から始める`,
      values: makeValues(new Array<number>(TDL_STATES).fill(0)),
      readout: [
        { label: "真の V(0)", value: f3(trueV[0]) },
        { label: "減衰率 γλ", value: f2(TDL_GAMMA * TDL_LAMBDA) },
      ],
    }),
  );
  for (let ep = 0; ep < TDL_EPISODES; ep++) {
    const e = new Array<number>(TDL_STATES).fill(0);
    for (let t = 0; t < TDL_STATES - 1; t++) {
      e[t] += 1;
      const reward = t === TDL_STATES - 2 ? 1 : 0;
      const delta = reward + TDL_GAMMA * v[t + 1] - v[t];
      for (let s = 0; s < TDL_STATES; s++) v[s] += TDL_ALPHA * delta * e[s];
      const eBeforeDecay = [...e];
      for (let s = 0; s < TDL_STATES; s++) e[s] *= TDL_GAMMA * TDL_LAMBDA;
      if (ep === 0 || t === TDL_STATES - 2) {
        frames.push(
          fieldFrame({
            description: `エピソード${ep + 1} 状態${t}: e(${t})を1増やし、TD誤差δ=${f3(delta)}を全状態へα·δ·e(s)で配る。${reward === 1 ? `報酬1が、トレースの大きい最近の状態ほど強く伝わる(V(0)は${f3(v[0])}へ)` : "報酬はまだ無く、δは小さい"}。その後eをγλ=${f2(TDL_GAMMA * TDL_LAMBDA)}倍に減衰`,
            values: makeValues(eBeforeDecay),
            outlines: [{ r: 0, c: t, state: "pivot" }, { r: 1, c: t, state: "pivot" }],
            readout: [
              { label: "TD 誤差 δ", value: f3(delta) },
              { label: "V(0)", value: f3(v[0]) },
              { label: `e(0)`, value: f3(eBeforeDecay[0]) },
            ],
          }),
        );
      }
    }
    v[TDL_STATES - 1] = 1;
  }
  const err = Math.max(...v.map((x, s) => Math.abs(x - trueV[s])));
  frames.push(
    fieldFrame({
      description: `${TDL_EPISODES}エピソード後、V(0)=${f3(v[0])}(真値${f3(trueV[0])})、最大誤差${f3(err)}。λ=${TDL_LAMBDA}のトレースにより、終端の報酬が1回のエピソードで遠い状態まで遡って伝わった`,
      values: makeValues(new Array<number>(TDL_STATES).fill(0)),
      outlines: outlines(Array.from({ length: TDL_STATES }, (_, c) => ({ r: 0, c })), "settled"),
      readout: [
        { label: "V(0) / 真値", value: `${f3(v[0])} / ${f3(trueV[0])}` },
        { label: "最大誤差", value: f3(err) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// テンプレートマッチング: SSD マップの最小位置を探す(埋め込みは明るさ+0.1ずらし)。
// ---------------------------------------------------------------------------

export const TM_COLS = 16;
export const TM_ROWS = 11;
export const TM_TEMPLATE: number[][] = [
  [0.1, 0.9, 0.1, 0.5],
  [0.9, 0.9, 0.9, 0.1],
  [0.1, 0.5, 0.1, 0.9],
];
export const TM_TRUE_POS: Cell = { r: 4, c: 8 };
export const TM_IMAGE: number[][] = (() => {
  const rng = makeLcg(41);
  const img = Array.from({ length: TM_ROWS }, () => Array.from({ length: TM_COLS }, () => 0.3 + rng() * 0.15));
  // 囮: 形は似ているが一部違うパターン
  const decoy = TM_TEMPLATE.map((row) => row.map((v) => 1 - v * 0.6));
  decoy.forEach((row, dr) => row.forEach((v, dc) => { img[1 + dr][1 + dc] = v; }));
  // 本物: 明るさを +0.1 ずらして埋め込む(SSD は小さいが 0 ではない、NCC は 1)
  TM_TEMPLATE.forEach((row, dr) => row.forEach((v, dc) => { img[TM_TRUE_POS.r + dr][TM_TRUE_POS.c + dc] = clamp(v + 0.1, 0, 1); }));
  return img;
})();

export function templateSsd(r: number, c: number): number {
  let acc = 0;
  TM_TEMPLATE.forEach((row, dr) => row.forEach((v, dc) => { acc += (TM_IMAGE[r + dr][c + dc] - v) ** 2; }));
  return acc;
}

function templateMatchingSteps(): FieldFrame[] {
  const th = TM_TEMPLATE.length;
  const tw = TM_TEMPLATE[0].length;
  // SSD マップは元の画像の輝度から始め、計算済みの候補位置だけ SSD で上書きする
  // (未計算の位置・候補にならない右下の帯は元の輝度のまま残る)
  const ssd: Vals = cloneNum(TM_IMAGE);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${TM_COLS}×${TM_ROWS}の画像から${tw}×${th}のテンプレートを探す。各位置で差の二乗和SSDを計算し、最小の位置を検出結果とする(本物は明るさが+0.1ずれている)`,
      values: cloneNum(TM_IMAGE),
      outlines: outlines(
        Array.from({ length: th }, (_, dr) => Array.from({ length: tw }, (_, dc) => ({ r: TM_TRUE_POS.r + dr, c: TM_TRUE_POS.c + dc }))).flat(),
        "idle",
      ),
      readout: [
        { label: "テンプレート", value: `${tw} × ${th}` },
        { label: "候補位置", value: `${(TM_ROWS - th + 1) * (TM_COLS - tw + 1)} か所` },
      ],
    }),
  ];
  let best = { r: 0, c: 0, v: Infinity };
  for (let band = 0; band < 3; band++) {
    const rFrom = Math.floor((band * (TM_ROWS - th + 1)) / 3);
    const rTo = Math.floor(((band + 1) * (TM_ROWS - th + 1)) / 3);
    for (let r = rFrom; r < rTo; r++)
      for (let c = 0; c <= TM_COLS - tw; c++) {
        const v = templateSsd(r, c);
        ssd[r][c] = v;
        if (v < best.v) best = { r, c, v };
      }
    frames.push(
      fieldFrame({
        description: `SSDマップの行${rFrom}〜${rTo - 1}を計算し、元の輝度をSSDで上書きした(値が小さいほど似ている。未計算の位置は元の輝度のまま)。ここまでの最小は(行${best.r},列${best.c})の${f3(best.v)}`,
        values: snap(ssd),
        outlines: [{ r: best.r, c: best.c, state: "pivot" }],
        readout: [{ label: "最小 SSD(暫定)", value: `${f3(best.v)} @ (行${best.r},列${best.c})` }],
      }),
    );
  }
  // NCC(正規化相互相関)を最良位置で計算
  const patch: number[] = [];
  const templ: number[] = [];
  TM_TEMPLATE.forEach((row, dr) => row.forEach((v, dc) => { patch.push(TM_IMAGE[best.r + dr][best.c + dc]); templ.push(v); }));
  const mp = mean(patch);
  const mt = mean(templ);
  const ncc =
    patch.reduce((a, v, i) => a + (v - mp) * (templ[i] - mt), 0) /
    Math.sqrt(patch.reduce((a, v) => a + (v - mp) ** 2, 0) * templ.reduce((a, v) => a + (v - mt) ** 2, 0));
  frames.push(
    fieldFrame({
      description: `最小SSDは(行${best.r},列${best.c})の${f3(best.v)}で、埋め込み位置と一致。明るさのずれがあるためSSDは0にならないが、正規化相互相関NCCは${f3(ncc)}とほぼ1で、明るさの違いに強いことが分かる`,
      values: cloneNum(TM_IMAGE),
      outlines: outlines(
        Array.from({ length: th }, (_, dr) => Array.from({ length: tw }, (_, dc) => ({ r: best.r + dr, c: best.c + dc }))).flat(),
        "settled",
      ),
      readout: [
        { label: "検出位置", value: `(行${best.r}, 列${best.c})` },
        { label: "SSD", value: f3(best.v) },
        { label: "NCC", value: f3(ncc) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// TAA: ハルトン列のサブピクセルジッター+履歴の指数移動平均+近傍クランプ。
// ---------------------------------------------------------------------------

export const TAA_COLS = 16;
export const TAA_ROWS = 10;
export const TAA_FRAMES = 10;
export const TAA_HISTORY_WEIGHT = 0.85;
// 斜めのエッジ: 各行で境界 x = TAA_EDGE(r)。左が0.15、右が0.9
export const taaEdgeX = (r: number): number => 5 + r * 0.7;
function taaSample(r: number, c: number, jx: number): number {
  return c + 0.5 + jx < taaEdgeX(r) ? 0.15 : 0.9;
}
function taaReference(r: number, c: number): number {
  let acc = 0;
  for (let i = 0; i < 16; i++) acc += taaSample(r, c, (i + 0.5) / 16 - 0.5);
  return acc / 16;
}
function halton(index: number, base: number): number {
  let f = 1;
  let result = 0;
  let i = index;
  while (i > 0) {
    f /= base;
    result += f * (i % base);
    i = Math.floor(i / base);
  }
  return result;
}

function taaSteps(): FieldFrame[] {
  const reference = Array.from({ length: TAA_ROWS }, (_, r) => Array.from({ length: TAA_COLS }, (_, c) => taaReference(r, c)));
  const rmseOf = (img: number[][]): number =>
    Math.sqrt(mean(img.flatMap((row, r) => row.map((v, c) => (v - reference[r][c]) ** 2))));
  let history: number[][] | null = null;
  const frames: FieldFrame[] = [];
  for (let frame = 1; frame <= TAA_FRAMES; frame++) {
    const jx = halton(frame, 2) - 0.5;
    const current = Array.from({ length: TAA_ROWS }, (_, r) => Array.from({ length: TAA_COLS }, (_, c) => taaSample(r, c, jx)));
    if (history === null) {
      history = current.map((row) => [...row]);
    } else {
      const prev = history;
      history = current.map((row, r) =>
        row.map((v, c) => {
          // 近傍3×3の最小・最大で履歴をクランプ(ゴースト抑制)
          let lo = Infinity;
          let hi = -Infinity;
          for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++) {
              const nv = current[clamp(r + dr, 0, TAA_ROWS - 1)][clamp(c + dc, 0, TAA_COLS - 1)];
              lo = Math.min(lo, nv);
              hi = Math.max(hi, nv);
            }
          const clamped = clamp(prev[r][c], lo, hi);
          return TAA_HISTORY_WEIGHT * clamped + (1 - TAA_HISTORY_WEIGHT) * v;
        }),
      );
    }
    const edgeCells = Array.from({ length: TAA_ROWS }, (_, r) => ({ r, c: clamp(Math.floor(taaEdgeX(r)), 0, TAA_COLS - 1) }));
    frames.push(
      fieldFrame({
        description:
          frame === 1
            ? `斜めエッジのシーン。フレーム1はジッター${f3(jx)}で1サンプル/画素のためエッジが階段状(参照とのRMSE ${f3(rmseOf(history))})。履歴バッファに保存する`
            : `フレーム${frame}: ハルトン列のジッター${f3(jx)}で描き、履歴を近傍でクランプしてから${TAA_HISTORY_WEIGHT}:0.15で混合。RMSEは${f3(rmseOf(history))}まで下がった`,
        values: cloneNum(history),
        outlines: outlines(edgeCells, frame === TAA_FRAMES ? "settled" : "comparing"),
        readout: [
          { label: "ジッター x", value: f3(jx) },
          { label: "参照との RMSE", value: f3(rmseOf(history)) },
          { label: "実質サンプル数", value: `約 ${frame} / 画素` },
        ],
      }),
    );
  }
  return frames;
}

// ---------------------------------------------------------------------------
// VAT: 横=頂点、縦=アニメーションフレームのテクスチャに頂点の y を焼く。
// ---------------------------------------------------------------------------

export const VAT_VERTICES = 12;
export const VAT_FRAMES = 8;
export const vatY = (frame: number, vertex: number): number =>
  0.5 + 0.38 * Math.sin((frame / VAT_FRAMES) * Math.PI * 2 + (vertex / VAT_VERTICES) * Math.PI * 2);

function vatSteps(): FieldFrame[] {
  const texture = Array.from({ length: VAT_FRAMES }, (_, f) =>
    Array.from({ length: VAT_VERTICES }, (_, v) => vatY(f, v)),
  );
  const values: Vals = grid(VAT_FRAMES, VAT_VERTICES);
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `頂点${VAT_VERTICES}個の波打つアニメーション(${VAT_FRAMES}フレーム)をオフラインで計算し、横=頂点インデックス・縦=フレーム番号のテクスチャへ焼く。画素の値が頂点のy座標(0〜1に正規化)`,
      values: snap(values),
      readout: [
        { label: "テクスチャ", value: `${VAT_VERTICES} × ${VAT_FRAMES}` },
        { label: "1画素", value: "頂点の y(実務では RGB に xyz)" },
      ],
    }),
  ];
  for (let f = 0; f < VAT_FRAMES; f++) {
    for (let v = 0; v < VAT_VERTICES; v++) values[f][v] = texture[f][v];
    frames.push(
      fieldFrame({
        description: `フレーム${f}の頂点位置を書き出した(頂点0のy=${f3(texture[f][0])})。実行時はボーン計算なしでテクスチャを1回読むだけ`,
        values: snap(values),
        outlines: outlines(Array.from({ length: VAT_VERTICES }, (_, c) => ({ r: f, c })), "swapping"),
        readout: [{ label: `フレーム${f} 頂点0の y`, value: f3(texture[f][0]) }],
      }),
    );
  }
  const t = 2.5;
  const interp = texture[2].map((v, i) => (v + texture[3][i]) / 2);
  frames.push(
    fieldFrame({
      description: `再生時刻t=${t}では行2と行3を線形補間する(頂点0: (${f3(texture[2][0])}+${f3(texture[3][0])})/2=${f3(interp[0])})。インスタンスごとに時刻をずらせば、同じテクスチャで群れ全体が別々に動く`,
      values: cloneNum(texture),
      outlines: [
        ...outlines(Array.from({ length: VAT_VERTICES }, (_, c) => ({ r: 2, c })), "comparing"),
        ...outlines(Array.from({ length: VAT_VERTICES }, (_, c) => ({ r: 3, c })), "comparing"),
      ],
      readout: [
        { label: "時刻", value: String(t) },
        { label: "頂点0の y(補間)", value: f3(interp[0]) },
        { label: "頂点6の y(補間)", value: f3(interp[6]) },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Wave Function Collapse: ソケットが合うタイルだけを候補に残し、最小エントロピーから収縮。
// タイル: 0=空(····) 1=横道(─) 2=縦道(│) 3=十字(┼)。値は候補数。
// ---------------------------------------------------------------------------

export const WFC_COLS = 8;
export const WFC_ROWS = 6;
export const WFC_SEED = 7;
// ソケット [北, 東, 南, 西]。1=道が開いている
export const WFC_TILES: readonly { name: string; sockets: readonly [number, number, number, number]; weight: number }[] = [
  { name: "空", sockets: [0, 0, 0, 0], weight: 3 },
  { name: "横", sockets: [0, 1, 0, 1], weight: 2 },
  { name: "縦", sockets: [1, 0, 1, 0], weight: 2 },
  { name: "十", sockets: [1, 1, 1, 1], weight: 1 },
];
const WFC_DIRS: readonly (readonly [number, number, number, number])[] = [
  [-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1],
]; // [dr, dc, 自分の辺, 相手の辺]

function wfcSteps(): FieldFrame[] {
  const rng = makeLcg(WFC_SEED);
  const candidates: Set<number>[][] = Array.from({ length: WFC_ROWS }, () =>
    Array.from({ length: WFC_COLS }, () => new Set(WFC_TILES.map((_, i) => i))),
  );
  const collapsed: (number | null)[][] = Array.from({ length: WFC_ROWS }, () => Array<number | null>(WFC_COLS).fill(null));
  const valuesOf = (): Vals => candidates.map((row) => row.map((s) => s.size));
  const tagsOf = (): (string | null)[][] =>
    collapsed.map((row) => row.map((t) => (t === null ? null : WFC_TILES[t].name)));
  const propagate = (start: Cell): void => {
    const queue: Cell[] = [start];
    while (queue.length) {
      const cur = queue.pop() as Cell;
      for (const [dr, dc, side, otherSide] of WFC_DIRS) {
        const n = { r: cur.r + dr, c: cur.c + dc };
        if (n.r < 0 || n.r >= WFC_ROWS || n.c < 0 || n.c >= WFC_COLS) continue;
        const allowed = new Set([...candidates[cur.r][cur.c]].map((t) => WFC_TILES[t].sockets[side]));
        const before = candidates[n.r][n.c].size;
        candidates[n.r][n.c] = new Set([...candidates[n.r][n.c]].filter((t) => allowed.has(WFC_TILES[t].sockets[otherSide])));
        if (candidates[n.r][n.c].size < before) queue.push(n);
      }
    }
  };
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `${WFC_COLS}×${WFC_ROWS}の各セルに全${WFC_TILES.length}タイル(空・横・縦・十=十字路)が候補として入っている(値=候補数)。隣り合う辺のソケット(道の有無)が一致するタイルだけが両立する`,
      values: valuesOf(),
      tags: tagsOf(),
      readout: [
        { label: "タイル種", value: WFC_TILES.map((t) => t.name).join("・") },
        { label: "候補の総数", value: String(WFC_ROWS * WFC_COLS * WFC_TILES.length) },
      ],
    }),
  ];
  let done = 0;
  let batch = 0;
  while (done < WFC_ROWS * WFC_COLS) {
    batch++;
    const picked: Cell[] = [];
    for (let k = 0; k < 6 && done < WFC_ROWS * WFC_COLS; k++) {
      // 最小エントロピー(候補数が最小で未確定)のセルを選ぶ
      let bestSize = Infinity;
      const pool: Cell[] = [];
      for (let r = 0; r < WFC_ROWS; r++)
        for (let c = 0; c < WFC_COLS; c++) {
          if (collapsed[r][c] !== null) continue;
          const size = candidates[r][c].size;
          if (size < bestSize) { bestSize = size; pool.length = 0; pool.push({ r, c }); }
          else if (size === bestSize) pool.push({ r, c });
        }
      if (pool.length === 0) break;
      const cell = pool[Math.floor(rng() * pool.length)];
      const options = [...candidates[cell.r][cell.c]];
      const totalWeight = options.reduce((a, t) => a + WFC_TILES[t].weight, 0);
      let roll = rng() * totalWeight;
      let chosen = options[0];
      for (const t of options) {
        roll -= WFC_TILES[t].weight;
        if (roll <= 0) { chosen = t; break; }
      }
      candidates[cell.r][cell.c] = new Set([chosen]);
      collapsed[cell.r][cell.c] = chosen;
      propagate(cell);
      picked.push(cell);
      done++;
    }
    const totalCandidates = candidates.flat().reduce((a, s) => a + s.size, 0);
    frames.push(
      fieldFrame({
        description: `収縮バッチ${batch}: 候補数が最小のセルから${picked.length}セルを確定し、矛盾する候補を隣へ伝播させて除いた。確定${done}/${WFC_ROWS * WFC_COLS}セル、候補の総数は${totalCandidates}`,
        values: valuesOf(),
        tags: tagsOf(),
        outlines: outlines(picked, "pivot"),
        readout: [
          { label: "確定セル", value: `${done} / ${WFC_ROWS * WFC_COLS}` },
          { label: "候補の総数", value: String(totalCandidates) },
        ],
      }),
    );
  }
  const counts = WFC_TILES.map((t, i) => `${t.name}=${collapsed.flat().filter((x) => x === i).length}`).join("・");
  frames.push(
    fieldFrame({
      description: `全${WFC_ROWS * WFC_COLS}セルが確定(${counts})。どの隣接ペアでも辺のソケットが一致し、道が途中で途切れない地図が得られた`,
      values: valuesOf(),
      tags: tagsOf(),
      outlines: outlines(collapsed.flatMap((row, r) => row.map((_, c) => ({ r, c }))), "settled"),
      readout: [
        { label: "タイル内訳", value: counts },
        { label: "矛盾セル", value: "0 個" },
      ],
    }),
  );
  return frames;
}

// ---------------------------------------------------------------------------

export const MORE_FIELD_2_VISUALIZERS: Record<string, () => FieldFrame[]> = {
  "marching-cubes": marchingCubesSteps,
  "maze-generation": mazeSteps,
  "mean-shift-tracking": meanShiftSteps,
  "n-step-td-learning": nStepTdSteps,
  octree: octreeSteps,
  "orb-feature-descriptor": orbSteps,
  "ordered-dithering": ditheringSteps,
  "room-and-corridor-generation": roomCorridorSteps,
  "saddleback-search": saddlebackSteps,
  "schelling-segregation-model": schellingSteps,
  "screen-space-ambient-occlusion": ssaoSteps,
  "seam-carving": seamCarvingSteps,
  "shadow-mapping": shadowMappingSteps,
  "shape-grammar-procedural-architecture": shapeGrammarSteps,
  sift: siftSteps,
  "spherical-harmonics-lighting": sphericalHarmonicsSteps,
  "td-lambda": tdLambdaSteps,
  "template-matching": templateMatchingSteps,
  "temporal-anti-aliasing": taaSteps,
  "vertex-animation-texture": vatSteps,
  "wave-function-collapse": wfcSteps,
};

const legend = (items: [StateColorKey, string][]): FieldMeta["legend"] => items.map(([key, label]) => ({ key, label }));

export const MORE_FIELD_2_META: Record<string, FieldMeta> = {
  "marching-cubes": {
    chips: [`格子点 ${MC_COLS}×${MC_ROWS}×${MC_LAYERS}`, `球 中心(${MC_CENTER.join(",")}) 半径${MC_RADIUS}`, "等値面 = 値0", "z=0 断面を表示"],
    range: { min: -3, max: 3, label: "符号付き距離(負=内側・明るい)", reverse: true },
    decimals: 1,
    legend: legend([["settled", "内側の格子点・断面の輪郭"], ["comparing", "等値面が通るセル"], ["pivot", "辺の交差点"]]),
  },
  "maze-generation": {
    chips: [`${MAZE_COLS}×${MAZE_ROWS} マス`, "深さ優先探索", `シード ${MAZE_SEED}`, "数値 = 訪問順"],
    range: { min: 0, max: MAZE_COLS * MAZE_ROWS - 1, label: "訪問順" },
    decimals: 0,
    legend: legend([["pivot", "現在地"], ["comparing", "直近の経路(スタック)"], ["settled", "始点と終点"]]),
  },
  "mean-shift-tracking": {
    chips: [`${MS_COLS}×${MS_ROWS}`, `帯域幅 ${MS_BANDWIDTH}`, "ガウスカーネル重み付き重心"],
    range: { min: 0, max: 1.1, label: "色密度" },
    decimals: 2,
    legend: legend([["comparing", "探索窓"], ["pivot", "窓の中心・Mean-Shiftベクトル"], ["settled", "収束した窓・真のピーク"]]),
  },
  "n-step-td-learning": {
    chips: [`状態 ${NSTEP_STATES} 個`, `n=${NSTEP_N}`, `α=${NSTEP_ALPHA}`, `γ=${NSTEP_GAMMA}`, "行=エピソード"],
    range: { min: 0, max: 1, label: "価値 V" },
    decimals: 2,
    xLabels: Array.from({ length: NSTEP_STATES }, (_, i) => `s${i}`),
    yLabels: Array.from({ length: NSTEP_EPISODES }, (_, i) => `ep${i + 1}`),
    axisLabel: { x: "状態", y: "エピソード" },
    legend: legend([["swapping", "いま更新した行"], ["settled", "最終行"]]),
  },
  octree: {
    chips: [`点 ${OCT_POINTS} 個`, `容量 ${OCT_CAPACITY}`, `最大深さ ${OCT_MAX_DEPTH}`, `シード ${OCT_SEED}`, "XY 投影"],
    range: { min: 0, max: 4, label: "その列(x,y)の点の数" },
    decimals: 0,
    legend: legend([["pivot", "点(ラベル=z)"], ["comparing", "分割の境界・検索範囲"], ["settled", "検索で見つかった点"]]),
  },
  "orb-feature-descriptor": {
    chips: [`${ORB_COLS}×${ORB_ROWS}`, `FAST しきい値 ${ORB_THRESHOLD}`, `連続弧 ${ORB_ARC}/16`, "BRIEF 256 ビット(16 を例示)"],
    range: { min: 0, max: 1, label: "輝度" },
    decimals: 2,
    legend: legend([["pivot", "調べる画素・主方向"], ["comparing", "円周16画素・ペア・候補"], ["settled", "検出したコーナー"]]),
  },
  "ordered-dithering": {
    chips: [`${DITHER_COLS}×${DITHER_ROWS}`, "ベイヤー 4×4", `${DITHER_LEVELS} 階調へ量子化`],
    range: { min: 0, max: 1, label: "明るさ" },
    decimals: 2,
    overwrites: true,
    legend: legend([["swapping", "いま量子化した行"], ["settled", "最も明るい階調の代表マス"]]),
  },
  "room-and-corridor-generation": {
    chips: [`${ROOM_COLS}×${ROOM_ROWS}`, `部屋 ${ROOM_COUNT} 個`, "MST(クラスカル法)+ループ辺", `シード ${ROOM_SEED}`],
    range: { min: 0, max: 1, label: "0=壁 1=床" },
    decimals: 0,
    overwrites: true,
    legend: legend([["swapping", "置いた部屋・掘った通路"], ["comparing", "MST の辺"], ["pivot", "部屋の中心・ループ通路"], ["settled", "完成時の中心"]]),
  },
  "saddleback-search": {
    chips: [`${SADDLE_MATRIX.length}×${SADDLE_MATRIX[0].length}`, "行・列とも昇順", `目的値 ${SADDLE_TARGET}`, "右上から開始"],
    range: { min: 0, max: 75, label: "行列の値" },
    decimals: 0,
    legend: legend([["pivot", "現在地"], ["swapping", "捨てた行・列"], ["comparing", "通った経路"], ["settled", "見つけた位置"]]),
  },
  "schelling-segregation-model": {
    chips: [`${SCHELLING_COLS}×${SCHELLING_ROWS}`, `閾値 ${fmt(SCHELLING_THRESHOLD, 2)}`, "空き約15%", `シード ${SCHELLING_SEED}`],
    range: { min: -1, max: 1, label: "種類(−1=A、0=空き、1=B)" },
    decimals: 0,
    tagsLabel: "マスの文字 = 住民の種類(A / B)",
    overwrites: true,
    legend: legend([["swapping", "不満な主体"], ["settled", "多数派グループの代表マス"]]),
  },
  "screen-space-ambient-occlusion": {
    chips: [`${SSAO_COLS}×${SSAO_ROWS}`, `サンプル ${SSAO_KERNEL.length} 個/画素`, `バイアス ${SSAO_BIAS}`, `レンジ ${SSAO_RANGE}`],
    range: { min: 0, max: 1, label: "深度→AO係数(小さいほど暗い)" },
    decimals: 2,
    overwrites: true,
    legend: legend([["comparing", "箱・サンプル点"], ["pivot", "例の画素"], ["swapping", "AO を書いた帯"], ["settled", "強く遮蔽された画素"]]),
  },
  "seam-carving": {
    chips: [`${SEAM_COLS}×${SEAM_ROWS}`, "エネルギー=勾配の大きさ", "累積エネルギー DP", "幅を1減らす"],
    range: { min: 0, max: 2.6, label: "エネルギー→累積M→画像(明るさ)" },
    decimals: 2,
    overwrites: true,
    legend: legend([["swapping", "DP を計算した行"], ["pivot", "最小シーム"], ["settled", "除去位置"]]),
  },
  "shadow-mapping": {
    chips: [`${SHADOW_COLS}×${SHADOW_ROWS} 上面図`, `箱の高さ ${SHADOW_BOX.height}`, `光の方向 (${SHADOW_LIGHT[0]},${SHADOW_LIGHT[1]})`],
    range: { min: 0, max: 2.2, label: "高さ→明るさ(1=光、0=影)" },
    decimals: 1,
    overwrites: true,
    legend: legend([["pivot", "光の方向・例の画素"], ["comparing", "箱・光源へのレイ"], ["swapping", "影の画素"], ["settled", "最終的な影"]]),
  },
  "shape-grammar-procedural-architecture": {
    chips: [`幅 ${GRAMMAR_COLS} パネル`, `${GRAMMAR_FLOORS} 階`, `窓の確率 ${GRAMMAR_WINDOW_P}`, `シード ${GRAMMAR_SEED}`],
    range: { min: 0, max: 3, label: "0=未確定 1=壁 2=窓 3=ドア" },
    decimals: 0,
    tagsLabel: "マスの文字 = パネルの種類",
    overwrites: true,
    legend: legend([["comparing", "Floor の先頭"], ["swapping", "split した階"], ["settled", "ドア"]]),
  },
  sift: {
    chips: [`${SIFT_COLS}×${SIFT_ROWS}`, `σ=${SIFT_SIGMA1}/${SIFT_SIGMA2}`, "DoG 極値", "記述子 128 次元"],
    range: { min: -0.25, max: 1, label: "輝度 / DoG(負は暗い)" },
    decimals: 2,
    overwrites: true,
    legend: legend([["comparing", "極値候補"], ["pivot", "最強の特徴点・主方向"], ["settled", "特徴点"]]),
  },
  "spherical-harmonics-lighting": {
    chips: [`θ ${SH_ROWS}段 × φ ${SH_COLS}段`, "l≤2 で 9 係数", "窓+空の環境光"],
    range: { min: 0, max: 2.2, label: "環境光 L(θ,φ)" },
    decimals: 2,
    xLabels: Array.from({ length: SH_COLS }, (_, i) => (i % 4 === 0 ? `${i * 22.5}°` : "")),
    axisLabel: { x: "φ(方位角)", y: "θ(天頂角)" },
    overwrites: true,
    legend: legend([["settled", "再構成で最も明るい方向"]]),
  },
  "td-lambda": {
    chips: [`状態 ${TDL_STATES} 個`, `α=${TDL_ALPHA}`, `γ=${TDL_GAMMA}`, `λ=${TDL_LAMBDA}`, "上段 V / 下段 e"],
    range: { min: 0, max: 1, label: "V(上段)とトレース e(下段)" },
    decimals: 2,
    xLabels: Array.from({ length: TDL_STATES }, (_, i) => `s${i}`),
    yLabels: ["V", "e"],
    overwrites: true,
    legend: legend([["pivot", "現在の状態"], ["settled", "最終的な V"]]),
  },
  "template-matching": {
    chips: [`画像 ${TM_COLS}×${TM_ROWS}`, `テンプレート ${TM_TEMPLATE[0].length}×${TM_TEMPLATE.length}`, "SSD + NCC"],
    range: { min: 0, max: 4.6, label: "輝度 / SSD(小さいほど似ている)" },
    decimals: 2,
    overwrites: true,
    legend: legend([["idle", "埋め込み位置(初期表示)"], ["pivot", "最小 SSD の暫定位置"], ["settled", "検出位置"]]),
  },
  "temporal-anti-aliasing": {
    chips: [`${TAA_COLS}×${TAA_ROWS}`, "ハルトン列ジッター", `履歴の重み ${TAA_HISTORY_WEIGHT}`, "近傍クランプ"],
    range: { min: 0, max: 1, label: "蓄積された明るさ" },
    decimals: 2,
    overwrites: true,
    legend: legend([["comparing", "エッジ付近の画素"], ["settled", "収束したエッジ"]]),
  },
  "vertex-animation-texture": {
    chips: [`頂点 ${VAT_VERTICES} 個`, `${VAT_FRAMES} フレーム`, "横=頂点 縦=時刻", "値は y 座標"],
    range: { min: 0, max: 1, label: "頂点の y(正規化)" },
    decimals: 2,
    xLabels: Array.from({ length: VAT_VERTICES }, (_, i) => `v${i}`),
    yLabels: Array.from({ length: VAT_FRAMES }, (_, i) => `t${i}`),
    axisLabel: { x: "頂点", y: "フレーム" },
    legend: legend([["swapping", "いま焼いた行"], ["comparing", "補間する2行"]]),
  },
  "wave-function-collapse": {
    chips: [`${WFC_COLS}×${WFC_ROWS}`, "タイル4種(空・横・縦・十=十字路)", "最小エントロピーから収縮", `シード ${WFC_SEED}`],
    range: { min: 1, max: 4, label: "候補タイルの数" },
    decimals: 0,
    tagsLabel: "マスの文字 = 確定したタイル(空・横・縦・十=十字路)",
    overwrites: true,
    legend: legend([["pivot", "いま確定したセル"], ["settled", "完成した地図"]]),
  },
};
