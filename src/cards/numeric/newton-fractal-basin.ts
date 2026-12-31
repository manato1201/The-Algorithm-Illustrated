import { $, Heat, Table, grid, range, type Card, type int } from "../kit.ts";

function newtonBasin(n: int, rounds: int): int[][] {
  const out = grid(n, n, -1), half = Math.floor(n / 2);
  const $n = grid(n, n, 0);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let x = (c - half) * 0.3 + 0.01, y = (half - r) * 0.3 + 0.0001;
      for (let t = 0; t < rounds; t++) {
        // z − (z³ − 1) ÷ 3z² = (2z + 1/z²) ÷ 3
        const a = x * x - y * y, b = 2 * x * y, d = a * a + b * b;
        const nx = (2 * x + a / d) / 3, ny = (2 * y - b / d) / 3;
        if (Math.abs(nx - x) + Math.abs(ny - y) > 0.01) $n[r][c]++;
        x = nx;
        y = ny;
      }
      out[r][c] = x > 0.5 ? 0 : y > 0 ? 1 : 2;
    }
    $(`${r + 1} 行目。それぞれのマスから始めて、着いた根の番号を書いた。`, Table("着いた根(0: 右、1: 左上、2: 左下)", out.map((q) => q.map((v) => (v < 0 ? null : v))), { c: range(n).map((c) => [r, c]) }), Heat("着くまでの回数", $n, undefined, 0, 12));
  }
  return out;
}

export const card: Card = {
  id: "newton-fractal-basin",
  name: "ニュートン法の吸い込み域",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "O(点の数 × 回数)",
  summary: "どこから始めるとどの根に着くかを塗り分けると、境目が無限に入り組んだ模様になる。",
  about: [
    "1879 年、ケイリーは「ニュートン法をどこから始めたら、どの根に着くか」を調べた。2 次式なら、ただ半分に分かれるだけだったが、3 次式では答えを出せなかった。計算機で塗ってみると、境目のどこを拡大しても 3 つの色が現れるフラクタルだった。",
  ],
  steps: [
    "複素平面のマスごとに、そこからニュートン法を始める",
    "どの根に着いたかを番号で書く",
    "着くまでの回数を濃さで表す",
  ],
  traits: [
    "教訓: 初めの場所のわずかな違いで、行き先が変わる",
    "境目: どの点のそばにも、3 つの根すべての領域がある",
  ],
  legend: { c: "いま計算した行", p: "根のそば" },
  input: () => [11, 24],
  main: newtonBasin,
  check: (out: int[][], n: int) => out.length === n && range(n).every((r) => range(n).every((c) => out[r][c] === out[n - 1 - r][c] || (out[r][c] > 0 && out[n - 1 - r][c] > 0))) && out[(n - 1) / 2][n - 1] === 0,
};
