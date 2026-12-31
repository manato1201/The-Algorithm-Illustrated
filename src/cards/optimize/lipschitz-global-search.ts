import { $, Plot, curve, f, minOf, near, range, type Card, type float, type Pt } from "../kit.ts";

function piyavskii(lo: float, hi: float, slope: float, gap: float): float {
  const xs = [lo, hi], ys: float[] = [];
  for (const x of xs) ys.push(Math.sin(x) + Math.sin((10 / 3) * x) * 0.6 + 0.1 * x);
  let best = minOf(ys);
  const $g = (x: number) => Math.sin(x) + Math.sin((10 / 3) * x) * 0.6 + 0.1 * x;
  while (true) {
    let at = 0, floor = 1.0e9;
    for (let i = 0; i + 1 < xs.length; i++) {
      const v = (ys[i] + ys[i + 1]) / 2 - (slope * (xs[i + 1] - xs[i])) / 2;
      if (v < floor) {
        floor = v;
        at = i;
      }
    }
    const x = (xs[at] + xs[at + 1]) / 2 + (ys[at] - ys[at + 1]) / (2 * slope);
    const $saw: Pt[] = xs.flatMap((q, i) => (i + 1 < xs.length ? [[q, ys[i]], [(q + xs[i + 1]) / 2 + (ys[i] - ys[i + 1]) / (2 * slope), (ys[i] + ys[i + 1]) / 2 - (slope * (xs[i + 1] - q)) / 2]] : [[q, ys[i]]]) as Pt[]), $draw = (s: string, end: boolean) => $(s, Plot("関数と、のこぎりの形の下限", { box: [lo, -6, hi, 3], line: { i: [curve($g, lo, hi, 120)], p: [$saw] }, pt: { d: [[xs[ys.indexOf(best)], best]], c: end ? [] : [[x, floor]] } }), { 調べた点: xs.length, 見つけた最小: f(best, 3), 下の限り: f(floor, 3) });
    if (best - floor < gap) {
      $draw(`最小と下の限りの差が ${f(best - floor)} になった。これより大きく下がることは、もうない。`, true);
      break;
    }
    if (xs.length < 9 || xs.length % 4 === 0) $draw(`のこぎりのいちばん低い所は x = ${f(x)}。次はここを調べる。`, false);
    const y = Math.sin(x) + Math.sin((10 / 3) * x) * 0.6 + 0.1 * x;
    xs.splice(at + 1, 0, x);
    ys.splice(at + 1, 0, y);
    best = Math.min(best, y);
  }
  return best;
}

export const card: Card = {
  id: "lipschitz-global-search",
  name: "傾きの上限を使う大域探索(ピヤフスキー法)",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(調べる点²)",
  summary: "「これより急な坂はない」と分かっている関数で、調べた点から作る屋根の下の、いちばん低い所を次に調べる。",
  about: [
    "谷がいくつもある関数では、坂を下るだけだと浅い谷で止まる。1972 年、ピヤフスキーとシュバートは、坂の急さに上限があれば、調べた点から左右に下がる直線の下には、関数が決して入らないことを使った。残りの可能性がどれだけあるかも分かるので、答えの保証が付く。",
  ],
  steps: [
    "両端の高さを調べる",
    "調べた点ごとに、上限の傾きで左右へ下がる線を引く",
    "線どうしが交わる、いちばん低い谷を次に調べる",
    "見つけた最小と、谷の底の差が小さくなったら終わり",
  ],
  traits: [
    "長所: 「あと、どれだけ良くなり得るか」が分かる",
    "弱点: 傾きの上限を知らないと使えない",
  ],
  legend: { c: "次に調べる点", p: "下の限り(のこぎり)", d: "いままでの最小", i: "本当の形" },
  input: () => [0, 10, 3.2, 0.3],
  main: piyavskii,
  check: (out: float) => near(out, minOf(range(10001).map((i) => Math.sin(i / 1000) + Math.sin((10 / 3) * (i / 1000)) * 0.6 + 0.1 * (i / 1000))), 0.05),
};
