import { $, Cells, Graph, f, lists, nextRand, range, type Card, type int, type float } from "../kit.ts";

function biasedWalk(n: int, edges: int[][], p: float, q: float, steps: int, seed: int): int[] {
  const near = lists(n), out = [0, 1];
  for (const [a, b] of edges) {
    near[a].push(b);
    near[b].push(a);
  }
  let s = seed;
  for (let t = 0; t < steps; t++) {
    const old = out[out.length - 2], v = out[out.length - 1];
    const w: float[] = [];
    let total = 0.0;
    for (const x of near[v]) {
      let k = 1 / q;
      if (x === old) k = 1 / p;
      else if (near[old].includes(x)) k = 1;
      w.push(k);
      total += k;
    }
    s = nextRand(s);
    let luck = (s / 2147483647) * total, next = near[v][near[v].length - 1];
    for (let i = 0; i < w.length; i++) {
      luck -= w[i];
      if (luck < 0) {
        next = near[v][i];
        break;
      }
    }
    $(`${old} から ${v} へ来た。${near[v].map((x, i) => `${x} は重み ${f(w[i])}`).join("、")}。次は ${next}。`, Graph("網の目", n, edges, { c: v, p: old, d: range(n).filter((x) => out.includes(x) && x !== v && x !== old) }, { c: edges.findIndex(([a, b]) => (a === v && b === next) || (b === v && a === next)) }, { sub: range(n).map((x) => (near[v].includes(x) ? f(w[near[v].indexOf(x)]) : "")), xy: [[0.05, 0.5], [0.22, 0.15], [0.22, 0.85], [0.4, 0.5], [0.6, 0.5], [0.78, 0.15], [0.78, 0.85], [0.95, 0.5]] }), Cells("道順の文", out));
    out.push(next);
  }
  return out;
}

export const card: Card = {
  id: "node2vec-biased-walk",
  name: "かたより付きランダムウォーク(node2vec)",
  category: "情報検索・ランキング",
  sub: "グラフベースランキング",
  cost: "1 歩が O(つながりの数)",
  summary: "「戻る・近くにとどまる・遠くへ出る」の重みを変えて歩き、近所の関係も、役割の似方も拾える道順の文を作る。",
  about: [
    "友だちの網から、人の特徴を数の列で表したい。2016 年、グローバーとレスコベッツは、網の上を歩いた道順を「文」とみなして単語の学び方を使い、その歩き方に 2 つのつまみを付けた。戻りやすければ近所を細かく、出やすければ網の全体の形を拾う。",
  ],
  steps: [
    "前にいた点 t と、いまの点 v を覚える",
    "t へ戻る道の重みは 1 ÷ p",
    "t ともつながる点は重み 1、離れる点は 1 ÷ q",
    "重みの割合でくじを引いて進む",
  ],
  traits: [
    "q が小さい: 遠くへ出やすく、かたまりを見つけやすい",
    "q が大きい: 近所を回り、役割の似た点を見つけやすい",
  ],
  legend: { c: "いまの点", p: "前の点", d: "通った点" },
  big: true,
  input: () => [8, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7]], 4, 0.5, 16, 5],
  main: biasedWalk,
  check: (out: int[], _n: int, edges: int[][]) => range(out.length - 1).every((i) => edges.some(([a, b]) => (a === out[i] && b === out[i + 1]) || (b === out[i] && a === out[i + 1]))),
};
