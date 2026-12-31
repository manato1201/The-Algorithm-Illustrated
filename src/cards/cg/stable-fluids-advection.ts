import { $, Heat, f, grid, maxOf, sum, type Card, type int, type float } from "../kit.ts";

function advect(n: int, steps: int, dt: float): float[][] {
  let d = grid(n, n, 0.0);
  const mid = (n - 1) / 2;
  for (let r = 1; r < 4; r++) {
    for (let c = 4; c < 7; c++) d[r][c] = 1;
  }
  for (let t = 0; t <= steps; t++) {
    if (t % 2 === 0) {
      const $top = Math.max(...d.flat());
      $(t === 0 ? "渦の上の方に、煙の固まりを置く。" : `${t} 歩目。マスごとに流れをさかのぼって読む。いちばん濃い所は ${f($top)}。`, Heat("煙の濃さ", d.map((r) => r.map((v) => +v.toFixed(2))), { c: d.flatMap((r, y) => r.flatMap((v, x) => (v > $top * 0.8 ? [[y, x]] : []))) }, 0, 1), { 煙の合計: f(sum(d.flat())) });
    }
    const next = grid(n, n, 0.0);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        // 渦の流れ: 中心のまわりを回る
        const u = -(r - mid) * 0.35, v = (c - mid) * 0.35;
        const x = Math.max(0, Math.min(n - 1.001, c - u * dt)), y = Math.max(0, Math.min(n - 1.001, r - v * dt));
        const x0 = Math.floor(x), y0 = Math.floor(y), a = x - x0, b = y - y0;
        next[r][c] = (1 - b) * ((1 - a) * d[y0][x0] + a * d[y0][x0 + 1]) + b * ((1 - a) * d[y0 + 1][x0] + a * d[y0 + 1][x0 + 1]);
      }
    }
    d = next;
  }
  return d;
}

export const card: Card = {
  id: "stable-fluids-advection",
  name: "さかのぼって運ぶ流れ(ステイブルフルイド)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 歩が O(マスの数)",
  summary: "マスごとに「この場所の煙は、少し前にどこにいたか」をさかのぼって読み取り、どんなに大きな歩幅でも壊れない流れを作る。",
  about: [
    "煙を前へ運ぶふつうの計算は、歩幅を大きくすると値が暴れて爆発してしまう。1999 年、スタムは、マスの中心から流れを逆にたどり、元の場所の値を混ぜて読む方法を示した。混ぜた値は元の最大を超えないので、必ず安定する。ゲームや映像で、その場で計算する煙や炎が当たり前になった。",
  ],
  steps: [
    "マスの中心から、流れを歩幅の分だけ逆にたどる",
    "着いた所の、まわりのマスの値を混ぜて読む",
    "それを新しい値にする",
    "全部のマスで行い、くり返す",
  ],
  traits: [
    "代わりに失う物: 混ぜるたびに、細かい渦や形がぼやける",
  ],
  legend: { c: "煙の濃いマス" },
  model: "決まった渦の流れで煙だけを運ぶ部分を見せている。流れ自身の計算は省いている。",
  input: () => [11, 24, 0.5],
  main: advect,
  check: (out: float[][]) => sum(out.flat()) > 3 && maxOf(out.flat()) <= 1,
};
