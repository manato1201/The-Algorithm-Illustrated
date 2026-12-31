import { $, Cells, Plane, eq, sortAsc, type Card, type int } from "../kit.ts";

function locate(segs: int[][], asks: int[][]): int[] {
  const xs: int[] = [], out: int[] = [];
  for (const s of segs) {
    xs.push(s[0]);
    xs.push(s[2]);
  }
  sortAsc(xs);
  const $box: [number, number, number, number] = [0, 0, 11, 10], $wall = xs.map((x) => [x, 0, x, 10] as [number, number, number, number]), $s = segs as [number, number, number, number][];
  $("線分の端に縦の壁を立てて、帯に分けた。", Plane("線分と点", { box: $box, seg: { p: $wall, i: $s } }), Cells("帯の境目", xs));
  for (const q of asks) {
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (xs[mid] <= q[0]) lo = mid;
      else hi = mid;
    }
    $(`点 (${q[0]}, ${q[1]}) は、x が ${xs[lo]}〜${xs[hi]} の帯にある。`, Plane("線分と点", { box: $box, poly: { c: [[[xs[lo], 0], [xs[hi], 0], [xs[hi], 10], [xs[lo], 10]]] }, seg: { p: $wall, i: $s }, pt: { c: [q] } }), Cells("帯の境目", xs, { c: [lo, hi] }));
    let below = 0;
    const $use: number[] = [];
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s[0] > xs[lo] || s[2] < xs[hi]) continue;
      if (s[1] + ((s[3] - s[1]) * (q[0] - s[0])) / (s[2] - s[0]) < q[1]) below++;
      $use.push(i);
    }
    out.push(below);
    $(`帯を通る線分は ${$use.length} 本。そのうち ${below} 本が点の下にある。`, Plane("線分と点", { box: $box, seg: { p: $wall, i: $s, d: $use.map((i) => $s[i]) }, pt: { c: [q] } }), { 下にある線分: below });
  }
  return out;
}

export const card: Card = {
  id: "trapezoidal-map",
  name: "台形分割",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n log n)",
  summary: "線分の端から上下に壁を立てて平面を台形に分け、「この点はどこにあるか」を速く調べる。",
  about: [
    "地図の上の 1 点が、どの地域の中かを知りたい。線分の端ごとに縦の壁を立てると、平面は左右が縦の壁、上下が線分の台形に分かれる。縦の帯に分けてから、帯の中で線分を下から順に並べておけば、二分探索 2 回で場所が分かる。",
  ],
  steps: [
    "線分の端の x で、平面を縦の帯に分ける",
    "帯の中を通る線分を、下から順に並べる",
    "点の x で帯を、y で線分の間を探す",
  ],
  traits: [
    "質問: O(log n)",
    "場所: この素朴な形は O(n²)。線分を順に足す乱択の方法なら O(n)",
  ],
  legend: { p: "縦の壁", c: "調べる点", d: "見つかった帯の線分" },
  input: () => [[[1, 1, 8, 2], [2, 4, 6, 6], [5, 8, 10, 7]], [[4, 3], [7, 5], [9, 3]]],
  main: locate,
  check: (out: int[], segs: int[][], asks: int[][]) => eq(out, asks.map(([x, y]) => segs.filter(([a, b, c, d]) => a <= x && x < c && b + ((d - b) * (x - a)) / (c - a) < y).length)),
};
