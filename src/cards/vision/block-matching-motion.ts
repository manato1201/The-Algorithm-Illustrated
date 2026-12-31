import { $, Heat, INF, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function blockMatch(before: int[][], block: int[][], at: int[]): int[] {
  const n = before.length;
  let best: int[] = [0, 0], low = INF;
  const $map = grid(5, 5, null as number | null);
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const y = at[0] + dy, x = at[1] + dx;
      if (y < 0 || x < 0 || y + 2 > n || x + 2 > n) continue;
      let sad = 0;
      for (let k = 0; k < 4; k++) {
        const j = Math.floor(k / 2), i = k % 2;
        sad += Math.abs(before[y + j][x + i] - block[j][i]);
      }
      $map[dy + 2][dx + 2] = sad;
      if (sad < low) {
        low = sad;
        best = [dy, dx];
      }
      if ((dy + dx) % 2 === 0) $(`下に ${dy}、右に ${dx} ずらした場所。差の合計は ${sad}。`, Heat("前の画像", before, { c: range(4).map((k) => [y + Math.floor(k / 2), x + (k % 2)]) }, 0, 10), Heat("探したい四角", block, undefined, 0, 10), Table("ずれごとの差の合計", $map, { c: [[dy + 2, dx + 2]] }));
    }
  }
  $(`差が最も小さいのは、上に ${-best[0]}、右に ${best[1]}。ここから動いてきた。`, Heat("前の画像", before, { d: range(4).map((k) => [at[0] + best[0] + Math.floor(k / 2), at[1] + best[1] + (k % 2)]) }, 0, 10), Table("ずれごとの差の合計", $map, { d: [[best[0] + 2, best[1] + 2]] }), { 残る差: low });
  return best;
}

export const card: Card = {
  id: "block-matching-motion",
  name: "ブロックマッチング",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(探す範囲 × ブロックの大きさ)",
  summary: "前の画像の小さな四角が、次の画像のどこへ動いたかを探す。動画の圧縮の中心。",
  about: [
    "動画では、となり合う 2 枚はほとんど同じで、少し動いただけの所が多い。「この四角は、前の画像の右に 2 つ動いたもの」と書ければ、絵を送らなくて済む。1980 年代からの動画の圧縮は、すべてこの動き探しを使っている。",
  ],
  steps: [
    "いまの画像を、小さな四角に分ける",
    "前の画像で、少しずつずらした場所と見比べる",
    "差の合計(SAD)が最も小さいずれを、動きとして記録する",
  ],
  traits: [
    "計算量: ずらす範囲の広さに比例。圧縮でいちばん重い処理",
    "速くする: 粗く探してから、近くを細かく探す",
  ],
  legend: { c: "比べている場所", p: "探したい四角", d: "いちばん合った場所" },
  input: () => [[[1, 1, 1, 1, 1, 1], [1, 1, 1, 7, 8, 1], [1, 1, 1, 9, 6, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]], [[7, 8], [9, 5]], [2, 2]],
  main: blockMatch,
  check: (out: int[]) => eq(out, [-1, 1]),
};
