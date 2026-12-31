import { $, Table, copy2, range, sum, type Card, type int } from "../kit.ts";

function bareiss(a: int[][]): int {
  const n = a.length;
  let last = 1, sign = 1;
  const m = copy2(a);
  $("整数だけの行列。", Table("行列", m));
  for (let k = 0; k < n - 1; k++) {
    if (m[k][k] === 0) {
      let p = k + 1;
      while (p < n && m[p][k] === 0) p++;
      if (p === n) return 0;
      [m[p], m[k]] = [m[k], m[p]];
      sign = -sign;
    }
    $(`基準は ${m[k][k]}。1 つ前の基準 ${last} で割ることになる。`, Table("行列", m, { c: [[k, k]] }));
    for (let i = k + 1; i < n; i++) {
      for (let j = k + 1; j < n; j++) m[i][j] = Math.floor((m[i][j] * m[k][k] - m[i][k] * m[k][j]) / last);
    }
    for (let i = k + 1; i < n; i++) m[i][k] = 0;
    last = m[k][k];
    $("右下のマスを計算し直した。全部、整数のまま。", Table("行列", m, { c: [[k, k]], s: range(k + 1, n).flatMap((i) => range(k + 1, n).map((j) => [i, j])) }));
  }
  $(`右下に残った ${sign * m[n - 1][n - 1]} が行列式。`, Table("行列", m, { d: [[n - 1, n - 1]] }));
  return sign * m[n - 1][n - 1];
}

export const card: Card = {
  id: "bareiss-determinant",
  name: "バレイス法(整数の行列式)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(n³)",
  summary: "割り算が必ず割り切れるように消去して、行列式を整数のまま正確に求める。",
  about: [
    "整数の行列でも、消去法の途中では分数が出て、小数にすると誤差が入る。1968 年にバレイスが、1 つ前の対角の値で割れば必ず割り切れることを使い、数が大きくなりすぎるのも防いだ。誤差のない計算が必要な場面で使われる。",
  ],
  steps: [
    "対角の値を基準に、右下のマスを「たすき掛け」で計算し直す",
    "それを、1 つ前の基準の値で割る(必ず割り切れる)",
    "右下に残った数が行列式",
  ],
  traits: [
    "計算量: O(n³) 回の整数の計算",
    "長所: 途中の値も小さな行列式になっていて、意味がある",
  ],
  legend: { c: "基準の値", s: "計算し直したマス", d: "行列式" },
  input: () => [[[2, 3, 1, 5], [1, 4, 2, 0], [3, 1, 6, 2], [4, 2, 1, 3]]],
  main: bareiss,
  check: (out: int, a: int[][]) => out === (() => { const d = (m: number[][]): number => (m.length === 1 ? m[0][0] : sum(m[0].map((v, j) => (j % 2 ? -v : v) * d(m.slice(1).map((r) => r.filter((_, k) => k !== j)))))); return d(a); })(),
};
