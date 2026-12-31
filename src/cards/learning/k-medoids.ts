import { $, INF, Plane, near, range, subsets, sum, type Card, type int } from "../kit.ts";

function cost(p: int[][], center: int[]): int {
  let total = 0;
  for (const v of p) {
    let best = INF;
    for (const c of center) best = Math.min(best, Math.abs(v[0] - p[c][0]) + Math.abs(v[1] - p[c][1]));
    total += best;
  }
  return total;
}
function kMedoids(p: int[][], k: int): int {
  const center = range(k);
  let best = cost(p, center), again = true;
  const $see = (m: "c" | "d", x: number) => Plane("データと中心", { seg: { i: p.map((v) => { const c = [...center].sort((a, b) => Math.abs(v[0] - p[a][0]) + Math.abs(v[1] - p[a][1]) - Math.abs(v[0] - p[b][0]) - Math.abs(v[1] - p[b][1]))[0]; return [v[0], v[1], p[c][0], p[c][1]]; }) }, pt: { i: p, d: center.filter((c) => c !== x).map((c) => p[c]), [m]: x < 0 ? center.map((c) => p[c]) : [p[x]] } });
  $("先頭の 3 件を、仮の中心にする。", $see("d", -1), { 距離の合計: best });
  while (again) {
    again = false;
    for (let i = 0; i < k; i++) {
      for (let v = 0; v < p.length; v++) {
        if (center.includes(v)) continue;
        const old = center[i];
        center[i] = v;
        const now = cost(p, center);
        if (now < best) {
          $(`中心 ${old} 番を ${v} 番に替えると、合計が ${best} から ${now} に減る。採用。`, $see("c", v), { 距離の合計: now });
          best = now;
          again = true;
        } else {
          center[i] = old;
        }
      }
    }
  }
  $("どの入れ替えでも、もう減らない。", $see("d", -1), { 距離の合計: best });
  return best;
}

export const card: Card = {
  id: "k-medoids",
  name: "k-medoids 法",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "1 回が O(k n²)",
  summary: "組の中心を、平均ではなく「実際にあるデータ」から選ぶ。",
  about: [
    "k-means の中心は計算で作った点なので、実在しないし、飛び離れた 1 点に引っ張られる。中心をデータの中から選び、距離の合計が減るなら入れ替えるようにすれば、外れた点に強く、「代表の 1 件」として見せることもできる。",
  ],
  steps: [
    "k 個のデータを仮の中心に選ぶ",
    "中心と、中心でないデータを 1 組入れ替えてみる",
    "距離の合計が減るなら採用し、減らなくなるまで続ける",
  ],
  traits: [
    "長所: 距離さえ分かればよい。文字列どうしでも使える",
    "弱点: k-means より計算が重い",
  ],
  legend: { d: "中心", c: "試した中心" },
  input: () => [[[1, 1], [2, 2], [1, 3], [7, 7], [8, 8], [9, 7], [8, 1], [9, 2], [14, 9]], 3],
  main: kMedoids,
  check: (out: int, p: int[][]) => near(out, Math.min(...subsets(range(9)).filter((q) => q.length === 3).map((q) => sum(p.map((v) => Math.min(...q.map((c) => Math.abs(v[0] - p[c][0]) + Math.abs(v[1] - p[c][1])))))))),
};
