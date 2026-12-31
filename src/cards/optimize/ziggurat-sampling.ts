import { $, Bars, Plot, curve, f, fill, near, nextRand, range, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function ziggurat(layers: int, times: int, seed: int): float[] {
  // 箱の広さ v がそろう右はし r を、二分探索で決める
  let lo = 1.5, hi = 4.0;
  const edge = fill(layers + 1, 0.0);
  for (let t = 0; t < 60; t++) {
    const r = (lo + hi) / 2;
    // いちばん下の段は [0, r] × f(r) の箱とみなす
    const v = r * Math.exp((-r * r) / 2);
    let y = Math.exp((-r * r) / 2), x = r, over = false;
    edge[1] = r;
    for (let k = 2; k <= layers; k++) {
      y += v / x;
      if (y >= 1) {
        over = true;
        edge[k] = 0;
        continue;
      }
      x = Math.sqrt(-2 * Math.log(y));
      edge[k] = x;
    }
    if (over) lo = r;
    else hi = r;
  }
  edge[0] = edge[1];
  edge[layers] = 0;
  const out: float[] = [];
  let s = seed, easy = 0, tries = 0;
  const $f = (x: number) => Math.exp((-x * x) / 2), $box = range(layers).map((k) => { const y0 = k ? $f(edge[k]) : 0, y1 = k + 1 < layers ? $f(edge[k + 1]) : 1; return [[0, y0], [edge[k], y0], [edge[k], y1], [0, y1]] as Pt[]; });
  while (out.length < times) {
    s = nextRand(nextRand(s));
    const k = Math.floor(s / 8) % layers;
    s = nextRand(nextRand(s));
    const x = (edge[k] * s) / 2147483647;
    s = nextRand(nextRand(s));
    const lo2 = k === 0 ? 0 : Math.exp((-edge[k] * edge[k]) / 2), hi2 = k + 1 < layers ? Math.exp((-edge[k + 1] * edge[k + 1]) / 2) : 1;
    const y = lo2 + ((hi2 - lo2) * s) / 2147483647;
    const inside = x < edge[k + 1], ok = inside || y < Math.exp((-x * x) / 2);
    tries++;
    if (inside) easy++;
    if (ok) out.push(x);
    if (tries <= 10 || tries % 60 === 0) $(inside ? `${k} 段目の箱で ${f(x)}。すぐ上の段より内側なので、比べるだけで決まり。` : ok ? `${k} 段目の箱で ${f(x)}。はしの部分なので、山形の下かを確かめる。下だった。` : `${k} 段目の箱で ${f(x)}。山形の外に出た。引き直す。`, Plot("山形と、積んだ箱(右半分)", { line: { i: [curve($f, 0, 3, 60)], p: $box }, pt: { [ok ? "d" : "s"]: [[x, y]] }, box: [0, 0, 3, 1.05] }), Bars("引いた数(0〜3)", range(12).map((q) => out.filter((v) => Math.floor(v * 4) === q).length), { c: ok ? Math.min(11, Math.floor(x * 4)) : -1 }), { "比べるだけで済んだ割合": `${Math.round((100 * easy) / tries)}%` });
  }
  return out;
}

export const card: Card = {
  id: "ziggurat-sampling",
  name: "ジッグラト法(積んだ箱でくじを引く)",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "平均 O(1)",
  summary: "山形の下を、同じ広さの横長の箱で段々に覆っておき、ほとんどの場合に箱の中かどうかを見るだけで、正規分布の数を引く。",
  about: [
    "正規分布の数を大量に使う計算では、対数や三角関数の手間が積もる。1984 年と 2000 年に、マルサグリアとツァンは、古代メソポタミアの段々の塔(ジッグラト)のように箱を積む方法を発表した。ほとんどの場合、掛け算 1 回と比べる 1 回だけで済み、多くの言語の標準の道具に入っている。",
  ],
  steps: [
    "山形の下を、同じ広さの箱に分けておく",
    "箱を 1 つ、くじで選ぶ",
    "箱の中の横の位置をくじで決める",
    "すぐ上の段より内側なら、そのまま決まり",
    "外側なら、山形の下かどうかを確かめる。だめならやり直す",
  ],
  traits: [
    "大事な点: 箱の広さが同じなので、選び方はどれも同じ確率",
  ],
  legend: { p: "箱", c: "いま引いた点", d: "決まった点", s: "やり直しの点", i: "山形" },
  model: "箱は 8 段で、右半分だけを使い、遠くの裾は切っている。",
  big: true,
  input: () => [8, 400, 3],
  main: ziggurat,
  check: (out: float[]) => near(sum(out.map((v) => v * v)) / out.length, 1, 0.2),
};
