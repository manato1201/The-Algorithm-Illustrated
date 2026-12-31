import { $, Heat, grid, popcount, type Card, type int } from "../kit.ts";

function latticeGas(n: int, steps: int): int {
  // 向きを 1, 2, 4, 8(右・上・左・下)の足し算で持つ
  let g = grid(n, n, 0);
  for (let y = 5; y < 10; y++) {
    for (let x = 5; x < 10; x++) g[y][x] = 15;
  }
  let total = 0;
  const $c = () => g.map((r) => r.map((v) => popcount(v)));
  $("真ん中に、粒を固めて置く。", Heat("マスの中の粒の数", $c(), {}, 0, 4), { 歩: 0 });
  for (let t = 1; t <= steps; t++) {
    const next = grid(n, n, 0);
    const $hit: number[][] = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let v = g[y][x];
        if (v === 5) v = 10;
        else if (v === 10) v = 5;
        if (v !== g[y][x]) { const $q = $hit.push([y, x]); }
        if ((v & 1) !== 0) next[y][(x + 1) % n] |= 1;
        if ((v & 2) !== 0) next[(y + n - 1) % n][x] |= 2;
        if ((v & 4) !== 0) next[y][(x + n - 1) % n] |= 4;
        if ((v & 8) !== 0) next[(y + 1) % n][x] |= 8;
      }
    }
    g = next;
    total = 0;
    for (const r of g) {
      for (const v of r) total += popcount(v);
    }
    if (t < 5 || t % 2 === 0) $(`${t} 歩目。${$hit.length ? `${$hit.length} か所で正面衝突し、直角に曲がった。` : "ぶつからずに進んだ。"}粒の合計は ${total} のまま。`, Heat("マスの中の粒の数", $c(), { c: $hit }, 0, 4), { 歩: t });
  }
  return total;
}

export const card: Card = {
  id: "hpp-lattice-gas",
  name: "HPP 格子気体",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "上下左右に動く粒が、正面からぶつかったら直角に曲がる、という決まりだけで、気体の広がりをまねる。",
  about: [
    "1973 年、アルディたちは、粒の場所も速さも格子に限れば、整数だけで正確に計算できる気体を作れると示した。数も勢いも必ず保たれる。四角い格子では向きのくせが残るので、のちに六角形の格子になり、いまの流れの計算の方法の 1 つへ育っていった。",
  ],
  steps: [
    "それぞれのマスに、4 つの向きの粒が 1 つずつ入る",
    "正面からの 2 つだけなら、直角の向きに変える",
    "全部の粒が、自分の向きへ 1 マス進む",
  ],
  traits: [
    "保たれるもの: 粒の数と、勢いの合計",
    "弱点: 四角い格子の向きのくせが、流れに出る",
  ],
  legend: { c: "正面からぶつかった所" },
  input: () => [16, 24],
  main: latticeGas,
  check: (out: int) => out === 100,
};
