import { $, Plot, f, near, type Card, type int, type float } from "../kit.ts";

function patternSearch(start: int[], first: float, stop: float): float[] {
  let x = start[0] + 0.0, y = start[1] + 0.0, step = first;
  let best = (x - 1) * (x - 1) + 2 * (y + 2) * (y + 2);
  const $path: number[][] = [[x, y]];
  while (step >= stop) {
    let nx = x, ny = y, low = best;
    for (let d = 0; d < 4; d++) {
      const tx = x + (d === 0 ? step : d === 1 ? -step : 0), ty = y + (d === 2 ? step : d === 3 ? -step : 0);
      const v = (tx - 1) * (tx - 1) + 2 * (ty + 2) * (ty + 2);
      if (v < low) {
        low = v;
        nx = tx;
        ny = ty;
      }
    }
    const moved = low < best;
    $(moved ? `歩幅 ${step} で 4 方向を試し、よくなる方へ移る。` : `歩幅 ${step} では、どこもよくならない。歩幅を半分にする。`, Plot("探す場所", { line: { p: [$path as [number, number][]] }, pt: { i: [[x + step, y], [x - step, y], [x, y + step], [x, y - step]], c: [[x, y]], s: moved ? [[nx, ny]] : [] } }), { 歩幅: step, 値: f(low, 2) });
    if (moved) {
      x = nx;
      y = ny;
      best = low;
      $path.push([x, y]);
    } else {
      step /= 2;
    }
  }
  return [x, y];
}

export const card: Card = {
  id: "pattern-search",
  name: "パターンサーチ",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "評価回数による",
  summary: "いまの場所の上下左右を試し、よければ移り、だめなら歩幅を半分にする。",
  about: [
    "1961 年、式の分からない装置の調整を計算機でするために考えられた。人がつまみを少し回して様子を見るのと同じ動きなので、とても分かりやすく、どんな関数にも使える。",
  ],
  steps: [
    "いまの場所から、決めた歩幅で上下左右を試す",
    "よくなる場所があれば移る",
    "どこもよくなければ、歩幅を半分にする",
  ],
  traits: [
    "長所: 微分も連続性もいらない",
    "弱点: 変数が増えると、試す回数が増える",
  ],
  legend: { c: "いまの場所", s: "移った先", p: "通った道" },
  input: () => [[-5, 4], 4, 0.4],
  main: patternSearch,
  check: (out: float[]) => near(out[0], 1, 0.6) && near(out[1], -2, 0.6),
};
