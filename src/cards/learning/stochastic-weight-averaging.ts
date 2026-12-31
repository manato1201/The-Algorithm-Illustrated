import { $, Plot, f, nextRand, type Card, type int, type float } from "../kit.ts";

function swa(steps: int, begin: int, seed: int): float[] {
  let x = 5.0, y = 4.0, ax = 0.0, ay = 0.0, k = 0, s = seed;
  const $path: [number, number][] = [[5, 4]];
  for (let t = 0; t < steps; t++) {
    s = nextRand(s);
    const nx = (s % 1000) / 250 - 2;
    s = nextRand(s);
    const ny = (s % 1000) / 250 - 2;
    x -= 0.6 * (x + nx);
    y -= 0.6 * (y + ny);
    $path.push([x, y]);
    if (t >= begin) {
      k++;
      ax += (x - ax) / k;
      ay += (y - ay) / k;
    }
    $(t < begin ? `${t + 1} 回目。谷へ近づいている。` : `${t + 1} 回目。谷の周りを動き続ける。通った場所の平均は (${f(ax)}, ${f(ay)})。`, Plot("重みの動き(原点が谷のまん中)", { line: { p: [$path] }, pt: { i: [[0, 0]], c: [[x, y]], d: k ? [[ax, ay]] : [] } }), { いまの距離: f(Math.hypot(x, y)), 平均の距離: k ? f(Math.hypot(ax, ay)) : "—" });
  }
  return [ax, ay];
}

export const card: Card = {
  id: "stochastic-weight-averaging",
  name: "重みの平均化(SWA)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(変数の数)",
  summary: "学習の終わりに通った場所の平均を取り、谷のまん中にある重みを得る。",
  about: [
    "くじ引きで選んだデータで学習すると、重みは谷底の周りをぐるぐる動き続け、止まる所は谷の縁になりがちだ。通った場所を平均すれば、まん中に来る。広い谷のまん中は、新しいデータにも強い。2018 年の、追加の計算がほとんどいらない方法。",
  ],
  steps: [
    "ふつうに学習し、谷の近くまで来る",
    "学習率を下げきらずに動き続け、通った場所を覚える",
    "覚えた場所の平均を、最後の重みにする",
  ],
  traits: [
    "計算量: 平均を 1 つ持つだけ",
    "仲間: 指数移動平均(EMA)で重みをならす方法",
  ],
  legend: { c: "いまの重み", p: "通った場所", d: "平均した重み" },
  big: true,
  input: () => [16, 4, 9],
  main: swa,
  check: (out: float[]) => Math.hypot(...out) < 0.7,
};
