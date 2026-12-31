import { $, Cells, Table, eq, popcount, range, sorted, str, type Card, type int } from "../kit.ts";

function eclat(carts: str[][], item: str[], need: int): int[] {
  const out: int[] = [], who: int[] = [];
  const $n = (m: number) => item.filter((_, k) => (m >> k) & 1).join("+"), $rows: (string | number)[][] = [], $see = (say: string, bits: number, ok: boolean) => $(say, Cells("買った客(0〜5 番)", range(carts.length).map((c) => ((bits >> c) & 1 ? `${c}` : "")), { p: range(carts.length).filter((c) => (bits >> c) & 1) }), Table("組と人数", $rows, { [ok ? "c" : "s"]: [[$rows.length - 1, 0], [$rows.length - 1, 1]], d: $rows.slice(0, -1).flatMap((r, q) => (+r[1] >= need ? [[q, 1]] : [])) }, undefined, ["組", "人数"]));
  for (let k = 0; k < item.length; k++) {
    let bits = 0;
    for (let c = 0; c < carts.length; c++) {
      for (const v of carts[c]) {
        if (v === item[k]) bits |= 1 << c;
      }
    }
    const $a = $rows.push([item[k], popcount(bits)]);
    if (popcount(bits) >= need) {
      out.push(1 << k);
      who.push(bits);
    }
    $see(`「${item[k]}」を買った客は ${popcount(bits)} 人。${popcount(bits) >= need ? "" : `${need} 人に足りないので捨てる。`}`, bits, popcount(bits) >= need);
  }
  let i = 0;
  while (i < out.length) {
    // いちばん大きい品より後ろの品だけを足す
    for (let j = 0; j < item.length; j++) {
      const add = 1 << j;
      if (add <= out[i]) continue;
      let at = -1;
      for (let q = 0; q < out.length; q++) {
        if (out[q] === add) at = q;
      }
      if (at < 0) continue;
      const both = who[i] & who[at], many = popcount(both);
      const $a = $rows.push([$n(out[i] | add), many]);
      $see(`「${$n(out[i])}」と「${item[j]}」の客を重ねると ${many} 人。${many >= need ? "よく出る組。" : "足りないので、この先は調べない。"}`, both, many >= need);
      if (many >= need) {
        out.push(out[i] | add);
        who.push(both);
      }
    }
    i++;
  }
  return out;
}

export const card: Card = {
  id: "eclat-frequent-itemsets",
  name: "エクラ(品ごとの客の番号で数える)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(組の数 × 客の数)",
  summary: "品ごとに「買った客の番号」の集まりを持ち、2 つの集まりの重なりを取るだけで、いっしょに買われる組の人数を求める。",
  about: [
    "いっしょに買われる品を見つけるアプリオリ法は、組を伸ばすたびに記録の全部を読み直す。1997 年、ザキたちは、表を縦に持ち替え、品ごとの客の番号を並べておけば、2 つの重なりを取るだけで人数が分かり、読み直しが要らなくなることを示した。",
  ],
  steps: [
    "品ごとに、買った客の番号を集める",
    "人数が足りない品を捨てる",
    "2 つの組の客の重なりを取る。それが、合わせた組を買った客",
    "人数が足りる限り、深く進む",
  ],
  traits: [
    "速くする: 番号の集まりをビットで持てば、重なりは 1 つの演算で済む",
  ],
  legend: { c: "いま重ねた組", p: "重なった客", d: "よく出る組", s: "人数が足りない" },
  input: () => [[["パン", "牛乳", "卵"], ["パン", "牛乳"], ["牛乳", "卵"], ["パン", "牛乳", "茶"], ["パン", "卵"], ["パン", "牛乳", "卵"]], ["パン", "牛乳", "卵", "茶"], 3],
  main: eclat,
  check: (out: int[], carts: str[][], item: str[]) => eq(sorted(out), sorted(range(16).filter((m) => m && carts.filter((c) => range(4).every((k) => !((m >> k) & 1) || c.includes(item[k]))).length >= 3))),
};
