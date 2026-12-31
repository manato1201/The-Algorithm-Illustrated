import { $, Table, eq, grid, nextRand, range, type Card, type int, type bool } from "../kit.ts";

function start(n: int, seed: int): int[][] {
  const g = grid(n, n, 0);
  let s = seed;
  for (let y = 4; y < 8; y++) {
    for (let x = 4; x < 8; x++) {
      s = nextRand(s);
      g[y][x] = Math.floor(s / 512) % 2;
    }
  }
  return g;
}
function turn(g: int[][], shift: int, back: bool): int[][] {
  const n = g.length, out = grid(n, n, 0);
  for (let y = shift; y < n + shift; y += 2) {
    for (let x = shift; x < n + shift; x += 2) {
      const y2 = (y + 1) % n, x2 = (x + 1) % n, a = y % n, b = x % n;
      const c = g[a][b] + g[a][x2] + g[y2][b] + g[y2][x2];
      const flip = c === 2 ? 0 : 1, spin = back ? c === 1 : c === 3;
      out[a][b] = (spin ? g[y2][x2] : g[a][b]) ^ flip;
      out[y2][x2] = (spin ? g[a][b] : g[y2][x2]) ^ flip;
      out[a][x2] = (spin ? g[y2][b] : g[a][x2]) ^ flip;
      out[y2][b] = (spin ? g[a][x2] : g[y2][b]) ^ flip;
    }
  }
  return out;
}
function critters(n: int, steps: int, seed: int): int[][] {
  let g = start(n, seed);
  const $see = (say: string, old: number[][]) => $(say, Table("世界", g.map((r) => r.map(() => "")), { c: range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] && !old[y][x]), d: range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] && old[y][x]) }));
  $see("真ん中に、でたらめなかたまりを置く。", g);
  for (let t = 0; t < steps; t++) {
    const $o = g;
    g = turn(g, t % 2, false);
    $see(`${t + 1} 歩進めた。区切りを${t % 2 ? "ずらして" : "そのまま"}当てはめる。裏返しなので、1 歩ごとに白黒が逆になる。`, $o);
  }
  for (let t = steps - 1; t >= 0; t--) {
    const $o = g;
    g = turn(g, t % 2, true);
    if (t % 2 === 0) $see(t ? `逆向きに戻す。${t} 歩目の状態になった。` : "全部戻すと、始まりと 1 マスも違わない。", $o);
  }
  return g;
}

export const card: Card = {
  id: "critters-block-automaton",
  name: "クリッターズ(元に戻せる決まり)",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "2 × 2 のかたまりごとに入れ替え、かたまりの区切りを毎回ずらすことで、時間を逆に進められる世界を作る。",
  about: [
    "ふつうの格子の世界は、進めると前の状態が分からなくなる。1987 年ごろ、トフォリとマーゴラスは、2 × 2 のかたまりを 1 対 1 で入れ替えれば、必ず元に戻せると示した。物理の法則も元に戻せるので、熱や計算と時間の向きの関係を考える道具になっている。",
  ],
  steps: [
    "格子を 2 × 2 のかたまりに区切る",
    "1 が 2 個ならそのまま、ほかは全部を裏返す(3 個なら 180 度も回す)",
    "次は、区切りを斜めに 1 マスずらす",
  ],
  traits: [
    "戻し方: 同じ決まりを、逆の順で当てはめる",
    "性質: 中身が 1 対 1 で移るので、情報が失われない",
  ],
  legend: { d: "1 のマス", c: "いまの区切りで変わったマス" },
  big: true,
  input: () => [12, 14, 5],
  main: critters,
  check: (out: int[][]) => eq(out, start(12, 5)),
};
