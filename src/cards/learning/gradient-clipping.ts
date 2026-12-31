import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function clipAll(grads: float[][], limit: int): float[][] {
  const out: float[][] = [];
  for (const g of grads) {
    let len = 0.0;
    for (const v of g) len += v * v;
    len = Math.sqrt(len);
    const rate = len > limit ? limit / len : 1.0;
    out.push([g[0] * rate, g[1] * rate]);
    $(len > limit ? `長さ ${f(len)} は上限 ${limit} を超えている。${f(rate)} 倍に縮める。` : `長さ ${f(len)} は上限 ${limit} より短いので、そのまま。`, Plane("勾配の矢印", { box: [-7, -6, 7, 6], circ: { p: [[0, 0, limit]] }, seg: { s: len > limit ? [[0, 0, g[0], g[1]]] : [], c: [[0, 0, g[0] * rate, g[1] * rate]] }, pt: { i: [[0, 0]] } }), { もとの長さ: f(len), 縮めた長さ: f(len * rate) });
  }
  return out;
}

export const card: Card = {
  id: "gradient-clipping",
  name: "勾配クリッピング",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(変数の数)",
  summary: "勾配が大きすぎるとき、向きはそのままで長さだけを縮める。",
  about: [
    "損失の地形には、急な崖がある。崖に当たると勾配がとても大きくなり、1 歩で遠くまで飛ばされて、それまでの学習が消える。長さに上限を付けるだけで、向きを変えずに防げる。文章を扱う再帰型のネットワークで、特に大切になった(2012 年)。",
  ],
  steps: [
    "全部の勾配の長さ(2 乗の合計の平方根)を求める",
    "上限を超えていたら、上限 ÷ 長さ を全部に掛ける",
    "縮めた勾配で重みを動かす",
  ],
  traits: [
    "長所: 向きが変わらない(1 つずつ切り詰めると変わる)",
    "決めるもの: 上限の値。1.0 がよく使われる",
  ],
  legend: { s: "もとの勾配", c: "縮めた勾配", p: "上限の円" },
  input: () => [[[1, 0.5], [3, 4], [-6, 2], [0.4, -0.8], [-2, -5]], 2],
  main: clipAll,
  check: (out: float[][], grads: float[][], limit: int) => out.every((v, i) => Math.hypot(...v) <= limit + 1e-9 && near(v[0] * grads[i][1], v[1] * grads[i][0])),
};
