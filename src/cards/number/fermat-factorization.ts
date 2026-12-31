import { $, Table, type Card, type int } from "../kit.ts";

function fermatFactor(n: int): int[] {
  let a = Math.floor(Math.sqrt(n));
  if (a * a < n) a++;
  const $a: number[] = [], $d: number[] = [];
  $(`√${n} を切り上げた ${a} から始める。`, Table("調べた値", [[a], [null]], { p: [[0, 0]] }, ["a", "a²−n"]), { a: a });
  while (true) {
    const d = a * a - n, b = Math.round(Math.sqrt(d));
    $a.push(a);
    $d.push(d);
    $(`${a}² − ${n} = ${d}。${b * b === d ? `これは ${b} の 2 乗` : "平方数ではない"}。`, Table("調べた値", [$a, $d], b * b === d ? { s: [[1, $a.length - 1]] } : { c: [[1, $a.length - 1]] }, ["a", "a²−n"]), { a: a });
    if (b * b === d) {
      $(`${n} = (${a} − ${b}) × (${a} + ${b}) = ${a - b} × ${a + b}。`, Table("調べた値", [$a, $d], { d: [[0, $a.length - 1], [1, $a.length - 1]] }, ["a", "a²−n"]));
      return [a - b, a + b];
    }
    a++;
  }
  return [1, n];
}

export const card: Card = {
  id: "fermat-factorization",
  name: "フェルマーの因数分解",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(2 つの因数の差による)",
  summary: "n を 2 つの平方数の差として表し、積の形に分ける。",
  about: [
    "奇数の合成数は、必ず a² − b² = (a + b)(a − b) と書ける。√n から a を 1 ずつ増やし、a² − n が平方数になるのを待つだけ。2 つの因数が近いほど早く見つかるので、RSA の素数を近い値に選んではいけない理由になっている。",
  ],
  steps: [
    "√n を切り上げた数を a とする",
    "a² − n が平方数かを調べる",
    "平方数なら b を求め、(a − b)(a + b) が答え。違えば a を 1 増やす",
  ],
  traits: [
    "得意: 2 つの因数が近い数。試し割りがいちばん苦手な場合",
    "苦手: 因数の大きさが離れている数",
    "発展: 2 次ふるい法は、この考えを「平方数の組を作る」形に広げたもの",
  ],
  legend: { c: "試した a", s: "平方数になった" },
  input: () => [5959],
  main: fermatFactor,
  check: (out: int[], n: int) => out[0] * out[1] === n && out[0] > 1,
};
