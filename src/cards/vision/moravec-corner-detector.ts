import { $, Heat, INF, Table, grid, range, type Card, type int } from "../kit.ts";

function moravec(img: int[][]): int[][] {
  const n = img.length, out = grid(n, n, 0), dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let y = 2; y < n - 2; y++) {
    for (let x = 2; x < n - 2; x++) {
      let low = INF;
      const $v: int[] = [];
      for (const d of dirs) {
        let s = 0;
        for (let j = -1; j <= 1; j++) {
          for (let i = -1; i <= 1; i++) {
            const t = img[y + j + d[0]][x + i + d[1]] - img[y + j][x + i];
            s += t * t;
          }
        }
        $v.push(s);
        low = Math.min(low, s);
      }
      out[y][x] = low;
      $(low ? `(${y}, ${x}) は、どの向きにずらしても変わる。角らしい。` : `(${y}, ${x}) は、ずらしても変わらない向きがある。`, Heat("画像", img, { [low ? "d" : "c"]: range(9).map((k) => [y - 1 + Math.floor(k / 3), x - 1 + (k % 3)]) }, 0, 8), Table("ずらしたときの差", [$v], { c: [[0, $v.indexOf(low)]] }, ["差"], ["右", "下", "右下", "左下"]), Table("角らしさ(4 つの最小)", out, { c: [[y, x]] }));
    }
  }
  return out;
}

export const card: Card = {
  id: "moravec-corner-detector",
  name: "モラベックのコーナー検出",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数 × 窓の大きさ)",
  summary: "小さな窓を上下左右にずらし、どの向きにずらしても見え方が変わる所を角とみなす。",
  about: [
    "1980 年、モラベックはカメラで動く車のロボットを作っていて、「前の画像と同じ場所」を見つけられる目印が必要になった。平らな所や辺の途中では、ずらしても見え方が変わらない。どの向きでも変わる所だけが、確かな目印になる。",
  ],
  steps: [
    "点のまわりの小さな窓を、4 つの向きに 1 画素ずらす",
    "ずらす前との差の 2 乗を合計する",
    "4 つのうち最も小さい値が大きければ、角",
  ],
  traits: [
    "発展: 向きをなめらかに扱うようにしたのがハリスの方法",
    "弱点: 斜めの辺にも反応してしまう",
  ],
  legend: { c: "調べている点", d: "角とみなした点" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 5, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5, 5]]],
  main: moravec,
  check: (out: int[][]) => out[2][2] > 0 && out[4][4] === 0 && out[2][5] === 0 && out[5][2] === 0,
};
