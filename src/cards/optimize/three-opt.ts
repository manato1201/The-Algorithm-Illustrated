import { $, Plane, f, grid, near, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function threeOpt(pts: float[][], start: int[]): float {
  const n = pts.length, d = grid(n, n, 0.0);
  let tour: int[] = [];
  for (const v of start) tour.push(v);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) d[i][j] = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
  }
  const $len = () => sum(tour.map((v, i) => d[v][tour[(i + 1) % n]])), $see = (say: string, t: number[], cut: number[][], add: number[][]) => $(say, Plane("町と道", { box: [0, 0, 9, 8], line: { d: [[...t, t[0]].map((v) => pts[v] as Pt)] }, seg: { s: cut.map(([a, b]) => [...pts[a], ...pts[b]]), c: add.map(([a, b]) => [...pts[a], ...pts[b]]) }, pt: { i: pts as Pt[] } }), { 長さ: f($len()) });
  $see("でたらめな順の回り方から始める。", tour, [], []);
  let moved = true;
  while (moved) {
    moved = false;
    let top = 1e-9, bi = 0, bj = 0, bk = 0, bw = 0;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        for (let k = j + 1; k <= n; k++) {
          const a = tour[i - 1], b = tour[i], c = tour[j - 1], e = tour[j], g = tour[k - 1], h = tour[k % n];
          const old = d[a][b] + d[c][e] + d[g][h];
          const way = [d[a][e] + d[g][b] + d[c][h], d[a][c] + d[b][g] + d[e][h], d[a][e] + d[g][c] + d[b][h], d[a][g] + d[e][b] + d[c][h]];
          for (let w = 0; w < 4; w++) {
            if (old - way[w] > top) {
              top = old - way[w];
              bi = i;
              bj = j;
              bk = k;
              bw = w;
            }
          }
        }
      }
    }
    if (bi > 0) {
      const next: int[] = [], $old = tour.slice();
      for (let q = 0; q < bi; q++) next.push(tour[q]);
      // w = 0: 後ろ, 前 / 1: 前を逆, 後ろを逆 / 2: 後ろ, 前を逆 / 3: 後ろを逆, 前
      if (bw === 1) {
        for (let q = bj - 1; q >= bi; q--) next.push(tour[q]);
        for (let q = bk - 1; q >= bj; q--) next.push(tour[q]);
      } else {
        for (let q = bj; q < bk; q++) next.push(bw === 3 ? tour[bk - 1 - (q - bj)] : tour[q]);
        for (let q = bi; q < bj; q++) next.push(bw === 2 ? tour[bj - 1 - (q - bi)] : tour[q]);
      }
      for (let q = bk; q < n; q++) next.push(tour[q]);
      const $cut = [[$old[bi - 1], $old[bi]], [$old[bj - 1], $old[bj]], [$old[bk - 1], $old[bk % n]]];
      $see(`赤い 3 本を切ると、${f(top)} だけ短くできる。`, $old, $cut, []);
      tour = next;
      const $m = bi + bk - bj;
      $see(`${["前後の部分を、そのまま入れ替えた。", "2 つの部分を、それぞれ逆向きにした。", "入れ替えて、片方を逆向きにした。", "入れ替えて、片方を逆向きにした。"][bw]}長さは ${f($len())}。`, tour, [], [[tour[bi - 1], tour[bi]], [tour[bk - 1], tour[bk % n]], bw === 1 ? [tour[bj - 1], tour[bj]] : [tour[$m - 1], tour[$m]]]);
      moved = true;
    }
  }
  let len = 0.0;
  for (let i = 0; i < n; i++) len += d[tour[i]][tour[(i + 1) % n]];
  return len;
}

export const card: Card = {
  id: "three-opt",
  name: "3-opt 法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "1 回りが O(n³)",
  summary: "回り道から 3 本の道を切り、つなぎ直して短くする。2 本だけの方法では直せない、部分の引っ越しができる。",
  about: [
    "1965 年、リンは、2 本の切りかえで行き止まりになった巡回路でも、3 本を同時に変えればまだ短くできることを示した。中でも「一部分を向きを変えずに別の所へ移す」形は、2 本では 1 度に作れない。のちのリン・カーニハン法の出発点になった。",
  ],
  steps: [
    "道を 3 か所で切り、A・B・C の 3 つに分ける",
    "つなぎ方を試し、いちばん短くなる物を選ぶ",
    "短くなる切り方がなくなるまでくり返す",
  ],
  traits: [
    "手間: 切り方が n³ 通り。大きな問題では近い町だけを試す",
    "仲間: 部分を小さくした Or-opt",
  ],
  legend: { c: "つなぎ直した道", s: "切った道", d: "いまの回り方" },
  input: () => [[[1, 4], [2, 6.4], [4.4, 7], [6.8, 6.2], [8, 4], [6.6, 1.6], [4.2, 1], [2, 1.8], [4.4, 4]], [0, 5, 6, 3, 8, 4, 1, 2, 7]],
  main: threeOpt,
  check: (out: float) => near(out, 23.8455, 0.001),
};
