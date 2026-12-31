import { $, Heat, Plane, f, fill, grid, near, nextRand, perms, sum, type Card, type int, type float, type bool } from "../kit.ts";

function maxMinAnts(p: int[][], rounds: int, ants: int, seed: int): float {
  const n = p.length, smell: float[][] = grid(n, n, 1.0);
  let s = seed, best: float = 1e9, top: int[] = [];
  const $top = () => Math.max(...smell.flat());
  for (let r = 0; r < rounds; r++) {
    const tours: int[][] = [], len: float[] = [];
    for (let a = 0; a < ants; a++) {
      const tour = [0], used: bool[] = fill(n, false);
      used[0] = true;
      let total = 0.0;
      while (tour.length < n) {
        const v = tour[tour.length - 1], w: float[] = fill(n, 0.0);
        let all = 0.0;
        for (let k = 0; k < n; k++) {
          if (used[k]) continue;
          const d2 = (p[k][0] - p[v][0]) * (p[k][0] - p[v][0]) + (p[k][1] - p[v][1]) * (p[k][1] - p[v][1]);
          w[k] = smell[v][k] / d2;
          all += w[k];
        }
        s = nextRand(s);
        let x = ((s % 10007) / 10007) * all, u = 0;
        while (used[u] || x >= w[u]) {
          x -= w[u];
          u++;
        }
        total += Math.sqrt((p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]));
        used[u] = true;
        tour.push(u);
      }
      const e = tour[n - 1];
      total += Math.sqrt((p[e][0] - p[0][0]) * (p[e][0] - p[0][0]) + (p[e][1] - p[0][1]) * (p[e][1] - p[0][1]));
      tours.push(tour);
      len.push(total);
      if (total < best) {
        best = total;
        top = [...tour];
      }
    }
    $(`${r + 1} 回目: ${ants} 匹の一周の長さは ${len.map((v) => f(v, 1)).join("、")}。`, Plane("町とアリの道", { poly: { c: tours.map((t) => t.map((v) => p[v])) }, pt: { i: p } }), { いちばん短い: f(best, 2) });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) smell[i][j] *= 0.5;
    }
    for (let i = 0; i < n; i++) {
      const u = top[i], v = top[(i + 1) % n];
      smell[u][v] += 25 / best;
      smell[v][u] += 25 / best;
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) smell[i][j] = Math.min(2, Math.max(0.2, smell[i][j]));
    }
    $("においを半分に薄め、いちばん短い道だけに足した。濃さは 0.2〜2 に収める。", Plane("町とアリの道", { poly: { d: [top.map((v) => p[v])] }, pt: { i: p } }), Heat("においの濃さ(町 × 町)", smell.map((q) => q.map((v) => Math.round((v / $top()) * 9))), undefined, 0, 9), { いちばん短い: f(best, 2) });
  }
  return best;
}

export const card: Card = {
  id: "max-min-ant-system",
  name: "マックス・ミン・アントシステム",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "回数 × アリの数 × n²",
  summary: "いちばんよいアリだけがにおいを残し、濃さに上限と下限を付けて、早すぎる思い込みを防ぐ。",
  about: [
    "アリのにおいをまねる方法では、全部のアリがにおいを残すと、よい道の印が薄まってしまう。かといって一番のアリだけにすると、たまたま見つけた道にみなが集まり、ほかを試さなくなる。濃さの上限と下限を決めれば、どの道にも選ばれる機会が残る(2000 年)。",
  ],
  steps: [
    "各アリが「においの濃さ ÷ 距離」の重みで、次の町を選んで一周する",
    "全部の道のにおいを少し薄める",
    "これまででいちばん短い道だけに、においを足す",
    "濃さを、決めた上限と下限の間に収める",
  ],
  traits: [
    "調整: 薄める速さと、上限・下限の差",
    "もとの形: 全部のアリがにおいを残す(アントシステム、1991 年)",
  ],
  legend: { d: "いちばんよい巡回路", c: "この回のアリの道" },
  big: true,
  input: () => [[[1, 2], [5, 1], [9, 3], [8, 8], [4, 9], [2, 6]], 6, 4, 11],
  main: maxMinAnts,
  check: (out: float, p: int[][]) => near(out, Math.min(...perms([1, 2, 3, 4, 5]).map((q) => { const o = [0, ...q]; return sum(o.map((v, i) => Math.hypot(p[v][0] - p[o[(i + 1) % 6]][0], p[v][1] - p[o[(i + 1) % 6]][1]))); })), 0.01),
};
