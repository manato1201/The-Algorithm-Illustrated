import { $, Plot, subsets, type Card, type int } from "../kit.ts";

function wiggle(a: int[]): int {
  let up = 1, down = 1;
  const $pick = [0];
  $("初めの点は、必ず選べる。", Plot("数の列", { line: { i: [a.map((v, i) => [i, v])] }, pt: { d: [[0, a[0]]] } }));
  for (let i = 1; i < a.length; i++) {
    const $old = Math.max(up, down);
    if (a[i] > a[i - 1]) up = down + 1;
    if (a[i] < a[i - 1]) down = up + 1;
    if (Math.max(up, down) > $old) $pick.push(i);
    else $pick[$pick.length - 1] = i;
    $(Math.max(up, down) > $old ? `${a[i - 1]} から ${a[i]} で向きが変わった。長さは ${Math.max(up, down)}。` : `向きが同じか変わらないので、最後の点を ${i} 番に取り替える。`, Plot("数の列", { line: { i: [a.map((v, k) => [k, v])], d: [$pick.map((k) => [k, a[k]])] }, pt: { d: $pick.map((k) => [k, a[k]]), c: [[i, a[i]]] } }), { 上がって終わる長さ: up, 下がって終わる長さ: down });
  }
  return Math.max(up, down);
}

export const card: Card = {
  id: "wiggle-subsequence-greedy",
  name: "ジグザグ部分列",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n)",
  summary: "上がる・下がるを交互に繰り返す部分列の、最も長い長さを求める。",
  about: [
    "同じ向きに続くあいだは、途中の点を選んでも得をしない。山の頂上と谷の底だけを選べばよい。だから、向きが変わった回数を数えるだけで答えが出る。動的計画法でも解けるが、1 回なぞるだけで済む。",
  ],
  steps: [
    "前の差と、いまの差の向きを比べる",
    "向きが変わったら、長さを 1 増やす",
    "差が 0 のところは無視する",
  ],
  traits: [
    "計算量: O(n)、覚えるのは 2 つの数だけ",
    "絵で見ると: 折れ線の山と谷の数 + 両端",
  ],
  legend: { c: "いまの点", d: "選んだ山と谷" },
  input: () => [[1, 7, 4, 9, 2, 5, 5, 8, 3]],
  main: wiggle,
  check: (out: int, a: int[]) => out === Math.max(...subsets(a).filter((s) => s.every((x, i) => i < 1 || (x !== s[i - 1] && (i < 2 || (x > s[i - 1]) !== (s[i - 1] > s[i - 2]))))).map((s) => s.length)),
};
