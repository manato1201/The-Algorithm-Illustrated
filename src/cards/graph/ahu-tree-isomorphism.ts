import { $, Table, Tree, fill, range, sortAsc, type Card, type int } from "../kit.ts";

function isomorphic(a: int[], b: int[]): int[] {
  const books: int[][] = [], out: int[] = [], $trees: { parent: number[]; name: number[] }[] = [];
  for (const parent of [a, b]) {
  const n = parent.length, name = fill(n, 0);
  const $other = $trees.length, $q = $trees.push({ parent, name: fill(n, -1) as number[] });
  for (let v = n - 1; v >= 0; v--) {
    const key: int[] = [];
    for (let w = v + 1; w < n; w++) {
      if (parent[w] === v) key.push(name[w]);
    }
    sortAsc(key);
    let k = -1;
    for (let i = 0; i < books.length; i++) {
      let same = books[i].length === key.length;
      for (let j = 0; j < key.length; j++) {
        if (same && books[i][j] !== key[j]) same = false;
      }
      if (same) k = i;
    }
    const $new = k < 0;
    if (k < 0) {
      k = books.length;
      books.push(key);
    }
    name[v] = k;
    const $z = ($trees[$other].name[v] = k);
    $(`木 ${"AB"[$other]} の点 ${v}。子の番号は (${key.join(", ")})。${$new ? `初めての形なので、番号 ${k} を作る。` : `前にもあった形。番号は ${k}。`}`, ...[0, 1].map((t) => { const x = $trees[t] ?? $trees[0], cur = t === $other; return Tree(`木 ${"AB"[t]}`, t < $trees.length ? x.parent : [-1], t < $trees.length ? { c: cur ? v : -1, p: cur ? range(n).filter((w) => parent[w] === v) : [], d: range(n).filter((w) => x.name[w] >= 0 && !(cur && (w === v || parent[w] === v))) } : {}, { sub: t < $trees.length ? x.name.map((q) => (q < 0 ? "" : `${q}`)) : [""] }); }), Table("形の名前", books.map((b, i) => [i, `(${b.join(", ")})`]), { c: [[k, 0], [k, 1]] }, undefined, ["番号", "子の番号"]));
  }
  out.push(name[0]);
  }
  return out;
}

export const card: Card = {
  id: "ahu-tree-isomorphism",
  name: "木の同型判定(AHU 法)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(点 log 点)",
  summary: "枝の並び順が違っても同じ形の木かどうかを、葉から順に「子の番号の組」に名前を付けていくだけで見分ける。",
  about: [
    "化学の分子や、数式の木が「書き方が違うだけで同じ物か」を調べたい。並べ替えを全部試すと、とても終わらない。1974 年の本でエイホ、ホップクロフト、ウルマンが示した方法は、同じ形の部分木に同じ番号を付ける。根まで上がった番号が同じなら、同じ形と分かる。",
  ],
  steps: [
    "葉に番号 0 を付ける",
    "子の番号を小さい順に並べ、その並びに番号を付ける(同じ並びなら同じ番号)",
    "根の番号が同じなら、同じ形",
  ],
  traits: [
    "根が決まっていない木: 木の中心を根にして比べる",
    "広い図には: この方法は木だからうまくいく。一般の図では難しい",
  ],
  legend: { c: "いま番号を付けた点", p: "その子", d: "番号の付いた点" },
  input: () => [[-1, 0, 0, 1, 1, 2, 4], [-1, 0, 0, 1, 2, 2, 5]],
  main: isomorphic,
  check: (out: int[]) => out[0] === out[1],
};
