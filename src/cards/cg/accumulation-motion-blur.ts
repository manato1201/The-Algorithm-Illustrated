import { $, Bars, Cells, fill, near, range, sum, type Card, type int, type float } from "../kit.ts";

function motionBlur(start: float, end: float, wide: int, shots: int): float[] {
  const n = 18, out = fill(n, 0.0);
  for (let k = 0; k < shots; k++) {
    const x = Math.floor(start + ((end - start) * (k + 0.5)) / shots);
    for (let i = 0; i < wide; i++) out[x + i] += 1 / shots;
    $(`${k + 1} 枚目。物は ${x} 番の画素にいる。${shots} 分の 1 の濃さで足す。`, Cells("いまの 1 枚", range(n).map((i) => (i >= x && i < x + wide ? "■" : "")), { c: range(wide).map((i) => x + i) }), Bars("足し合わせた明るさ(%)", out.map((v) => Math.round(v * 100)), { d: range(n).filter((i) => out[i] > 0) }));
  }
  return out;
}

export const card: Card = {
  id: "accumulation-motion-blur",
  name: "重ねて作る動きのぶれ",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "O(重ねる回数)",
  summary: "シャッターが開いている間の時刻を細かく分けて何枚も描き、平均して、動く物の自然なぶれを作る。",
  about: [
    "映画の 1 コマは、シャッターが開いている間に動いた物がぶれて写っている。1 瞬だけを描いた絵を並べると、かくかくして見える。1990 年、アキュムレーションバッファという、絵を足し合わせる場所が発表されて、何枚も重ねる方法が実用になった。いまも、正確なぶれの手本に使われている。",
  ],
  steps: [
    "シャッターの開いている時間を、等しく分ける",
    "それぞれの時刻の位置で描く",
    "全部を足して、枚数で割る",
    "速い物ほど、薄く長く伸びる",
  ],
  traits: [
    "枚数が少ないと: 重なった絵がはっきり見えてしまう",
    "速い方法: 画素ごとの速さの向きに、ぼかす",
  ],
  legend: { c: "いま描いた位置", d: "足し合わせた明るさ" },
  input: () => [2, 11, 4, 8],
  main: motionBlur,
  check: (out: float[]) => near(sum(out), 4 * 16 / 16, 0.01) || near(sum(out), 4, 0.01),
};
