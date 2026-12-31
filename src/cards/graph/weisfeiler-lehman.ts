import { $, Cells, Graph, fill, range, sortAsc, str, type Card, type int } from "../kit.ts";

function refine(n: int, edges: int[][]): int[] {
  let color = fill(n, 0), kinds = 1;
  const $see = () => ({ d: range(n).filter((v) => color[v] === 0), p: range(n).filter((v) => color[v] === 1), c: range(n).filter((v) => color[v] === 2), s: range(n).filter((v) => color[v] > 2) });
  $("はじめは、全部の点が同じ色。", Graph("グラフ", n, edges, $see(), undefined, { sub: color.map((c) => `色${c}`) }), { 色の種類: 1 });
  while (true) {
    const sign: str[] = [];
    for (let v = 0; v < n; v++) {
      const near: int[] = [];
      for (const [a, b] of edges) {
        if (a === v) near.push(color[b]);
        if (b === v) near.push(color[a]);
      }
      sortAsc(near);
      let s = str(color[v]) + ":";
      for (const c of near) s += str(c) + " ";
      sign.push(s);
    }
    const id = new Map<str, int>();
    for (const s of sign) {
      if (!id.has(s)) id.set(s, id.size);
    }
    const next: int[] = [];
    for (const s of sign) next.push(id.get(s)!);
    color = next;
    $(`「自分の色:隣の色」が同じ点に、同じ色を付け直した。`, Graph("グラフ", n, edges, $see(), undefined, { sub: color.map((c) => `色${c}`) }), Cells("自分の色:隣の色", sign), { 色の種類: id.size });
    if (id.size === kinds) break;
    kinds = id.size;
  }
  $("色の種類が増えなくなったので終わり。同じ色の点は、同じ役割をしている。");
  return color;
}

export const card: Card = {
  id: "weisfeiler-lehman",
  name: "ワイスファイラー・レーマン検定",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O((V + E) log V)",
  summary: "隣の色の集まりを自分の色に混ぜ込むことを繰り返し、2 つのグラフの違いを見つける。",
  about: [
    "2 つのグラフが同じ形かどうかを調べるのは難しい。点の色を「自分の色 + 隣の色の一覧」で塗り直していくと、形の違いが色の数の違いになって表れる。1968 年の方法で、いまはグラフニューラルネットワークの表現力の目安になっている。",
  ],
  steps: [
    "全部の点を同じ色にする",
    "「自分の色と、隣の色を並べたもの」が同じ点に、同じ新しい色を付ける",
    "色の種類が増えなくなるまで繰り返す",
  ],
  traits: [
    "分かること: 色の数の一覧が違えば、別の形と言い切れる",
    "分からないこと: 一覧が同じでも、別の形のことがある",
    "いま: 隣の情報を集めて混ぜる仕組みは、グラフの深層学習の基本と同じ",
  ],
  legend: { d: "色 0", p: "色 1", c: "色 2", s: "色 3 以上" },
  model: "ここでは 1 つのグラフの中で、役割の違う点が別の色になるところまでを見る",
  input: () => [8, [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [5, 7]]],
  main: refine,
  check: (out: int[]) => out[6] === out[7] && out[0] === out[2] && new Set(out).size === 6,
};
