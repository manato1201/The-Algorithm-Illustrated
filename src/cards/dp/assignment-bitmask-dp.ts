import { $, Graph, INF, f, fill, layerXY, perms, popcount, range, type Card, type int } from "../kit.ts";

function assignJobs(cost: int[][]): int {
  const n = cost.length, best = fill(1 << n, INF);
  best[0] = 0;
  const $names = range(1 << n).map((m) => m.toString(2).padStart(n, "0")), $xy = layerXY(range(n + 1).map((k) => range(1 << n).filter((m) => popcount(m) === k)), true), $e = range(1 << n).flatMap((m) => range(n).filter((j) => !((m >> j) & 1)).map((j) => [m, m | (1 << j), cost[popcount(m)][j]]));
  for (let mask = 0; mask < (1 << n) - 1; mask++) {
    const person = popcount(mask);
    const $hit: int[] = [];
    for (let j = 0; j < n; j++) {
      if (((mask >> j) & 1) === 1) continue;
      const next = mask | (1 << j);
      if (best[mask] + cost[person][j] < best[next]) {
        best[next] = best[mask] + cost[person][j];
        $hit.push(next);
      }
    }
    $(`仕事の集まり ${$names[mask]} まで決めた最小は ${best[mask]}。次は ${person} 番の人。`, Graph("状態(埋まった仕事のビット)", 1 << n, $e, { c: mask, s: $hit }, { c: $e.map((q, i) => (q[0] === mask ? i : -1)) }, { dir: true, names: $names, xy: $xy, sub: best.map((b) => f(b)) }));
  }
  $(`全部埋まった状態の最小 ${best[(1 << n) - 1]} が答え。`, Graph("状態(埋まった仕事のビット)", 1 << n, $e, { d: (1 << n) - 1 }, undefined, { dir: true, names: $names, xy: $xy, sub: best.map((b) => f(b)) }));
  return best[(1 << n) - 1];
}

export const card: Card = {
  id: "assignment-bitmask-dp",
  name: "割り当てのビット DP",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n × 2ⁿ)",
  summary: "誰がどの仕事をするかを、「もう埋まった仕事の集まり」を状態にして解く。",
  about: [
    "n 人の割り当ては n! 通り。しかし「先頭の k 人まで決めた」とき、これからに影響するのは、どの仕事が埋まったかだけで、誰がどれを取ったかは関係ない。集まりを 1 つの整数のビットで表すと、2ⁿ 個の状態で済む。",
  ],
  steps: [
    "状態は、埋まった仕事の集まり(ビット)",
    "立っているビットの数が、次に決める人の番号になる",
    "空いている仕事を 1 つ選び、費用を足して次の状態へ",
  ],
  traits: [
    "計算量: 12 人なら 4.8 億通りが、約 5 万の計算になる",
    "コツ: 人の番号はビットの数で分かるので、状態に入れなくてよい",
    "もっと大きいとき: ハンガリアン法なら O(n³)",
  ],
  legend: { c: "いまの状態", s: "更新した状態", d: "最小の費用の道" },
  input: () => [[[9, 2, 7], [6, 4, 3], [5, 8, 1]]],
  main: assignJobs,
  check: (out: int, cost: int[][]) => out === Math.min(...perms(range(3)).map((p) => p.reduce((s, j, i) => s + cost[i][j], 0))),
};
