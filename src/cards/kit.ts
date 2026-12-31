/**
 * カード(1 アルゴリズム = 1 ファイル)の部品。
 *
 * カードの処理は、実際に動く TypeScript で書き、途中経過を `$(説明, 図…)` で書き出す。
 * 図のコマ・記事(content/algorithms/<id>.md)・5 言語の実装例は、すべてこの処理から作る
 * (scripts/cards/build.mjs)。`$` の行と、名前が `$` で始まる変数は、実装例には出ない。
 *
 * 使える書き方は scripts/cards/transpile.mjs の先頭にまとめてある。
 */

export type int = number;
export type float = number;
export type bool = boolean;
export type str = string;
export type ch = string;

// ---------------------------------------------------------------- 図

/** 状態。c=いま見ている / s=動かした / p=基準 / d=決まった */
export type Mark = "c" | "s" | "p" | "d";
type Tone = Mark | "i";
export type Marks = Partial<Record<Mark, number | readonly number[]>>;
export type CellMarks = Partial<Record<Mark, readonly (readonly number[])[]>>;
type Scalar = string | number | boolean | null;
export type Pt = readonly number[];

type Row<K> = { k: K; t: string; v: (string | number | null)[]; m?: Record<number, Mark>; p?: Record<string, number> };
type Drawing<K> = { k: K; t: string; g: Shape[]; box: [number, number, number, number] };
export type Pane =
  | Row<"cells">
  | Row<"bars">
  | { k: "table"; t: string; v: (string | number | null)[][]; m?: Record<string, Mark>; rh?: string[]; ch?: string[] }
  | { k: "heat"; t: string; v: number[][]; m?: Record<string, Mark>; lo: number; hi: number }
  | { k: "graph"; t: string; n: [string, number, number][]; e: [number, number, string][]; dir: boolean; nm?: Record<number, Mark>; em?: Record<number, Mark>; sub?: string[] }
  | Drawing<"plane">
  | Drawing<"plot">
  | { k: "lanes"; t: string; rows: [string, [number, number, string, Tone][]][]; end: number; now?: number }
  | { k: "seq"; t: string; who: string[]; msg: [number, number, string, Tone][] };

export type Shape =
  | { s: "line" | "poly"; c: Tone; p: number[][] }
  | { s: "dot"; c: Tone; p: number[][] }
  | { s: "circ"; c: Tone; p: number[][] }
  | { s: "text"; c: Tone; p: [number, number, string][] };

export type CardFrame = { panes: Pane[]; description: string; readout: { label: string; value: string }[] };

