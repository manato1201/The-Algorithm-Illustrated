import { $, Graph, f, fill, grid, range, type Card, type int } from "../kit.ts";

function louvain(n: int, edges: int[][]): int[] {
  const w = grid(n, n, 0), deg = fill(n, 0), total = fill(n, 0), group = range(n);
  let m2 = 0;
  for (const [a, b] of edges) {
    if (w[a][b] > 0) continue;
    w[a][b] = 1;
    w[b][a] = 1;
    deg[a]++;
    deg[b]++;
    m2 += 2;
  }
  for (let v = 0; v < n; v++) total[v] = deg[v];
  const $e = edges.slice(0, -1), $q = () => { let q = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (group[a] === group[b]) q += (w[a][b] - (deg[a] * deg[b]) / m2) / m2; return q; };
  const $see = (say: string, v: number) => $(say, Graph("網(下の数はまとまりの名前)", n, $e, { c: v, p: v < 0 ? [] : range(n).filter((x) => x !== v && group[x] === group[v]) }, { d: $e.map(([a, b], i) => (group[a] === group[b] ? i : -1)).filter((i) => i >= 0) }, { sub: group.map((g) => `${g}`), xy: [[0.05, 0.25], [0.05, 0.75], [0.24, 0.5], [0.4, 0.5], [0.4, 0.95], [0.58, 0.72], [0.74, 0.5], [0.95, 0.75], [0.95, 0.25]] }), { まとまりの良さ: f($q(), 3) });
  $see("初めは、1 点ずつが別々のまとまり。", -1);
  let moved = true;
  while (moved) {
    moved = false;
    for (let v = 0; v < n; v++) {
      const old = group[v];
      total[old] -= deg[v];
      let best = old, top = -1.0e9;
      for (let k = 0; k < n; k++) {
        const g = k === 0 ? old : group[k];
        let inside = 0;
        for (let x = 0; x < n; x++) {
          if (x !== v && group[x] === g) inside += w[v][x];
        }
        const gain = inside - (deg[v] * total[g]) / m2;
        if (gain > top + 1e-9) {
          top = gain;
          best = g;
        }
      }
      total[best] += deg[v];
      group[v] = best;
      if (best !== old) moved = true;
      if (best !== old) $see(`点 ${v} を、まとまり ${old} から ${best} へ移すと、良さが上がる。`, v);
    }
  }
  $see("どの点を動かしても、良さが上がらなくなった。", -1);
  return group;
}

export const card: Card = {
  id: "louvain-community-detection",
  name: "ルーヴァン法(まとまりを見つける)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "ほぼ O(辺)",
  summary: "点を 1 つずつ、「となりのまとまりに移ると、まとまりの良さがどれだけ上がるか」で動かし、つながりの濃い集まりを見つける。",
  about: [
    "大きな網から、集まりを自動で見つけたい。ニューマンらが 2004 年に考えた「まとまりの良さ」は、でたらめにつないだ場合よりどれだけ中のつながりが多いかを測る。2008 年、ルーヴァン大学のブロンデルたちは、点を 1 つずつ欲張りに動かすだけで、何億点の網でも良い答えに着くと示した。",
  ],
  steps: [
    "初めは、全部の点が自分だけのまとまり",
    "点ごとに、となりのまとまりへ移ったときの良さの増え方を計算する",
    "いちばん増える所へ移る。増えなければ動かない",
    "動かなくなったら、まとまりを 1 点に縮めて、もう 1 度行う",
  ],
  traits: [
    "弱点: 小さなまとまりが、大きな方に飲まれることがある",
    "改良: まとまりの中がつながっていることを保証するライデン法",
  ],
  legend: { c: "いま動いた点", p: "移った先のまとまり", d: "まとまりの中の辺" },
  input: () => [9, [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [6, 7], [6, 8], [7, 8], [1, 0]]],
  main: louvain,
  check: (out: int[]) => out[0] === out[1] && out[1] === out[2] && out[3] === out[4] && out[4] === out[5] && out[6] === out[7] && out[7] === out[8] && out[0] !== out[3] && out[3] !== out[6],
};
