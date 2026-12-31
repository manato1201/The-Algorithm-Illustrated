import { $, Plane, f, range, type Card, type int, type float } from "../kit.ts";

function rprop(x0: float, y0: float, steps: int): float[] {
  // 縦が横の 30 倍も急な谷: x² + 30y²
  const p = [x0, y0], step = [0.3, 0.3], old = [0.0, 0.0];
  const $way = [[x0, y0]];
  for (let t = 1; t <= steps; t++) {
    const g = [2 * p[0], 60 * p[1]];
    for (let k = 0; k < 2; k++) {
      if (g[k] * old[k] > 0) step[k] = Math.min(1.5, step[k] * 1.2);
      else if (g[k] * old[k] < 0) step[k] *= 0.5;
      p[k] -= Math.sign(g[k]) * step[k];
      old[k] = g[k];
    }
    $way.push([p[0], p[1]]);
    $(`${t} 回目。傾きは (${f(g[0], 1)}, ${f(g[1], 1)}) だが、使うのは符号だけ。歩幅は ${f(step[0])} と ${f(step[1])}。`, Plane("谷(縦が 30 倍急)", { box: [-4.2, -3.2, 4.2, 3.2], line: { i: [1, 4, 9, 16].map((c) => range(41).map((k) => [Math.sqrt(c) * Math.cos((k * Math.PI) / 20), Math.sqrt(c / 30) * Math.sin((k * Math.PI) / 20)])), p: [$way] }, pt: { d: [[0, 0]], c: [p] } }), { 高さ: f(p[0] * p[0] + 30 * p[1] * p[1], 3) });
  }
  return p;
}

export const card: Card = {
  id: "rprop-optimizer",
  name: "RProp(向きだけを使う学習)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "1 回が O(値の数)",
  summary: "傾きの大きさは無視して符号だけを見る。同じ向きが続けば歩幅を広げ、反対になれば縮める。",
  about: [
    "傾きの大きさは、場所によって何万倍も違い、1 つの歩幅では合わせられない。1993 年、リードミラーとブラウンは、大きさをすっぱり捨てて符号だけを使い、値ごとに歩幅を育てる方法を出した。この考えを、少しずつのデータでも使えるようにしたのが RMSProp である。",
  ],
  steps: [
    "傾きの符号が前と同じなら、歩幅を 1.2 倍にする",
    "反対になったら、谷を越えたので歩幅を半分にする",
    "符号の向きと反対へ、歩幅の分だけ動く",
  ],
  traits: [
    "長所: 縦と横で傾きの大きさが違っても、同じように進む",
    "弱点: 少しずつのデータで揺れる傾きには向かない",
  ],
  legend: { i: "高さの線", c: "いまの場所", p: "通った道", d: "谷底" },
  input: () => [-3.5, 2.6, 26],
  main: rprop,
  check: (out: float[]) => Math.abs(out[0]) < 0.1 && Math.abs(out[1]) < 0.1,
};
