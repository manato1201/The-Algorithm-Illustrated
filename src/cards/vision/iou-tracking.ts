import { $, Plane, eq, f, fill, range, type Card, type int, type float } from "../kit.ts";

function iou(a: int[], b: int[]): float {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  if (w <= 0 || h <= 0) return 0;
  const both = w * h, all = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - both;
  return both / all;
}
function track(frames: int[][][]): int[][] {
  const first = range(frames[0].length), out: int[][] = [first];
  let next = frames[0].length;
  const $b = (r: number[]) => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], $t = (rs: number[][], id: number[]) => rs.flatMap((r, i) => (id[i] >= 0 ? [[(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, `#${id[i]}`]] : [])) as [number, number, string][];
  $("最初の枠に、順に番号を付ける。", Plane("映像の中の枠", { box: [0, 0, 13, 10], poly: { d: frames[0].map($b) }, text: $t(frames[0], out[0]) }));
  for (let t = 1; t < frames.length; t++) {
    const old = frames[t - 1], now = frames[t], id = fill(now.length, -1), used = fill(old.length, false);
    while (true) {
      let bi = -1, bj = -1, high = 0.1;
      for (let i = 0; i < old.length; i++) {
        for (let j = 0; j < now.length; j++) {
          if (used[i] || id[j] >= 0) continue;
          const v = iou(old[i], now[j]);
          if (v > high) {
            high = v;
            bi = i;
            bj = j;
          }
        }
      }
      if (bi < 0) break;
      used[bi] = true;
      id[bj] = out[t - 1][bi];
      $(`${t} 枚目。IoU が ${f(high)} で最も重なる組を、同じ #${id[bj]} とみなす。`, Plane("映像の中の枠", { box: [0, 0, 13, 10], poly: { p: [$b(old[bi])], i: now.filter((_, j) => id[j] < 0).map($b), d: now.filter((_, j) => id[j] >= 0 && j !== bj).map($b), c: [$b(now[bj])] }, text: $t(now, id) }));
    }
    for (let j = 0; j < now.length; j++) {
      if (id[j] >= 0) continue;
      id[j] = next;
      next++;
      $(`重なる相手のない枠は、新しく現れた物。#${id[j]} を付ける。`, Plane("映像の中の枠", { box: [0, 0, 13, 10], poly: { d: now.filter((_, k) => k !== j).map($b), c: [$b(now[j])] }, text: $t(now, id) }));
    }
    out.push(id);
  }
  return out;
}

export const card: Card = {
  id: "iou-tracking",
  name: "IoU による追跡",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "1 枚が O(n²)",
  summary: "前の枠といまの枠の重なり具合を比べ、同じ物に同じ番号を付け続ける。",
  about: [
    "物体検出は 1 枚ごとに枠を出すだけで、「さっきの人と同じか」は教えてくれない。動画では、1 枚の間に物はあまり動かないので、いちばん重なる枠を同じ物とみなせばよい。重なりの面積を全体の面積で割った値は IoU と呼ばれ、検出の採点にも使われる。",
  ],
  steps: [
    "前の枠と、新しい枠のすべての組で IoU を求める",
    "大きい組から順に、同じ番号を付ける",
    "残った新しい枠には、新しい番号を付ける",
  ],
  traits: [
    "計算量: 枠の数の 2 乗ほど",
    "弱点: 速く動く物や、隠れた物を見失う。動きの予測と組み合わせる",
  ],
  legend: { p: "前の枠", c: "いま比べた枠", d: "番号が決まった枠" },
  input: () => [[[[1, 1, 4, 5], [7, 2, 10, 6]], [[2, 1, 5, 5], [6, 3, 9, 7]], [[3, 2, 6, 6], [5, 4, 8, 8], [10, 0, 12, 3]], [[4, 2, 7, 6], [4, 5, 7, 9], [9, 1, 11, 4]]]],
  main: track,
  check: (out: int[][]) => eq(out, [[0, 1], [0, 1], [0, 1, 2], [0, 1, 2]]),
};
