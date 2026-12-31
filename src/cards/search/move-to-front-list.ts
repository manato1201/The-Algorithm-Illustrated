import { $, Cells, range, str, type Card, type int } from "../kit.ts";

function searchMoveToFront(list: str[], queries: str[]): int[] {
  const cost: int[] = [0];
  for (const q of queries) {
    const at = list.indexOf(q);
    $(`${q} を先頭から探し、${at + 1} 個目で見つけた。`, Cells("リスト", list, { c: range(at + 1) }), Cells("探す順", queries, { d: range(cost.length - 1), p: cost.length - 1 }));
    cost.push(at + 1);
    cost[0] += at + 1;
    for (let i = at; i > 0; i--) list[i] = list[i - 1];
    list[0] = q;
    $(`${q} を先頭へ動かした。`, Cells("リスト", list, { s: 0 }), { 見た数の合計: cost[0] });
  }
  return cost;
}

export const card: Card = {
  id: "move-to-front-list",
  name: "自己組織化リスト(先頭移動)",
  category: "探索",
  sub: "配列探索",
  cost: "償却で最良の静的な順の 2 倍以内",
  summary: "探した値を先頭へ動かし、よく使う値を前に集めていくリスト。",
  about: [
    "よく使う値が前にあれば、先頭からの探索でも速い。しかし、どれがよく使われるかは先には分からない。「使ったら先頭へ」という単純な規則だけで、後から見た最良の固定の順と比べても 2 倍以内に収まることが知られている。",
  ],
  steps: [
    "先頭から順に探す",
    "見つけた値を先頭へ動かし、間の値を 1 つずつ後ろへずらす",
    "次の探索も同じようにする",
  ],
  traits: [
    "強さ: 使う値が偏っている、あるいは続けて使うとき",
    "仲間: 1 つ前と入れ替える方法(転置法)は、動きがおだやかで変化に遅い",
    "関係: 圧縮の MTF 変換や、LRU キャッシュと同じ考え",
  ],
  legend: { c: "見た値", s: "先頭へ動かした" },
  input: () => [["A", "B", "C", "D", "E"], ["D", "D", "B", "D", "E", "D"]],
  main: searchMoveToFront,
  check: (out: int[], list: str[], queries: str[]) => out[0] < queries.length * list.length && out.length === queries.length + 1,
};
