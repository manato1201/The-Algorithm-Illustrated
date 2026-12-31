import { $, Cells, Table, f, fill, near, range, type Card, type int, type float, type CellMarks } from "../kit.ts";

function thomas(low: int[], mid: int[], up: int[], right: int[]): float[] {
  const n = mid.length, u: float[] = [], d: float[] = [];
  const $row = (i: number) => range(n).map((j) => (i < u.length ? (j === i ? 1 : j === i + 1 && i < n - 1 ? f(u[i]) : null) : j === i - 1 ? low[i] : j === i ? mid[i] : j === i + 1 ? up[i] : null)), $see = (m: CellMarks) => Table("連立方程式(右端が右辺)", range(n).map((i) => [...$row(i), i < d.length ? f(d[i]) : right[i]]), m);
  $("対角と、その両どなりだけに数がある。", $see({}));
  for (let i = 0; i < n; i++) {
    const base = i === 0 ? mid[0] : mid[i] - low[i] * u[i - 1];
    u.push(up[i] / base);
    d.push(i === 0 ? right[0] / base : (right[i] - low[i] * d[i - 1]) / base);
    $(`${i} 行目。${i ? "上の行を引いて左の値を消し、" : ""}対角を 1 にした。`, $see({ c: range(n + 1).map((j) => [i, j]) }));
  }
  const x: float[] = fill(n, 0.0);
  x[n - 1] = d[n - 1];
  $(`最後の行から ${n - 1} 番の値が分かる。`, $see({ d: [[n - 1, n]] }), Cells("求まった値", x.map((v, j) => (j < n - 1 ? "" : f(v, 3))), { d: n - 1 }));
  for (let i = n - 2; i >= 0; i--) {
    x[i] = d[i] - u[i] * x[i + 1];
    $(`${i + 1} 番の値を代入して、${i} 番は ${f(x[i], 3)}。`, $see({ c: [[i, i + 1]], d: [[i, n]] }), Cells("求まった値", x.map((v, j) => (j < i ? "" : f(v, 3))), { d: i }));
  }
  return x;
}

export const card: Card = {
  id: "thomas-algorithm",
  name: "トーマス法",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(n)",
  summary: "対角とその両どなりだけに数がある連立方程式を、行って帰るだけで解く。",
  about: [
    "熱の伝わりや曲線の補間では、となりとしか関係のない連立方程式がよく出てくる。ふつうの消去法だと n³ かかるが、0 の所を飛ばせば、上から下へ 1 回消し、下から上へ 1 回代入するだけで終わる。",
  ],
  steps: [
    "上の行を使って、対角の左の値を消していく",
    "最後の行では、変数が 1 つになる",
    "下から上へ、順に代入する",
  ],
  traits: [
    "計算量: O(n)。覚えるのも 3 本の列だけ",
    "条件: 対角が十分に大きいこと(入れ替えをしないため)",
  ],
  legend: { c: "いま直した行", d: "求まった値" },
  input: () => [[0, 1, 1, 1, 1, 1], [4, 4, 4, 4, 4, 4], [1, 1, 1, 1, 1, 0], [6, 12, 18, 24, 30, 29]],
  main: thomas,
  check: (out: float[], low: int[], mid: int[], up: int[], right: int[]) => range(6).every((i) => near((i ? low[i] * out[i - 1] : 0) + mid[i] * out[i] + (i < 5 ? up[i] * out[i + 1] : 0), right[i])),
};
