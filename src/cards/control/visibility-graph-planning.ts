import { $, Plane, f, fill, grid, type Card, type int, type float } from "../kit.ts";

function visibility(p: int[][]): float {
  // 0 番が出発点、最後が目標。1〜4 と 5〜8 が、四角い障害物の角
  const n = p.length, d = grid(n, n, 1.0e18);
  const $box = (m: object) => Plane("地図", { poly: { s: [p.slice(1, 5), p.slice(5, 9)] }, pt: { c: [p[0]], d: [p[n - 1]] }, ...m }), $see: number[][] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let clear = true;
      // 線の途中の点が、障害物の中に入るかを細かく調べる
      for (let k = 1; k < 40; k++) {
        const x = p[i][0] + ((p[j][0] - p[i][0]) * k) / 40, y = p[i][1] + ((p[j][1] - p[i][1]) * k) / 40;
        for (const b of [1, 5]) {
          if (x > p[b][0] + 0.001 && x < p[b + 2][0] - 0.001 && y > p[b][1] + 0.001 && y < p[b + 2][1] - 0.001) clear = false;
        }
      }
      if (clear) {
        d[i][j] = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        d[j][i] = d[i][j];
        $see.push([...p[i], ...p[j]]);
      }
    }
    $(`${i} 番の点から見える点を、線で結ぶ。`, $box({ seg: { i: $see.filter((s) => s[0] !== p[i][0] || s[1] !== p[i][1]), p: $see.filter((s) => s[0] === p[i][0] && s[1] === p[i][1]) } }), { 線の数: $see.length });
  }
  const dist = fill(n, 1.0e18), used = fill(n, false);
  const $from = fill(n, -1);
  dist[0] = 0.0;
  for (let t = 0; t < n; t++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (u < 0 || dist[i] < dist[u])) u = i;
    }
    used[u] = true;
    for (let v = 0; v < n; v++) {
      if (dist[u] + d[u][v] < dist[v]) {
        dist[v] = dist[u] + d[u][v];
        $from[v] = u;
      }
    }
  }
  const $way: number[][] = [];
  for (let $v = n - 1; $v >= 0; $v = $from[$v]) $way.push(p[$v]);
  $(`線の上の最短路を求めた。長さは ${f(dist[n - 1])}。角でだけ曲がっている。`, $box({ seg: { i: $see }, line: { d: [$way] } }), { 線の数: $see.length });
  return dist[n - 1];
}

export const card: Card = {
  id: "visibility-graph-planning",
  name: "可視グラフ法",
  category: "制御・ロボティクス",
  sub: "経路計画",
  cost: "O(n³)(単純な形)",
  summary: "障害物の角どうしを「見える」線で結び、その中の最短路を求めると、本当の最短の道になる。",
  about: [
    "障害物をよける最短の道は、角でだけ曲がる。ぴんと張った糸を思えば分かる。1979 年、ロザノ゠ペレスとウェズリーは、出発点・目標・すべての角を結ぶグラフを作り、最短路の計算にすることを示した。マス目と違い、斜めも正確に測れる。",
  ],
  steps: [
    "出発点と目標と、障害物の角を点にする",
    "途中で障害物を横切らない組だけを線で結ぶ",
    "ダイクストラ法で最短の道を求める",
  ],
  traits: [
    "長所: 正確な最短の道が求まる",
    "弱点: 壁すれすれを通るので、大きさの分だけ障害物を太らせておく",
  ],
  legend: { s: "障害物", i: "見える線", p: "調べた線", d: "最短の道" },
  input: () => [[[0, 2], [2, 0], [4, 0], [4, 3], [2, 3], [5, 2], [7, 2], [7, 5], [5, 5], [9, 3]]],
  main: visibility,
  check: (out: float) => out > 9 && out < 10.5,
};
