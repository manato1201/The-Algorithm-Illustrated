import { $, Plane, f, nextRand, sum, type Card, type int, type float } from "../kit.ts";

function smooth(n: int, rounds: int, seed: int): float[] {
  let a: float[][] = [], b: float[][] = [], s = seed;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const r = 3 + ((Math.floor(s / 64) % 100) / 100 - 0.5) * 0.9, t = (2 * Math.PI * i) / n;
    a.push([r * Math.cos(t), r * Math.sin(t)]);
    b.push([r * Math.cos(t), r * Math.sin(t)]);
  }
  const $o = [...a, a[0]].map((p) => [...p]), $see = () => Plane("形", { box: [-3.8, -3.8, 3.8, 3.8], line: { i: [$o], s: [[...a, a[0]]], d: [[...b, b[0]]] } });
  for (let t = 0; t < rounds; t++) {
    for (const [which, w] of [[0, 50], [0, 50], [1, 50], [1, -53]]) {
      const p = which === 0 ? a : b, q: float[][] = [];
      for (let i = 0; i < n; i++) {
        const l = p[(i + n - 1) % n], r = p[(i + 1) % n];
        q.push([p[i][0] + (w / 100) * ((l[0] + r[0]) / 2 - p[i][0]), p[i][1] + (w / 100) * ((l[1] + r[1]) / 2 - p[i][1])]);
      }
      if (which === 0) a = q;
      else b = q;
    }
    $(`${t + 1} 回目。どちらもなめらかになるが、寄せるだけだと縮んでいく。`, $see(), { "寄せるだけの半径": f(sum(a.map((p) => Math.hypot(...p))) / n), "寄せて離す半径": f(sum(b.map((p) => Math.hypot(...p))) / n) });
  }
  const out = [0.0, 0.0];
  for (let i = 0; i < n; i++) {
    out[0] += Math.hypot(a[i][0], a[i][1]) / n;
    out[1] += Math.hypot(b[i][0], b[i][1]) / n;
  }
  return out;
}

export const card: Card = {
  id: "laplacian-mesh-smoothing",
  name: "ラプラシアン平滑化",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "1 回が O(頂点の数)",
  summary: "頂点を「となりの平均」へ少しずつ寄せることをくり返し、でこぼこをなめらかにする。",
  about: [
    "立体を読み取る機械の形には、細かいざらざらが必ず入る。となりの平均へ寄せれば消えるが、くり返すほど全体が縮んでしまう。1995 年、タウビンは「寄せる」と「少し離す」を交互に行うと、ざらざらだけが消えて大きさが残ることを、音の濾波と同じ考えで示した。",
  ],
  steps: [
    "頂点ごとに、となりの平均との差を求める",
    "差の λ 倍だけ寄せる",
    "差の μ 倍だけ離す(μ は λ より少し大きい)",
  ],
  traits: [
    "縮まない理由: 大きな形はそのまま、細かい波だけを弱める",
    "弱点: とがった角も丸くなる",
  ],
  legend: { i: "もとの形", s: "寄せるだけ", d: "寄せて離す" },
  big: true,
  input: () => [28, 12, 5],
  main: smooth,
  check: (out: float[]) => out[1] > out[0],
};
