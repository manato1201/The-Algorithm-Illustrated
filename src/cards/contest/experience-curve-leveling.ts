import { $, Bars, range, type Card, type int } from "../kit.ts";

function levelOf(base: int, rate: int, top: int, exp: int): int {
  const total = [0];
  let need = base;
  for (let i = 1; i < top; i++) {
    total.push(total[i - 1] + need);
    if (i % 3 === 0) $(`レベル ${i} から ${i + 1} には ${need} 必要。合計は ${total[i]}。`, Bars("そのレベルになるのに必要な合計", total, { c: i }));
    need = Math.floor((need * rate) / 100);
  }
  let lo = 0, hi = top;
  while (hi - lo > 1) {
    const m = Math.floor((lo + hi) / 2);
    const ok = total[m] <= exp;
    $(`経験値 ${exp}。レベル ${m + 1} には ${total[m]} 必要なので、${ok ? "届いている。右半分へ。" : "まだ足りない。左半分へ。"}`, Bars("そのレベルになるのに必要な合計", total, { c: m, p: range(lo, hi).filter((k) => k !== m) }));
    if (ok) lo = m;
    else hi = m;
  }
  $(`いまのレベルは ${lo + 1}。`, Bars("そのレベルになるのに必要な合計", total, { d: lo }), { 次のレベルまで: lo + 1 < top ? total[lo + 1] - exp : 0 });
  return lo + 1;
}

export const card: Card = {
  id: "experience-curve-leveling",
  name: "経験値カーブの設計",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "O(レベルの数)",
  summary: "次のレベルまでの必要な量を式で決め、合計の表を作っておいて、経験値からレベルを二分探索で求める。",
  about: [
    "レベルを上げるのに必要な量がずっと同じだと、強くなるほど一瞬で上がってしまう。必要な量を「前の何倍か」で増やすと、1 つ上がるのにかかる時間をそろえられる。式を 1 つ変えるだけで、遊ぶ時間の長さを調整できるのが、表を手で書くより便利なところ。",
  ],
  steps: [
    "n → n+1 に必要な量を、基本 × 倍率ⁿ で決める",
    "合計を前もって足しておく",
    "経験値から、合計の表を二分探索してレベルを出す",
  ],
  traits: [
    "倍率の目安: 1.1〜1.5。大きいほど後半が長くなる",
    "注意: 敵からもらえる量も、同じくらいの割合で増やす",
  ],
  legend: { c: "いま調べた所", p: "残っている範囲", d: "いまのレベル" },
  input: () => [20, 130, 10, 600],
  main: levelOf,
  check: (out: int) => out === (() => { let t = 0, l = 1, n = 20; while (l < 10) { t += n; if (t > 600) break; l++; n = Math.floor(n * 1.3); } return l; })(),
};
