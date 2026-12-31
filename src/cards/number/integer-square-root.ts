import { $, Cells, type Card, type int } from "../kit.ts";

function isqrt(n: int): int {
  let x = n;
  const $x = [x];
  $(`√${n} より大きい ${x} から始める。`, Cells("x の動き", $x, { c: 0 }));
  while (true) {
    const next = Math.floor((x + Math.floor(n / x)) / 2);
    if (next >= x) break;
    x = next;
    $x.push(x);
    $(`x と n ÷ x の平均は ${x}。2 乗すると ${x * x}。`, Cells("x の動き", $x, { c: $x.length - 1 }), { "x の 2 乗": x * x });
  }
  $(`もう減らないので、答えは ${x}。`, Cells("x の動き", $x, { d: $x.length - 1 }));
  return x;
}

export const card: Card = {
  id: "integer-square-root",
  name: "整数の平方根",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(log n)",
  summary: "ニュートン法を整数だけで行い、√n の切り捨てを求める。",
  about: [
    "小数の平方根を切り捨てると、大きな数では丸めの誤差で 1 ずれることがある。整数の割り算だけのニュートン法なら、正確な答えに上から近づき、減らなくなったところが必ず答えになる。",
  ],
  steps: [
    "答えより大きい値から始める",
    "x を (x + n/x) / 2 に置きかえる(割り算は切り捨て)",
    "減らなくなったら、いまの x が答え",
  ],
  traits: [
    "計算量: 近づくほど正しい桁が倍に増える",
    "止まり方: 上から近づくので、増えに転じたら終わり",
    "別の方法: 二分探索、2 進数の桁ごとに決める方法",
  ],
  legend: { c: "いまの値", d: "答え" },
  input: () => [2026],
  main: isqrt,
  check: (out: int, n: int) => out * out <= n && (out + 1) * (out + 1) > n,
};
