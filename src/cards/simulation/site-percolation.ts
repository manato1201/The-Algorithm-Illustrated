import { $, Table, grid, nextRand, range, type Card, type int } from "../kit.ts";

function percolation(n: int, percent: int, seed: int): int {
  const open = grid(n, n, 0), wet = grid(n, n, 0);
  let s = seed;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      s = nextRand(s);
      if (Math.floor(s / 256) % 100 < percent) open[y][x] = 1;
    }
  }
  const $all = range(n * n).map((i) => [Math.floor(i / n), i % n]), $t = (c: number[][]) => Table("石の断面", open.map((r) => r.map(() => "")), { s: $all.filter(([y, x]) => !open[y][x]), c, d: $all.filter(([y, x]) => wet[y][x] && !c.some((q) => q[0] === y && q[1] === x)) });
  let edge: int[] = [];
  for (let x = 0; x < n; x++) {
    if (open[0][x] === 1) {
      wet[0][x] = 1;
      edge.push(x);
    }
  }
  $(`${percent}% のマスを開けた。上の端から水を流す。`, $t(edge.map((i) => [0, i])));
  let reach = 0;
  while (edge.length > 0) {
    const next: int[] = [];
    for (const v of edge) {
      const y = Math.floor(v / n), x = v % n;
      if (y === n - 1) reach = 1;
      for (const [dy, dx] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
        const a = y + dy, b = x + dx;
        if (a < 0 || b < 0 || a >= n || b >= n || open[a][b] === 0 || wet[a][b] === 1) continue;
        wet[a][b] = 1;
        next.push(a * n + b);
      }
    }
    edge = next;
    if (next.length) $(`となりの開いたマス ${next.length} 個へ広がる。${next.some((v) => v >= n * (n - 1)) ? "下の端に届いた。" : ""}`, $t(next.map((v) => [Math.floor(v / n), v % n])));
  }
  $(reach ? "上から下まで、水が通り抜けた。" : "途中で行き止まり。水は通り抜けない。", $t([]));
  return reach;
}

export const card: Card = {
  id: "site-percolation",
  name: "浸透(パーコレーション)",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "O(マスの数)",
  summary: "でたらめに開けたマスを通って、上から下まで水が抜けるかを調べ、急につながる境目の割合を見つける。",
  about: [
    "1957 年、ブロードベントとハマーズリーは、防毒マスクの炭に気体がどう通るかを考えて、この問題を立てた。開いたマスが 59.3% より少なければ、大きな格子ではまず通らず、多ければほぼ必ず通る。山火事の広がりや電気の通りやすさまで、同じ「急な変わり目」で説明できる。",
  ],
  steps: [
    "割合 p で、マスをくじで開ける",
    "上の端から、開いたとなりのマスへ水を流す",
    "下の端に届いたかを調べる",
  ],
  traits: [
    "境目: 正方形の格子では、およそ 0.5927",
    "計算量: マスを 1 度ずつ見るだけ",
  ],
  legend: { c: "いま水が来たマス", d: "水の通ったマス", s: "閉じたマス" },
  big: true,
  input: () => [11, 62, 7],
  main: percolation,
  check: (out: int) => out === 1 || out === 0,
};
