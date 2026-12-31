import { $, Cells, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function lbp(img: int[][]): int[][] {
  const dy = [-1, -1, -1, 0, 1, 1, 1, 0], dx = [-1, 0, 1, 1, 1, 0, -1, -1];
  const n = img.length, out = grid(n - 2, n - 2, 0);
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1; x < n - 1; x++) {
      let code = 0;
      const $b: int[] = [];
      for (let k = 0; k < 8; k++) {
        const bit = img[y + dy[k]][x + dx[k]] >= img[y][x] ? 1 : 0;
        code = code * 2 + bit;
        $b.push(bit);
      }
      out[y - 1][x - 1] = code;
      $(`中心の ${img[y][x]} 以上なら 1。並べると ${$b.join("")} で、10 進数では ${code}。`, Table("画像", img, { c: [[y, x]], p: range(8).filter((k) => $b[k]).map((k) => [y + dy[k], x + dx[k]]), s: range(8).filter((k) => !$b[k]).map((k) => [y + dy[k], x + dx[k]]) }), Cells("左上から時計回り", $b), Table("模様の番号", out, { c: [[y - 1, x - 1]] }));
    }
  }
  return out;
}

export const card: Card = {
  id: "local-binary-pattern",
  name: "ローカルバイナリパターン(LBP)",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数)",
  summary: "まわりの 8 画素が自分より明るいかを 0 と 1 で並べ、模様を 1 つの数で表す。",
  about: [
    "布や草の手ざわりのような模様は、照明の明るさが変わると値が全部変わってしまう。「自分より明るいか」だけを見れば、全体が明るくなっても結果は同じになる。1996 年にオヤラたちが示し、顔の見分けにも広く使われた。",
  ],
  steps: [
    "まわりの 8 画素を、左上から時計回りに見る",
    "自分以上なら 1、暗ければ 0 とし、8 桁の 2 進数にする",
    "画像の中で、どの数がいくつあるかを数えて特徴にする",
  ],
  traits: [
    "長所: 明るさの変化に強く、計算が軽い",
    "使いどころ: 模様の分類、顔の認識",
  ],
  legend: { c: "調べている画素", p: "自分以上の画素", s: "暗い画素" },
  input: () => [[[6, 5, 2, 7, 1], [7, 6, 1, 3, 8], [9, 3, 7, 4, 2], [2, 8, 5, 6, 4], [1, 4, 9, 3, 7]]],
  main: lbp,
  check: (out: int[][], img: int[][]) => eq(out, img.slice(1, 4).map((_, j) => range(3).map((i) => { const y = j + 1, x = i + 1; return [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1]].reduce((s, [a, b]) => s * 2 + (img[y + a][x + b] >= img[y][x] ? 1 : 0), 0); }))),
};
