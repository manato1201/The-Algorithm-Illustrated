import { $, Bars, Cells, Table, eq, nextRand, range, sum, type Card, type int } from "../kit.ts";

function encounters(cost: int[], budget: int[], seed: int): int[][] {
  const out: int[][] = [], $n = ["小鬼", "狼", "鎧", "竜"];
  let s = seed;
  for (let w = 0; w < budget.length; w++) {
    let money = budget[w];
    const team: int[] = [];
    while (money >= cost[0]) {
      let kinds = 0;
      while (kinds < cost.length && cost[kinds] <= money && kinds <= w + 1) kinds++;
      s = nextRand(s);
      const k = Math.floor(s / 64) % kinds;
      money -= cost[k];
      team.push(k);
      $(`${w + 1} 波目。買える ${kinds} 種類から「${$n[k]}」(${cost[k]})を買う。残りの予算は ${money}。`, Cells("この波の敵", team.map((q) => $n[q]), { c: team.length - 1, d: range(team.length - 1) }), Bars("使った予算と残り", [budget[w] - money, money], { d: 0, p: 1 }), Table("これまでの編成(種類ごとの数)", range(budget.length).map((r) => range(4).map((q) => (r < w ? out[r].filter((v) => v === q).length : r === w ? team.filter((v) => v === q).length : null))), { c: [[w, k]] }, budget.map((b, i) => `${i + 1} 波(${b})`), $n));
    }
    out.push(team);
  }
  return out;
}

export const card: Card = {
  id: "encounter-budget-spawner",
  name: "予算で決める敵の編成",
  category: "キャラクターAI・空間AI",
  sub: "メタAI・ペーシング制御",
  cost: "O(波の数 × 敵の数)",
  summary: "波ごとに「予算」を決め、敵の値段の合計がちょうど収まるようにくじで買って、毎回違う編成を作る。",
  about: [
    "敵の並びを全部手で作ると、2 回目には覚えられてしまう。くじだけで決めると、強すぎたり弱すぎたりする。敵に強さの値段を付け、予算の中で買わせれば、毎回違うのに難しさはそろう。波が進むほど予算を増やすだけで、長く遊べる仕組みになる。",
  ],
  steps: [
    "波の番号から予算を決める",
    "買える敵の中からくじで選び、値段を引く",
    "いちばん安い敵も買えなくなったら終わり",
  ],
  traits: [
    "調整: 強い敵は、後の波でだけ買えるようにする",
    "検査: 編成を何千回も作り、極端なものがないか確かめる",
  ],
  legend: { c: "いま買った敵", p: "残りの予算", d: "できた編成" },
  big: true,
  input: () => [[2, 3, 5, 9], [6, 10, 15, 22], 8],
  main: encounters,
  check: (out: int[][], cost: int[], budget: int[]) => eq(out.map((a, i) => 100 * i + sum(a.map((k) => cost[k])) <= 100 * i + budget[i]), [true, true, true, true]),
};
