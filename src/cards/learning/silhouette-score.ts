import { $, Bars, Plane, f, range, type Card, type int, type float } from "../kit.ts";

function silhouette(p: int[][], group: int[]): float[] {
  const out: float[] = [];
  const $lab = p.map((q, i) => [q[0] + 0.2, q[1] + 0.3, `組${group[i]}`] as [number, number, string]);
  for (let i = 0; i < p.length; i++) {
    const total: float[] = [0.0, 0.0], count = [0, 0];
    for (let j = 0; j < p.length; j++) {
      if (i === j) continue;
      total[group[j]] += Math.sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
      count[group[j]]++;
    }
    const a = total[group[i]] / count[group[i]], b = total[1 - group[i]] / count[1 - group[i]];
    out.push((b - a) / Math.max(a, b));
    $(`${i} 番: 自分の組まで平均 ${f(a, 1)}、となりの組まで平均 ${f(b, 1)}。点数は ${f(out[i])}。`, Plane("データ", { seg: { c: p.filter((_, j) => j !== i && group[j] === group[i]).map((q) => [...p[i], ...q] as [number, number, number, number]), i: p.filter((_, j) => group[j] !== group[i]).map((q) => [...p[i], ...q] as [number, number, number, number]) }, pt: { i: p, c: [p[i]] }, text: $lab }), Bars("点数(×100)", out.map((v) => Math.round(v * 100)), { d: range(out.length).filter((j) => out[j] > 0), s: range(out.length).filter((j) => out[j] <= 0) }));
  }
  return out;
}

export const card: Card = {
  id: "silhouette-score",
  name: "シルエット係数",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(n²)",
  summary: "組分けのよさを「自分の組への近さ」と「となりの組への遠さ」から採点する。",
  about: [
    "教師なし学習には正解がないので、組分けがよいのか、組の数はいくつがよいのかが分からない。1987 年にルセーウが、データごとに「自分の組の仲間までの平均の距離」と「いちばん近い別の組までの平均の距離」を比べる点数を考えた。",
  ],
  steps: [
    "a: 自分の組の仲間までの平均の距離",
    "b: ほかの組のうち、いちばん近い組までの平均の距離",
    "(b − a) ÷ max(a, b) が点数。1 に近いほどよく分かれている",
  ],
  traits: [
    "読み方: 0 くらいなら境目、負なら別の組の方が近い",
    "組の数の決め方: 平均の点が最も高い k を選ぶ",
  ],
  legend: { c: "調べているデータ", d: "よい点", s: "悪い点" },
  input: () => [[[1, 1], [2, 1], [1, 2], [8, 8], [9, 8], [8, 9], [6, 6]], [0, 0, 0, 1, 1, 1, 0]],
  main: silhouette,
  check: (out: float[]) => out[6] < 0 && out.slice(0, 6).every((v) => v > 0.2),
};