export type Card = {
  id: string;
  name: string;
  category: string;
  sub: string;
  cost: string;
  summary: string;
  about: string[];
  steps: string[];
  traits: string[];
  /** 状態の意味を、この題材の言葉で書く(省くと共通の言葉) */
  legend?: Partial<Record<Tone, string>>;
  /** 実物を簡単にしたモデルのときの断り書き */
  model?: string;
  /** 整数を 64 ビットで扱う(乱数・ハッシュなど、大きな積が出るもの) */
  big?: boolean;
  input: () => unknown[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  main: (...args: any[]) => unknown;
  /** 結果が正しいか。別の求め方・定義そのもので確かめる */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  check: (out: any, ...args: any[]) => boolean;
};

type Recorder = { frames: CardFrame[]; panes: Map<string, Pane>; read: Map<string, string> };
let rec: Recorder | null = null;

const show = (v: unknown): string | number | null => {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return v >= INF ? "∞" : v <= -INF ? "−∞" : Number.isInteger(v) ? v : Number(v.toFixed(3));
  if (typeof v === "boolean") return v ? "○" : "×";
  if (Array.isArray(v)) return `(${v.map(show).join(",")})`;
  return String(v);
};
/** 説明文に小数を入れるときの、短い書き方。 */
export const f = (x: number, digits = 2): string => (Math.abs(x) >= INF ? (x > 0 ? "∞" : "−∞") : String(Number(x.toFixed(digits))));

const flat = (marks: Marks | undefined, size: number, where: string): Record<number, Mark> | undefined => {
  if (!marks) return undefined;
  const out: Record<number, Mark> = {};
  for (const key of ["d", "p", "c", "s"] as const) {
    const at = marks[key];
    if (at === undefined) continue;
    for (const i of typeof at === "number" ? [at] : at) {
      if (!(i >= 0)) continue;
      if (i >= size) throw new Error(`${where}: 印の位置 ${i} が ${size} 個の外`);
      out[i] = key;
    }
  }
  return Object.keys(out).length ? out : undefined;
};
const flat2 = (marks: CellMarks | undefined, v: readonly (readonly unknown[])[], where: string): Record<string, Mark> | undefined => {
  if (!marks) return undefined;
  const out: Record<string, Mark> = {};
  for (const key of ["d", "p", "c", "s"] as const)
    for (const [r, c] of marks[key] ?? []) {
      if (!(r >= 0 && c >= 0)) continue;
      if (r >= v.length || c >= v[r].length) throw new Error(`${where}: 印の位置 (${r},${c}) が表の外`);
      out[`${r},${c}`] = key;
    }
  return Object.keys(out).length ? out : undefined;
};

const line = <K extends "cells" | "bars">(k: K) => (t: string, v: ArrayLike<unknown>, marks?: Marks, ptr?: Record<string, number>): Row<K> => {
  const values = Array.from(v, show);
  const p = ptr && Object.fromEntries(Object.entries(ptr).filter(([, i]) => i >= 0 && i < Math.max(1, values.length)));
  return { k, t, v: values, m: flat(marks, values.length, t), ...(p && Object.keys(p).length ? { p } : {}) };
};
/** 配列のマス。ptr は下に付ける名札({ i: 3 } → 3 番のマスの下に i)。 */
export const Cells = line("cells");
/** 棒グラフ(0 以上の数)。 */
export const Bars = line("bars");

export const Table = (t: string, v: readonly (readonly Scalar[])[], marks?: CellMarks, rh?: readonly Scalar[] | string, ch?: readonly Scalar[] | string): Pane => ({
  k: "table", t, v: v.map((r) => Array.from(r, show)), m: flat2(marks, v, t),
  ...(rh ? { rh: Array.from(rh, (x) => String(show(x) ?? "")) } : {}), ...(ch ? { ch: Array.from(ch, (x) => String(show(x) ?? "")) } : {}),
});
/** 数の大きさを濃さで見せる格子。 */
export const Heat = (t: string, v: readonly (readonly (number | boolean)[])[], marks?: CellMarks, lo?: number, hi?: number): Pane => {
  const n = v.map((r) => r.map(Number));
  return { k: "heat", t, v: n.map((r) => r.map((x) => Number(x.toFixed(2)))), m: flat2(marks, v, t), lo: lo ?? Math.min(...n.flat()), hi: hi ?? Math.max(...n.flat()) };
};

type GraphOptions = { dir?: boolean; names?: readonly Scalar[] | string; xy?: readonly Pt[]; sub?: readonly Scalar[] };
/** 点と線の図。edges は [u, v] か [u, v, 重み]。xy を省くと、つながりから自動で並べる。 */
export const Graph = (t: string, n: number, edges: readonly (readonly (number | string)[])[], nodes?: Marks, lines?: Marks, o: GraphOptions = {}): Pane => {
  const xy = o.xy ?? layout(n, edges as readonly (readonly number[])[]);
  if (xy.length !== n) throw new Error(`${t}: 点の数 ${n} と位置 ${xy.length} が違う`);
  const out = xy.findIndex(([x, y]) => !(x >= 0 && x <= 1 && y >= 0 && y <= 1));
  if (out >= 0) throw new Error(`${t}: 点 ${out} の位置 ${xy[out]} が 0〜1 の外`);
  return {
    k: "graph", t, dir: o.dir ?? false,
    n: xy.map(([x, y], i) => [String(o.names ? (o.names[i] ?? i) : i), x, y]),
    e: edges.map(([u, v, w]) => [Number(u), Number(v), w === undefined ? "" : String(show(w))]),
    nm: flat(nodes, n, t), em: flat(lines, edges.length, t),
    ...(o.sub ? { sub: Array.from(o.sub, (x) => String(show(x) ?? "")) } : {}),
  };
};
/** 親の番号の並びから、木の図。親が -1 の点が根。 */
export const Tree = (t: string, parent: readonly number[], nodes?: Marks, o: GraphOptions & { lines?: Marks } = {}): Pane => {
  const e: [number, number][] = [];
  parent.forEach((p, i) => { if (p >= 0) e.push([p, i]); });
  return Graph(t, parent.length, e, nodes, o.lines, { ...o, xy: o.xy ?? treeXY(parent) });
};

type Group<T> = Partial<Record<Tone, readonly T[]>>;
type Draw = { pt?: Group<Pt>; line?: Group<readonly Pt[]>; poly?: Group<readonly Pt[]>; seg?: Group<Pt>; circ?: Group<Pt>; text?: readonly (readonly [number, number, Scalar])[]; box?: [number, number, number, number] };
const draw = <K extends "plane" | "plot">(k: K) => (t: string, o: Draw): Drawing<K> => {
  const g: Shape[] = [];
  for (const c of ["i", "d", "p", "s", "c"] as const) {
    for (const p of o.poly?.[c] ?? []) if (p.length > 1) g.push({ s: "poly", c, p: p.map((q) => [q[0], q[1]]) });
    for (const p of o.line?.[c] ?? []) if (p.length > 1) g.push({ s: "line", c, p: p.map((q) => [q[0], q[1]]) });
    for (const p of o.seg?.[c] ?? []) g.push({ s: "line", c, p: [[p[0], p[1]], [p[2], p[3]]] });
    if (o.circ?.[c]?.length) g.push({ s: "circ", c, p: o.circ[c]!.map((q) => [q[0], q[1], q[2]]) });
  }
  for (const c of ["i", "d", "p", "s", "c"] as const) if (o.pt?.[c]?.length) g.push({ s: "dot", c, p: o.pt[c]!.map((q) => [q[0], q[1]]) });
  if (o.text?.length) g.push({ s: "text", c: "i", p: o.text.map(([x, y, s]) => [x, y, String(show(s) ?? "")]) });
  return { k, t, g, box: o.box ?? [Infinity, Infinity, -Infinity, -Infinity] };
};
/** 平面の図(縦横の縮尺が同じ)。seg は [x1, y1, x2, y2]、circ は [x, y, 半径]。 */
export const Plane = draw("plane");
/** グラフ(縦横の縮尺は別々)。 */
export const Plot = draw("plot");
/** 関数の曲線の点。 */
export const curve = (g: (x: number) => number, a: number, b: number, n = 80): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, g(x)]; });
/** 数の並びを、横が番号のグラフの点にする。 */
export const series = (v: readonly number[], x0 = 0, dx = 1): Pt[] => v.map((y, i) => [x0 + i * dx, y]);

