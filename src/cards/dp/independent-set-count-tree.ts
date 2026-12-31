import { $, Tree, fill, range, type Card, type int } from "../kit.ts";

function colorings(parent: int[]): int {
  const n = parent.length, white = fill(n, 1), black = fill(n, 1);
  const $done: number[] = [];
  // 親の番号は必ず子より小さい
  for (let v = n - 1; v >= 0; v--) {
    const $kids = range(n).filter((c) => parent[c] === v);
    $($kids.length ? `点 ${v}。白なら ${$kids.map((c) => `(${white[c]}+${black[c]})`).join("×")} = ${white[v]}、黒なら ${$kids.map((c) => white[c]).join("×")} = ${black[v]}。` : `点 ${v} は葉。白も黒も 1 通り。`, Tree("木(下は 白/黒 の数)", parent, { c: v, p: $kids, d: $done.filter((x) => !$kids.includes(x)) }, { sub: range(n).map((x) => (x >= v ? `${white[x]}/${black[x]}` : "")) }));
    const $a = $done.push(v);
    if (v > 0) {
      white[parent[v]] *= white[v] + black[v];
      black[parent[v]] *= white[v];
    }
  }
  return white[0] + black[0];
}

export const card: Card = {
  id: "independent-set-count-tree",
  name: "木の塗り分けの数え上げ",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(点の数)",
  summary: "黒どうしがとなり合わないように、木の点を白と黒に塗る方法の数を、葉から順に「この点が白・黒の場合」に分けて数える。",
  about: [
    "全部の塗り方は 2 の点の数乗あり、並べて調べることはできない。だが木では、ある点の色を決めれば、子どもの枝どうしは無関係になる。無関係な物の数は掛け算でよい。「枝ごとの答えを掛け合わせる」という、木の上の数え上げの基本の形。",
  ],
  steps: [
    "葉は、白でも黒でも 1 通り",
    "白の点: 子どもはどちらでもよいので、(白 + 黒) を掛ける",
    "黒の点: 子どもは白だけなので、白 を掛ける",
    "根の 白 + 黒 が答え",
  ],
  traits: [
    "仲間: 重みを足して最大を取れば、最大独立集合になる",
  ],
  legend: { c: "いま計算する点", p: "子ども", d: "終わった点" },
  input: () => [[-1, 0, 0, 1, 1, 2, 2, 2, 4]],
  main: colorings,
  check: (out: int, parent: int[]) => out === range(512).filter((m) => parent.every((q, v) => q < 0 || !((m >> v) & 1 && (m >> q) & 1))).length,
};
