import { $, Cells, Plot, f, near, sum, type Card, type int, type float } from "../kit.ts";

function isotonic(a: int[]): float[] {
  // かたまりの合計と個数
  const total: int[] = [], many: int[] = [];
  const $see = (say: string, c: number[][], p: number[][][]) => { let at = 0; const st: number[][] = []; total.forEach((v, i) => { st.push([at - 0.4, v / many[i]], [at + many[i] - 0.6, v / many[i]]); at += many[i]; }); $(say, Plot("値(横は順番)", { line: { d: [st], p }, pt: { i: a.map((v, i) => [i, v]), c } }), Cells("かたまりの平均", total.map((v, i) => f(v / many[i]))), Cells("かたまりの個数", many)); };
  let $n = 0;
  for (const v of a) {
    total.push(v);
    many.push(1);
    $n++;
    $see(`${v} を新しいかたまりとして置く。`, [[$n - 1, v]], []);
    while (total.length > 1) {
      const k = total.length - 1;
      if (total[k - 1] * many[k] <= total[k] * many[k - 1]) break;
      const t = total.pop()!, m = many.pop()!;
      total[k - 1] += t;
      many[k - 1] += m;
      $see(`前より低いので、まとめて平均の ${f(total[k - 1] / many[k - 1])} にする。`, [], [[[$n - many[k - 1] - 0.4, total[k - 1] / many[k - 1]], [$n - 0.6, total[k - 1] / many[k - 1]]]]);
    }
  }
  const out: float[] = [];
  for (let k = 0; k < total.length; k++) {
    for (let i = 0; i < many[k]; i++) out.push(total[k] / many[k]);
  }
  return out;
}

export const card: Card = {
  id: "isotonic-regression-pav",
  name: "単調回帰(PAV 法)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(点の数)",
  summary: "「右へ行くほど下がらない」という約束だけを守って値を当てはめる。順番が逆になった所を、平均でまとめていく。",
  about: [
    "薬の量と効き目のように、形は分からないが「増えれば下がらない」とだけ分かる場面は多い。1955 年、アイヤーたちは、逆転したとなりどうしを平均に置きかえていけば、最も近い単調な答えになることを示した。いまは、機械学習の「自信の度合い」を本当の確率に直すのにも使われる。",
  ],
  steps: [
    "左から 1 つずつ、かたまりとして置く",
    "前のかたまりより低ければ、まとめて平均にする",
    "まとめて低くなったら、さらに前ともまとめる",
  ],
  traits: [
    "計算量: まとめる回数は点の数より少ないので O(n)",
    "結果の形: 階段のようになる",
  ],
  legend: { i: "元の値", c: "いま置いた点", p: "まとめたかたまり", d: "答えの階段" },
  input: () => [[1, 3, 2, 4, 3, 2, 6, 5, 8, 7, 9, 8]],
  main: isotonic,
  check: (out: float[], a: int[]) => out.every((v, i) => i === 0 || v >= out[i - 1] - 1e-9) && near(sum(out), sum(a)) && near(out[1], 2.5),
};
