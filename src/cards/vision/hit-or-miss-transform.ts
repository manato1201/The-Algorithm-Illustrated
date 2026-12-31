import { $, Cells, Table, eq, range, type Card, type int } from "../kit.ts";

function hitOrMiss(img: int[][], mask: int[][]): int[][] {
  const out: int[][] = [];
  $("型は「左上の角」。2 はどちらでもよい所。", Table("画像", img), Table("型", mask, { c: [[1, 1]] }));
  for (let y = 1; y < img.length - 1; y++) {
    for (let x = 1; x < img[0].length - 1; x++) {
      let miss = 0;
      const $bad: int[][] = [];
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) {
          if (mask[j][i] < 2 && mask[j][i] !== img[y + j - 1][x + i - 1]) {
            miss++;
            $bad.push([y + j - 1, x + i - 1]);
          }
        }
      }
      if (miss === 0) out.push([y, x]);
      if (y < 4 || miss < 2) $(miss ? `(${y}, ${x}) では ${miss} か所が合わない。` : `(${y}, ${x}) は、すべて合った。左上の角だ。`, Table("画像", img, { [miss ? "c" : "d"]: range(9).map((k) => [y - 1 + Math.floor(k / 3), x - 1 + (k % 3)]).filter((q) => !$bad.some((b) => b[0] === q[0] && b[1] === q[1])), s: $bad }), Cells("見つけた場所", out.map((p) => `${p[0]},${p[1]}`)));
    }
  }
  return out;
}

export const card: Card = {
  id: "hit-or-miss-transform",
  name: "ヒット・オア・ミス変換",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数 × 型の大きさ)",
  summary: "「ここは白、ここは黒」という型を当て、ぴったり合う場所だけを見つける。",
  about: [
    "膨張や収縮は、白い画素の形だけを見る。白と黒の両方の条件を持った型を使えば、角や線の端のような、決まった形の場所を正確に取り出せる。1960 年代に、鉱石の断面を調べる研究から生まれた数理形態学の道具。",
  ],
  steps: [
    "型に「白」「黒」「どちらでもよい」を書く",
    "全部の場所に型を重ねる",
    "条件がすべて合った場所だけに印を付ける",
  ],
  traits: [
    "計算量: 画素数 × 型の大きさ",
    "発展: 型を変えてくり返すと、線を細くできる",
  ],
  legend: { c: "型を重ねた所", s: "合わなかった画素", d: "合った場所" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 0], [0, 0, 0, 0, 0, 0, 0]], [[0, 0, 2], [0, 1, 1], [2, 1, 2]]],
  main: hitOrMiss,
  check: (out: int[][]) => eq(out, [[1, 1]]),
};
