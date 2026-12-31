import { $, Plane, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function ica(n: int, tries: int): float[] {
  // 元の信号は 2 つ(sin と、のこぎり)。混ぜてから、広がりをそろえてある
  const a: float[] = [], b: float[] = [], x: float[] = [], y: float[] = [];
  let ma = 0.0, mb = 0.0;
  for (let i = 0; i < n; i++) {
    a.push(Math.sin((2 * Math.PI * i * 3) / n) * Math.sqrt(2));
    b.push((((i * 7) % n) / n - 0.5) * Math.sqrt(12));
    x.push(Math.cos(0.7) * a[i] - Math.sin(0.7) * b[i]);
    y.push(Math.sin(0.7) * a[i] + Math.cos(0.7) * b[i]);
  }
  let top = -1.0, best = 0.0;
  const $h: number[][] = [];
  for (let k = 0; k < tries; k++) {
    const q = (k * Math.PI) / 2 / tries;
    let four = 0.0;
    for (let i = 0; i < n; i++) {
      const u = Math.cos(q) * x[i] + Math.sin(q) * y[i], v = -Math.sin(q) * x[i] + Math.cos(q) * y[i];
      four += (u * u * u * u + v * v * v * v) / n;
    }
    const far = Math.abs(four / 2 - 3);
    $h.push([(q * 180) / Math.PI, far]);
    if (far > top) {
      top = far;
      best = q;
    }
    $(`${f((q * 180) / Math.PI, 0)} 度の向きで測ると、正規分布からの遠さは ${f(far, 3)}。`, Plane("2 つのマイクの値", { box: [-2.8, -2.8, 2.8, 2.8], pt: { i: x.map((v, i) => [v, y[i]]) }, seg: { c: [[0, 0, 2.4 * Math.cos(q), 2.4 * Math.sin(q)], [0, 0, -2.4 * Math.sin(q), 2.4 * Math.cos(q)]], d: [[0, 0, 2.7 * Math.cos(best), 2.7 * Math.sin(best)]] } }), Plot("正規分布からの遠さ(横は角度)", { line: { p: [$h], i: [[[0, 1.1], [90, 1.1]]] }, pt: { d: [[(best * 180) / Math.PI, top]] } }), Plot("取り出した信号", { line: { d: [series(x.map((v, i) => Math.cos(best) * v + Math.sin(best) * y[i]))] } }));
  }
  for (let i = 0; i < n; i++) {
    const u = Math.cos(best) * x[i] + Math.sin(best) * y[i];
    ma += (u * a[i]) / n;
    mb += (u * b[i]) / n;
  }
  return [ma, mb];
}

export const card: Card = {
  id: "independent-component-analysis",
  name: "独立成分分析(ICA)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "1 回が O(点の数)",
  summary: "混ざった信号を、「いちばん正規分布らしくない向き」に回して、元の別々の信号に分ける。",
  about: [
    "パーティーで何人もの声が混ざっても、人は 1 人の声を聞き分けられる。1980 年代にエローたち、1994 年にコモンが、「別々の信号を混ぜると正規分布に近づくので、逆に最も遠い向きを探せばよい」と整理した。脳波から、まばたきの影響を取り除くのにも使われる。",
  ],
  steps: [
    "平均を 0 に、広がりをどの向きも同じにそろえる",
    "向きを少しずつ回し、とがり具合(4 乗の平均)を測る",
    "正規分布の 3 からいちばん離れた向きが、元の信号",
  ],
  traits: [
    "分からないこと: 元の順番と、大きさ・向きの符号",
    "条件: 元の信号が独立で、正規分布でないこと",
  ],
  legend: { i: "そろえた点", c: "いま試す向き", d: "いちばん良い向き", p: "とがり具合" },
  input: () => [60, 24],
  main: ica,
  check: (out: float[]) => Math.abs(Math.abs(out[0]) - 1) < 0.05,
};
