import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function sphereTrace(start: float[], dir: float[], most: int): float[] {
  let x = start[0], y = start[1];
  const $c: number[][] = [], $see = (m: { [k: string]: number[][] }) => Plane("光線と物(円は安全に進める範囲)", { box: [0, -0.5, 10, 7], circ: { i: [[7, 4, 1.6], [4.2, 0.4, 0.9]], p: $c.slice(-4) }, seg: { c: [[...start, x, y]] }, pt: m });
  for (let i = 0; i < most; i++) {
    const a = Math.hypot(x - 7, y - 4) - 1.6, b = Math.hypot(x - 4.2, y - 0.4) - 0.9;
    const d = Math.min(a, b);
    $c.push([x, y, Math.max(d, 0.02)]);
    if (d < 0.001) {
      $(`距離が ${f(d, 4)} になった。当たり。`, $see({ d: [[x, y]] }), { 歩数: i });
      break;
    }
    if (i < 8 || i % 4 === 0) $(`いちばん近い面まで ${f(d)}。この円の中には何もないので、その分だけ進む。`, $see({ c: [[x, y]] }), { 歩数: i });
    x += dir[0] * d;
    y += dir[1] * d;
  }
  return [x, y];
}

export const card: Card = {
  id: "sphere-tracing-sdf",
  name: "スフィアトレーシング(距離関数の描画)",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "1 本が O(歩数)",
  summary: "「いちばん近い物までの距離」だけ進むことをくり返し、三角形を使わずに、式で書いた形へ光線を当てる。",
  about: [
    "1996 年、ハートは、形を三角形にせず「点から面までの距離」の式で表せば、光線を安全に大きく進められると示した。距離の分だけ進む限り、決して物を突き抜けない。2 つの形をなめらかにつなぐ、無限にくり返すなどの遊びが式 1 つでできるので、短いプログラムで絵を描く人たちに広まった。",
  ],
  steps: [
    "いまの点から、いちばん近い面までの距離 d を求める",
    "光線の向きへ d だけ進む",
    "d がとても小さくなれば当たり。遠くへ行けば外れ",
  ],
  traits: [
    "計算量: 広い所は大きく、面の近くは小さく進む",
    "弱点: 面すれすれを通る光線は、歩数が増える",
  ],
  legend: { c: "いまの点", p: "安全な円", d: "当たった点", i: "物の形" },
  input: () => [[0.5, 1], [0.94, 0.342], 30],
  main: sphereTrace,
  check: (out: float[]) => Math.abs(Math.hypot(out[0] - 7, out[1] - 4) - 1.6) < 0.01,
};
