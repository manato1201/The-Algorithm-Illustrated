import { $, Plane, f, grid, near, perms, range, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function guided(pts: float[][], rounds: int): float {
  const n = pts.length, d = grid(n, n, 0.0), fine = grid(n, n, 0), tour = range(n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) d[i][j] = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
  }
  let best = 1.0e9;
  let $best: number[] = [];
  const $see = (say: string, e: number[][]) => $(say, Plane("町と道", { box: [0, 0, 9.4, 7.6], line: { p: [[...tour, tour[0]].map((v) => pts[v] as Pt)] }, seg: { c: e.map(([a, b]) => [...pts[a], ...pts[b]]) }, pt: { i: pts as Pt[] } }), Plane("いちばん良い回り方", { box: [0, 0, 9.4, 7.6], line: { d: [[...$best, $best[0]].map((v) => pts[v] as Pt)] }, pt: { i: pts as Pt[] } }), { "いちばん短い長さ": f(best) });
  for (let t = 0; t < rounds; t++) {
    let moved = true;
    while (moved) {
      moved = false;
      for (let i = 0; i < n - 1; i++) {
        for (let j = i + 1; j < n; j++) {
          if (i === 0 && j === n - 1) continue;
          const a = tour[(i + n - 1) % n], b = tour[i], c = tour[j], e = tour[(j + 1) % n];
          const gain = d[a][b] + d[c][e] - d[a][c] - d[b][e] + 0.8 * (fine[a][b] + fine[c][e] - fine[a][c] - fine[b][e]);
          if (gain > 1e-9) {
            let l = i, r = j;
            while (l < r) {
              const q = tour[l];
              tour[l] = tour[r];
              tour[r] = q;
              l++;
              r--;
            }
            moved = true;
          }
        }
      }
    }
    let len = 0.0, worst = -1.0;
    for (let i = 0; i < n; i++) {
      const a = tour[i], b = tour[(i + 1) % n];
      len += d[a][b];
      worst = Math.max(worst, d[a][b] / (1 + fine[a][b]));
    }
    const $new = len < best - 1e-9;
    if ($new) $best = tour.slice();
    best = Math.min(best, len);
    const $bad: number[][] = [];
    for (let i = 0; i < n; i++) {
      const a = tour[i], b = tour[(i + 1) % n];
      if (d[a][b] / (1 + fine[a][b]) >= worst - 1e-9) {
        fine[a][b]++;
        fine[b][a]++;
        const $q = $bad.push([a, b]);
      }
    }
    if ($new || t % 4 === 0) $see(`長さ ${f(len)} で行き止まり。${$new ? "これまででいちばん短い。" : ""}長い道 ${$bad.map((r) => r.join("-")).join("、")} に罰を足して、押し出す。`, $bad);
  }
  $see(`罰で地形を変えながら調べた。いちばん短いのは ${f(best)}。`, []);
  return best;
}

export const card: Card = {
  id: "guided-local-search",
  name: "誘導局所探索",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "O(回数 × 近所)",
  summary: "行き止まりに着くたびに、いまの答えの「悪い部品」に罰を足し、地形そのものを変えて抜け出す。",
  about: [
    "近所に良い答えがなくなると、探索は止まってしまう。1995 年ごろ、ブドゥリスとツァンは、でたらめに揺らすのではなく、「長いのに使っている道」のような悪い特徴に罰を付けて、そこから離れたくなるようにした。罰は積もるので、同じ所へは戻りにくい。",
  ],
  steps: [
    "罰を含めた長さで、近所を良くしていく",
    "止まったら、使っている道の「長さ ÷ (1 + 罰)」がいちばん大きい道に罰を足す",
    "罰を含めない長さで、最も良い答えを覚えておく",
  ],
  traits: [
    "罰の強さ: 道の長さの平均の 1〜3 割ほど",
    "長所: 決めることが、ほとんど 1 つだけ",
  ],
  legend: { c: "罰を付けた道", d: "いちばん良い回り方", p: "いまの回り方" },
  input: () => [[[1, 1], [4, 0.6], [7.4, 1.4], [8.6, 4], [6.4, 6.8], [4.2, 4.4], [2.6, 7], [0.6, 4.6], [5.6, 2.8]], 26],
  main: guided,
  check: (out: float, pts: float[][]) => near(out, Math.min(...perms(range(8)).filter((p) => p[0] < p[7]).map((p) => { const r = [8, ...p]; return sum(r.map((v, i) => Math.hypot(pts[v][0] - pts[r[(i + 1) % 9]][0], pts[v][1] - pts[r[(i + 1) % 9]][1]))); })), 0.001),
};
