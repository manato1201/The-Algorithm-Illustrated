import { $, Plane, fill, nextRand, range, type Card, type int, type float } from "../kit.ts";

function colonize(dots: int, steps: int, seed: int): int {
  let s = seed;
  let goal: float[][] = [];
  while (goal.length < dots) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    const y = (s / 2147483647) * 6 + 3;
    if (Math.hypot(x, y - 6) < 3.4) goal.push([x, y]);
  }
  const node: float[][] = [[0.0, 0.0]], up = [-1];
  for (let t = 0; t < steps && goal.length > 0; t++) {
    const n = node.length, px = fill(n, 0.0), py = fill(n, 0.0), who: int[] = [];
    for (const g of goal) {
      let k = 0;
      for (let i = 1; i < n; i++) {
        if (Math.hypot(node[i][0] - g[0], node[i][1] - g[1]) < Math.hypot(node[k][0] - g[0], node[k][1] - g[1])) k = i;
      }
      const d = Math.hypot(node[k][0] - g[0], node[k][1] - g[1]);
      px[k] += (g[0] - node[k][0]) / d;
      py[k] += (g[1] - node[k][1]) / d;
      who.push(k);
    }
    const $pull = goal.map((g, i) => [...node[who[i]], ...g]);
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(px[i], py[i]);
      if (d < 0.01) continue;
      node.push([node[i][0] + (px[i] / d) * 0.45, node[i][1] + (py[i] / d) * 0.45]);
      up.push(i);
    }
    const rest: float[][] = [];
    for (const g of goal) {
      let near: float = 1e9;
      for (const v of node) near = Math.min(near, Math.hypot(v[0] - g[0], v[1] - g[1]));
      if (near > 0.5) rest.push(g);
    }
    goal = rest;
    if (t % 3 === 1 || goal.length === 0) $(goal.length ? `${t + 1} 歩目。目標の点に引っぱられて、枝が伸びる。残りの点は ${goal.length}。` : "全部の点に枝が届いた。", Plane("木", { box: [-4.2, -0.2, 4.2, 9.8], pt: { p: goal }, seg: { s: t < 12 ? $pull : [], i: range(1, n).map((i) => [...node[up[i]], ...node[i]]), c: range(n, node.length).map((i) => [...node[up[i]], ...node[i]]) } }), { 枝の数: node.length - 1 });
  }
  return node.length;
}

export const card: Card = {
  id: "space-colonization-tree",
  name: "空間コロニー形成法",
  category: "ゲーム",
  sub: "手続き型コンテンツ生成",
  cost: "1 歩が O(葉の点 × 枝の点)",
  summary: "葉の生える場所に点をまき、近い枝がそちらへ少しずつ伸びて、すき間なく広がる木の形を作る。",
  about: [
    "枝分かれの規則を書く方法では、木どうしがぶつかったり、すき間に合わせたりするのが難しい。2007 年、ルニオンたちは、葉の静脈の研究をもとに「空いた場所を取り合って伸びる」方法を示した。木の形の規則を書かなくても、空いた空間の形に合った自然な枝ぶりになる。",
  ],
  steps: [
    "ほしい形の中に、目標の点をまく",
    "それぞれの点は、いちばん近い枝を引っぱる",
    "引っぱられた枝が、平均の向きへ 1 歩伸びる。近づいた点は消す",
  ],
  traits: [
    "計算量: 近い枝を格子で探せば速くなる",
    "使いどころ: 木、葉脈、血管、ひび割れの形",
  ],
  legend: { c: "伸びた枝", p: "目標の点", i: "枝", s: "引っぱる線" },
  big: true,
  input: () => [16, 30, 11],
  main: colonize,
  check: (out: int) => out > 25,
};
