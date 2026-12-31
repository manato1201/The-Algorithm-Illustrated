import { $, Graph, INF, Table, f, grid, near, range, type Card, type int, type float } from "../kit.ts";

function minMeanCycle(n: int, edges: int[][]): float {
  const d = grid(n + 1, n, INF);
  for (let v = 0; v < n; v++) d[0][v] = 0;
  const $t = (say: string, m: object, e: object = {}) => $(say, Graph("重み付きの矢印", n, edges, {}, e, { dir: true, xy: [[0.08, 0.2], [0.5, 0.2], [0.5, 0.8], [0.92, 0.5], [0.08, 0.8]] }), Table("ちょうど k 本で着く最短の長さ(行 = k)", d.map((r) => r.map((v) => (v >= INF ? "―" : v))), m, range(n + 1).map((k) => `${k} 本`), range(n)));
  $t("0 本なら、どの点も長さ 0。", { c: range(n).map((v) => [0, v]) });
  for (let k = 1; k <= n; k++) {
    for (const [a, b, w] of edges) {
      if (d[k - 1][a] < INF) d[k][b] = Math.min(d[k][b], d[k - 1][a] + w);
    }
    $t(`${k} 本で着く長さ。${k - 1} 本で着いた点から、もう 1 本進む。`, { c: range(n).map((v) => [k, v]), p: range(n).map((v) => [k - 1, v]) });
  }
  let best = 1.0e9;
  for (let v = 0; v < n; v++) {
    if (d[n][v] >= INF) continue;
    let worst = -1.0e9;
    for (let k = 0; k < n; k++) {
      if (d[k][v] < INF) worst = Math.max(worst, (d[n][v] - d[k][v]) / (n - k));
    }
    best = Math.min(best, worst);
    $t(`点 ${v}。5 本との差を割った値の最大は ${f(worst)}。いままでの最小は ${f(best)}。`, { c: [[n, v]], p: range(n).map((k) => [k, v]) });
  }
  $t(`いちばん小さい平均は ${f(best)}。1 → 2 → 3 → 1 の輪で (3 + 1 + 2) ÷ 3。`, {}, { d: [1, 3, 4] });
  return best;
}

export const card: Card = {
  id: "minimum-mean-cycle-karp",
  name: "最小平均の輪(カープの方法)",
  category: "グラフ",
  sub: "最短路",
  cost: "O(点 × 辺)",
  summary: "1 周の「重み ÷ 辺の数」がいちばん小さい輪を、ちょうど k 本の辺で着く最短の長さの表から、式 1 つで求める。",
  about: [
    "くり返す仕事で「1 回あたりの費用」を最も小さくしたい。輪は数え切れないほどあるので、全部は試せない。1978 年、カープは「ちょうど n 本で着く長さ」と「k 本で着く長さ」の差を割るだけで、答えが出ることを示した。電子回路の速さの限界の計算などに使われる。",
  ],
  steps: [
    "d[k][v] = ちょうど k 本の辺で v に着く最短の長さ",
    "v ごとに (d[n][v] − d[k][v]) ÷ (n − k) の最大を取る",
    "その最小が、いちばん小さい平均",
  ],
  traits: [
    "求まらないとき: 輪が無ければ、n 本の道も無い",
    "応用: 費用の少ない流れを速く直す方法でも使われる",
  ],
  legend: { c: "いま計算している段", p: "1 つ前の点", d: "答えの輪" },
  input: () => [5, [[0, 1, 2], [1, 2, 3], [2, 0, 4], [2, 3, 1], [3, 1, 2], [3, 4, 5], [4, 0, 1]]],
  main: minMeanCycle,
  check: (out: float) => near(out, 2),
};
