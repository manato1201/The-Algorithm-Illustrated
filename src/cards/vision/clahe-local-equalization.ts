import { $, Bars, Heat, copy2, fill, maxOf, range, type Card, type int } from "../kit.ts";

function clahe(img: int[][], limit: int): int[][] {
  const out = copy2(img);
  for (let b = 0; b < 4; b++) {
    const r0 = Math.floor(b / 2) * 4, c0 = (b % 2) * 4, many = fill(8, 0);
    for (let r = r0; r < r0 + 4; r++) {
      for (let c = c0; c < c0 + 4; c++) many[img[r][c]]++;
    }
    const $box = range(16).map((k) => [r0 + Math.floor(k / 4), c0 + (k % 4)]);
    $(`区画 ${b + 1}。明るさの数を数える。上限は ${limit}。`, Heat("写真", out, { c: $box }, 0, 7), Bars("区画の中の、明るさごとの数", many, { s: range(8).filter((v) => many[v] > limit) }));
    let over = 0;
    for (let v = 0; v < 8; v++) {
      if (many[v] > limit) {
        over += many[v] - limit;
        many[v] = limit;
      }
    }
    // 切った分を、順に 1 つずつ配る
    for (let k = 0; k < over; k++) many[k % 8]++;
    const map = fill(8, 0);
    let all = 0;
    for (let v = 0; v < 8; v++) {
      all += many[v];
      map[v] = Math.floor((all * 7) / 16);
    }
    for (let r = r0; r < r0 + 4; r++) {
      for (let c = c0; c < c0 + 4; c++) out[r][c] = map[img[r][c]];
    }
    $(`超えた ${over} 個を切って配り、足し上げて置きかえ表を作る。区画の中の差がはっきりした。`, Heat("写真", out, { c: $box }, 0, 7), Bars("区画の中の、明るさごとの数", many, { d: range(8) }));
  }
  return out;
}

export const card: Card = {
  id: "clahe-local-equalization",
  name: "CLAHE(区画ごとに明るさをそろえる)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "写真を区画に分け、それぞれで明るさの分布を広げる。数の多い明るさは切りそろえて、ざらつきが強まるのを防ぐ。",
  about: [
    "写真全体の明るさを 1 回で広げると、明るい窓と暗い部屋が同じ写真にあるとき、どちらかがつぶれる。区画ごとに広げれば両方見えるが、のっぺりした所の小さなざらつきまで大きくなる。1994 年にズイデルフェルトが広めた、数の上限を決めて切る形が、レントゲン写真などで標準になった。",
  ],
  steps: [
    "写真を区画に分ける",
    "区画の明るさの数を数え、上限を超えた分を切って、全部の明るさに配る",
    "数を足し上げて、明るさの置きかえ表を作る",
    "画素を、自分の区画の表で置きかえる",
  ],
  traits: [
    "本物の仕上げ: 区画の境目が見えないように、となりの表と混ぜる",
  ],
  legend: { c: "いまの区画", d: "直した後の明るさの数", s: "上限を超えた数" },
  model: "区画は 4 つ、明るさは 8 段で、区画どうしの混ぜ合わせは省いている。",
  input: () => [[[1, 1, 2, 1, 5, 6, 6, 5], [1, 2, 2, 1, 6, 6, 7, 6], [2, 1, 1, 1, 5, 6, 6, 6], [1, 1, 2, 3, 6, 5, 6, 7], [3, 3, 4, 3, 2, 2, 3, 2], [3, 4, 4, 4, 2, 3, 3, 2], [4, 3, 3, 3, 1, 2, 2, 2], [3, 3, 4, 3, 2, 2, 1, 2]], 6],
  main: clahe,
  check: (out: int[][]) => maxOf(out.flat()) <= 7 && maxOf(range(4).flatMap((r) => out[r].slice(0, 4))) > 4,
};
