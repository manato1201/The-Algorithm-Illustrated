import { $, Bars, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function firstReach(rain: int[], goals: int[]): int[] {
  const q = goals.length, lo = fill(q, 1), hi = fill(q, rain.length);
  $("それぞれの目標に、何回目で届くかを求める。", Bars("降る量", rain), Table("範囲", [goals, lo, hi], undefined, ["目標", "下", "上"]));
  let active = true;
  while (active) {
    active = false;
    let total = 0;
    const $c: int[][] = [], $m: int[] = [];
    // 降る量を 1 回だけ通して、全員の真ん中を判定する
    const mid = range(q);
    for (let k = 0; k < q; k++) mid[k] = Math.floor((lo[k] + hi[k]) / 2);
    for (let day = 1; day <= rain.length; day++) {
      total += rain[day - 1];
      for (let k = 0; k < q; k++) {
        if (lo[k] < hi[k] && mid[k] === day) {
          active = true;
          $c.push([1, k], [2, k]);
          $m.push(day - 1);
          if (total >= goals[k]) hi[k] = day;
          else lo[k] = day + 1;
        }
      }
    }
    $($m.length ? `1 回通して、${$m.length} 件の範囲を半分にした。` : "全員の範囲が 1 点になった。", Bars("降る量", rain, { c: $m }), Table("範囲", [goals, lo, hi], $m.length ? { c: $c } : { d: goals.map((_, k) => [1, k]) }, ["目標", "下", "上"]));
  }
  return lo;
}

export const card: Card = {
  id: "parallel-binary-search",
  name: "並列二分探索",
  category: "探索",
  sub: "配列探索",
  cost: "O((n + q) log n)",
  summary: "多くの問い合わせの二分探索を、段をそろえて一度に進める。",
  about: [
    "「何回目の更新で条件を満たすか」を問い合わせごとに二分探索すると、更新のやり直しが問い合わせの数だけかかる。真ん中が同じ段の問い合わせをまとめれば、更新を 1 回通すだけで、全員の範囲が半分になる。",
  ],
  steps: [
    "問い合わせごとに、答えの範囲(何回目か)を持つ",
    "それぞれの真ん中を集め、更新を最初から 1 回通す",
    "通りかかった真ん中で判定し、範囲を半分にする",
    "全員の範囲が 1 点になるまで繰り返す",
  ],
  traits: [
    "計算量: 更新を通すのが log n 回だけ",
    "使いどころ: 「隕石が降って、各国が目標に届くのは何回目か」のような問題",
    "別の呼び名: 整体二分(全体二分探索)",
  ],
  input: () => [[2, 1, 3, 2, 4, 1, 2], [3, 8, 15, 12]],
  main: firstReach,
  check: (out: int[], rain: int[], goals: int[]) => eq(out, goals.map((g) => { let s = 0, i = 0; while (s < g) s += rain[i++]; return i; })),
};
