import { $, Cells, Table, keys, range, type Card, type int } from "../kit.ts";

function twoSum(data: int[], goal: int): int[] {
  const seen = new Map<int, int>();
  for (let i = 0; i < data.length; i++) {
    const want = goal - data[i];
    if (seen.has(want)) {
      const j = seen.get(want)!;
      $(`${data[i]} の相手は ${want}。表にあった。`, Cells("数の列", data, { d: [j, i] }), Table("出てきた数の表", [keys(seen), keys(seen).map((k) => seen.get(k)!)], { d: [[0, keys(seen).indexOf(want)], [1, keys(seen).indexOf(want)]] }, ["数", "場所"]));
      return [j, i];
    }
    seen.set(data[i], i);
    $(`${data[i]} の相手は ${want}。まだ出ていないので、${data[i]} を表に書く。`, Cells("数の列", data, { c: i, p: range(i) }), Table("出てきた数の表", [keys(seen), keys(seen).map((k) => seen.get(k)!)], { c: [[0, keys(seen).indexOf(data[i])], [1, keys(seen).indexOf(data[i])]] }, ["数", "場所"]));
  }
  return [];
}

export const card: Card = {
  id: "two-sum-hash",
  name: "2 つの和(ハッシュで相手を探す)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "「いまの数の相手」がもう出てきたかを表で調べ、足すと決まった値になる 2 つを 1 回の走査で見つける。",
  about: [
    "2 つ選んで足すと目標になる組を探すとき、全部の組を試すと n² 回かかる。しかし、1 つ決めれば相手は「目標 − その数」と 1 つに決まる。出てきた数を表に書いておけば、相手がいるかは一瞬で分かる。「探す」を「引く」に変える、最も有名な練習問題。",
  ],
  steps: [
    "左から 1 つずつ見る",
    "「目標 − いまの数」が表にあれば、それが答え",
    "なければ、いまの数と場所を表に書いて進む",
  ],
  traits: [
    "計算量: O(n)。並べて両端から探すなら O(n log n)",
    "工夫: 先に調べてから書くと、自分自身を相手にしない",
  ],
  legend: { c: "いまの数", p: "表に書いた数", d: "見つかった組" },
  input: () => [[8, 3, 14, 5, 11, 7, 2], 18],
  main: twoSum,
  check: (out: int[], data: int[], goal: int) => data[out[0]] + data[out[1]] === goal,
};
