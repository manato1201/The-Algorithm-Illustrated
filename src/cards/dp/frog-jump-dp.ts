import { $, Bars, Cells, INF, fill, range, type Card, type int } from "../kit.ts";

function frogJump(h: int[], k: int): int[] {
  const n = h.length, cost = fill(n, INF), from = fill(n, -1);
  cost[0] = 0;
  for (let i = 1; i < n; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      const c = cost[j] + Math.abs(h[i] - h[j]);
      if (c < cost[i]) {
        cost[i] = c;
        from[i] = j;
      }
    }
    $(`石 ${i} へは、石 ${from[i]} から跳ぶのが最も楽。疲れは ${cost[i]}。`, Bars("石の高さ", h, { p: i, c: range(i).filter((j) => j >= i - k), s: from[i] }), Cells("疲れの最小", cost.map((c) => (c === INF ? null : c)), { p: i, s: from[i] }));
  }
  const path: int[] = [];
  let v = n - 1;
  while (v >= 0) {
    path.push(v);
    v = from[v];
  }
  path.reverse();
  $(`来た元をたどると、${path.join(" → ")}。`, Bars("石の高さ", h, { d: path }), Cells("疲れの最小", cost, { d: path }));
  return path;
}

export const card: Card = {
  id: "frog-jump-dp",
  name: "カエルの石渡り",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(nk)",
  summary: "石の高さの差が疲れになるとき、k 個先まで跳べるカエルの疲れの最小を求める。",
  about: [
    "「どこから跳んできたか」を全部比べるだけの、素直な動的計画法。答えの値だけでなく「どこから来たか」を覚えておき、最後から逆にたどって道を取り出す、という復元の練習にもなる。",
  ],
  steps: [
    "最初の石の疲れを 0 にする",
    "石 i へは、i−1 から i−k までのどれかから跳ぶ",
    "疲れの合計が最も小さいものを選び、どこから来たかを覚える",
    "最後の石から逆にたどる",
  ],
  traits: [
    "計算量: 石 1 つに k 通りで O(nk)",
    "復元: 来た元を覚える配列を 1 本足すだけ",
    "見方を変えると: 石が点、跳ぶのが辺の、DAG の最短路",
  ],
  legend: { c: "候補の石", s: "選んだ元", d: "答えの道", p: "いまの石" },
  input: () => [[10, 30, 40, 20, 60, 35, 50], 3],
  main: frogJump,
  check: (out: int[], h: int[]) => (() => { const m = [0]; for (let i = 1; i < h.length; i++) m[i] = Math.min(...[1, 2, 3].filter((d) => i >= d).map((d) => m[i - d] + Math.abs(h[i] - h[i - d]))); return out.slice(1).reduce((s, v, i) => s + Math.abs(h[v] - h[out[i]]), 0) === m[h.length - 1]; })(),
};
