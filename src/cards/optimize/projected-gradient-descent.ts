import { $, Plane, f, near, range, type Card, type float, type Pt } from "../kit.ts";

function projected(start: float[], step: float): float[] {
  let x = start[0], y = start[1];
  const $p: Pt[] = [[x, y]];
  for (let t = 1; t <= 14; t++) {
    // (x − 2)² + 2(y − 1)² を、半径 1 の円の中で小さくする
    const gx = 2 * (x - 2), gy = 4 * (y - 1);
    x -= step * gx;
    y -= step * gy;
    const r = Math.hypot(x, y);
    const $o: Pt = [x, y];
    if (r > 1) {
      x /= r;
      y /= r;
    }
    const $a = $p.push([x, y]);
    $(r > 1 ? `1 歩下ると、中心から ${f(r)} の所。円の外なので、(${f(x)}, ${f(y)}) へ戻す。` : `1 歩下って (${f(x)}, ${f(y)})。まだ円の中。`, Plane("円の中で、いちばん低い所を探す", { box: [-1.3, -1.3, 2.4, 1.6], circ: { d: [[0, 0, 1]] }, line: { p: [$p.slice()], i: [0.4, 0.8, 1.2].map((q) => range(41).map((k) => [2 + q * Math.cos((k * Math.PI) / 20), 1 + (q / Math.SQRT2) * Math.sin((k * Math.PI) / 20)] as Pt)) }, pt: { c: [[x, y]], s: r > 1 ? [$o] : [], i: [[2, 1]] }, seg: { s: r > 1 ? [[$o[0], $o[1], x, y]] : [] } }), { 高さ: f((x - 2) ** 2 + 2 * (y - 1) ** 2, 3) });
  }
  return [x, y];
}

export const card: Card = {
  id: "projected-gradient-descent",
  name: "射影勾配法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(回数)",
  summary: "下る向きに 1 歩進み、入ってよい場所の外へ出たら、いちばん近い中の点へ戻す。これをくり返すだけの方法。",
  about: [
    "「合計は 1 以下」「どれも 0 以上」のような決まりがあると、ただ坂を下るだけでは外へ出てしまう。1964 年ごろ、ゴールドスタインやレビチンたちは、出たら戻すだけでも、正しい答えに着くことを示した。戻す計算が簡単な形(円や箱)では、とても手軽で速い。",
  ],
  steps: [
    "坂の向きに 1 歩下る",
    "場所の外なら、いちばん近い中の点へ戻す",
    "動かなくなったら終わり",
  ],
  traits: [
    "戻す計算: 円なら、中心からの長さを縮めるだけ。箱なら、端で止めるだけ",
    "向く問題: 戻す計算がすぐできる形のとき",
  ],
  legend: { c: "いまの点", s: "外に出た点", p: "通った道", d: "入ってよい場所" },
  input: () => [[-0.8, -0.3], 0.18],
  main: projected,
  check: (out: float[]) => near(Math.hypot(out[0], out[1]), 1, 0.001) && out[0] > 0.7,
};