/** 時間の帯。rows は [行の名前, [始まり, 終わり, 文字, 状態][]]。 */
export const Lanes = (t: string, rows: readonly (readonly [string, readonly (readonly [number, number, Scalar, Tone?])[]])[], now?: number): Pane => ({
  k: "lanes", t, rows: rows.map(([name, s]) => [name, s.map(([a, b, x, c]) => [a, b, String(show(x) ?? ""), c ?? "i"])]),
  end: Math.max(1, now ?? 0, ...rows.flatMap(([, s]) => s.map((q) => q[1]))), ...(now === undefined ? {} : { now }),
});
/** やりとりの図。msg は [送り手, 受け手, 文字, 状態]。送り手と受け手が同じなら、その場の出来事。 */
export const Seq = (t: string, who: readonly string[], msg: readonly (readonly [number, number, Scalar, Tone?])[]): Pane => ({
  k: "seq", t, who: [...who], msg: msg.map(([a, b, x, c]) => [a, b, String(show(x) ?? ""), c ?? "i"]),
});

/** 図の下に出す数値。 */
export type Reads = Record<string, unknown>;
/** 1 コマ書き出す。同じ見出しの図は置きかわり、書かなかった図は前のまま残る。 */
export function $(description: string, ...items: (Pane | Reads)[]): void {
  if (!rec) return;
  for (const item of items) {
    if ("k" in item && "t" in item) rec.panes.set((item as Pane).t, item as Pane);
    else for (const [key, v] of Object.entries(item)) rec.read.set(key, typeof v === "string" ? v : String(show(v) ?? "—"));
  }
  rec.frames.push({ panes: [...rec.panes.values()], description, readout: [...rec.read].map(([label, value]) => ({ label, value })) });
}

