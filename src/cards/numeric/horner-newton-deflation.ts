import { $, Cells, Table, eq, f, range, sorted, type Card, type int, type float } from "../kit.ts";

function allRoots(coef: int[]): float[] {
  let a: float[] = [];
  for (const c of coef) a.push(c + 0.0);
  const out: float[] = [];
  let x = 0.0;
  while (a.length > 2) {
    let q: float[] = [];
    for (let t = 0; t < 60; t++) {
      q = [a[0]];
      let slope = a[0];
      for (let i = 1; i < a.length; i++) {
        q.push(q[i - 1] * x + a[i]);
        if (i < a.length - 1) slope = slope * x + q[i];
      }
      const v = q[q.length - 1];
      if (t < 3) $(`x = ${f(x, 4)} で組み立てる。右端の ${f(v, 4)} が多項式の値。`, Table("組立除法", [a.map((w) => f(w, 3)), q.map((w) => f(w, 3))], { p: a.map((_, i) => [0, i]), c: q.map((_, i) => [1, i]) }, ["係数", "計算"]), Cells("見つかった根", out.map((w) => f(w, 4))), { 傾き: f(slope, 3) });
      if (Math.abs(v) < 1e-12) break;
      x -= v / slope;
    }
    out.push(x);
    a = q.slice(0, q.length - 1);
    $(`根 ${f(x, 5)} が見つかった。途中の値が、割った後の係数になる。`, Table("組立除法", [a.map((w) => f(w, 3)), a.map(() => "")], { d: a.map((_, i) => [0, i]) }, ["係数", "計算"]), Cells("見つかった根", out.map((w) => f(w, 4)), { d: out.length - 1 }));
  }
  out.push(-a[1] / a[0]);
  $("1 次式になったので、最後の根はすぐに分かる。", Cells("見つかった根", out.map((w) => f(w, 4)), { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "horner-newton-deflation",
  name: "組立除法による次数下げ",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(n)",
  summary: "多項式の値を掛け算と足し算だけで求め、見つけた根で割って次の根を探す。",
  about: [
    "x³ や x² を別々に計算すると、掛け算が無駄に多い。「係数を掛けては足す」を内側から順にくり返せば、n 回で済む。途中の値がそのまま割り算の商になっているので、根が 1 つ見つかるたびに、次数を 1 つ下げて続けられる。",
  ],
  steps: [
    "先頭の係数から「x を掛けて次の係数を足す」をくり返す",
    "最後の値が f(x)。途中の値は (x − r) で割った商",
    "ニュートン法で根を求め、商で同じことを続ける",
  ],
  traits: [
    "計算量: 掛け算と足し算が n 回ずつ(これより少なくできない)",
    "注意: 割るたびに誤差がたまる。最後にもとの式で直す",
  ],
  legend: { c: "いま計算したマス", p: "係数", d: "見つかった根" },
  input: () => [[1, -6, 11, -6]],
  main: allRoots,
  check: (out: float[]) => eq(sorted(out.map((v) => Math.round(v * 1e6) / 1e6)), [1, 2, 3]),
};
