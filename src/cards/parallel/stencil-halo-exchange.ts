import { $, Bars, Table, range, type Card, type int, type float } from "../kit.ts";

function stencil(heat: int[], machines: int, steps: int): float[] {
  const n = heat.length, size = Math.floor(n / machines);
  let a: float[] = [];
  for (const h of heat) a.push(h + 0.0);
  const $see = () => range(machines).map((m) => Bars(`計算機 ${m}`, a.slice(m * size, (m + 1) * size).map((v) => Math.round(v))));
  for (let t = 0; t < steps; t++) {
    const next = [...a];
    const $h = Table("送り合った縁の値(左から、右から)", range(machines).map((m) => [m ? Math.round(a[m * size - 1]) : "壁", m < machines - 1 ? Math.round(a[(m + 1) * size]) : "壁"]), { s: range(machines).flatMap((m) => [...(m ? [[m, 0]] : []), ...(m < machines - 1 ? [[m, 1]] : [])]) }, range(machines).map((m) => `計算機 ${m}`), ["左の縁", "右の縁"]);
    if (t === 0) $("となりの計算機と、端の値を送り合う。", $h, ...$see());
    for (let m = 0; m < machines; m++) {
      for (let k = 0; k < size; k++) {
        const i = m * size + k;
        const l = i > 0 ? a[i - 1] : a[i], r = i < n - 1 ? a[i + 1] : a[i];
        next[i] = a[i] + 0.25 * (l - 2 * a[i] + r);
      }
    }
    a = next;
    $(`${t + 1} 段目: 縁をもらってから、全員が同時に自分のマスを計算する。`, $h, ...range(machines).map((m) => Bars(`計算機 ${m}`, a.slice(m * size, (m + 1) * size).map((v) => Math.round(v)), { c: range(size) })));
  }
  return a;
}

export const card: Card = {
  id: "stencil-halo-exchange",
  name: "ステンシル計算と縁の交換",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "1 段が O(n ÷ 台数)",
  summary: "マスを分けて受け持ち、となりの端の値だけを毎回送り合いながら、同時に計算を進める。",
  about: [
    "天気や熱の計算では、どのマスも、となりのマスの値から次の値を決める。場所を区切って何台もの計算機に分けると、区切りの所だけ、となりの計算機の値がいる。端の 1 列だけを写しておけば、ほとんどの計算が通信なしで進む。大規模な計算の基本の形。",
  ],
  steps: [
    "マスを、台数で等しく分ける",
    "となりの計算機と、端の値(縁)を送り合う",
    "それぞれが同時に、自分の受け持ちを計算する。くり返す",
  ],
  traits: [
    "通信の量: 受け持ちの大きさではなく、縁の長さで決まる",
    "こつ: 縁を何列も写しておけば、通信の回数を減らせる",
  ],
  legend: { s: "送り合った縁", c: "計算したマス" },
  input: () => [[0, 0, 80, 0, 0, 0, 0, 0, 0, 40, 0, 0], 3, 5],
  main: stencil,
  check: (out: float[]) => out.length === 12 && out.every((v) => v >= 0 && v <= 80),
};