const round = (x: number) => Number(x.toPrecision(5));
/** カードを動かして、結果と図のコマを得る。 */
export function runCard(card: Card): { out: unknown; frames: CardFrame[] } {
  const now: Recorder = { frames: [], panes: new Map(), read: new Map() };
  rec = now;
  let out: unknown;
  try {
    out = card.main(...structuredClone(card.input()));
  } finally {
    rec = null;
  }
  // 途中から出てくる図も最初のコマから場所を取らないように、描く範囲だけを全コマでそろえる
  const boxes = new Map<string, [number, number, number, number]>();
  for (const { panes } of now.frames)
    for (const p of panes)
      if (p.k === "plane" || p.k === "plot") {
        const b = boxes.get(p.t) ?? [...p.box];
        for (const s of p.g)
          for (const q of s.p as number[][]) {
            const r = s.s === "circ" ? q[2] : 0;
            b[0] = Math.min(b[0], q[0] - r); b[1] = Math.min(b[1], q[1] - r); b[2] = Math.max(b[2], q[0] + r); b[3] = Math.max(b[3], q[1] + r);
          }
        boxes.set(p.t, b);
      }
  const ends = new Map<string, number>();
  for (const { panes } of now.frames) for (const p of panes) if (p.k === "lanes") ends.set(p.t, Math.max(ends.get(p.t) ?? 1, p.end));
  for (const fr of now.frames)
    fr.panes = fr.panes.map((p) => {
      if (p.k === "lanes") return { ...p, end: ends.get(p.t)! };
      if (p.k !== "plane" && p.k !== "plot") return p;
      return { ...p, box: boxes.get(p.t)!.map(round) as typeof p.box, g: p.g.map((s) => ({ ...s, p: (s.p as (number | string)[][]).map((q) => q.map((x) => (typeof x === "number" ? round(x) : x))) }) as Shape) };
    });
  return { out, frames: now.frames };
}

// ---------------------------------------------------------------- 点の並べ方

