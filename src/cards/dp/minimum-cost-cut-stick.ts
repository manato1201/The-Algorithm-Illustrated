import { $, INF, Lanes, Table, grid, perms, range, sortAsc, type Card, type int } from "../kit.ts";

function cutStick(length: int, cuts: int[]): int {
  const p: int[] = [...cuts];
  p.push(0);
  p.push(length);
  sortAsc(p);
  const n = p.length, cost = grid(n, n, 0);
  for (let len = 2; len < n; len++) {
    for (let i = 0; i < n - len; i++) {
      const j = i + len;
      cost[i][j] = INF;
      let at = i;
      for (let k = i + 1; k < j; k++) {
        const c = cost[i][k] + cost[k][j] + p[j] - p[i];
        if (c < cost[i][j]) {
          cost[i][j] = c;
          at = k;
        }
      }
      $(`${p[i]}〜${p[j]} の棒は、最初に ${p[at]} で切ると最小の ${cost[i][j]}。`, Lanes("棒", [["切る場所", range(n - 1).map((k) => [p[k], p[k + 1], "", k >= i && k < j ? "c" : "i"])], ["最初の 1 回", [[p[i], p[at], "左", "s"], [p[at], p[j], "右", "p"]]]]), Table("費用の最小", cost.map((r, y) => r.map((x, z) => (z <= y || z - y > len || (z - y === len && y > i) ? null : x))), { s: [[i, j]], c: [[i, at], [at, j]] }, p, p));
    }
  }
  return cost[0][n - 1];
}

export const card: Card = {
  id: "minimum-cost-cut-stick",
  name: "棒の切り分け",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(切る場所の数³)",
  summary: "決まった場所で棒を切るとき、切る順番を選んで費用の合計を最小にする。",
  about: [
    "切る費用は、そのときの棒の長さ。先に真ん中を切るほどよさそうだが、場所が偏っているとそうとも限らない。「最初にどこを切るか」で左右に分かれるので、区間の動的計画法になる。後ろから見れば、山の合併と同じ。",
  ],
  steps: [
    "切る場所の両端に、棒の両端を加えて並べる",
    "区間 (i, j) を最初に切る場所 k を全部試す",
    "費用は 区間の長さ + 左の答え + 右の答え",
  ],
  traits: [
    "計算量: 切る場所が m 個なら O(m³)",
    "棒の長さには関係しない: 場所の数だけで決まる",
    "同じ形: 石の山の合併を逆向きに見たもの",
  ],
  legend: { c: "いまの区間", s: "最初に切る場所" },
  input: () => [10, [2, 4, 5, 8]],
  main: cutStick,
  check: (out: int, length: int, cuts: int[]) => out === Math.min(...perms(cuts).map((p) => { const at = [0, length]; return p.reduce((s, c) => { const l = Math.max(...at.filter((x) => x < c)), r = Math.min(...at.filter((x) => x > c)); at.push(c); return s + r - l; }, 0); })),
};
