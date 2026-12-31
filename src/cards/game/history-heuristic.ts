import { $, Bars, Table, fill, range, sortBy, type Card, type int } from "../kit.ts";

function historyOrder(cuts: int[][], depth: int[]): int[] {
  const score = fill(4, 0);
  let plain = 0, sorted = 0;
  for (let t = 0; t < cuts.length; t++) {
    let i = 0;
    while (cuts[t][i] === 0) i++;
    plain += i + 1;
    const order = range(4);
    sortBy(order, (m) => -score[m]);
    const $see = (k: number, hit: boolean) => [Table("この局面で調べる順", [order.map((m) => `手 ${m}`)], { c: range(k + (hit ? 0 : 1)).map((q) => [0, q]), d: hit ? [[0, k]] : [] }), Bars("手の点(枝を切れた実績)", score, { [hit ? "d" : "p"]: order[k] })];
    let k = 0;
    while (cuts[t][order[k]] === 0) {
      sorted++;
      $(`局面 ${t}: 手 ${order[k]} では切れない。次へ。`, ...$see(k, false), { "番号順なら": plain, "点の順なら": sorted });
      k++;
    }
    sorted++;
    score[order[k]] += depth[t] * depth[t];
    $(`局面 ${t}: 手 ${order[k]} で枝が切れた。残りの深さ ${depth[t]} の 2 乗を点に足す。`, ...$see(k, true), { "番号順なら": plain, "点の順なら": sorted });
  }
  return [plain, sorted];
}

export const card: Card = {
  id: "history-heuristic",
  name: "ヒストリーヒューリスティック",
  category: "ゲーム",
  sub: "ゲームAI・意思決定",
  cost: "1 手が O(1)",
  summary: "ほかの局面で枝を切れた手に点を付け、点の高い手から調べることで、枝刈りをよく効かせる。",
  about: [
    "アルファベータ法は、よい手から調べるほど多くの枝を切れる。しかし「よい手」を知るには調べなければならない。1983 年、シェーファーは、少し違う局面でもよい手は似ていることに注目し、枝を切れた手を盤面と関係なく点数表に覚えておくだけで、大きく速くなることを示した。",
  ],
  steps: [
    "点の高い手から順に調べる",
    "枝が切れたら、その手の点に「残りの深さの 2 乗」を足す",
    "次の局面でも、同じ表で並べる",
  ],
  traits: [
    "計算量: 表を 1 回引くだけ",
    "仲間: 同じ深さで最後に切れた 2 手だけを覚えるキラー手",
  ],
  legend: { c: "調べた手", d: "枝を切れた手", p: "表の点" },
  model: "手は 4 種類、局面は 5 つで、「切れる手」が似ている、としたモデルです。",
  input: () => [[[0, 0, 1, 0], [0, 0, 1, 1], [0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 1, 0]], [3, 2, 3, 2, 3]],
  main: historyOrder,
  check: (out: int[]) => out[1] < out[0],
};
