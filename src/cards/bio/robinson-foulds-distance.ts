import { $, Table, Tree, fill, range, type Card, type int } from "../kit.ts";

function robinsonFoulds(a: int[], b: int[], leaf: int): int {
  const sets: int[][] = [];
  const $n = ["ヒト", "チンパンジー", "ゴリラ", "イヌ", "オオカミ", "ネコ"].map((s) => s.slice(0, 2));
  for (const parent of [a, b]) {
    const mask = fill(parent.length, 0), own: int[] = [];
    for (let v = 0; v < parent.length; v++) {
      if (v < leaf) mask[v] = 1 << v;
      if (parent[v] >= 0) mask[parent[v]] += mask[v];
      if (v >= leaf && parent[v] >= 0) {
        own.push(mask[v]);
        $(`${sets.length ? "2 つ目" : "1 つ目"}の木: この枝の下にいるのは ${range(leaf).filter((k) => (mask[v] >> k) & 1).map((k) => $n[k]).join("・")}。`, Tree(sets.length ? "2 つ目の木" : "1 つ目の木", parent, { c: v, p: range(leaf).filter((k) => (mask[v] >> k) & 1) }, { names: parent.map((_, k) => $n[k] ?? "") }));
      }
    }
    sets.push(own);
  }
  let out = 0;
  for (let k = 0; k < 2; k++) {
    for (const m of sets[k]) {
      if (!sets[1 - k].includes(m)) out++;
    }
  }
  const $t = (k: number) => sets[k].map((m) => range(leaf).filter((i) => (m >> i) & 1).map((i) => $n[i]).join("・")), $m = (k: number, want: boolean) => range(sets[k].length).filter((i) => sets[1 - k].includes(sets[k][i]) === want).map((i) => [k, i]);
  $(`片方にしかない仲間分けは ${out} 個。これが 2 つの木の違い。`, Table("仲間分け", [$t(0), $t(1)], { d: [...$m(0, true), ...$m(1, true)], s: [...$m(0, false), ...$m(1, false)] }, ["1 つ目", "2 つ目"]));
  return out;
}

export const card: Card = {
  id: "robinson-foulds-distance",
  name: "ロビンソン・フォールズ距離",
  category: "バイオインフォマティクス",
  sub: "系統樹・クラスタリング",
  cost: "O(n)",
  summary: "2 つの系統樹が作る「仲間分け」を比べ、片方にしかない分け方の数を違いとする。",
  about: [
    "同じ生き物の系統樹でも、調べる遺伝子や方法によって形が変わる。どのくらい違うのかを数で言いたい。1981 年、ロビンソンとフォールズは、木の枝を 1 本切るたびに生き物が 2 組に分かれることに注目し、その分け方を集まりとして比べた。",
  ],
  steps: [
    "木の枝ごとに、その下にいる生き物の集まりを書き出す",
    "2 つの木で、集まりを比べる",
    "片方にしかない集まりの数を合計する",
  ],
  traits: [
    "計算量: 番号をうまく付ければ O(n)",
    "弱点: 1 種を動かすだけで大きく変わることがある",
  ],
  legend: { c: "いま調べた枝", d: "両方にある", s: "片方にしかない" },
  input: () => [[8, 8, 9, 6, 6, 7, 7, 10, 9, 10, -1], [8, 8, 7, 7, 6, 6, 9, 9, 10, 10, -1], 6],
  main: robinsonFoulds,
  check: (out: int) => out === 6 || out === 4 || out === 2,
};
