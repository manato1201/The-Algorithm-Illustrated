import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function leapfrog(h: float, steps: int): float[] {
  let x = 1.0, y = 0.0, vx = 0.0, vy = 0.8;
  const $path: [number, number][] = [[x, y]], $e: number[] = [];
  let r3 = Math.sqrt(x * x + y * y);
  r3 = r3 * r3 * r3;
  vx -= (h * x) / r3 / 2;
  vy -= (h * y) / r3 / 2;
  $("速度だけ、半歩先へ進めておく。", Plot("惑星の道(原点が太陽)", { line: { p: [$path] }, pt: { d: [[0, 0]], c: [[x, y]] } }));
  for (let i = 1; i <= steps; i++) {
    x += h * vx;
    y += h * vy;
    r3 = Math.sqrt(x * x + y * y);
    const $r = r3;
    r3 = r3 * r3 * r3;
    $e.push(((vx - (h * x) / r3 / 2) ** 2 + (vy - (h * y) / r3 / 2) ** 2) / 2 - 1 / $r);
    vx -= (h * x) / r3;
    vy -= (h * y) / r3;
    $path.push([x, y]);
    if (i % 4 === 0) $(`${i} 歩目。太陽に近いほど速く動く。`, Plot("惑星の道(原点が太陽)", { line: { p: [$path] }, pt: { d: [[0, 0]], c: [[x, y]] } }), Plot("エネルギー(ほぼ一定)", { line: { c: [series($e, 1)], i: [[[0, -0.6], [steps, -0.6]], [[0, -0.76], [steps, -0.76]]] } }), { 太陽までの距離: f($r) });
  }
  // 半歩先の速度を戻す
  return [x, y, vx + (h * x) / r3 / 2, vy + (h * y) / r3 / 2];
}

export const card: Card = {
  id: "leapfrog-integration",
  name: "蛙とび法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩が O(1)",
  summary: "場所と速度を半歩ずつずらして交互に進め、時間を逆にたどれるほど正確に動かす。",
  about: [
    "場所と速度を同じ時刻で計算すると、どちらかの情報が古くなる。速度を半歩先の時刻に置けば、いつも「ちょうど真ん中の時刻の速度」で場所を動かせる。同じ手間で正確さが 1 段上がり、逆向きに計算すると元に戻る。星の動きや分子の計算の標準。",
  ],
  steps: [
    "速度を半歩だけ進めておく",
    "その速度で場所を 1 歩、新しい場所の力で速度を 1 歩進める",
    "最後に速度を半歩戻して、時刻をそろえる",
  ],
  traits: [
    "正確さ: 2 次。エネルギーが長く保たれる",
    "仲間: ベルレ法と、同じ軌道になる",
  ],
  legend: { c: "惑星", p: "通った道", d: "太陽" },
  input: () => [0.15, 60],
  main: leapfrog,
  check: (out: float[]) => Math.abs((out[2] ** 2 + out[3] ** 2) / 2 - 1 / Math.hypot(out[0], out[1]) - (0.8 ** 2 / 2 - 1)) < 0.03,
};
