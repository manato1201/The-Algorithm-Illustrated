import { $, Bars, Plot, curve, f, fill, near, nextRand, range, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function sliceSample(times: int, wide: float, seed: int): float[] {
  let s = seed, x = 0.0;
  const out: float[] = [], many = fill(16, 0);
  const $f = (v: number) => 0.4 * Math.exp(-((v + 1.5) ** 2) / 0.6) + 0.6 * Math.exp(-((v - 1.6) ** 2) / 1.2);
  for (let t = 1; t <= times; t++) {
    const high = 0.4 * Math.exp(-Math.pow(x + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(x - 1.6, 2) / 1.2);
    s = nextRand(nextRand(s));
    const u = (high * s) / 2147483647;
    s = nextRand(nextRand(s));
    let l = x - (wide * s) / 2147483647, r = l + wide;
    while (0.4 * Math.exp(-Math.pow(l + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(l - 1.6, 2) / 1.2) > u) l -= wide;
    while (0.4 * Math.exp(-Math.pow(r + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(r - 1.6, 2) / 1.2) > u) r += wide;
    const $l = l, $r = r, $cut: Pt[] = [];
    const old = x;
    while (true) {
      s = nextRand(nextRand(s));
      x = l + ((r - l) * s) / 2147483647;
      if (0.4 * Math.exp(-Math.pow(x + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(x - 1.6, 2) / 1.2) > u) break;
      const $a = $cut.push([x, u]);
      if (x < old) l = x;
      else r = x;
    }
    out.push(x);
    const k = Math.floor((x + 4) * 2);
    if (k >= 0 && k < 16) many[k]++;
    if (t <= 6 || t % 50 === 0) $(`${t} 回目。高さ ${f(u)} で横に切り、${f($l)}〜${f($r)} の中から ${f(x)} を引く。${$cut.length ? `${$cut.length} 回、山の外に出て幅を縮めた。` : ""}`, Plot("山の形と、切った範囲", { line: { i: [curve($f, -4, 4, 80)], p: [[[$l, u], [$r, u]]] }, pt: { s: $cut, c: [[x, u]], i: [[old, 0]] }, box: [-4, 0, 4, 0.65] }), Bars("引いた数(−4〜4)", many, { d: range(16) }));
  }
  return out;
}

export const card: Card = {
  id: "slice-sampling",
  name: "スライスサンプリング",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "1 点に 数回の計算",
  summary: "山の下から高さをくじで決め、その高さで山を横に切った範囲から次の点を引く。歩幅を決めなくても、ひとりでに合う。",
  about: [
    "ふつうの山登りのくじ引きは、歩幅が小さいと進まず、大きいと断られてばかりになり、調整が難しい。2003 年、ニールは「山の形の下から、同じ確からしさで点を選ぶ」と考え、縦と横を代わる代わる引く方法をまとめた。切った幅に合わせて、動く大きさが自然に決まる。",
  ],
  steps: [
    "いまの点の高さより低い所に、高さ u をくじで決める",
    "u より高い範囲を含むまで、左右に幅を広げる",
    "幅の中からくじで引き、u より低ければ、その分だけ幅を縮めて引き直す",
    "当たった所を次の点にする",
  ],
  traits: [
    "長所: 断られて同じ所に留まることがない",
  ],
  legend: { i: "山の形", p: "切った範囲", c: "新しい点", s: "縮めた点", d: "集まった数" },
  big: true,
  input: () => [300, 1, 3],
  main: sliceSample,
  check: (out: float[]) => near(sum(out) / out.length, 0.607, 0.2) && out.some((v) => v < -1) && out.some((v) => v > 2),
};
