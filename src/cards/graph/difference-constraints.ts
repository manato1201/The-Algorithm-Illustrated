import { $, Cells, Graph, circleXY, fill, range, type Card, type int } from "../kit.ts";

function schedule(n: int, rules: int[][]): int[] {
  const x = fill(n, 0);
  const $see = (say: string, k: number, v: number) => $(say, Graph("約束の矢印(a → b の数は、b − a の上限)", n, rules, { c: v }, { c: k }, { dir: true, sub: x.map((q) => `${q}`), xy: circleXY(n) }), Cells("それぞれの値", x, { c: v }));
  $see("初めは全部 0 とする。約束を破っている所を探す。", -1, -1);
  let moved = true, round = 0;
  while (moved && round < n) {
    moved = false;
    round++;
    for (let k = 0; k < rules.length; k++) {
      const a = rules[k][0], b = rules[k][1], w = rules[k][2];
      if (x[a] + w >= x[b]) continue;
      x[b] = x[a] + w;
      moved = true;
      $see(`${b} − ${a} は ${w} 以下のはず。${b} の値を ${x[a]} + (${w}) = ${x[b]} に下げる。`, k, b);
    }
  }
  $("破っている約束がなくなった。この値が答え。", Graph("約束の矢印(a → b の数は、b − a の上限)", n, rules, { d: range(n) }, {}, { dir: true, sub: x.map((q) => `${q}`), xy: circleXY(n) }), Cells("それぞれの値", x, { d: range(n) }));
  return x;
}

export const card: Card = {
  id: "difference-constraints",
  name: "差分制約(牛ゲー)",
  category: "グラフ",
  sub: "最短路",
  cost: "O(変数 × 制約)",
  summary: "「B は A より 3 以内」のような差の約束を矢印に置きかえ、最短路を求めるだけで、全部を満たす値を出す。",
  about: [
    "予定の組み方では「準備は開始の 2 日以上前」のような、2 つの時刻の差だけの約束がたくさん出てくる。x_b − x_a ≤ w という式は、最短路の「b への道は、a への道 + w 以下」と全く同じ形をしている。だから、最短路の答えがそのまま約束を満たす値になる。",
  ],
  steps: [
    "x_b − x_a ≤ w を、a から b への重み w の矢印にする",
    "全部の点へ、長さ 0 で行ける出発点を加える",
    "ベルマン・フォードで最短路を求める",
    "負の輪があれば、約束どうしが矛盾している",
  ],
  traits: [
    "答えの性質: 出発点から見て、できるだけ大きい値になる",
    "呼び名: 日本の競技プログラミングでは「牛ゲー」とも呼ばれる",
  ],
  legend: { c: "いま使った約束", d: "決まった値" },
  input: () => [5, [[0, 1, 3], [1, 0, -1], [1, 2, 4], [2, 1, -2], [2, 3, -2], [3, 4, 5], [4, 0, -1]]],
  main: schedule,
  check: (out: int[], _n: int, rules: int[][]) => rules.every(([a, b, w]) => out[b] - out[a] <= w),
};
