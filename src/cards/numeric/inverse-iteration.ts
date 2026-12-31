import { $, Cells, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function inverseIteration(a: int[][], guess: float, rounds: int): float {
  const p = a[0][0] - guess, q = a[0][1], r = a[1][0], s = a[1][1] - guess, det = p * s - q * r;
  let x = 0.6, y = 0.8, value = 0.0;
  const $old: number[][] = [], $see = (m: "c" | "d") => Plane("ベクトルの向き", { box: [-1.2, -1.2, 1.2, 1.2], circ: { i: [[0, 0, 1]] }, seg: { p: $old.map(([u, v]) => [0, 0, u, v]), [m]: [[0, 0, x, y]] } });
  $("適当な向きから始める。", $see("c"), Cells("固有値の見積もり", []));
  const $v: string[] = [];
  for (let t = 0; t < rounds; t++) {
    $old.push([x, y]);
    const u = (s * x - q * y) / det, v = (p * y - r * x) / det, len = Math.sqrt(u * u + v * v);
    x = u / len;
    y = v / len;
    value = x * (a[0][0] * x + a[0][1] * y) + y * (a[1][0] * x + a[1][1] * y);
    $v.push(f(value, 5));
    $(`${t + 1} 回目。長さは ${f(len, 1)} 倍にふくらんだ。固有値の見積もりは ${f(value, 6)}。`, $see(t === rounds - 1 ? "d" : "c"), Cells("固有値の見積もり", $v, { [t === rounds - 1 ? "d" : "c"]: t }));
  }
  return value;
}

export const card: Card = {
  id: "inverse-iteration",
  name: "逆反復法",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n²)",
  summary: "知りたい値の近くにある固有値と、その固有ベクトルだけを素早く求める。",
  about: [
    "べき乗法は、いちばん大きい固有値しか求められない。「行列 − 見当の値」の逆を掛け続ければ、見当に近い固有値の成分だけが、何十倍にもふくらむ。固有値のだいたいの値が分かっているとき、固有ベクトルを求める決め手になる。",
  ],
  steps: [
    "行列の対角から、見当の値を引く",
    "その行列で連立方程式を解き、長さを 1 にそろえる",
    "向きが変わらなくなるまでくり返す",
  ],
  traits: [
    "速さ: 見当が近いほど速い",
    "発展: 見当を毎回直すのがレイリー商反復",
  ],
  legend: { c: "いまの向き", p: "通った向き", d: "固有ベクトル" },
  input: () => [[[2, 1], [1, 3]], 1.2, 6],
  main: inverseIteration,
  check: (out: float) => near(out, (5 - Math.sqrt(5)) / 2, 1e-6),
};
