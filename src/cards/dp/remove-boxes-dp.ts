import { $, Cells, grid, range, type Card, type int } from "../kit.ts";

function best(box: int[], memo: int[][], i: int, j: int, k: int): int {
  if (i > j) return 0;
  const n = box.length, key = i * n + j;
  if (memo[key][k] >= 0) return memo[key][k];
  let top = (k + 1) * (k + 1) + best(box, memo, i + 1, j, 0);
  let $m = -1;
  for (let m = i + 1; m <= j; m++) {
    if (box[m] !== box[i]) continue;
    const c = best(box, memo, i + 1, m - 1, 0) + best(box, memo, m, j, k + 1);
    if (c > top) {
      top = c;
      $m = m;
    }
  }
  memo[key][k] = top;
  if (j > i) $(`${i}〜${j}(左に同じ色が ${k} 個): ${$m < 0 ? `${i} 番をすぐ消す` : `間を先に消して ${$m} 番とくっつける`}のが最良で ${top} 点。`, Cells("箱の色", box, { c: i, p: $m, d: range(n).filter((x) => x > i && x <= j && x !== $m) }), { 点: top });
  return top;
}
function removeBoxes(box: int[]): int {
  const n = box.length, memo = grid(n * n, n, -1);
  const out = best(box, memo, 0, n - 1, 0);
  $(`最大は ${out} 点。`, Cells("箱の色", box, { s: range(n) }), { 点: out });
  return out;
}

export const card: Card = {
  id: "remove-boxes-dp",
  name: "同じ色の箱を消す",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n⁴)",
  summary: "同じ色が続いた k 個を消すと k² 点。消す順番を選んで点を最大にする。",
  about: [
    "すぐに消すか、間の箱を先に消して同じ色をくっつけるか。区間だけを状態にすると「左に何個くっついているか」が分からず、解けない。その数を状態に加えると解けるようになる、状態の選び方の練習になる問題。",
  ],
  steps: [
    "状態は(区間 i〜j, i と同じ色が左に k 個くっついている)",
    "いま消すと (k+1)² 点と、残りの区間の答え",
    "間を先に消して、同じ色の m にくっつける場合も試す",
  ],
  traits: [
    "計算量: 状態が n³、選び方が n で O(n⁴)",
    "コツ: 「あとで効いてくる情報」を状態に入れる",
    "消し方の見本: パズルゲームの連鎖の、最も良い順番",
  ],
  legend: { c: "先頭の箱", p: "くっつける箱", s: "最良の点" },
  input: () => [[1, 3, 2, 2, 3, 1]],
  main: removeBoxes,
  check: (out: int, box: int[]) => out === (() => { const f = (x: number[]): number => { let b = 0; for (let i = 0; i < x.length; ) { let j = i; while (x[j] === x[i]) j++; b = Math.max(b, (j - i) ** 2 + f([...x.slice(0, i), ...x.slice(j)])); i = j; } return b; }; return f(box); })(),
};
