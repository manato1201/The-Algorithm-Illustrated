import { $, Cells, Plot, nextRand, range, type Card, type int, type Pt } from "../kit.ts";

function drift(small: int, big: int, gens: int, seed: int): int[] {
  const size = [small, big], a = [Math.floor(small / 2), Math.floor(big / 2)];
  let s = seed;
  const $l: Pt[][] = [[[0, 0.5]], [[0, 0.5]]];
  for (let g = 1; g <= gens; g++) {
    for (let k = 0; k < 2; k++) {
      let next = 0;
      for (let i = 0; i < size[k]; i++) {
        s = nextRand(s);
        if (Math.floor(s / 64) % size[k] < a[k]) next++;
      }
      a[k] = next;
    }
    const $a = $l[0].push([g, a[0] / size[0]]), $b = $l[1].push([g, a[1] / size[1]]);
    if (g % 3 === 1) $(`${g} 世代目。小さな集団の A は ${size[0]} 個中 ${a[0]} 個${a[0] === 0 || a[0] === size[0] ? "で、1 つの型にそろった" : ""}。大きな集団は ${size[1]} 個中 ${a[1]} 個。`, Plot("型 A の割合(横は世代)", { line: { d: [$l[0].slice()], s: [$l[1].slice()] }, pt: { c: [[g, a[0] / size[0]], [g, a[1] / size[1]]] }, box: [0, 0, gens, 1] }), Cells("小さな集団の、いまの世代", range(size[0]).map((i) => (i < a[0] ? "A" : "a")), { d: range(a[0]) }));
  }
  return a;
}

export const card: Card = {
  id: "wright-fisher-drift",
  name: "遺伝的浮動(ライト・フィッシャー模型)",
  category: "バイオインフォマティクス",
  sub: "系統樹・クラスタリング",
  cost: "O(世代 × 個体数)",
  summary: "次の世代の遺伝子を、いまの世代からくじで引くだけで、有利でも不利でもない型が、偶然に広まったり消えたりする様子を調べる。",
  about: [
    "有利な物だけが広まるのなら、遺伝子の違いはすぐになくなるはずだ。1930 年ごろ、フィッシャーとライトは、くじ引きだけでも割合は揺れ動き、小さな集団ほど早くどちらかにそろうことを示した。後に木村資生は、分子の変化の多くはこの偶然によるという中立説を唱えた。",
  ],
  steps: [
    "型 A の割合 p で始める",
    "次の世代の 1 個ずつを、確率 p で A にする",
    "新しい割合を p にして、くり返す",
    "0 か 1 に着いたら、もう動かない",
  ],
  traits: [
    "そろうまでの長さ: 集団の大きさに比例する",
    "残る確率: 初めの割合と同じ",
  ],
  legend: { c: "いまの世代", p: "型 A の割合の道", d: "小さな集団", s: "大きな集団" },
  big: true,
  input: () => [12, 120, 40, 31],
  main: drift,
  check: (out: int[]) => out[0] === 0 || out[0] === 12,
};
