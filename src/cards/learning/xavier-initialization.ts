import { $, Plot, f, nextRand, series, type Card, type int, type float } from "../kit.ts";

function spreadThrough(n: int, layers: int, seed: int): float[] {
  const out: float[] = [], scale = [1.0, 1.5, 0.6];
  const $h: number[][] = [[], [], []];
  for (const k of scale) {
    let s = seed, x: float[] = [], wide = 1.0;
    for (let i = 0; i < n; i++) x.push(i % 2 === 0 ? 1.0 : -1.0);
    const $i = scale.indexOf(k), $p = $h[$i].push(1);
    for (let l = 1; l <= layers; l++) {
      const y: float[] = [];
      wide = 0;
      for (let i = 0; i < n; i++) {
        let v = 0.0;
        for (const q of x) {
          s = nextRand(s);
          const u = s / 2147483647;
          s = nextRand(s);
          v += (q * k * Math.sqrt(-2 * Math.log(u)) * Math.cos((2 * Math.PI * s) / 2147483647)) / Math.sqrt(n);
        }
        y.push(v);
        wide += (v * v) / n;
      }
      x = y;
      wide = Math.sqrt(wide);
      $h[$i].push(wide);
      if (l % 2 === 0 || l === 1) $(`重みを ${k} 倍にしたとき、${l} 層目を通った値の広がりは ${f(wide, 3)}。`, Plot("値の広がり(縦は 10 の何乗か、横は層)", { box: [0, -3, layers, 2.5], line: { d: [series($h[0].map((v) => Math.log10(v)))], s: [series($h[1].map((v) => Math.log10(v)))], p: [series($h[2].map((v) => Math.log10(v)))] }, pt: { c: [[l, Math.log10(wide)]] } }), Plot("この層の値", { box: [0, -3, n, 3], pt: { c: x.map((v, i) => [i, Math.max(-3, Math.min(3, v))]) } }));
    }
    out.push(wide);
  }
  return out;
}

export const card: Card = {
  id: "xavier-initialization",
  name: "重みの初めの決め方(ザビエル)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(層の数 × 部品の数²)",
  summary: "初めの重みの広がりを、つながりの数の平方根に反比例させ、何層通しても値が消えたり爆発したりしないようにする。",
  about: [
    "初めの重みが少し大きいだけで、層を重ねると値は何万倍にもなり、少し小さいと 0 に消えて学べない。2010 年、グロロットとベンジオは、層の前後で値の広がりを保つ条件から、ちょうどよい大きさを式で出した。深いネットワークを、初めから学べるようにした地味で大切な工夫。",
  ],
  steps: [
    "つながりの数 n を数える",
    "広がりが 1 ÷ √n になるように、くじで重みを決める",
    "層を通しても、値の広がりが 1 のまま保たれる",
  ],
  traits: [
    "負を 0 にする関数を使うとき: 半分が消えるので √(2/n) にする(He の方法)",
    "ずれると: 1.5 倍なら 10 層で約 58 倍、0.6 倍なら約 1/165",
  ],
  legend: { d: "ちょうどよい広がり", s: "1.5 倍", p: "0.6 倍", c: "いまの層" },
  big: true,
  input: () => [24, 10, 3],
  main: spreadThrough,
  check: (out: float[]) => out[0] > 0.3 && out[0] < 3 && out[1] > 15 && out[2] < 0.05,
};
