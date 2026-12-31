import { $, Heat, Table, grid, type Card, type int, type float } from "../kit.ts";

function slic(img: int[][], step: int, rounds: int): int[][] {
  const n = img.length, label = grid(n, n, 0), center: float[][] = [];
  for (let y = Math.floor(step / 2); y < n; y += step) {
    for (let x = Math.floor(step / 2); x < n; x += step) center.push([y + 0.0, x + 0.0, img[y][x] + 0.0]);
  }
  const $c = () => center.map((c) => [Math.min(n - 1, Math.round(c[0])), Math.min(n - 1, Math.round(c[1]))]);
  $("中心を等間隔に置く。", Heat("画像と、粒の中心", img, { d: $c() }, 0, 10), Table("粒の番号", label));
  for (let t = 0; t < rounds; t++) {
    let moved = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let best = 0, low: float = 1e18;
        for (let k = 0; k < center.length; k++) {
          const dy = y - center[k][0], dx = x - center[k][1], dc = img[y][x] - center[k][2];
          if (Math.abs(dy) > 2 * step || Math.abs(dx) > 2 * step) continue;
          const d = dc * dc + ((dy * dy + dx * dx) * 2) / step;
          if (d < low) {
            low = d;
            best = k;
          }
        }
        if (label[y][x] !== best) moved++;
        label[y][x] = best;
      }
    }
    $(`${t + 1} 回目。色と場所の近い中心に割り当てた。変わったのは ${moved} 画素。`, Heat("画像と、粒の中心", img, { d: $c() }, 0, 10), Table("粒の番号", label));
    if (moved === 0) break;
    for (let k = 0; k < center.length; k++) {
      let a = 0, b = 0, c = 0, m = 0;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (label[y][x] !== k) continue;
          a += y;
          b += x;
          c += img[y][x];
          m++;
        }
      }
      if (m > 0) center[k] = [a / m, b / m, c / m];
    }
    $("中心を、粒の平均の場所と色に動かした。", Heat("画像と、粒の中心", img, { c: $c() }, 0, 10), Table("粒の番号", label));
  }
  return label;
}

export const card: Card = {
  id: "slic-superpixels",
  name: "SLIC スーパーピクセル",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(画素数 × 回数)",
  summary: "画像を、色のそろった同じくらいの大きさの粒に分け、後の処理を軽くする。",
  about: [
    "1 画素ずつ考えるには、画像は大きすぎる。色の似た近くの画素をまとめて数百個の粒にすれば、輪郭を守ったまま計算を減らせる。2010 年の SLIC は、k-means 法で「近くだけを探す」ことにして、画素の数に比例する速さを実現した。",
  ],
  steps: [
    "中心を等間隔に置く",
    "各画素を、色と場所の両方が近い中心に割り当てる(近くの中心だけ調べる)",
    "中心を平均に動かして、くり返す",
  ],
  traits: [
    "計算量: 中心の数によらず、画素数に比例",
    "調整: 場所の重みを大きくすると、粒が四角に近づく",
  ],
  legend: { d: "粒の中心", c: "いま動いた中心" },
  input: () => [[[1, 1, 2, 8, 8, 9, 8, 8], [1, 2, 1, 8, 9, 8, 8, 9], [2, 1, 1, 1, 8, 8, 9, 8], [1, 1, 2, 1, 2, 8, 8, 8], [5, 5, 4, 5, 5, 5, 8, 9], [5, 4, 5, 5, 4, 5, 5, 8], [4, 5, 5, 4, 5, 5, 4, 5], [5, 5, 4, 5, 5, 4, 5, 5]], 4, 5],
  main: slic,
  check: (out: int[][]) => out[0][0] === out[2][3] && out[0][0] !== out[0][3] && out[7][0] !== out[0][0],
};
