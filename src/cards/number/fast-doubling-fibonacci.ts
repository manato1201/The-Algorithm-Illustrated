import { $, Cells, Table, range, type Card, type int } from "../kit.ts";

function fibonacci(n: int): int {
  const bits: int[] = [];
  let k = n;
  while (k > 0) {
    bits.push(k % 2);
    k = Math.floor(k / 2);
  }
  bits.reverse();
  let a = 0, b = 1, at = 0;
  const $t: (number | string)[][] = [[0, 0, 1]];
  $(`${n} を 2 進数にして、上の桁から読む。`, Cells("2 進数", bits), Table("途中の値", $t, undefined, undefined, ["k", "F(k)", "F(k+1)"]));
  for (let i = 0; i < bits.length; i++) {
    const even = a * (2 * b - a), odd = a * a + b * b;
    at = 2 * at + bits[i];
    if (bits[i] === 1) {
      a = odd;
      b = even + odd;
    } else {
      a = even;
      b = odd;
    }
    $t.push([at, a, b]);
    $(`番号を倍にし${bits[i] ? "、さらに 1 つ進め" : ""}て ${at} 番目。`, Cells("2 進数", bits, { c: i, d: range(i) }), Table("途中の値", $t, { c: [[i + 1, 0], [i + 1, 1]] }, undefined, ["k", "F(k)", "F(k+1)"]));
  }
  return a;
}

export const card: Card = {
  id: "fast-doubling-fibonacci",
  name: "フィボナッチ数の倍加法",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(log n)",
  summary: "n 番目のフィボナッチ数を、番号を倍にする式で一気に求める。",
  about: [
    "1 つずつ足すと n 回かかる。「2k 番目」と「2k+1 番目」を、k 番目と k+1 番目から作る式があるので、n の 2 進数の桁の数だけで済む。行列のべき乗でも同じ速さになるが、無駄な掛け算が少ない。",
  ],
  steps: [
    "n を 2 進数で上の桁から読む",
    "毎回、番号を倍にする: F(2k) = F(k)(2F(k+1) − F(k))、F(2k+1) = F(k)² + F(k+1)²",
    "桁が 1 なら、番号を 1 つ進める",
  ],
  traits: [
    "計算量: 掛け算は桁の数の 3 倍ほど",
    "もとの式: 行列 [[1,1],[1,0]] のべき乗を整理したもの",
  ],
  legend: { c: "いまの桁", d: "読み終えた桁" },
  big: true,
  input: () => [50],
  main: fibonacci,
  check: (out: int) => out === 12586269025,
};
