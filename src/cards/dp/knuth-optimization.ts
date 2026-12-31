import { $, Bars, INF, Table, grid, range, type Card, type int } from "../kit.ts";

function knuth(a: int[]): int[] {
  const n = a.length, cost = grid(n, n, 0), cut = grid(n, n, 0), prefix: int[] = [0];
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x);
  for (let i = 0; i < n; i++) cut[i][i] = i;
  let tried = 0;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1, from = cut[i][j - 1], to = Math.min(j - 1, cut[i + 1][j]);
      cost[i][j] = INF;
      for (let k = from; k <= to; k++) {
        tried++;
        const c = cost[i][k] + cost[k + 1][j] + prefix[j + 1] - prefix[i];
        if (c < cost[i][j]) {
          cost[i][j] = c;
          cut[i][j] = k;
        }
      }
      $(`区間 ${i}〜${j} の分け目は ${from}〜${to} だけを調べ、${cut[i][j]} に決まった。`, Bars("石の数", a, { c: range(n).filter((k) => k >= from && k <= to) }), Table("最良の分け目", cut.map((r, y) => r.map((x, z) => (z < y || z - y >= len || (z - y === len - 1 && y > i) ? null : x))), { s: [[i, j]], p: [[i, j - 1], [i + 1, j]] }, range(n), range(n)), { 調べた回数: tried });
    }
  }
  return [cost[0][n - 1], tried];
}

export const card: Card = {
  id: "knuth-optimization",
  name: "クヌースの最適化",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n²)",
  summary: "区間の最良の分け目が、隣の区間の分け目にはさまれることを使い、探す範囲を狭める。",
  about: [
    "区間の動的計画法は、分け目を全部試すと O(n³)。費用がある性質(四角不等式)を満たすと、区間を伸ばしたとき最良の分け目は逆戻りしない。左隣と下隣の分け目の間だけを見れば、合計で O(n²) になる。1971 年に最適な二分探索木のために見つけられた。",
  ],
  steps: [
    "短い区間から順に、答えと「最良の分け目」を両方覚える",
    "区間 [i, j] の分け目は、[i, j−1] と [i+1, j] の分け目の間だけを探す",
    "最小の値と、その分け目を書きこむ",
  ],
  traits: [
    "なぜ減るか: 同じ長さの区間で、探す範囲の合計が n ほどになる",
    "条件: 区間が長いほど費用が大きく、四角不等式を満たすこと",
    "使える例: 石の山の合併、最適な二分探索木",
  ],
  legend: { c: "調べた分け目", s: "求めたマス", p: "範囲を決めた分け目" },
  input: () => [[4, 1, 3, 2, 5, 2]],
  main: knuth,
  check: (out: int[], a: int[]) => out[0] === (() => { const f = (a: number[]): number => (a.length === 1 ? 0 : Math.min(...a.slice(1).map((_, i) => a[i] + a[i + 1] + f([...a.slice(0, i), a[i] + a[i + 1], ...a.slice(i + 2)])))); return f(a); })() && out[1] < 35,
};
