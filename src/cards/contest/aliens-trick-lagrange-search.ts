import { $, Bars, Cells, range, subsets, type Card, type int } from "../kit.ts";

function pickExactly(data: int[], k: int): int {
  let lo = 0, hi = 128, out = 0;
  while (lo < hi) {
    const fee = Math.floor((lo + hi) / 2);
    // 料金を引いた得と、そのときの個数(同じ得なら多い方)
    let a = 0, an = 0, b = 0, bn = 0;
    const $w: number[][] = [[], []];
    for (const v of data) {
      const take = a + v - fee, tn = an + 1;
      const $t = [...$w[0], data.indexOf(v, ($w[0].at(-1) ?? -1) + 1)];
      const better = take > b || (take === b && tn > bn);
      a = b;
      an = bn;
      const $s = $w[1];
      $w[0] = $s;
      if (better) {
        b = take;
        bn = tn;
        $w[1] = $t;
      }
    }
    if (bn >= k) {
      lo = fee + 1;
      out = b + fee * k;
    } else hi = fee;
    $(`料金 ${fee} なら、${bn} 個選ぶのが最もよい。${bn >= k ? "まだ k 個以上なので、料金を上げてみる。" : "少なすぎるので、料金を下げる。"}`, Bars("数の列", data, { [bn === k ? "d" : "c"]: $w[1] }), Cells("試した料金", [fee], { p: 0 }), { 選んだ数: bn, "k 個のときの合計": out });
  }
  return out;
}

export const card: Card = {
  id: "aliens-trick-lagrange-search",
  name: "ラグランジュ緩和の二分探索(エイリアン DP)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n log V)",
  summary: "「ちょうど k 個選ぶ」を「1 個ごとに罰金 λ を払う」に変え、罰金を二分探索して k 個に合わせる。",
  about: [
    "「ちょうど k 個」という条件は、動的計画法の表を k 倍に大きくする。1 個選ぶたびに料金を取ることにすれば、個数を覚えなくてよい。料金を上げれば選ぶ数は減るので、ちょうど k 個になる料金を二分探索できる。2016 年の国際大会の「エイリアン」の問題で広まった。",
  ],
  steps: [
    "料金 λ を決めて、個数を気にせず最もよい選び方を求める",
    "選んだ個数が k より多ければ料金を上げ、少なければ下げる",
    "最後に、払った料金 λ × k を戻す",
  ],
  traits: [
    "条件: k を増やしたときの得が、だんだん減っていくこと",
    "計算量: 二分探索の回数 × O(n)",
  ],
  legend: { c: "選んだ区間", p: "試した料金", d: "ちょうど k 個" },
  model: "となり合わない数を、ちょうど k 個選んで合計を最大にする問題です。",
  input: () => [[25, 49, 36, 12, 48, 37, 23, 59], 3],
  main: pickExactly,
  check: (out: int, data: int[]) => out === Math.max(...subsets(range(8)).filter((s) => s.length === 3 && s.every((v, i) => !i || v - s[i - 1] > 1)).map((s) => s.reduce((q, i) => q + data[i], 0))),
};
