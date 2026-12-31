import { $, Bars, Table, eq, f, fill, range, type Card, type int } from "../kit.ts";

function drf(total: int[], need: int[][]): int[] {
  const people = need.length, kinds = total.length, count = fill(people, 0), used = fill(kinds, 0), share = fill(people, 0.0);
  const $n = ["計算機", "メモリ"], $see = (say: string, c: number) => $(say, Table("使っている量", range(people).map((p) => [...need[p].map((v) => v * count[p]), count[p]]), { c: c >= 0 ? [[c, 0], [c, 1]] : [], p: range(people).filter((p) => p !== c && count[p] > 0).flatMap((p) => [[p, 0], [p, 1]]) }, range(people).map((p) => `人 ${p}`), [...$n.map((s, k) => `${s}(全部で ${total[k]})`), "仕事の数"]), Bars("主な割合(%)", share.map((v) => Math.round(v * 100)), c >= 0 ? { c } : { d: range(people) }), { 残り: total.map((v, k) => `${$n[k]} ${v - used[k]}`).join("・") });
  $see(`人 0 の仕事は ${need[0].join("・")}、人 1 の仕事は ${need[1].join("・")} の資源を使う。`, -1);
  while (true) {
    let who = 0;
    for (let p = 1; p < people; p++) {
      if (share[p] < share[who]) who = p;
    }
    let fits = true;
    for (let k = 0; k < kinds; k++) {
      if (used[k] + need[who][k] > total[k]) fits = false;
    }
    if (!fits) break;
    count[who]++;
    for (let k = 0; k < kinds; k++) {
      used[k] += need[who][k];
      share[who] = Math.max(share[who], (count[who] * need[who][k]) / total[k]);
    }
    $see(`主な割合がいちばん小さい人 ${who} に、仕事を 1 つ割り当てる。主な割合は ${f(share[who] * 100, 0)}% になった。`, who);
  }
  $see(`もう入らない。仕事は ${count.join(" 個と ")} 個で、主な割合がそろった。`, -1);
  return count;
}

export const card: Card = {
  id: "dominant-resource-fairness",
  name: "主な資源の公平(DRF)",
  category: "スケジューリング",
  sub: "タスク・ジョブスケジューリング",
  cost: "割り当て 1 回が O(人数)",
  summary: "計算機とメモリのように種類の違う資源を分けるとき、それぞれの人が「いちばん多く使っている資源の割合」をそろえる。",
  about: [
    "計算機の数だけで平等に分けると、メモリをたくさん使う人が得をする。2011 年、ゴッシらは、人ごとに主に使う資源の割合をそろえれば、うそをついても得をせず、だれも他人の取り分をうらやまないことを示した。大きなデータ処理の仕組みの、資源の配り方に使われている。",
  ],
  steps: [
    "人ごとに、使っている資源の割合を種類ごとに出す",
    "そのうち最大の物を「主な割合」とする",
    "主な割合がいちばん小さい人の仕事を 1 つ始める",
    "資源が足りなくなるまでくり返す",
  ],
  traits: [
    "性質: 要る量を多めに言っても、得をしない",
  ],
  legend: { c: "いま割り当てた人", p: "使っている資源", d: "主な割合" },
  input: () => [[9, 18], [[1, 4], [3, 1]]],
  main: drf,
  check: (out: int[]) => eq(out, [3, 2]),
};
