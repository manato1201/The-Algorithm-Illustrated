import { $, Cells, Table, eq, fill, maxOf, perms, range, sortAsc, sortBy, sorted, type Card, type int } from "../kit.ts";

function advantage(a: int[], b: int[]): int[] {
  const n = a.length, mine = [...a], order = range(n), out = fill(n, 0);
  sortAsc(mine);
  sortBy(order, (i) => -b[i]);
  let lo = 0, hi = n - 1;
  const $rows: string[][] = range(n).map((k) => [`${b[order[k]]}`, "", ""]), $used: number[] = [];
  for (let k = 0; k < n; k++) {
    const i = order[k], win = mine[hi] > b[i];
    let pick = lo;
    if (win) {
      pick = hi;
      hi--;
    } else lo++;
    out[i] = mine[pick];
    const $a = $rows.splice(k, 1, [`${b[i]}`, `${out[i]}`, win ? "勝ち" : "負け"]), $b = $used.push(pick);
    $(win ? `相手の ${b[i]} に、いちばん強い ${out[i]} で勝てる。` : `相手の ${b[i]} には、だれも勝てない。いちばん弱い ${out[i]} を当てる。`, Cells("自分の馬(弱い順)", mine, { c: pick, p: range(n).filter((q) => q >= lo && q <= hi) }), Table("当てた組(相手の強い順)", $rows.map((r) => [...r]), { d: $rows.flatMap((r, q) => (r[2] === "勝ち" ? [[q, 2]] : [])), s: $rows.flatMap((r, q) => (r[2] === "負け" ? [[q, 2]] : [])), c: [[k, 0], [k, 1]] }, undefined, ["相手", "自分", "結果"]));
  }
  return out;
}

export const card: Card = {
  id: "advantage-shuffle",
  name: "勝てる相手にだけ勝つ並べ方",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "相手の馬に 1 頭ずつ当てるとき、勝てるなら最も弱い馬で勝ち、勝てないなら最も弱い馬を捨て駒にして、勝つ数を最大にする。",
  about: [
    "中国の戦国時代、孫臏は、格上の馬を持つ相手に「弱い馬を強い馬に、強い馬を中くらいの馬に」当てさせて、2 勝 1 敗で勝たせたという。同じ考えを何頭にでも広げたのがこの方法。強い相手から順に、勝てるかどうかだけを見れば、最良の当て方が決まる。",
  ],
  steps: [
    "自分の馬を弱い順に、相手を強い順に並べる",
    "いちばん強い馬で勝てるなら、それを当てる",
    "勝てないなら、いちばん弱い馬を当てる",
    "勝った数が最大になる",
  ],
  traits: [
    "理由: どうせ負けるなら、最も惜しくない馬で負ける",
  ],
  legend: { c: "いま当てた馬", d: "勝った組", s: "捨て駒にした組" },
  input: () => [[12, 24, 8, 32, 15], [13, 25, 32, 11, 14]],
  main: advantage,
  check: (out: int[], a: int[], b: int[]) => out.filter((v, i) => v > b[i]).length === maxOf(perms(a).map((p) => p.filter((v, i) => v > b[i]).length)) && eq(sorted(out), sorted(a)),
};
