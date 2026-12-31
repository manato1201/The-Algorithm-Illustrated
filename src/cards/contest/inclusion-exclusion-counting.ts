import { $, Table, fill, popcount, range, type Card, type int } from "../kit.ts";

function countAny(n: int, div: int[]): int {
  let out = 0;
  const $times = fill(n, 0);
  for (let s = 1; s < 1 << div.length; s++) {
    let lcm = 1;
    for (let i = 0; i < div.length; i++) {
      if (((s >> i) & 1) === 1) lcm *= div[i];
    }
    const c = Math.floor(n / lcm), odd = popcount(s) % 2 === 1;
    out += odd ? c : -c;
    for (let $v = lcm; $v <= n; $v += lcm) $times[$v - 1] += odd ? 1 : -1;
    $(`${div.filter((_, i) => (s >> i) & 1).join(" と ")} で割り切れる数は ${c} 個。条件が ${popcount(s)} つなので${odd ? "足す" : "引く"}。`, Table("1〜30(数字は、いままでに数えた回数)", range(5).map((r) => range(6).map((k) => $times[r * 6 + k])), { [odd ? "d" : "s"]: range(n).filter((k) => (k + 1) % lcm === 0).map((k) => [Math.floor(k / 6), k % 6]) }, range(5).map((r) => `${r * 6 + 1}〜`)), { 合計: out });
  }
  return out;
}

export const card: Card = {
  id: "inclusion-exclusion-counting",
  name: "包除原理",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(2ᵏ)",
  summary: "重なりを引きすぎたら足し、足しすぎたら引くことをくり返し、「どれかに当てはまる」数を正しく数える。",
  about: [
    "2 でも 3 でも 5 でも割り切れない数はいくつあるか。2 の倍数と 3 の倍数を別々に引くと、6 の倍数を 2 度引いてしまう。18 世紀のド・モアブルたちが使った考えで、選んだ条件の数が奇数なら足し、偶数なら引くと、どの数もちょうど 1 度だけ数えられる。",
  ],
  steps: [
    "条件の選び方(空でない)を、すべて調べる",
    "選んだ条件を全部満たす数を求める",
    "選んだ数が奇数なら足し、偶数なら引く",
  ],
  traits: [
    "計算量: 条件が k 個なら 2ᵏ 通り",
    "例: オイラーの φ 関数、撹乱順列の数",
  ],
  legend: { c: "いまの条件に合う数", d: "足した", s: "引いた" },
  input: () => [30, [2, 3, 5]],
  main: countAny,
  check: (out: int) => out === range(1, 31).filter((v) => v % 2 === 0 || v % 3 === 0 || v % 5 === 0).length,
};
