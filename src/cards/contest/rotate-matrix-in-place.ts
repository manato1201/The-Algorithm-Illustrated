import { $, Table, copy2, eq, range, type Card, type int } from "../kit.ts";

function rotateMatrix(m: int[][]): int[][] {
  const a = copy2(m), n = a.length;
  $("この表を、右へ 90 度回す。", Table("表", a));
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) [a[i][j], a[j][i]] = [a[j][i], a[i][j]];
    $(`${i} 行目と ${i} 列目を入れ替える。`, Table("表", a, { c: range(i + 1, n).flatMap((j) => [[i, j], [j, i]]) }));
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < Math.floor(n / 2); j++) [a[i][j], a[i][n - 1 - j]] = [a[i][n - 1 - j], a[i][j]];
    $(`${i} 行目を左右に裏返す。`, Table("表", a, { c: range(n).map((j) => [i, j]), d: range(i).flatMap((r) => range(n).map((j) => [r, j])) }));
  }
  return a;
}

export const card: Card = {
  id: "rotate-matrix-in-place",
  name: "行列のその場回転",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n²)",
  summary: "斜めに折り返してから左右を裏返すと、余分な場所を使わずに表を右へ 90 度回せる。",
  about: [
    "画像を回すとき、同じ大きさの場所をもう 1 つ用意できないことがある。4 つのマスを順にずらす方法もあるが、添え字を間違えやすい。「折り返し」と「裏返し」という簡単な動きを 2 回重ねれば、回転になるという幾何の性質を使うと、短く正しく書ける。",
  ],
  steps: [
    "左上と右下を結ぶ線で折り返す(行と列を入れ替える)",
    "各行を左右に裏返す",
    "左へ回すなら、上下に裏返す",
  ],
  traits: [
    "計算量: 全部のマスを 2 回さわる",
    "なぜ回転か: 折り返しを 2 回行うと、2 本の線の角度の 2 倍だけ回る",
  ],
  legend: { c: "入れ替えたマス", d: "できあがり" },
  input: () => [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]],
  main: rotateMatrix,
  check: (out: int[][], m: int[][]) => eq(out, range(4).map((i) => range(4).map((j) => m[3 - j][i]))),
};
