import { $, Plot, f, range, series, type Card, type int, type float } from "../kit.ts";

function sawBlep(step: float, n: int): float[] {
  const out: float[] = [];
  const $raw: number[] = [], $fix: [number, number][] = [];
  let phase = 0.0;
  for (let i = 0; i < n; i++) {
    let v = 2 * phase - 1;
    $raw.push(v);
    let near = false;
    if (phase < step) {
      const d = phase / step;
      v -= 2 * d - d * d - 1;
      near = true;
    } else if (phase > 1 - step) {
      const d = (phase - 1) / step;
      v -= d * d + 2 * d + 1;
      near = true;
    }
    out.push(v);
    if (near) $fix.push([i, v]);
    phase += step;
    if (phase >= 1) phase -= 1;
    if (near || i === n - 1) $(near ? `段差のすぐそば。${f($raw[i])} を ${f(v)} に直して、角を丸める。` : "段差のまわりだけが丸くなった。", Plot("のこぎり波", { line: { s: [series($raw)], d: [series(out)] }, pt: { p: $fix } }));
  }
  return out;
}

export const card: Card = {
  id: "polyblep-antialiasing",
  name: "PolyBLEP",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "1 標本が O(1)",
  summary: "のこぎり波の急な段差のまわりだけを小さな曲線で丸め、耳ざわりな折り返しの音を減らす。",
  about: [
    "計算機で急な段差のある波を作ると、本当はないはずの低い音が混ざる(折り返し雑音)。段差に、あらかじめ計算した「帯域を限った段差」を足せば消えるが、表が必要になる。2007 年ごろ、段差の前後 1 標本だけを 2 次式で直す簡単な方法が示され、広く使われるようになった。",
  ],
  steps: [
    "位相を進めて、ふつうののこぎり波を作る",
    "段差の直後と直前の 1 標本だけを見つける",
    "段差からの距離を使った 2 次式で、値を直す",
  ],
  traits: [
    "計算量: 段差のまわりだけなので、ほとんど増えない",
    "使いどころ: ソフトウェアのシンセサイザー",
  ],
  legend: { s: "直す前", d: "直した後", p: "直した標本" },
  input: () => [0.14, 30],
  main: sawBlep,
  check: (out: float[]) => range(29).every((i) => Math.abs(out[i + 1] - out[i]) < 1.9),
};
