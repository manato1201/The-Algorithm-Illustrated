import { $, Plane, f, nextRand, type Card, type int, type float } from "../kit.ts";

function passiveAggressive(n: int, seed: int): float[] {
  const w = [0.2, -1.0, 0.0], $seen: number[][] = [];
  let s = seed;
  const $l = (v: number[]) => { const [a, b, c] = v, k = Math.hypot(a, b) || 1, px = (-a * c) / (k * k), py = (-b * c) / (k * k); return [px - (b / k) * 9, py + (a / k) * 9, px + (b / k) * 9, py - (a / k) * 9]; };
  for (let t = 0; t < n; t++) {
    s = nextRand(s);
    let x = (s / 2147483647) * 6 - 3;
    s = nextRand(s);
    let y = (s / 2147483647) * 6 - 3;
    const label = x + y * 0.6 - 0.4 > 0 ? 1.0 : -1.0;
    x += label * 0.4;
    y += label * 0.3;
    const got = label * (w[0] * x + w[1] * y + w[2]), loss = Math.max(0.0, 1 - got);
    const $o = [...w];
    $seen.push([x, y, label]);
    if (loss > 0) {
      const step = (loss / (x * x + y * y + 1)) * label;
      w[0] += step * x;
      w[1] += step * y;
      w[2] += step;
    }
    $(loss > 0 ? `余裕は ${f(got)} で、1 に足りない。ちょうど 1 になるまで境目を動かす。` : `余裕は ${f(got)}。十分なので、何もしない。`, Plane("平面の点と境目", { box: [-3.6, -3.6, 3.6, 3.6], pt: { d: $seen.filter((p) => p[2] > 0).map((p) => [p[0], p[1]]), s: $seen.filter((p) => p[2] < 0).map((p) => [p[0], p[1]]), c: [[x, y]] }, seg: { i: loss > 0 ? [$l($o)] : [], p: [$l(w)] } }));
  }
  return w;
}

export const card: Card = {
  id: "passive-aggressive-learning",
  name: "受け身で攻めの学習(PA 法)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "1 件が O(特徴の数)",
  summary: "余裕を持って正しければ何もせず、足りないときだけ、ちょうど足りるまで一気に直す、流れてくるデータ向けの学習。",
  about: [
    "迷惑メールの判定のように、データが次々に流れてくる場面では、全部をためて学び直すのは大変だ。2006 年、クラマーたちは、パーセプトロンの「間違えたら少し直す」を、「この 1 件をちょうど満たす最も小さい直し方」に置きかえた。短い式 1 つで、直す量が自動で決まる。",
  ],
  steps: [
    "点数 × 正解の向き が 1 以上なら、何もしない(受け身)",
    "足りなければ、足りない分 ÷ 特徴の長さ² だけ動かす(攻め)",
    "次の 1 件へ進む",
  ],
  traits: [
    "長所: 学ぶ速さの調整がいらない",
    "弱点: まちがった正解にも全力で合わせる。上限を付けて防ぐ",
  ],
  legend: { d: "種類 +1", s: "種類 −1", c: "いま来た点", i: "直す前の境目", p: "境目" },
  big: true,
  input: () => [18, 5],
  main: passiveAggressive,
  check: (out: float[]) => out.length === 3,
};
