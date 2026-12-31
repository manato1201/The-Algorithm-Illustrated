import { $, Tree, eq, fill, range, sum, type Card, type int } from "../kit.ts";

function pull(v: int, top: int[], next: int[], many: int[], all: int[]): void {
  const a = 2 * v, b = 2 * v + 1;
  all[v] = all[a] + all[b];
  top[v] = Math.max(top[a], top[b]);
  many[v] = 0;
  next[v] = Math.max(next[a], next[b]);
  if (top[a] === top[v]) many[v] += many[a];
  else next[v] = Math.max(next[v], top[a]);
  if (top[b] === top[v]) many[v] += many[b];
  else next[v] = Math.max(next[v], top[b]);
}
function cap(v: int, x: int, top: int[], many: int[], all: int[]): void {
  if (x >= top[v]) return;
  all[v] -= (top[v] - x) * many[v];
  top[v] = x;
}
function chmin(v: int, lo: int, hi: int, l: int, r: int, x: int, top: int[], next: int[], many: int[], all: int[], hit: int[], seen: int[]): void {
  if (hi <= l || r <= lo || top[v] <= x) return;
  seen.push(v);
  if (l <= lo && hi <= r && next[v] < x) {
    cap(v, x, top, many, all);
    hit.push(v);
    return;
  }
  // 上でまとめて直した分を、子へ伝える
  cap(2 * v, top[v], top, many, all);
  cap(2 * v + 1, top[v], top, many, all);
  const mid = Math.floor((lo + hi) / 2);
  chmin(2 * v, lo, mid, l, r, x, top, next, many, all, hit, seen);
  chmin(2 * v + 1, mid, hi, l, r, x, top, next, many, all, hit, seen);
  pull(v, top, next, many, all);
}
function beats(a: int[], ops: int[][]): int[] {
  const n = a.length, top = fill(2 * n, 0), next = fill(2 * n, -1), many = fill(2 * n, 1), all = fill(2 * n, 0), out: int[] = [];
  for (let i = 0; i < n; i++) {
    top[i + n] = a[i];
    all[i + n] = a[i];
  }
  const $see = (say: string, c: number[], p: number[], d = false) => $(say, Tree("セグメント木(中は最大、下は 2 番目 / 合計)", range(2 * n - 1).map((i) => (i === 0 ? -1 : ((i + 1) >> 1) - 1)), d ? { d: 0 } : { c: c.map((v) => v - 1), p: p.filter((v) => !c.includes(v)).map((v) => v - 1) }, { names: top.slice(1).map(String), sub: range(2 * n - 1).map((i) => (i + 1 < n ? `${next[i + 1] < 0 ? "―" : next[i + 1]}/${all[i + 1]}` : "")) }), { 合計: all[1] });
  for (let v = n - 1; v > 0; v--) pull(v, top, next, many, all);
  $see("節ごとに、最大・2 番目・合計を用意する。", [], [], true);
  for (const [l, r, x] of ops) {
    const hit: int[] = [], seen: int[] = [];
    chmin(1, 0, n, l, r, x, top, next, many, all, hit, seen);
    out.push(all[1]);
    $see(`${l} から ${r - 1} を ${x} 以下にする。${hit.length ? `${hit.length} 個の節で、最大だけをまとめて直した。` : "もう全部が小さいので、直す所はない。"}`, hit, seen);
  }
  return out;
}

export const card: Card = {
  id: "segment-tree-beats",
  name: "セグメント木ビーツ",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log² n)(ならし)",
  summary: "「この範囲を、x より大きければ x にする」という命令を、節ごとに最大と 2 番目の大きさを覚えて速く行うセグメント木。",
  about: [
    "範囲を x 以下に切りそろえる命令は、どの数が変わるかが値によるので、まとめて行えないと思われていた。2016 年、中国の競技者の吉如一は、2 番目に大きい値より x が大きければ、変わるのは最大の数だけだと気づいた。合計も「個数 × 差」で直せる。名前は日本のアニメから付けられた。",
  ],
  steps: [
    "節ごとに、最大・2 番目・最大の個数・合計を覚える",
    "x が最大以上なら、何もしない",
    "x が 2 番目より大きければ、合計から (最大 − x) × 個数 を引くだけ",
    "そうでなければ、子へ進む",
  ],
  traits: [
    "速い理由: 子へ進むたびに、値の種類が減っていく",
  ],
  legend: { c: "まとめて直した節", p: "通った節", d: "合計" },
  input: () => [[5, 2, 7, 4, 9, 1, 6, 8], [[0, 8, 7], [2, 6, 4], [0, 4, 5], [4, 8, 6], [0, 8, 3]]],
  main: beats,
  check: (out: int[], _a: int[], ops: int[][]) => eq(out, (() => { const b = [5, 2, 7, 4, 9, 1, 6, 8]; return ops.map(([l, r, x]) => { for (let i = l; i < r; i++) b[i] = Math.min(b[i], x); return sum(b); }); })()),
};
