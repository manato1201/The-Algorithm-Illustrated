import { $, Table, grid, str, type Card, type int } from "../kit.ts";

const DR: int[] = [0, 1, 0, -1], DC: int[] = [1, 0, -1, 0];
function nearestStation(g: str[]): int[][] {
  const rows = g.length, cols = g[0].length, dist = grid(rows, cols, -1);
  let wave: int[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 'S') {
        dist[r][c] = 0;
        wave.push([r, c]);
      }
    }
  }
  const $src = wave, $see = () => dist.map((v, r) => v.map((d, c) => (g[r][c] === "#" ? "壁" : d < 0 ? null : d)));
  $(`始点 ${wave.length} か所を、同時に距離 0 で始める。`, Table("いちばん近い始点までの歩数", $see(), { p: wave }));
  while (wave.length > 0) {
    const next: int[][] = [];
    for (const [r, c] of wave) {
      for (let k = 0; k < 4; k++) {
        const y = r + DR[k], x = c + DC[k];
        if (y < 0 || y >= rows || x < 0 || x >= cols) continue;
        if (g[y][x] === '#' || dist[y][x] >= 0) continue;
        dist[y][x] = dist[r][c] + 1;
        next.push([y, x]);
      }
    }
    wave = next;
    $(wave.length ? `すべての波が 1 歩広がり、${wave.length} マスに届いた。` : "もう広がる所がない。", Table("いちばん近い始点までの歩数", $see(), { d: dist.flatMap((v, r) => v.map((d, c) => [r, c, d])).filter((q) => q[2] >= 0), p: $src, s: wave }));
  }
  return dist;
}

export const card: Card = {
  id: "multi-source-bfs",
  name: "多点スタートの幅優先探索",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(マスの数)",
  summary: "複数の始点を最初から全部キューに入れ、いちばん近い始点までの距離を一度に求める。",
  about: [
    "「どのマスからも、いちばん近い駅までの歩数を知りたい」。駅ごとに探索すると、駅の数だけ時間がかかる。全部の駅を距離 0 として同時に広げれば、1 回の探索で済む。見えない 1 つの出発点から、全部の駅へ距離 0 の道があると思えばよい。",
  ],
  steps: [
    "始点をすべて距離 0 にして、キューに入れる",
    "ふつうの幅優先探索で広げる",
    "先に届いた波の距離が、そのまま最短になる",
  ],
  traits: [
    "計算量: 始点がいくつあっても O(マスの数)",
    "応用: 火の広がり、感染の広がり、最寄りの施設の地図",
    "関係: どの始点から来たかも覚えると、離散的なボロノイ図になる",
  ],
  legend: { s: "いま届いたマス", d: "届いたマス", p: "始点" },
  input: () => [["S..#...", "...#..S", ".#.....", ".#..#..", "....#.S"]],
  main: nearestStation,
  check: (out: int[][], g: str[]) => out.every((r, i) => r.every((v, j) => v < 0 ? g[i][j] === "#" : v === 0 ? g[i][j] === "S" : [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => out[i + a]?.[j + b] === v - 1))),
};
