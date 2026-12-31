import { $, Bars, Cells, Plot, curve, range, sortAsc, sum, type Card, type int } from "../kit.ts";

function makeNonDecreasing(data: int[]): int {
  const bend: int[] = [];
  let cost = 0;
  for (let i = 0; i < data.length; i++) {
    const v = data[i];
    bend.push(v);
    sortAsc(bend);
    const top = bend[bend.length - 1];
    if (top > v) {
      cost += top - v;
      bend.pop();
      bend.push(v);
      sortAsc(bend);
    }
    const $f = (x: number) => cost + sum(bend.map((b) => Math.max(0, b - x))) - 0;
    $(top > v ? `${v} は、いままでで最もよい最後の値 ${top} より小さい。差の ${top - v} を費用に足し、折れ目を ${v} へ移す。` : `${v} は前より小さくない。そのまま折れ目に加える。`, Bars("数の列", data, { [top > v ? "s" : "c"]: i }), Cells("折れ目(小さい順)", bend, { p: range(bend.length) }), Plot("最後の値を x 以下にする費用", { line: { p: [curve($f, 0, 8, 80)] }, pt: { p: bend.map((b) => [b, $f(b)]) } }), { 費用: cost });
  }
  return cost;
}

export const card: Card = {
  id: "slope-trick",
  name: "スロープトリック",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n log n)",
  summary: "折れ線の関数を「傾きの変わる場所」の集まりとしてヒープで持ち、足し算と最小値をすばやく行う。",
  about: [
    "数の列を少しずつ直して、減らない列にしたい。直す量の合計の最小は、動的計画法では「値の数」だけ表が広がってしまう。しかしその表は、いつも下にふくらんだ折れ線になる。形をそのまま持たず、折れ曲がる場所だけを持てばよい、という考え方。",
  ],
  steps: [
    "いまの値を、大きい順のヒープに 2 つ分の折れ目として加える",
    "いちばん大きい折れ目が、いまの値より大きければ、差を費用に足す",
    "その折れ目を取り除く",
  ],
  traits: [
    "計算量: ヒープの操作だけで O(n log n)",
    "意味: ヒープの先頭が「ここまでで最もよい最後の値」になる",
  ],
  legend: { c: "いまの値", s: "直す必要があった", p: "折れ目" },
  input: () => [[3, 5, 1, 4, 2, 6, 5]],
  main: makeNonDecreasing,
  check: (out: int, data: int[]) => out === (() => { let best = Infinity; const go = (i: number, last: number, c: number) => { if (c >= best) return; if (i === data.length) { best = c; return; } for (let v = last; v <= 6; v++) go(i + 1, v, c + Math.abs(v - data[i])); }; go(0, 1, 0); return best; })(),
};
