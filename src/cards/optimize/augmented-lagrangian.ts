import { $, Plane, Plot, f, near, range, series, type Card, type float, type Pt } from "../kit.ts";

function augmented(c: float, rho: float): float[] {
  // 3(x − 1)² + (y − 1.8)² を、x + y = 2 の上で小さくする
  let x = 0.0, y = 0.0, price = 0.0;
  const $path: Pt[] = [[0, 0]], $h: number[] = [];
  for (let t = 1; t <= 8; t++) {
    for (let k = 0; k < 60; k++) {
      const miss = x + y - 2;
      const gx = 6 * (x - 1) + price + rho * miss, gy = 2 * (y - 1.8) + price + rho * miss;
      x -= 0.05 * c * gx;
      y -= 0.05 * c * gy;
    }
    const miss = x + y - 2, $old = price;
    price += rho * miss;
    const $a = $path.push([x, y]), $b = $h.push(Math.abs(miss));
    $(`${t} 回目。点は (${f(x)}, ${f(y)})。条件を ${f(miss, 4)} だけ破ったので、値段を ${f($old, 3)} から ${f(price, 3)} に直す。`, Plane("点の動き", { box: [-0.2, -0.2, 2.2, 2.4], line: { d: [[[-0.2, 2.2], [2.2, -0.2]]], p: [$path.slice()], i: [0.3, 0.6, 0.9].map((r) => range(41).map((k) => [1 + (r / Math.sqrt(3)) * Math.cos((k * Math.PI) / 20), 1.8 + r * Math.sin((k * Math.PI) / 20)] as Pt)) }, pt: { c: [[x, y]], i: [[1, 1.8]] } }), Plot("破った大きさ(横は回数)", { line: { c: [series($h, 1)] }, box: [1, 0, 8, 0.25] }));
  }
  return [x, y];
}

export const card: Card = {
  id: "augmented-lagrangian",
  name: "拡張ラグランジュ法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(回数 × 1 回の計算)",
  summary: "守るべき条件の「破り具合」に罰と値段の両方を付け、値段を少しずつ直して、条件をぴったり守る最小の点を見つける。",
  about: [
    "罰だけで条件を守らせるには、罰をとても大きくしなければならず、計算が不安定になる。1969 年、ヘステネスとパウエルは、罰に加えて「値段」を覚え、破った分だけ値段を上げればよいことを別々に見つけた。罰は中くらいのままで、正確な答えに近づく。",
  ],
  steps: [
    "いまの値段と罰を付けた関数を、小さくする",
    "条件をどれだけ破ったかを見る",
    "値段 = 値段 + 罰の強さ × 破った分",
    "破りがなくなるまでくり返す",
  ],
  traits: [
    "長所: 罰を無限に大きくしなくてよい",
    "仲間: 変数を 2 組に分けて交互に解くと ADMM になる",
  ],
  legend: { c: "いまの点", d: "条件を守る線", p: "通った道" },
  input: () => [1, 4],
  main: augmented,
  check: (out: float[]) => near(out[0], 0.8, 0.01) && near(out[1], 1.2, 0.01),
};
