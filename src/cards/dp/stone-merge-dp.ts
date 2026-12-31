import { $, Bars, INF, Table, grid, range, type Card, type int } from "../kit.ts";

function mergeStones(a: int[]): int {
  const n = a.length, cost = grid(n, n, 0), prefix: int[] = [0];
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x);
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1, total = prefix[j + 1] - prefix[i];
      let best = INF, cut = i;
      for (let k = i; k < j; k++) {
        const c = cost[i][k] + cost[k + 1][j] + total;
        if (c < best) {
          best = c;
          cut = k;
        }
      }
      cost[i][j] = best;
      $(`山 ${i}〜${j} は、${cut} と ${cut + 1} の間で分かれるのが最小。${cost[i][cut]} + ${cost[cut + 1][j]} + ${total} = ${best}。`, Bars("石の数", a, { c: range(n).filter((k) => k >= i && k <= cut), p: range(n).filter((k) => k > cut && k <= j) }), Table("区間の費用の最小", cost.map((r, y) => r.map((x, z) => (z < y || z - y >= len || (z - y === len - 1 && y > i) ? null : x))), { s: [[i, j]], p: [[i, cut], [cut + 1, j]] }, range(n), range(n)));
    }
  }
  return cost[0][n - 1];
}

export const card: Card = {
  id: "stone-merge-dp",
  name: "石の山の合併",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n³)",
  summary: "隣り合う山だけを合わせられるとき、全部を 1 つにする費用の最小を求める。",
  about: [
    "合わせる費用は、2 つの山の石の数の和。隣でなくてもよければ、小さい順に合わせるハフマンの方法で済む。隣だけだと欲張りでは決まらず、「最後にどこで分かれていたか」を全部比べることになる。",
  ],
  steps: [
    "区間 [i, j] の答えを、短い区間から順に求める",
    "最後の合併で分かれる場所 k を全部試す",
    "左の答え + 右の答え + 区間の合計、の最小を取る",
  ],
  traits: [
    "計算量: O(n³)。クヌースの工夫で O(n²) に減らせる",
    "区間の合計: 累積和で O(1)",
    "仲間: 行列の掛け算の順番、最適な二分探索木",
  ],
  legend: { s: "求めたマス", p: "使った左と右", c: "いまの区間" },
  input: () => [[4, 1, 3, 2, 5]],
  main: mergeStones,
  check: (out: int, a: int[]) => out === (() => { const f = (a: number[]): number => (a.length === 1 ? 0 : Math.min(...a.slice(1).map((_, i) => a[i] + a[i + 1] + f([...a.slice(0, i), a[i] + a[i + 1], ...a.slice(i + 2)])))); return f(a); })(),
};
