import { $, INF, Plane, eq, type Card, type int } from "../kit.ts";

function simplify(p: int[][], keep: int): int[][] {
  let cur: int[][] = [...p];
  $("もとの折れ線。", Plane("折れ線", { line: { d: [cur] }, pt: { d: cur } }), { 点の数: cur.length });
  while (cur.length > keep) {
    let best = INF, at = 0;
    for (let i = 1; i < cur.length - 1; i++) {
      const a = cur[i - 1], b = cur[i], c = cur[i + 1];
      const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      if (area < best) {
        best = area;
        at = i;
      }
    }
    $(`いちばん小さい三角形の面積は ${best / 2}。真ん中の点を消す。`, Plane("折れ線", { line: { i: [p], d: [cur] }, poly: { c: [cur.slice(at - 1, at + 2)] }, pt: { c: [cur[at]] } }), { 点の数: cur.length });
    const next: int[][] = [];
    for (let i = 0; i < cur.length; i++) {
      if (i !== at) next.push(cur[i]);
    }
    cur = next;
  }
  $(`${keep} 点まで減らした。大きな形は残っている。`, Plane("折れ線", { line: { i: [p], d: [cur] }, pt: { d: cur } }), { 点の数: cur.length });
  return cur;
}

export const card: Card = {
  id: "visvalingam-whyatt",
  name: "ヴィスヴァリンガム・ワイアット法",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(n log n)",
  summary: "三角形の面積が最も小さい点から順に消して、折れ線を簡単にする。",
  about: [
    "海岸線の地図を縮めるとき、細かいぎざぎざは消したいが、大きな形は残したい。となりの 2 点との三角形が小さい点は、消しても形がほとんど変わらない。1993 年の方法で、点の大切さの順番が付くので、縮尺に合わせて好きな数まで減らせる。",
  ],
  steps: [
    "端以外の点ごとに、となりの 2 点との三角形の面積を求める",
    "面積が最も小さい点を消し、となりの面積を計算し直す",
    "残したい数になるまで続ける",
  ],
  traits: [
    "計算量: ヒープを使えば O(n log n)",
    "ダグラス・ポイカー法との違い: 距離ではなく面積。自然な形になりやすい",
  ],
  legend: { c: "いちばん小さい三角形", d: "残った折れ線" },
  input: () => [[[0, 3], [1, 5], [2, 4], [3, 7], [4, 6], [5, 2], [6, 3], [7, 1], [8, 6], [9, 5], [10, 8]], 6],
  main: simplify,
  check: (out: int[][], p: int[][], keep: int) => out.length === keep && eq(out[0], p[0]) && eq(out.at(-1), p.at(-1)),
};
