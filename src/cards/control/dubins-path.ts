import { $, Plane, f, type Card, type int, type float, type bool } from "../kit.ts";

function turnTo(from: float, to: float, left: bool): float {
  let d = left ? to - from : from - to;
  while (d < -1e-9) d += 2 * Math.PI;
  while (d >= 2 * Math.PI - 1e-9) d -= 2 * Math.PI;
  return Math.max(0.0, d);
}
function dubins(a: int[], b: int[]): float {
  const ta = (a[2] * Math.PI) / 180, tb = (b[2] * Math.PI) / 180;
  let best: float = 1e18;
  let $best: number[][] = [], $name = "";
  const $draw = (sa: number, sb: number, th: number, p1: number, len: number, q2: number) => { const w: number[][] = []; let x = a[0], y = a[1], h = ta; const go = (kind: number, l: number) => { const m = Math.max(1, Math.ceil(l / 0.1)); for (let i = 0; i < m; i++) { h += (kind * l) / m / 2; x += (Math.cos(h) * l) / m; y += (Math.sin(h) * l) / m; h += (kind * l) / m / 2; w.push([x, y]); } }; w.push([x, y]); go(sa, p1); go(0, len); go(sb, q2); return w; };
  const $c = (s: number, p: number[], t: number) => [p[0] - s * Math.sin(t), p[1] + s * Math.cos(t), 1];
  for (const sa of [1, -1]) {
    for (const sb of [1, -1]) {
      // 半径 1 の円の中心
      const ax = a[0] - sa * Math.sin(ta), ay = a[1] + sa * Math.cos(ta);
      const bx = b[0] - sb * Math.sin(tb), by = b[1] + sb * Math.cos(tb);
      const d = Math.hypot(bx - ax, by - ay), base = Math.atan2(by - ay, bx - ax);
      let len = d, th = base;
      if (sa !== sb) {
        if (d < 2) continue;
        len = Math.sqrt(d * d - 4);
        th = base + sa * Math.asin(2 / d);
      }
      const p = turnTo(ta, th, sa > 0), q = turnTo(th, tb, sb > 0);
      const total = p + len + q;
      const $w = $draw(sa, sb, th, p, len, q), $n = `${sa > 0 ? "左" : "右"}・直・${sb > 0 ? "左" : "右"}`;
      if (total < best) {
        best = total;
        $best = $w;
        $name = $n;
      }
      $(`${$n}: 曲がる ${f(p)} + まっすぐ ${f(len)} + 曲がる ${f(q)} = ${f(total)}。`, Plane("道", { box: [-3, -2, 9, 5], circ: { i: [$c(sa, a, ta), $c(sb, b, tb)] }, line: { c: [$w] }, pt: { i: [[a[0], a[1]], [b[0], b[1]]] } }), { いちばん短い: f(best) });
    }
  }
  $(`いちばん短いのは ${$name}。長さは ${f(best)}。`, Plane("道", { box: [-3, -2, 9, 5], circ: { i: [[0, 0, 0]] }, line: { d: [$best] }, pt: { i: [[a[0], a[1]], [b[0], b[1]]] } }), { いちばん短い: f(best) });
  return best;
}

export const card: Card = {
  id: "dubins-path",
  name: "ドゥビンス曲線",
  category: "制御・ロボティクス",
  sub: "経路計画",
  cost: "O(1)",
  summary: "後ろに下がれず、急に曲がれない車の最短の道が、必ず「曲がる・直進・曲がる」などの 6 通りになることを使う。",
  about: [
    "1957 年、ドゥビンスは、曲がる半径に限りがある点の最短の道は、円弧と直線を 3 つつないだものだけだと証明した。6 通りの長さを計算して比べればよい。飛行機や無人の船のように、止まれず、その場で向きを変えられない乗り物の道に使われる。",
  ],
  steps: [
    "出発点と目標のそれぞれの左右に、曲がる円を置く",
    "6 通りの組み合わせごとに、円弧と直線の長さを計算する",
    "いちばん短いものを選ぶ",
  ],
  traits: [
    "組み合わせ: 左直左・右直右・左直右・右直左・左右左・右左右",
    "発展: 後ろにも下がれる車なら 48 通り(リーズ・シェップ曲線)",
  ],
  legend: { c: "試した道", d: "いちばん短い道", i: "曲がる円" },
  model: "同じ向きに曲がる 2 通り(左直左・右直右)と、逆に曲がる 2 通りの、4 通りを比べます。",
  input: () => [[0, 0, 90], [6, 2, -90]],
  main: dubins,
  check: (out: float) => out > Math.hypot(6, 2),
};
