import { $, Plane, f, near, type Card, type float, type Pt } from "../kit.ts";

function inversion(r: float): float[][] {
  const out: float[][] = [];
  const $src: Pt[] = [];
  for (let k = 1; k < 24; k++) {
    // 中心を通る、半径 1 の円の上の点
    const t = Math.PI + (k * Math.PI) / 12, x = 1 + Math.cos(t), y = Math.sin(t);
    const d2 = x * x + y * y;
    out.push([(x * r * r) / d2, (y * r * r) / d2]);
    const $a = $src.push([x, y]), $q = out[out.length - 1];
    if (k % 2 === 1) $(`中心から ${f(Math.sqrt(d2))} の点は、同じ向きの ${r * r} ÷ ${f(Math.sqrt(d2))} = ${f((r * r) / Math.sqrt(d2))} の所へ写る。`, Plane("反転", { box: [-2.4, -4.4, 4.6, 4.4], circ: { i: [[0, 0, r]] }, line: { p: [$src.slice()], d: [out.filter((q) => Math.abs(q[1]) < 5) as Pt[]] }, seg: { i: Math.abs($q[1]) < 5 ? [[0, 0, $q[0], $q[1]]] : [] }, pt: { p: [[x, y]], c: Math.abs($q[1]) < 5 ? [$q as Pt] : [], i: [[0, 0]] } }));
  }
  return out;
}

export const card: Card = {
  id: "circle-inversion",
  name: "円についての反転",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(点の数)",
  summary: "円の中と外を入れ替える写し方。円は円か直線に写るので、円の難しい問題が直線の問題に変わる。",
  about: [
    "紀元前 3 世紀のアポロニウスの「3 つの円に接する円を描け」という問いは、長い間とても手の込んだ作図が要った。1820 年代にシュタイナーたちが、中と外を入れ替える写し方を考えると、円が直線に変わって、すぐに解けるようになった。ポアンカレの丸い宇宙の図でも使われる。",
  ],
  steps: [
    "中心からの向きは変えない",
    "距離 d を r² ÷ d に替える",
    "円の上の点は動かない。中心は、限りなく遠くへ行く",
    "2 回くり返すと、元に戻る",
  ],
  traits: [
    "円が写ると: 中心を通らない円は円に、通る円は直線になる",
    "角度: 交わる角の大きさは変わらない",
  ],
  legend: { c: "いま写した点", p: "元の図形", d: "写った図形", i: "基準の円" },
  input: () => [2],
  main: inversion,
  check: (out: float[][]) => out.every((p) => near(p[0], 2, 1e-6)),
};
