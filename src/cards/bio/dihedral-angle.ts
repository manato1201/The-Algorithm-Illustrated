import { $, Bars, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function cross(a: float[], b: float[]): float[] {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function dihedrals(p: int[][], turns: int): float[] {
  const out: float[] = [];
  for (let t = 0; t < turns; t++) {
    // 最後の原子を、真ん中の結合のまわりに 60 度ずつ回す
    const w = (Math.PI * t) / 3;
    const last: float[] = [p[3][0] * Math.cos(w) - p[3][1] * Math.sin(w), p[3][0] * Math.sin(w) + p[3][1] * Math.cos(w), p[3][2] + 0.0];
    const u: float[] = [p[1][0] - p[0][0] + 0.0, p[1][1] - p[0][1] + 0.0, p[1][2] - p[0][2] + 0.0];
    const v: float[] = [p[2][0] - p[1][0] + 0.0, p[2][1] - p[1][1] + 0.0, p[2][2] - p[1][2] + 0.0];
    const x: float[] = [last[0] - p[2][0], last[1] - p[2][1], last[2] - p[2][2]];
    const m = cross(u, v), n = cross(v, x), q = cross(m, n);
    let s = 0.0, c = 0.0;
    for (let k = 0; k < 3; k++) {
      s += q[k] * v[k];
      c += m[k] * n[k];
    }
    out.push((Math.atan2(s, c) * 180) / Math.PI);
    $(`後ろの原子を回すと、ねじれは ${f(out[t], 0)} 度。`, Plane("真ん中の結合の向きから見た図", { box: [-1.6, -1.6, 1.6, 1.6], circ: { i: [[0, 0, 1]] }, seg: { c: [[0, 0, p[0][0], p[0][1]]], p: [[0, 0, last[0], last[1]]] }, pt: { c: [[p[0][0], p[0][1]]], p: [[last[0], last[1]]], i: [[0, 0]] }, text: [[p[0][0] * 1.25, p[0][1] * 1.25, "手前"], [last[0] * 1.3, last[1] * 1.3, "奥"]] }), Bars("ねじれの角度", out.map((a) => Math.round(a)), { d: t }));
  }
  return out;
}

export const card: Card = {
  id: "dihedral-angle",
  name: "二面角の計算",
  category: "バイオインフォマティクス",
  sub: "構造予測",
  cost: "O(1)",
  summary: "4 つの原子の位置から、真ん中の結合のねじれの角度を求め、たんぱく質の形を角度の列で表す。",
  about: [
    "たんぱく質の背骨は、結合の長さや曲がりはほぼ決まっていて、形を決めるのは結合のねじれだけ。1963 年、ラマチャンドランは、許されるねじれの組み合わせが限られることを示した。らせんや板の形は、この角度を見れば見分けられる。",
  ],
  steps: [
    "続く 3 本の結合をベクトルにする",
    "前の 2 本が作る面と、後の 2 本が作る面の向き(法線)を求める",
    "2 つの法線の間の角度を、符号付きで求める",
  ],
  traits: [
    "範囲: −180〜180 度。右ねじりが +",
    "使いどころ: 構造予測の出来の確認、人形の関節の計算",
  ],
  legend: { c: "前の面の向き", p: "後の面の向き", d: "ねじれの角度" },
  input: () => [[[1, 0, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], 6],
  main: dihedrals,
  check: (out: float[]) => near(Math.abs(out[0]), 90) && near(Math.abs(out[1] - out[0]), 60),
};
