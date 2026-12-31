import { $, INF, Plane, f, fill, near, pairs, range, type Card, type int, type float, type bool } from "../kit.ts";

function planeMst(p: int[][]): float {
  const n = p.length, best = fill(n, INF), from = fill(n, 0), done: bool[] = fill(n, false);
  let v = 0, total = 0.0;
  const $e: number[][] = [];
  for (let step = 1; step < n; step++) {
    done[v] = true;
    let next = -1;
    for (let u = 0; u < n; u++) {
      if (done[u]) continue;
      const d = (p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]);
      if (d < best[u]) {
        best[u] = d;
        from[u] = v;
      }
      if (next < 0 || best[u] < best[next]) next = u;
    }
    $(`点線は、残りの点からいちばん近い相手。最も短いのは点 ${next}。`, Plane("点と線", { seg: { i: range(n).filter((u) => !done[u]).map((u) => [...p[u], ...p[from[u]]] as [number, number, number, number]), p: [[...p[next], ...p[from[next]]] as [number, number, number, number]], d: $e as [number, number, number, number][] }, pt: { d: p.filter((_, i) => done[i]), i: p.filter((_, i) => !done[i]) }, text: p.map((q, i) => [q[0] + 0.2, q[1] + 0.3, i]) }), { 合計: f(total, 2) });
    total += Math.sqrt(best[next]);
    $e.push([...p[next], ...p[from[next]]]);
    v = next;
    $(`点 ${v} をつないだ。`, Plane("点と線", { seg: { d: $e as [number, number, number, number][] }, pt: { d: p.filter((_, i) => done[i]), c: [p[v]], i: p.filter((_, i) => !done[i] && i !== v) }, text: p.map((q, i) => [q[0] + 0.2, q[1] + 0.3, i]) }), { 合計: f(total, 2) });
  }
  return total;
}

export const card: Card = {
  id: "euclidean-mst",
  name: "平面の最小全域木",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n²)",
  summary: "平面の点を、線の長さの合計が最も短くなるようにつなぐ。",
  about: [
    "町を電線で結ぶときの、いちばん古くて素直な問題。どの 2 点も結べるので辺は n² 本あるが、短い辺しか使わないことが分かっている。プリム法なら、まだつながっていない点までの最短だけを覚えればよい。",
  ],
  steps: [
    "1 つの点から始める",
    "まだつながっていない点のうち、いちばん近い点をつなぐ",
    "新しい点からの距離で、残りの点の最短を直す",
  ],
  traits: [
    "計算量: O(n²)。ドロネー三角形分割の辺だけにすれば O(n log n)",
    "性質: どの点からも、出る線は多くて 6 本",
  ],
  legend: { c: "つないだ点", p: "いちばん近い候補", d: "つないだ線" },
  input: () => [[[1, 1], [4, 2], [8, 1], [2, 5], [6, 5], [9, 6], [3, 9], [7, 9]]],
  main: planeMst,
  check: (out: float, p: int[][]) => near(out, (() => { const e = pairs(8).map(([a, b]) => [Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]), a, b]).sort((x, y) => x[0] - y[0]), g = range(8); let s = 0; for (const [d, a, b] of e) if (g[a] !== g[b]) { const u = g[a], v = g[b]; s += d; g.forEach((x, i) => { if (x === u) g[i] = v; }); } return s; })()),
};
