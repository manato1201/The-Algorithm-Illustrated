import { $, Plot, f, fill, series, sum, type Card, type int, type float } from "../kit.ts";

function hornSchunck(n: int, rounds: int): float[] {
  const a: float[] = [], b: float[] = [];
  for (let i = 0; i < n; i++) {
    a.push(5 + 3 * Math.sin(i * 0.7));
    b.push(5 + 3 * Math.sin((i - 0.5) * 0.7));
  }
  let u: float[] = fill(n, 0.0);
  $("1 行の模様が、右へ 0.5 画素だけ動いた。", Plot("明るさ(青: 前、灰: 次)", { line: { p: [series(a)], i: [series(b)] } }), Plot("動きの見積もり", { line: { c: [series(u)], d: [[[0, 0.5], [n - 1, 0.5]]] } }));
  for (let t = 0; t < rounds; t++) {
    const next: float[] = [];
    for (let i = 0; i < n; i++) {
      const l = Math.max(0, i - 1), r = Math.min(n - 1, i + 1);
      const ex = (a[r] - a[l] + b[r] - b[l]) / (2 * (r - l)), et = b[i] - a[i];
      const mean = (u[l] + u[r]) / 2;
      next.push(mean - (ex * (ex * mean + et)) / (2 + ex * ex));
    }
    u = next;
    if (t < 5 || t % 10 === 9) $(`${t + 1} 回目。平らな所にも、まわりから動きが伝わっていく。`, Plot("動きの見積もり", { line: { c: [series(u)], d: [[[0, 0.5], [n - 1, 0.5]]] } }), { 平均の動き: f(sum(u) / n, 3) });
  }
  return u;
}

export const card: Card = {
  id: "horn-schunck-optical-flow",
  name: "ホーン・シュンク法",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(画素数 × 回数)",
  summary: "「明るさは動いても変わらない」と「となりは似た動きをする」から、全画素の動きを求める。",
  about: [
    "1 か所だけを見ても、動きは決まらない(床屋の看板の縞が上へ昇って見えるのと同じ)。1981 年、ホーンとシュンクは、となりどうしの動きがなめらかだという条件を加え、画像全体の動きを 1 つの問題として解いた。",
  ],
  steps: [
    "場所による明るさの変化と、時間による変化を求める",
    "まわりの動きの平均を、いまの見積もりとする",
    "明るさのずれが小さくなるように直し、くり返す",
  ],
  traits: [
    "特徴: 模様のない所にも、まわりから動きが伝わる",
    "弱点: 物の境目でも動きがなめらかになってしまう",
  ],
  legend: { c: "動きの見積もり", p: "前の明るさ", i: "次の明るさ", d: "本当の動き" },
  input: () => [16, 60],
  main: hornSchunck,
  check: (out: float[]) => Math.abs(sum(out.slice(4, 12)) / 8 - 0.5) < 0.12,
};
