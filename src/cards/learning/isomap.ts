import { $, Plane, Plot, f, grid, range, sortBy, type Card, type int, type float } from "../kit.ts";

function isomap(n: int, k: int): float[] {
  // うずまきの上に、等しい間隔で並ぶ点
  const p: float[][] = [];
  for (let i = 0; i < n; i++) {
    const a = 1.2 * Math.sqrt(i * 2.0 + 4);
    p.push([a * Math.cos(a) * 0.5, a * Math.sin(a) * 0.5]);
  }
  const d = grid(n, n, 1.0e9), $e: number[][] = [];
  for (let i = 0; i < n; i++) {
    d[i][i] = 0;
    const order = range(n);
    sortBy(order, (j) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]));
    for (let q = 1; q <= k; q++) {
      const j = order[q], v = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
      d[i][j] = v;
      d[j][i] = v;
      const $z = $e.push([...p[i], ...p[j]]);
    }
    if (i % 3 === 2) $(`点 ${i} までを、いちばん近い ${k} 個とつないだ。`, Plane("うずまきの上の点", { box: [-4, -4, 4, 4], pt: { i: p, c: [p[i]] }, seg: { i: $e } }), Plot("広げた並び(道に沿った距離)", { line: { i: [[[0, 0], [12, 0]]] } }));
  }
  for (let m = 0; m < n; m++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][m] + d[m][j]);
    }
  }
  const out: float[] = [];
  for (let j = 0; j < n; j++) {
    out.push(d[0][j]);
    if (j % 2 === 1) $(`点 0 から点 ${j} まで。まっすぐなら ${f(Math.hypot(p[j][0] - p[0][0], p[j][1] - p[0][1]), 1)}、道に沿うと ${f(d[0][j], 1)}。`, Plane("うずまきの上の点", { box: [-4, -4, 4, 4], pt: { i: p, c: [p[0], p[j]] }, seg: { i: $e, c: [[...p[0], ...p[j]]], p: range(j).map((q) => [...p[q], ...p[q + 1]]) } }), Plot("広げた並び(道に沿った距離)", { line: { i: [[[0, 0], [12, 0]]] }, pt: { d: out.map((v) => [v, 0]) } }));
  }
  return out;
}

export const card: Card = {
  id: "isomap",
  name: "アイソマップ(曲がった紙を広げる)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(点の数³)",
  summary: "近い点どうしだけをつなぎ、道をたどった距離で並べ直して、巻いた紙のように曲がったデータを平らに広げる。",
  about: [
    "巻いた紙の上の 2 点は、まっすぐ測ると近くても、紙に沿って歩くと遠い。2000 年、テネンバウムたちは、近い点をつないだ網の上の最短の道を「本当の距離」とみなし、それを守る地図を作る方法を発表した。同じ号の別の論文とともに、曲がった形を学ぶ研究の始まりになった。",
  ],
  steps: [
    "それぞれの点を、近い k 個とつなぐ",
    "全部の組の最短の道を求める",
    "その距離を守るように、点を並べ直す",
  ],
  traits: [
    "長所: まっすぐでは分けられない曲がりを、広げられる",
    "弱点: 近道の線が 1 本できるだけで、全体がくずれる",
  ],
  legend: { i: "点とつながり", c: "いま調べる組", p: "道に沿った距離", d: "広げた並び" },
  input: () => [18, 2],
  main: isomap,
  check: (out: float[]) => range(17).every((i) => out[i + 1] > out[i]),
};
