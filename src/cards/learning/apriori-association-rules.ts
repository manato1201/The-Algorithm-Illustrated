import { $, Table, eq, popcount, range, sorted, type Card, type int } from "../kit.ts";

function apriori(carts: int[][], items: int, least: int): int[] {
  const bits: int[] = [], out: int[] = [];
  for (const c of carts) {
    let b = 0;
    for (const i of c) b |= 1 << i;
    bits.push(b);
  }
  const $n = ["パン", "牛乳", "卵", "茶"], $w = (s: number) => range(items).filter((i) => (s >> i) & 1).map((i) => $n[i]).join("+");
  let level: int[] = [];
  for (let i = 0; i < items; i++) level.push(1 << i);
  while (level.length > 0) {
    const keep: int[] = [];
    const $rows: [string, number][] = [];
    for (const s of level) {
      let count = 0;
      for (const b of bits) {
        if ((b & s) === s) count++;
      }
      $rows.push([$w(s), count]);
      if (count >= least) {
        keep.push(s);
        out.push(s);
      }
      $(`${$w(s)} は ${count} 回。${count >= least ? "よく出るので残す。" : `${least} 回に届かないので、これを含む組も調べない。`}`, Table("買い物の記録", carts.map((c) => range(items).map((i) => (c.includes(i) ? "○" : ""))), { c: carts.flatMap((_, r) => range(items).map((i) => [(bits[r] & s) === s && (s >> i) & 1 ? r : -1, i])) }, carts.map((_, r) => `${r + 1}人目`), $n), Table("この大きさの組の回数", $rows, { d: $rows.map((r, i) => [r[1] >= least ? i : -1, 1]), s: $rows.map((r, i) => [r[1] < least ? i : -1, 1]) }), { 見つかった組: out.length });
    }
    level = [];
    for (let i = 0; i < keep.length; i++) {
      for (let j = i + 1; j < keep.length; j++) {
        const s = keep[i] | keep[j];
        if (popcount(s) === popcount(keep[i]) + 1 && !level.includes(s)) level.push(s);
      }
    }
  }
  return out;
}

export const card: Card = {
  id: "apriori-association-rules",
  name: "アプリオリ法",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "組み合わせによる",
  summary: "よく一緒に買われる品物の組を、「少ない組を含む組は調べない」ことで速く見つける。",
  about: [
    "「おむつを買う人はビールも買う」のような決まりを、買い物の記録から見つけたい。品物の組は数え切れないほどあるが、ある組がめったに出ないなら、それを含む大きな組も必ず出ない。1994 年のこの気づきで、調べる組が激減した。",
  ],
  steps: [
    "品物 1 つずつの回数を数え、少ないものを捨てる",
    "残った組どうしを合わせて、1 つ大きい組の候補を作る",
    "数えて捨てる、をくり返す",
  ],
  traits: [
    "名前の由来: 先に分かっていること(a priori)を使うから",
    "弱点: 記録を何度も読む。FP-growth はそれを 2 回にする",
  ],
  legend: { c: "数えた組", d: "残った組", s: "捨てた組" },
  input: () => [[[0, 1, 2], [0, 1], [0, 2, 3], [0, 1, 2], [1, 2], [0, 1, 2, 3]], 4, 3],
  main: apriori,
  check: (out: int[], carts: int[][], _items: int, least: int) => eq(sorted(out), sorted(range(16).filter((s) => s > 0 && carts.filter((c) => range(4).every((i) => !((s >> i) & 1) || c.includes(i))).length >= least))),
};
