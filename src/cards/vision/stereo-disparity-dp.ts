import { $, Cells, Table, eq, fill, grid, range, type Card, type int } from "../kit.ts";

function stereo(left: int[], right: int[], skip: int): int[] {
  const n = left.length, d = grid(n + 1, n + 1, 0), out = fill(n, -1);
  for (let i = 1; i <= n; i++) {
    d[i][0] = i * skip;
    d[0][i] = i * skip;
  }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= n; j++) {
      const both = d[i - 1][j - 1] + Math.abs(left[i - 1] - right[j - 1]);
      d[i][j] = Math.min(both, Math.min(d[i - 1][j], d[i][j - 1]) + skip);
    }
    $(`左の ${i - 1} 番(明るさ ${left[i - 1]})の行を埋めた。`, Table("最小の費用(縦: 左、横: 右)", d, { c: range(1, n + 1).map((j) => [i, j]) }, ["", ...left.map(String)], ["", ...right.map(String)]));
  }
  let i = n, j = n;
  const $ok: int[][] = [];
  while (i > 0 && j > 0) {
    if (d[i][j] === d[i - 1][j - 1] + Math.abs(left[i - 1] - right[j - 1])) {
      out[i - 1] = i - j;
      i--;
      j--;
      $ok.push([i + 1, j + 1]);
    } else if (d[i][j] === d[i - 1][j] + skip) {
      i--;
    } else {
      j--;
    }
    if ($ok.length % 2 === 0 || i * j === 0) $("最後から戻って、対応を取り出す。", Table("最小の費用(縦: 左、横: 右)", d, { d: $ok }, ["", ...left.map(String)], ["", ...right.map(String)]), Cells("ずれ(大きいほど近い)", out.map((v) => (v < 0 ? "" : v)), { d: range(n).filter((k) => out[k] > 0) }));
  }
  return out;
}

export const card: Card = {
  id: "stereo-disparity-dp",
  name: "動的計画法によるステレオマッチング",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(幅²)",
  summary: "左右の写真の 1 行を、順番を守りながら対応させ、ずれから奥行きを求める。",
  about: [
    "人は左右の目の見え方のずれから奥行きを感じる。写真でも、同じ物が何画素ずれているかが分かれば距離が計算できる。1 画素ずつ独立に探すと間違いが多いので、「左右で並び順は変わらない」という性質を使い、行全体でいちばんよい対応を求める。",
  ],
  steps: [
    "左の i 番までと右の j 番までの、最小の費用を表に書く",
    "対応させる(明るさの差)、左だけにある、右だけにある、の 3 通りから選ぶ",
    "最後から戻って、対応とずれを取り出す",
  ],
  traits: [
    "計算量: 1 行につき、幅の 2 乗",
    "奥行き: ずれが大きいほど近い",
  ],
  legend: { c: "いま決めたマス", p: "選んだ元", d: "対応した組" },
  input: () => [[2, 2, 9, 8, 3, 3, 5, 5], [2, 9, 8, 3, 3, 3, 5, 5], 2],
  main: stereo,
  check: (out: int[]) => eq(out.slice(2, 4), [1, 1]) && out[7] === 0,
};