export const circleXY = (n: number): [number, number][] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [round(0.5 + 0.46 * Math.cos(a)), round(0.5 + 0.46 * Math.sin(a))]; });
/** 段ごとの点の番号から、上から下へ並べる。 */
export const layerXY = (layers: readonly (readonly number[])[], sideways = false): [number, number][] => {
  const xy: [number, number][] = [];
  layers.forEach((row, r) => row.forEach((v, c) => { const a = (c + 1) / (row.length + 1), b = layers.length < 2 ? 0.5 : r / (layers.length - 1); xy[v] = sideways ? [round(b), round(a)] : [round(a), round(b)]; }));
  return xy;
};
/** 木の並べ方。葉を左から順に置き、親は子の真ん中に置く。 */
export const treeXY = (parent: readonly number[]): [number, number][] => {
  const n = parent.length, kids: number[][] = Array.from({ length: n }, () => []);
  parent.forEach((p, i) => { if (p >= 0) kids[p].push(i); });
  const x = Array(n).fill(0), d = Array(n).fill(0);
  let leaf = 0;
  const walk = (v: number, depth: number) => { d[v] = depth; for (const k of kids[v]) walk(k, depth + 1); x[v] = kids[v].length ? (x[kids[v][0]] + x[kids[v].at(-1)!]) / 2 : leaf++; };
  parent.forEach((p, i) => { if (p < 0) walk(i, 0); });
  const w = Math.max(1, leaf - 1), h = Math.max(1, ...d);
  return x.map((v, i) => [round(leaf < 2 ? 0.5 : v / w), round(d[i] / h)]);
};
const cache = new Map<string, [number, number][]>();
/** つながりの遠さを、図の上の距離に近づける(円の並びから始め、毎回同じ手順で動かす)。 */
function layout(n: number, edges: readonly (readonly number[])[]): [number, number][] {
  const key = `${n}|${edges.map((e) => `${e[0]}-${e[1]}`).join()}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const [u, v] of edges) if (u !== v) D[u][v] = D[v][u] = 1;
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]);
  const far = Math.max(1, ...D.flat().filter(Number.isFinite));
  const p = circleXY(n).map(([x, y]) => [x * far, y * far]);
  for (let it = 0; it < 300; it++) {
    const rate = 0.12 * (1 - it / 300) + 0.01;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const want = Number.isFinite(D[i][j]) ? D[i][j] : far, dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], len = Math.hypot(dx, dy) || 1e-6;
      const move = (rate * (want - len)) / len / Math.max(1, want);
      p[i][0] += dx * move; p[i][1] += dy * move;
    }
  }
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1;
  const out = p.map(([x, y]) => [round((x - x0) / w), round((y - y0) / h)] as [number, number]);
  cache.set(key, out);
  return out;
}

// ---------------------------------------------------------------- 処理で使う道具(実装例では、各言語の書き方に置きかわる)

export const INF = 1e9;
export const fill = <T>(n: int, v: T): T[] => Array<T>(n).fill(v);
export const grid = <T>(r: int, c: int, v: T): T[][] => Array.from({ length: r }, () => Array<T>(c).fill(v));
export const lists = <T = int>(n: int): T[][] => Array.from({ length: n }, () => []);
/** 0〜n−1。図の中では range(a, b) で a〜b−1 も書ける(処理の中では 1 つだけ)。 */
export const range = (a: int, b?: int): int[] => (b === undefined ? Array.from({ length: a }, (_, i) => i) : Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i));
export const copy2 = <T>(a: readonly (readonly T[])[]): T[][] => a.map((r) => [...r]);
export const chars = (s: str): ch[] => [...s];
export const text = (a: readonly ch[]): str => a.join("");
export const code = (c: ch): int => c.charCodeAt(0);
export const chr = (n: int): ch => String.fromCharCode(n);
export const str = (x: int | str): str => String(x);
export const sum = (a: readonly number[]): number => a.reduce((s, x) => s + x, 0);
export const maxOf = (a: readonly number[]): number => a.reduce((s, x) => Math.max(s, x));
export const minOf = (a: readonly number[]): number => a.reduce((s, x) => Math.min(s, x));
export const sortAsc = <T extends number | string>(a: T[]): T[] => a.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
export const sortBy = <T>(a: T[], key: (x: T) => number): T[] => a.sort((x, y) => key(x) - key(y));
export const keys = <K extends number | string, V>(m: ReadonlyMap<K, V>): K[] => sortAsc([...m.keys()]);
export const vals = <T extends number | string>(s: ReadonlySet<T>): T[] => sortAsc([...s]);
export const mod = (a: number, b: number): number => ((a % b) + b) % b;
export const popcount = (x: int): int => { let n = 0; for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2; return n; };
export const u32 = (x: int): int => x >>> 0;
export const mul32 = (a: int, b: int): int => Math.imul(a, b) >>> 0;
export const xor32 = (a: int, b: int): int => (a ^ b) >>> 0;
export const rotl32 = (a: int, k: int): int => ((a << k) | (a >>> (32 - k))) >>> 0;
/** MINSTD(16807)の次の値。乱数を使うカードは、これで毎回同じ列にする。 */
export const nextRand = (seed: int): int => (seed * 16807) % 2147483647;

// ---------------------------------------------------------------- 確かめ(check)で使う道具

export const sorted = <T extends number | string>(a: readonly T[]): T[] => sortAsc([...a]);
export const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
export const near = (a: unknown, b: unknown, eps = 1e-6): boolean => (Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => near(x, b[i], eps)) : Math.abs(Number(a) - Number(b)) <= eps);
export const perms = <T>(a: readonly T[]): T[][] => (a.length < 2 ? [[...a]] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
export const subsets = <T>(a: readonly T[]): T[][] => Array.from({ length: 2 ** a.length }, (_, m) => a.filter((_, i) => (m >> i) & 1));
export const pairs = (n: number): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o.push([i, j]); return o; };
/** 全点対の最短距離(重み付き。辺は [u, v, w])。 */
export const dists = (n: number, edges: readonly (readonly number[])[], dir = false): number[][] => {
  const d = grid(n, n, INF);
  for (let i = 0; i < n; i++) d[i][i] = 0;
  for (const [u, v, w = 1] of edges) { d[u][v] = Math.min(d[u][v], w); if (!dir) d[v][u] = Math.min(d[v][u], w); }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return d;
};
