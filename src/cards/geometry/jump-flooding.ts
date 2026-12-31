import { $, INF, Table, copy2, grid, type Card, type int } from "../kit.ts";

function jumpFlood(n: int, seeds: int[][]): int[][] {
  let own = grid(n, n, -1);
  for (let i = 0; i < seeds.length; i++) own[seeds[i][0]][seeds[i][1]] = i;
  const $see = (o: number[][]) => Table("いちばん近い種の番号", own.map((r) => r.map((v) => (v < 0 ? null : v))), { c: seeds, s: own.flatMap((r, y) => r.map((v, x) => [v !== o[y][x] ? y : -1, x])) });
  $("種のマスだけに番号がある。", $see(own));
  for (let step = Math.floor(n / 2); step > 0; step = Math.floor(step / 2)) {
    const next = copy2(own);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let best = INF;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const v = y + dy * step, u = x + dx * step;
            if (v < 0 || v >= n || u < 0 || u >= n || own[v][u] < 0) continue;
            const k = own[v][u];
            const d = (seeds[k][0] - y) * (seeds[k][0] - y) + (seeds[k][1] - x) * (seeds[k][1] - x);
            if (d < best) {
              best = d;
              next[y][x] = k;
            }
          }
        }
      }
    }
    const $old = own;
    own = next;
    $(`歩幅 ${step}: 8 方向の ${step} つ先から、種の番号をもらった。`, $see($old), { 歩幅: step });
  }
  $("どのマスも、いちばん近い種の番号になった。", $see(own));
  return own;
}

export const card: Card = {
  id: "jump-flooding",
  name: "ジャンプフラッディング法",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n² log n)",
  summary: "大きな歩幅から順に「いちばん近い種」を伝え合い、ボロノイ図を一気に塗る。",
  about: [
    "マスごとに全部の種との距離を比べると、種が多いほど遅い。歩幅を半分ずつにしながら、周り 8 つのマスから種の情報をもらえば、log n 回で全体に行き渡る。GPU が得意な動きなので、画面の縁取りや距離の場を作るのに使われる(2006 年)。",
  ],
  steps: [
    "種のマスに、自分の番号を書く",
    "歩幅を「幅の半分」から始め、各マスが 8 方向の相手の種を調べて、近い方を取る",
    "歩幅を半分にして、1 になるまで続ける",
  ],
  traits: [
    "計算量: マスの数 × log(幅)。種の数に関係しない",
    "正確さ: ごくまれに間違えるマスがある",
  ],
  legend: { c: "種", s: "この回に変わったマス" },
  input: () => [8, [[1, 1], [6, 2], [2, 6], [7, 7]]],
  main: jumpFlood,
  check: (out: int[][], _n: int, seeds: int[][]) => out.flatMap((r, y) => r.map((v, x) => { const d = seeds.map(([a, b]) => (a - y) ** 2 + (b - x) ** 2); return d[v] === Math.min(...d) ? 0 : 1; })).reduce((a: number, b) => a + b, 0) === 0,
};
