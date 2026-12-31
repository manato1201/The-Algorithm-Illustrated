import { $, Cells, fill, range, sortAsc, subsets, type Card, type int } from "../kit.ts";

function divisibleSubset(nums: int[]): int[] {
  sortAsc(nums);
  const n = nums.length, size = fill(n, 1), from = fill(n, -1);
  let end = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[i] % nums[j] === 0 && size[j] + 1 > size[i]) {
        size[i] = size[j] + 1;
        from[i] = j;
      }
    }
    if (size[i] > size[end]) end = i;
    $(`${nums[i]} を割り切るのは ${nums.slice(0, i).filter((x) => nums[i] % x === 0).join("・") || "なし"}。組の大きさは ${size[i]}。`, Cells("小さい順の数", nums, { p: i, c: range(i).filter((j) => nums[i] % nums[j] === 0), s: from[i] }), Cells("ここで終わる組の大きさ", size, { p: i, s: from[i] }));
  }
  const out: int[] = [];
  let v = end;
  while (v >= 0) {
    out.push(nums[v]);
    v = from[v];
  }
  out.reverse();
  $(`最も大きい組は ${out.join("・")}。`, Cells("小さい順の数", nums, { d: out.map((x) => nums.indexOf(x)) }));
  return out;
}

export const card: Card = {
  id: "largest-divisible-subset",
  name: "割り切れる組の最大",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "どの 2 つを取っても一方が他方を割り切る、最も大きい組を求める。",
  about: [
    "条件は全部の組についてだが、小さい順に並べると「直前の数を割り切るか」だけ見ればよい。割り切る関係は続けて成り立つから。すると、最長増加部分列とまったく同じ形になる。",
  ],
  steps: [
    "小さい順に並べる",
    "数 i を割り切る前の数の中で、組が最も大きいものにつなぐ",
    "最も大きい組の終わりから、逆にたどる",
  ],
  traits: [
    "計算量: 組ごとに見て O(n²)",
    "なぜ直前だけでよいか: a が b を、b が c を割り切れば、a は c を割り切る",
    "気づき: 「全部の組が条件を満たす」は、順番を決めると鎖になることがある",
  ],
  legend: { c: "割り切る数", p: "いまの数", s: "つなぐ相手", d: "答え" },
  input: () => [[12, 4, 3, 24, 8, 9, 2, 16]],
  main: divisibleSubset,
  check: (out: int[], nums: int[]) => out.every((x) => out.every((y) => x % y === 0 || y % x === 0)) && out.length === Math.max(...subsets(nums).filter((s) => s.every((x) => s.every((y) => x % y === 0 || y % x === 0))).map((s) => s.length)),
};
