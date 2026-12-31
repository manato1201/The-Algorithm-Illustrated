import { $, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function durandKerner(c: int[], rounds: int): float[][] {
  // c は次数の高い順。先頭は 1
  const n = c.length - 1, z: float[][] = [];
  for (let k = 0; k < n; k++) z.push([1.2 * Math.cos(k * 1.9 + 0.4), 1.2 * Math.sin(k * 1.9 + 0.4)]);
  const $path = z.map((p) => [[...p] as [number, number]]);
  $("根の数だけ、適当な場所に点を置く。", Plot("複素平面", { line: { i: [curve((t) => Math.sqrt(1 - t * t), -1, 1, 40), curve((t) => -Math.sqrt(1 - t * t), -1, 1, 40)] }, pt: { c: z as [number, number][] } }));
  for (let t = 0; t < rounds; t++) {
    let moved = 0.0;
    for (let k = 0; k < n; k++) {
      let a = 1.0, b = 0.0, p = 1.0, q = 0.0;
      for (let i = 1; i <= n; i++) {
        const u = a * z[k][0] - b * z[k][1] + c[i];
        b = a * z[k][1] + b * z[k][0];
        a = u;
      }
      for (let j = 0; j < n; j++) {
        if (j === k) continue;
        const x = z[k][0] - z[j][0], y = z[k][1] - z[j][1], u = p * x - q * y;
        q = p * y + q * x;
        p = u;
      }
      const d = p * p + q * q, dx = (a * p + b * q) / d, dy = (b * p - a * q) / d;
      z[k] = [z[k][0] - dx, z[k][1] - dy];
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      $path[k].push([...z[k]] as [number, number]);
    }
    $(moved < 1e-9 ? "全部の点が止まった。" : `${t + 1} 回目。いちばん動いた点で ${f(moved, 4)}。`, Plot("複素平面", { line: { i: [curve((s) => Math.sqrt(1 - s * s), -1, 1, 40), curve((s) => -Math.sqrt(1 - s * s), -1, 1, 40)], p: $path }, pt: { [moved < 1e-9 ? "d" : "c"]: z as [number, number][] } }));
    if (moved < 1e-9) break;
  }
  return z;
}

export const card: Card = {
  id: "durand-kerner",
  name: "デュラン・カーナー法",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(n²)",
  summary: "多項式のすべての根(複素数も)を、互いに反発させながら同時に求める。",
  about: [
    "根を 1 つ見つけるたびに多項式を割っていくと、誤差がたまる。初めから根の数だけ点を置き、「ほかの点が正しい根だと思って自分を直す」のを全員で同時にくり返すと、それぞれが別の根に落ち着く。ワイエルシュトラスが 1891 年に示した。",
  ],
  steps: [
    "根の数だけ、複素平面に点を置く",
    "各点の値を「ほかの点との差の積」で割り、その分だけ動かす",
    "全部の点が止まるまでくり返す",
  ],
  traits: [
    "計算量: 1 回が O(n²)",
    "長所: 複素数の根も全部求まる。並列に計算できる",
  ],
  legend: { c: "動いている点", p: "通った道", d: "求めた根" },
  input: () => [[1, 0, 0, -1], 12],
  main: durandKerner,
  check: (out: float[][]) => out.every(([a, b]) => near(a ** 3 - 3 * a * b * b, 1, 1e-6) && near(3 * a * a * b - b ** 3, 0, 1e-6)) && new Set(out.map(([a, b]) => `${a.toFixed(3)},${b.toFixed(3)}`)).size === 3,
};
