import { $, Bars, Graph, eq, f, fill, grid, type Card, type int } from "../kit.ts";

function adamicAdar(n: int, edges: int[][], asks: int[][]): int[] {
  const link = grid(n, n, 0), deg = fill(n, 0);
  for (const [u, v] of edges) {
    link[u][v] = 1;
    link[v][u] = 1;
    deg[u]++;
    deg[v]++;
  }
  let best = -1.0, pick: int[] = [0, 0];
  const $sc: number[] = [], $xy: [number, number][] = [[0, 0.5], [0.25, 0], [0.25, 1], [0.5, 0.5], [0.85, 0], [1, 0.45], [0.8, 1]];
  for (const q of asks) {
    let score = 0.0;
    const $m: number[] = [];
    for (let v = 0; v < n; v++) {
      if (link[q[0]][v] === 0 || link[q[1]][v] === 0) continue;
      score += 1 / Math.log(deg[v]);
      $m.push(v);
    }
    $sc.push(score);
    if (score > best) {
      best = score;
      pick = [q[0], q[1]];
    }
    $($m.length ? `${q[0]} と ${q[1]} の共通の知り合いは ${$m.map((v) => `${v}(つながり ${deg[v]} 本)`).join("、")}。点数は ${f(score, 2)}。` : `${q[0]} と ${q[1]} に、共通の知り合いはいない。`, Graph("つながり", n, edges, { c: q, p: $m }, undefined, { xy: $xy }), Bars("組ごとの点数(×100)", $sc.map((v) => Math.round(v * 100)), { c: $sc.length - 1 }));
  }
  $(`いちばんつながりそうなのは ${pick[0]} と ${pick[1]}。`, Graph("つながり", n, edges, { d: pick }, undefined, { xy: $xy }), { 点数: f(best, 2) });
  return pick;
}

export const card: Card = {
  id: "adamic-adar-index",
  name: "アダミック・アダール指標",
  category: "情報検索・ランキング",
  sub: "グラフベースランキング",
  cost: "O(次数の合計)",
  summary: "共通の知り合いのうち、知り合いの少ない人を重く見て、次につながる 2 人を予想する。",
  about: [
    "友だちの友だちは友だちになりやすい。ただ、だれとでもつながる有名人を通じた共通点は、あまり意味がない。2003 年に、共通の知り合いごとに「1 ÷ log(その人の知り合いの数)」を足す方法が示され、「知り合いかも」の機能の元になった。",
  ],
  steps: [
    "まだつながっていない 2 人の、共通の知り合いを集める",
    "共通の知り合いごとに 1 ÷ log(つながりの数)を足す",
    "点数の高い組を予想する",
  ],
  traits: [
    "計算量: 2 人の知り合いを見るだけ",
    "もっと単純な版: 共通の知り合いの数だけを数える",
  ],
  legend: { c: "調べている 2 人", p: "共通の知り合い", d: "いちばんありそうな組" },
  input: () => [7, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [3, 6], [4, 5]], [[0, 3], [1, 2], [1, 4], [4, 6], [0, 6]]],
  main: adamicAdar,
  check: (out: int[]) => eq(out, [0, 3]),
};
