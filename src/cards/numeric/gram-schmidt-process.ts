import { $, Plane, Table, f, near, type Card, type int, type float } from "../kit.ts";

function gramSchmidt(v: int[][]): float[][] {
  const out: float[][] = [];
  const $box: [number, number, number, number] = [-2, -1, 4, 4], $s = (a: number[], b: number[]) => [a[0], a[1], b[0], b[1]] as [number, number, number, number], $o = [0, 0];
  $("2 本のベクトルは、斜めに交わっている。", Plane("ベクトル", { box: $box, seg: { i: v.map((u) => $s($o, u)) }, pt: { i: v } }));
  for (let i = 0; i < v.length; i++) {
    const w: float[] = [v[i][0] + 0.0, v[i][1] + 0.0];
    for (const q of out) {
      const dot = w[0] * q[0] + w[1] * q[1];
      $(`軸の向きの影は、長さ ${f(dot)}。`, Plane("ベクトル", { box: $box, seg: { i: [$s($o, v[i])], p: [$s($o, q)], c: [$s($o, [q[0] * dot, q[1] * dot])] }, pt: { i: [v[i]] } }));
      w[0] -= dot * q[0];
      w[1] -= dot * q[1];
      $("影を引くと、軸と直角な部分だけが残る。", Plane("ベクトル", { box: $box, seg: { i: [$s($o, v[i])], p: [$s($o, q)], c: [$s([v[i][0] - w[0], v[i][1] - w[1]], v[i])], s: [$s($o, w)] }, pt: { i: [v[i]] } }));
    }
    const len = Math.sqrt(w[0] * w[0] + w[1] * w[1]);
    out.push([w[0] / len, w[1] / len]);
    $(`長さ ${f(len)} で割って、${i + 1} 本目の軸にした。`, Plane("ベクトル", { box: $box, seg: { i: v.map((u) => $s($o, u)), d: out.map((q) => $s($o, q)) } }), Table("できた軸", out.map((q) => q.map((x) => f(x, 3))), { d: [[i, 0], [i, 1]] }));
  }
  return out;
}

export const card: Card = {
  id: "gram-schmidt-process",
  name: "グラム・シュミットの直交化",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(n³)",
  summary: "ばらばらな向きのベクトルから、前の向きの成分を引いて、互いに直角な組を作る。",
  about: [
    "斜めに交わる軸では、座標を求めるのに連立方程式がいる。直角な軸なら、ただの内積で済む。1 本ずつ「前の軸の影」を引いていけば、残りは必ず直角になる。名前はグラムとシュミットだが、ラプラスも使っていた。",
  ],
  steps: [
    "1 本目を、長さ 1 にそろえる",
    "次のベクトルから、前の軸への影を全部引く",
    "残りを長さ 1 にそろえて、新しい軸にする",
  ],
  traits: [
    "計算量: n 本で O(n³)",
    "注意: 誤差がたまると直角が崩れる。影を引くたびに計算し直す「修正版」が安定",
  ],
  legend: { i: "もとのベクトル", p: "できた軸", c: "引いた影", s: "残り", d: "直角な軸" },
  input: () => [[[3, 1], [2, 3]]],
  main: gramSchmidt,
  check: (out: float[][]) => near(out[0][0] * out[1][0] + out[0][1] * out[1][1], 0) && out.every((r) => near(Math.hypot(...r), 1)),
};
