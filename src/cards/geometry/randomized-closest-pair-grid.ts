import { $, Plane, f, minOf, near, nextRand, pairs, range, type Card, type int, type float, type Pt } from "../kit.ts";

function closestPair(p: float[][], seed: int): float {
  const n = p.length, order = range(n);
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = nextRand(s);
    const j = Math.floor(s / 64) % (i + 1), t = order[i];
    order[i] = order[j];
    order[j] = t;
  }
  let d = Math.hypot(p[order[0]][0] - p[order[1]][0], p[order[0]][1] - p[order[1]][1]), bi = order[0], bj = order[1], rebuild = 0;
  for (let k = 2; k < n; k++) {
    const v = order[k], cx = Math.floor(p[v][0] / d), cy = Math.floor(p[v][1] / d), old = d;
    const $look: number[] = [];
    for (let q = 0; q < k; q++) {
      const w = order[q];
      // 周りの 9 マスにいる点だけを見る
      if (Math.abs(Math.floor(p[w][0] / old) - cx) > 1 || Math.abs(Math.floor(p[w][1] / old) - cy) > 1) continue;
      const $a = $look.push(w);
      const e = Math.hypot(p[v][0] - p[w][0], p[v][1] - p[w][1]);
      if (e < d) {
        d = e;
        bi = v;
        bj = w;
      }
    }
    if (d < old) rebuild++;
    $(`${v} 番を入れる。周りの 9 マスにいるのは ${$look.length} 個。${d < old ? `最短が ${f(d)} に縮んだので、マス目を作り直す。` : "最短は変わらない。"}`, Plane("点とマス目", { box: [0, 0, 8.2, 7.6], line: { i: range(Math.floor(8.2 / old) + 1).map((g) => [[g * old, 0], [g * old, 7.6]] as Pt[]).concat(range(Math.floor(7.6 / old) + 1).map((g) => [[0, g * old], [8.2, g * old]] as Pt[])) }, poly: { p: [[[Math.max(0, (cx - 1) * old), Math.max(0, (cy - 1) * old)], [Math.min(8.2, (cx + 2) * old), Math.max(0, (cy - 1) * old)], [Math.min(8.2, (cx + 2) * old), Math.min(7.6, (cy + 2) * old)], [Math.max(0, (cx - 1) * old), Math.min(7.6, (cy + 2) * old)]]] }, seg: { d: [[...p[bi], ...p[bj]]] }, pt: { i: order.slice(0, k).filter((w) => w !== bi && w !== bj).map((w) => p[w] as Pt), d: [bi, bj].filter((w) => w !== v).map((w) => p[w] as Pt), c: [p[v] as Pt] } }), { いちばん近い距離: f(d), 作り直した回数: rebuild });
  }
  return d;
}

export const card: Card = {
  id: "randomized-closest-pair-grid",
  name: "くじ順で最近点対を探す",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "平均 O(n)",
  summary: "点をでたらめな順に入れ、いまの最短の幅のマス目で近所だけを調べる。最短が更新されたときだけ、マス目を作り直す。",
  about: [
    "最も近い 2 点は、分割統治なら O(n log n) で求まる。1976 年、ラビンは、くじを使えば平均で O(n) になることを示し、くじを使う計算の強さを広く知らせた。i 番目の点で最短が変わる見込みは 2 ÷ i しかないので、作り直しがまれにしか起きないのが理由。",
  ],
  steps: [
    "点をでたらめな順にする",
    "いまの最短 d を 1 辺とするマス目に、点を入れていく",
    "新しい点の周りの 9 マスだけを調べる",
    "d が縮んだら、マス目を作り直して全部入れ直す",
  ],
  traits: [
    "1 マスの点の数: 必ず 4 個以下なので、調べる手間は決まった数で済む",
  ],
  legend: { c: "いま入れた点", p: "調べたマス", d: "いちばん近い組", i: "入れた点" },
  big: true,
  input: () => [[[1.2, 6.4], [7.4, 1.1], [3.8, 3.2], [6.2, 6.8], [0.9, 1.4], [5.6, 4.4], [2.2, 4.9], [7.6, 4.9], [4.2, 6.1], [2.9, 1.2], [5.3, 1.9], [4.5, 3.7], [6.9, 2.9], [0.6, 3.8]], 5],
  main: closestPair,
  check: (out: float, p: float[][]) => near(out, minOf(pairs(14).map(([i, j]) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])))),
};
