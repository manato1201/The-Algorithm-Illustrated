import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function kabsch(shape: int[][], turn: float, frames: int): float {
  const n = shape.length, a: float[][] = [], b: float[][] = [];
  let ax = 0.0, ay = 0.0;
  for (const p of shape) {
    ax += p[0] / n;
    ay += p[1] / n;
  }
  const $box: [number, number, number, number] = [-3.5, -3.5, 5, 5];
  for (let i = 0; i < n; i++) {
    const x = shape[i][0] - ax, y = shape[i][1] - ay;
    a.push([x, y]);
    // 回して、少しだけゆがめた形を「予想」とする
    b.push([x * Math.cos(turn) - y * Math.sin(turn) + (i % 2) * 0.2 - 0.08, x * Math.sin(turn) + y * Math.cos(turn)]);
  }
  $("予想した形は、場所も向きも違う。", Plane("2 つの形", { box: $box, line: { i: [a], c: [b.map(([x, y]) => [x + 2, y + 1.6])] }, pt: { i: a, c: b.map(([x, y]) => [x + 2, y + 1.6]) } }));
  $("まず、重心をそろえる。", Plane("2 つの形", { box: $box, line: { i: [a], c: [b] }, pt: { i: a, c: b } }));
  let s = 0.0, c = 0.0;
  for (let i = 0; i < n; i++) {
    c += b[i][0] * a[i][0] + b[i][1] * a[i][1];
    s += b[i][0] * a[i][1] - b[i][1] * a[i][0];
  }
  const w = Math.atan2(s, c);
  const $rot = (t: number) => b.map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]), $gap = (t: number) => Math.sqrt($rot(t).reduce((q, p, i) => q + (p[0] - a[i][0]) ** 2 + (p[1] - a[i][1]) ** 2, 0) / n);
  for (let $k = 1; $k <= frames; $k++) $(`求めた角度 ${f((w * 180) / Math.PI, 1)} 度へ回していく。`, Plane("2 つの形", { box: $box, line: { i: [a], [$k === frames ? "d" : "c"]: [$rot((w * $k) / frames)] }, pt: { i: a, [$k === frames ? "d" : "c"]: $rot((w * $k) / frames) } }), { "違い(RMSD)": f($gap((w * $k) / frames), 3) });
  let e = 0.0;
  for (let i = 0; i < n; i++) {
    const x = b[i][0] * Math.cos(w) - b[i][1] * Math.sin(w), y = b[i][0] * Math.sin(w) + b[i][1] * Math.cos(w);
    e += (x - a[i][0]) * (x - a[i][0]) + (y - a[i][1]) * (y - a[i][1]);
  }
  return Math.sqrt(e / n);
}

export const card: Card = {
  id: "kabsch-superposition",
  name: "カブシュ法(重ね合わせ)",
  category: "バイオインフォマティクス",
  sub: "構造予測",
  cost: "O(点の数)",
  summary: "2 つの形を、重心を合わせてから最もよく重なる角度に回し、形の違いを距離で測る。",
  about: [
    "予想したたんぱく質の形が、本物とどれだけ似ているかを測りたい。向きが違うだけでは「違う形」とは言えないので、まず最もよく重なるように動かす。1976 年、カブシュは、その回し方が行列の計算 1 回で決まることを示した。",
  ],
  steps: [
    "両方の重心を、原点に移す",
    "対応する点の、掛け算の合計から最もよい角度を求める",
    "回してから、点どうしの距離の 2 乗平均の平方根(RMSD)を計算する",
  ],
  traits: [
    "計算量: 点の数に比例",
    "3 次元では: 3×3 の行列の特異値分解を使う",
  ],
  legend: { i: "本物の形", c: "重ねたい形", d: "重なった形" },
  input: () => [[[0, 0], [2, 0], [3, 2], [2, 4], [0, 4]], 0.9, 6],
  main: kabsch,
  check: (out: float) => out < 0.2,
};
