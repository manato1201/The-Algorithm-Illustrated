import { $, Plane, type Card, type int, type float } from "../kit.ts";

function snake(n: int, rounds: int): float[][] {
  const out: float[][] = [];
  for (let i = 0; i < n; i++) out.push([6 * Math.cos((2 * Math.PI * i) / n), 6 * Math.sin((2 * Math.PI * i) / n)]);
  const $see = (m: "c" | "d") => Plane("輪と物", { box: [-7, -7, 7, 7], circ: { p: [[0, 0, 3]] }, poly: { [m]: [out] }, pt: { [m]: out } });
  $("物(青い円)のまわりに、大きな輪を置いた。", $see("c"));
  for (let t = 0; t < rounds; t++) {
    let moved = 0;
    for (let i = 0; i < n; i++) {
      const a = out[(i + n - 1) % n], b = out[(i + 1) % n];
      let best = out[i], low: float = 1e18;
      for (let k = 0; k < 9; k++) {
        const x = out[i][0] + (Math.floor(k / 3) - 1) * 0.25, y = out[i][1] + ((k % 3) - 1) * 0.25;
        // 縮もうとする力(となりとの距離)と、なめらかさ
        const mx = (a[0] + b[0]) / 2 - x, my = (a[1] + b[1]) / 2 - y;
        const gap = (a[0] - x) * (a[0] - x) + (a[1] - y) * (a[1] - y) + (b[0] - x) * (b[0] - x) + (b[1] - y) * (b[1] - y);
        const r = Math.sqrt(x * x + y * y) - 3;
        // 半径 3 の円が物の輪郭。近いほど強く引き寄せる
        const e = 0.3 * gap + 0.5 * (mx * mx + my * my) - 6 * Math.exp(-r * r * 6);
        if (e < low - 1e-9 || (k === 4 && e < low + 1e-9)) {
          low = e;
          best = [x, y];
        }
      }
      if (Math.abs(best[0] - out[i][0]) + Math.abs(best[1] - out[i][1]) > 0.01) moved++;
      out[i] = best;
    }
    if (moved === 0) break;
    $(`${t + 1} 回目。${moved} 個の点が、よりよい場所へ動いた。`, $see("c"));
  }
  $("輪郭に引き寄せられて止まった。", $see("d"));
  return out;
}

export const card: Card = {
  id: "active-contour-snake",
  name: "動的輪郭モデル(スネーク)",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "1 回が O(点の数)",
  summary: "輪ゴムのように縮もうとする輪を画像に置き、物の輪郭で止まらせて形を取る。",
  about: [
    "輪郭検出の結果はとぎれとぎれで、1 つの形にならないことが多い。1987 年、カスたちは「なめらかでいたい」という力と「輪郭に引き寄せられる」力の両方を持つ曲線を置く方法を考えた。動く様子から、蛇(スネーク)と呼ばれる。",
  ],
  steps: [
    "物のまわりに、点をつないだ輪を置く",
    "各点を、近くの場所のうち「なめらかさ・縮み・輪郭の強さ」の合計が最もよい所へ動かす",
    "動かなくなるまでくり返す",
  ],
  traits: [
    "長所: 途切れた輪郭も、なめらかにつながる",
    "弱点: 初めの置き方で結果が変わる。深いくぼみには入りにくい",
  ],
  legend: { c: "いまの輪", d: "物の輪郭に着いた輪", p: "物の輪郭" },
  input: () => [16, 40],
  main: snake,
  check: (out: float[][]) => out.every(([x, y]) => Math.abs(Math.hypot(x, y) - 3) < 0.6),
};
