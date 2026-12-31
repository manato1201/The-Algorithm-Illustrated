import { $, Table, type Card, type int } from "../kit.ts";

function jacobiSymbol(a: int, n: int): int {
  let x = a % n, m = n, sign = 1;
  const $r = [[x, m, sign]];
  $(`(${x} / ${m}) から始める。`, Table("計算の跡", $r, undefined, undefined, ["上", "下", "符号"]));
  while (x !== 0) {
    let twos = 0;
    while (x % 2 === 0) {
      x = Math.floor(x / 2);
      twos++;
      if (m % 8 === 3 || m % 8 === 5) sign = -sign;
    }
    if (twos > 0) {
      $r.push([x, m, sign]);
      $(`上から 2 を ${twos} 回取り出した。下を 8 で割った余りは ${m % 8}。`, Table("計算の跡", $r, { c: [[$r.length - 1, 0]], s: $r.at(-2)![2] !== sign ? [[$r.length - 1, 2]] : [] }, undefined, ["上", "下", "符号"]));
    }
    [x, m] = [m, x];
    const turn = x % 4 === 3 && m % 4 === 3;
    if (turn) sign = -sign;
    x %= m;
    $r.push([x, m, sign]);
    $(`上下を入れ替え、上を下で割った余りにした。${turn ? "両方が 4 で割って 3 余るので、符号が変わる" : ""}`, Table("計算の跡", $r, { c: [[$r.length - 1, 0], [$r.length - 1, 1]], s: turn ? [[$r.length - 1, 2]] : [] }, undefined, ["上", "下", "符号"]));
  }
  return m === 1 ? sign : 0;
}

export const card: Card = {
  id: "jacobi-symbol",
  name: "ヤコビ記号",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(log n)",
  summary: "素因数分解をせずに、ルジャンドル記号を奇数全体へ広げた値を計算する。",
  about: [
    "ルジャンドル記号の計算には「法が素数」という条件がいる。ガウスの相互法則を使うと、上下をひっくり返しながら互除法と同じ速さで計算でき、しかも分母を素因数に分ける必要がない。",
  ],
  steps: [
    "上の数から 2 を取り出す。分母を 8 で割った余りが 3 か 5 なら符号を反転する",
    "上下を入れ替える。両方が 4 で割って 3 余るなら符号を反転する",
    "上を下で割った余りに置きかえ、上が 0 になるまで続ける",
  ],
  traits: [
    "計算量: ユークリッドの互除法と同じ",
    "注意: 1 でも平方剰余とは限らない(分母が合成数のとき)。−1 なら必ず非剰余",
    "使いどころ: ソロベイ・シュトラッセン判定法、リュカ擬素数判定",
  ],
  legend: { c: "いまの段", s: "符号が変わった" },
  input: () => [1001, 9907],
  main: jacobiSymbol,
  check: (out: int) => out === -1,
};
