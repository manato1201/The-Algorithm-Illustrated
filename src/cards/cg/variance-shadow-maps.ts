import { $, Bars, f, range, type Card, type int, type float } from "../kit.ts";

function varianceShadow(depth: float[], t: float, half: int): float[] {
  const out: float[] = [];
  for (let i = 0; i < depth.length; i++) {
    let m = 0.0, q = 0.0, n = 0;
    for (let k = i - half; k <= i + half; k++) {
      if (k < 0 || k >= depth.length) continue;
      m += depth[k];
      q += depth[k] * depth[k];
      n++;
    }
    m /= n;
    q /= n;
    const v = Math.max(q - m * m, 0.02);
    let light = 1.0;
    if (t > m + 1e-9) light = v / (v + (t - m) * (t - m));
    out.push(light);
    $(`場所 ${i}。平均の深さ ${f(m)}、散らばり ${f(v)}。床の深さ ${t} ${t > m + 1e-9 ? `は平均より奥なので、光は ${Math.round(light * 100)}%。` : "は平均と同じなので、光は 100%。"}`, Bars("影の表の深さ", depth, { c: i, p: range(depth.length).filter((k) => k !== i && Math.abs(k - i) <= half) }), Bars("光の割合(%)", range(depth.length).map((k) => (k < out.length ? Math.round(out[k] * 100) : 0)), { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "variance-shadow-maps",
  name: "分散シャドウマップ",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点につき O(1)",
  summary: "影の表に、深さとその 2 乗を入れておき、ぼかした値から「光が届く割合の上限」を不等式で見積もって、やわらかい影にする。",
  about: [
    "影の表の深さは、そのままぼかしても意味がなく、やわらかい影には何十回も比べる必要があった。2006 年、ドネリーとローリッツェンは、平均と散らばりが分かれば、統計のチェビシェフの不等式で「どれくらい光が届くか」を見積もれることに気づいた。ふつうの画像と同じように、ぼかしや縮小が使える。",
  ],
  steps: [
    "深さ d と d² を表に入れる",
    "まわりの平均 E(d)・E(d²) を取る",
    "散らばり σ² = E(d²) − E(d)²",
    "点の深さ t が平均より奥なら、光 = σ² ÷ (σ² + (t − 平均)²)",
  ],
  traits: [
    "弱点: 影が 2 重に重なる所で、光が漏れて見える",
  ],
  legend: { c: "いま調べる点", p: "ぼかす範囲", d: "光の割合" },
  input: () => [[9, 9, 9, 9, 4, 4, 4, 4, 9, 9, 9, 9], 9, 1],
  main: varianceShadow,
  check: (out: float[]) => out[1] === 1 && out[5] < 0.05 && out[4] > 0.05 && out[4] < 0.9,
};
