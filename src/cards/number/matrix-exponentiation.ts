import { $, Table, grid, range, type Card, type int } from "../kit.ts";

function multiply(a: int[][], b: int[][], m: int): int[][] {
  const n = a.length, c = grid(n, n, 0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % m;
    }
  }
  return c;
}
function tribonacci(n: int, m: int): int {
  let base: int[][] = [[1, 1, 1], [1, 0, 0], [0, 1, 0]];
  let acc: int[][] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let e = n;
  $(`前の 3 つを足す列の ${n} 番目。1 歩進める行列を ${n} 乗する。`, Table("2 乗していく行列", base), Table("答えの行列", acc), { 残りの指数: e });
  while (e > 0) {
    const odd = e % 2 === 1;
    if (odd) acc = multiply(acc, base, m);
    $(`残り ${e} は${odd ? "奇数なので、答えに掛ける" : "偶数なので、答えはそのまま"}。`, Table("2 乗していく行列", base), Table("答えの行列", acc, odd ? { s: range(9).map((i) => [Math.floor(i / 3), i % 3]) } : undefined));
    base = multiply(base, base, m);
    e = Math.floor(e / 2);
    if (e > 0) $("行列を 2 乗して、指数を半分にする。", Table("2 乗していく行列", base, { c: range(9).map((i) => [Math.floor(i / 3), i % 3]) }), { 残りの指数: e });
  }
  return acc[2][0];
}

export const card: Card = {
  id: "matrix-exponentiation",
  name: "行列累乗",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(k³ log n)",
  summary: "漸化式を行列の掛け算に直し、n 番目の値を log n 回の掛け算で求める。",
  about: [
    "「前の 3 つを足す」のような漸化式を 10 億番目まで進めたい。1 歩進めることを行列 1 回分の掛け算と見れば、n 歩は行列の n 乗になる。べき乗は 2 乗を繰り返せば速いので、歩数がどれだけ大きくても困らない。",
  ],
  steps: [
    "漸化式を「状態の並び × 行列」の形にする",
    "行列を 2 乗しながら、n の 2 進数の桁が 1 のところだけ掛ける",
    "初めの状態に掛けて答えを読む",
  ],
  traits: [
    "計算量: 状態の数 k の 3 乗 × log n",
    "使いどころ: グラフで長さ n の道の数、確率の移り変わり",
    "コツ: 状態に何を入れるかを決めれば、あとは機械的",
  ],
  legend: { c: "2 乗した行列", s: "掛けた答え" },
  input: () => [10, 1000],
  main: tribonacci,
  check: (out: int, n: int, m: int) => out === (() => { const t = [0, 0, 1]; while (t.length <= n) t.push((t.at(-1)! + t.at(-2)! + t.at(-3)!) % m); return t[n]; })(),
};
