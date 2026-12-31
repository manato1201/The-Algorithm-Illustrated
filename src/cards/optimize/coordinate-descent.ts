import { $, Plot, Table, f, near, range, type Card, type int, type float } from "../kit.ts";

function coordinateDescent(start: int[], rounds: int): float[] {
  // f(x, y) = x² + xy + y² − x + y を最小にする
  let x = start[0] + 0.0, y = start[1] + 0.0;
  const $path: number[][] = [[x, y]];
  const $h = range(11).map((r) => range(11).map((c) => { const a = c - 5, b = 5 - r; return Math.round(a * a + a * b + b * b - a + b); })), $see = () => [Plot("等高線の代わりに、通った道", { line: { p: [$path.map(([a, b]) => [a, b] as [number, number])] }, pt: { c: [[x, y]], d: [[1, -1]], i: [[-5, 5], [5, -5]] } }), Table("関数の値(中央が原点)", $h, { c: [[5 - Math.round(y), 5 + Math.round(x)]] })] as const;
  $("左上から始める。値がいちばん小さい所をめざす。", ...$see());
  for (let k = 0; k < rounds; k++) {
    if (k % 2 === 0) x = (1 - y) / 2;
    else y = (-1 - x) / 2;
    $path.push([x, y]);
    $(k % 2 === 0 ? `y を止めて、x だけの最小の場所 ${f(x, 2)} へ。` : `x を止めて、y だけの最小の場所 ${f(y, 2)} へ。`, ...$see(), { 値: f(x * x + x * y + y * y - x + y, 3) });
  }
  return [x, y];
}

export const card: Card = {
  id: "coordinate-descent",
  name: "座標降下法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "1 回が O(変数の数)",
  summary: "変数を 1 つずつ順番に、ほかを止めたまま最もよい値へ動かす。",
  about: [
    "たくさんの変数を同時に動かす向きを決めるには、勾配や行列の計算がいる。1 つだけ動かすなら、ただの 2 次式の頂点を求めるだけで済むことが多い。単純だが、Lasso 回帰などでは今も最速の方法の 1 つ。",
  ],
  steps: [
    "動かす変数を 1 つ選ぶ",
    "ほかを止めて、その変数だけの最小の場所へ移る",
    "次の変数へ。変わらなくなるまでくり返す",
  ],
  traits: [
    "長所: 学習率がいらない",
    "弱点: 谷が斜めだと、階段のように細かく進む",
  ],
  legend: { c: "いまの場所", p: "通った道" },
  input: () => [[-4, 4], 8],
  main: coordinateDescent,
  check: (out: float[]) => near(out[0], 1, 0.05) && near(out[1], -1, 0.05),
};
