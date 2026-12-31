import { $, INF, Plane, circleXY, grid, range, type Card, type int } from "../kit.ts";

function triangulate(v: int[]): int {
  const n = v.length, cost = grid(n, n, 0), pick = grid(n, n, -1);
  const $p = circleXY(n), $q = (i: number) => [$p[i][0], 1 - $p[i][1]] as [number, number], $tri = (i: number, j: number): number[][] => (pick[i][j] < 0 ? [] : [[i, pick[i][j], j], ...$tri(i, pick[i][j]), ...$tri(pick[i][j], j)]);
  for (let len = 2; len < n; len++) {
    for (let i = 0; i < n - len; i++) {
      const j = i + len;
      cost[i][j] = INF;
      for (let k = i + 1; k < j; k++) {
        const c = cost[i][k] + cost[k][j] + v[i] * v[k] * v[j];
        if (c < cost[i][j]) {
          cost[i][j] = c;
          pick[i][j] = k;
        }
      }
      $(`底辺 ${i}−${j} の三角形は、頂点 ${pick[i][j]} を選ぶと最小の ${cost[i][j]}。`, Plane("多角形", { poly: { i: [range(n).map($q)], d: $tri(i, j).map((t) => t.map($q)) }, line: { c: [[$q(i), $q(j)]] }, pt: { i: range(n).map($q), s: [$q(pick[i][j])] }, text: range(n).map((k) => [$q(k)[0] * 1.25 - 0.125, $q(k)[1] * 1.25 - 0.125, v[k]] as [number, number, number]) }), { 費用の最小: cost[i][j] });
    }
  }
  return cost[0][n - 1];
}

export const card: Card = {
  id: "polygon-triangulation-dp",
  name: "多角形の最小三角形分割",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n³)",
  summary: "凸多角形を対角線で三角形に分けるとき、費用の合計を最小にする。",
  about: [
    "どの対角線から引くかを考えると順番に悩むが、「辺 i−j を含む三角形の、残りの頂点はどこか」を考えると、多角形が左右 2 つに分かれる。行列の掛け算の順番と、式がまったく同じになる。",
  ],
  steps: [
    "辺 (i, j) を底辺とする三角形の頂点 k を選ぶ",
    "左の多角形 (i..k) と右の多角形 (k..j) の答えに、三角形の費用を足す",
    "k を全部試して最小を取る",
  ],
  traits: [
    "費用の例: 3 つの頂点の数の積、周の長さなど",
    "計算量: O(n³)",
    "関係: 行列の連鎖積は、頂点の数の積を費用にしたものと同じ",
  ],
  legend: { c: "底辺", s: "選んだ頂点", d: "できた三角形" },
  input: () => [[3, 1, 4, 2, 5, 3]],
  main: triangulate,
  check: (out: int, v: int[]) => out === (() => { const f = (i: number, j: number): number => (j - i < 2 ? 0 : Math.min(...range(j).filter((k) => k > i).map((k) => f(i, k) + f(k, j) + v[i] * v[j] * v[k]))); return f(0, v.length - 1); })(),
};
