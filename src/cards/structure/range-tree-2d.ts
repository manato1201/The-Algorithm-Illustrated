import { $, Plane, Tree, lists, range, sortAsc, type Card, type int, type Pt } from "../kit.ts";

function rangeCount(p: int[][], x0: int, x1: int, y0: int, y1: int): int {
  // p は横の順に並んでいる
  const n = p.length, node = lists(2 * n);
  for (let i = 0; i < n; i++) node[i + n].push(p[i][1]);
  for (let v = n - 1; v > 0; v--) {
    for (const y of node[2 * v]) node[v].push(y);
    for (const y of node[2 * v + 1]) node[v].push(y);
    sortAsc(node[v]);
  }
  let count = 0;
  const $span = (v: number): number[] => (v >= n ? [v - n] : [...$span(2 * v), ...$span(2 * v + 1)]), $used: number[] = [];
  const $see = (say: string, v: number) => $(say, Plane("点と範囲", { box: [0, 0, 9, 9], poly: { p: [[[x0 - 0.4, y0 - 0.4], [x1 + 0.4, y0 - 0.4], [x1 + 0.4, y1 + 0.4], [x0 - 0.4, y1 + 0.4]]] }, pt: { i: p.filter((q, i) => !(v > 0 && $span(v).includes(i)) && !($used.includes(i) && q[1] >= y0 && q[1] <= y1)) as Pt[], c: (v > 0 ? $span(v).map((i) => p[i]) : []) as Pt[], d: p.filter((q, i) => $used.includes(i) && !(v > 0 && $span(v).includes(i)) && q[1] >= y0 && q[1] <= y1) as Pt[] } }), Tree("横の順の木(中は、縦の値を並べた列)", range(2 * n - 1).map((i) => (i === 0 ? -1 : ((i + 1) >> 1) - 1)), { c: v - 1 }, { names: range(2 * n - 1).map((i) => (i + 1 >= n ? `${node[i + 1][0]}` : "・")), sub: range(2 * n - 1).map((i) => (i + 1 < n ? node[i + 1].join("") : "")) }), { 数: count });
  $see(`横が ${x0}〜${x1}、縦が ${y0}〜${y1} の点を数える。`, 0);
  let l = x0 - 1 + n, r = x1 + n;
  while (l < r) {
    const use: int[] = [];
    if (l % 2 === 1) {
      use.push(l);
      l++;
    }
    if (r % 2 === 1) {
      r--;
      use.push(r);
    }
    for (const v of use) {
      let lo = 0;
      while (lo < node[v].length && node[v][lo] < y0) lo++;
      let hi = lo;
      while (hi < node[v].length && node[v][hi] <= y1) hi++;
      count += hi - lo;
      $see(`横の範囲を覆う節を 1 つ使う。縦の値 [${node[v].join(", ")}] のうち、範囲に入るのは ${hi - lo} 個。`, v);
      const $q = $used.push(...$span(v));
    }
    l = Math.floor(l / 2);
    r = Math.floor(r / 2);
  }
  $see(`全部で ${count} 個。`, 0);
  return count;
}

export const card: Card = {
  id: "range-tree-2d",
  name: "2 次元の範囲木",
  category: "データ構造",
  sub: "空間分割構造",
  cost: "O(log² n)",
  summary: "四角い範囲に入る点の数を、「横の順の木」の節ごとに「縦の順の列」を持たせて、素早く数える。",
  about: [
    "「年齢が 20〜30 で、点数が 60〜80」のような 2 つの条件を同時に満たす数を何度も聞かれる。k-d 木では、悪いと √n に比例した手間がかかる。1979 年ごろ、ベントリーたちは、木の節ごとにもう 1 つの並びを持たせる方法で、log の 2 乗まで縮めた。",
  ],
  steps: [
    "点を横の順に並べ、半分ずつに分けた木を作る",
    "それぞれの節に、中の点の縦の値を並べて持つ",
    "横の範囲を、いくつかの節で覆う",
    "節ごとに、二分探索で縦の範囲の数を出して足す",
  ],
  traits: [
    "場所: O(n log n)。k-d 木より多く要る",
    "さらに速く: 節の間に道しるべを張ると、log が 1 つ減る",
  ],
  legend: { c: "使った節の点", d: "範囲に入った点", i: "ほかの点" },
  input: () => [[[1, 5], [2, 1], [3, 7], [4, 3], [5, 6], [6, 2], [7, 4], [8, 8]], 2, 7, 3, 7],
  main: rangeCount,
  check: (out: int) => out === 4,
};
