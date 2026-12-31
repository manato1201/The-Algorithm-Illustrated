import { $, Graph, fill, grid, range, type Card, type int, type bool } from "../kit.ts";

function isChordal(n: int, edges: int[][]): bool {
  const near = grid(n, n, false), done = fill(n, 0), weight = fill(n, 0);
  for (const [a, b] of edges) {
    near[a][b] = true;
    near[b][a] = true;
  }
  const $ord: int[] = [];
  let ok = true;
  for (let step = 0; step < n; step++) {
    let v = -1;
    for (let i = 0; i < n; i++) {
      if (done[i] === 0 && (v < 0 || weight[i] > weight[v])) v = i;
    }
    const before: int[] = [];
    for (let i = 0; i < n; i++) {
      if (near[v][i] && done[i] === 1) before.push(i);
      if (near[v][i] && done[i] === 0) weight[i]++;
    }
    // 番号のついた隣どうしが、互いにつながっているか
    for (const a of before) {
      for (const b of before) {
        if (a !== b && !near[a][b]) ok = false;
      }
    }
    $(`点 ${v} に ${step} 番を付けた。番号のついた隣 ${before.length} 個は、${ok ? "互いにつながっている" : "つながっていない組がある"}。`, Graph("グラフ", n, edges, { d: $ord, p: before, c: v }, { c: edges.map((e, i) => (e.includes(v) && before.some((q) => e.includes(q)) ? i : -1)) }, { sub: range(n).map((i) => ($ord.includes(i) ? `${$ord.indexOf(i)}番` : "")) }));
    $ord.push(v);
    done[v] = 1;
  }
  return ok;
}

export const card: Card = {
  id: "chordal-mcs",
  name: "弦グラフの判定(最大濃度探索)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V + E)",
  summary: "番号のついた隣が最も多い点から順に番号を付け、弦グラフかどうかを調べる。",
  about: [
    "4 つ以上の点の輪に必ず近道(弦)があるグラフを、弦グラフという。色分けや最大クリークが直線の時間で解ける、扱いやすい仲間。番号の付け方を工夫するだけで判定できる。",
  ],
  steps: [
    "まだ番号のない点のうち、番号のついた隣が最も多いものを選ぶ",
    "その点に次の番号を付ける",
    "選んだとき、番号のついた隣どうしがすべてつながっていれば弦グラフ",
  ],
  traits: [
    "なぜ役に立つか: 逆の順に色を塗ると、最少の色で塗れる",
    "応用: 疎な行列の計算の順番決め、ベイズネットワークの計算",
    "仲間: 区間の重なりのグラフは、いつも弦グラフになる",
  ],
  legend: { c: "選んだ点", p: "番号のついた隣", d: "番号のついた点" },
  input: () => [7, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [2, 4], [4, 5], [3, 5], [5, 6]]],
  main: isChordal,
  check: (out: bool) => out === true,
};
