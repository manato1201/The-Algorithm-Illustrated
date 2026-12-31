import { $, Heat, eq, grid, range, type Card, type int } from "../kit.ts";

function mipmap(n: int, scale: int[]): int[] {
  let img = grid(n, n, 0.0), level = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) img[y][x] = (y + x) % 2 === 0 ? 100 : y < 4 ? 20 : 0;
  }
  const $lv = [img];
  $("もとの絵。細かい市松模様。", Heat("段 0", img, {}, 0, 100));
  while (img.length > 1) {
    const m = Math.floor(img.length / 2), half = grid(m, m, 0.0);
    for (let y = 0; y < m; y++) {
      for (let x = 0; x < m; x++) half[y][x] = (img[2 * y][2 * x] + img[2 * y + 1][2 * x] + img[2 * y][2 * x + 1] + img[2 * y + 1][2 * x + 1]) / 4;
    }
    img = half;
    level++;
    $lv.push(img);
    $(`4 画素ずつ平均して、${m} × ${m} の絵を作る。`, Heat("段 0", $lv[0], level === 1 ? { c: [[0, 0], [0, 1], [1, 0], [1, 1]] } : {}, 0, 100), ...range(1, level + 1).map((k) => Heat(`段 ${k}`, $lv[k].map((r) => r.map((v) => Math.round(v))), k === level ? { d: [[0, 0]] } : {}, 0, 100)));
  }
  const out: int[] = [];
  for (const s of scale) {
    let k = 0;
    while (1 << (k + 1) <= s && k < level) k++;
    out.push(k);
    $(`画面で ${s} 分の 1 に縮むなら、段 ${k} を使う。1 画素を読むだけで済む。`, ...range(level + 1).map((q) => Heat(`段 ${q}`, $lv[q].map((r) => r.map((v) => Math.round(v))), q === k ? { p: range($lv[q].length ** 2).map((i) => [Math.floor(i / $lv[q].length), i % $lv[q].length]) } : {}, 0, 100)));
  }
  return out;
}

export const card: Card = {
  id: "mipmap-level-selection",
  name: "ミップマップ",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "1 点が O(1)",
  summary: "半分ずつ縮めた絵を前もって用意し、画面での縮み具合に合う大きさのものを使って、遠くのちらつきを消す。",
  about: [
    "遠くの床の市松模様は、1 画素に何十ものマスが入り、どれか 1 つの色を拾うと、動くたびにちらつく。毎回全部を平均するのは遅い。1983 年、ウィリアムズは、縮めた絵を前もって作っておく方法を示した。足す分の大きさは、もとの 3 分の 1 だけで済む。",
  ],
  steps: [
    "2 × 2 画素の平均で、半分の大きさの絵を作る。1 画素まで続ける",
    "1 画素が、もとの絵の何画素分にあたるかを求める",
    "その log₂ の段の絵から色を取る",
  ],
  traits: [
    "余分な記憶: 1/4 + 1/16 + … = 1/3",
    "なめらかに: となり合う 2 つの段を混ぜる(三線形補間)",
  ],
  legend: { c: "平均した 4 画素", d: "できた画素", p: "使う段" },
  input: () => [8, [1, 2, 4, 8]],
  main: mipmap,
  check: (out: int[]) => eq(out, [0, 1, 2, 3]),
};
