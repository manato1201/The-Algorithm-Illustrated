import { $, Graph, circleXY, fill, grid, nextRand, range, type Card, type int, type Marks } from "../kit.ts";

function colorCoding(n: int, edges: int[][], k: int, seed: int): int {
  let s = seed;
  for (let round = 1; round <= 40; round++) {
    const color = fill(n, 0);
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      color[i] = Math.floor(s / 128) % k;
    }
    const $g = (m: Marks, e: Marks) => Graph("点に塗った色", n, edges as [number, number][], m, e, { xy: circleXY(n), names: color.map((c) => "赤青緑黄"[c]) });
    // can[色の集まり][点] = その点で終わる道があるか
    const can = grid(1 << k, n, 0);
    const $from = grid(1 << k, n, -1);
    for (let i = 0; i < n; i++) can[1 << color[i]][i] = 1;
    for (let m = 1; m < 1 << k; m++) {
      for (const [a, b] of edges) {
        for (const [u, v] of [[a, b], [b, a]]) {
          const c = 1 << color[v];
          if (can[m][u] === 1 && (m & c) === 0) {
            can[m | c][v] = 1;
            $from[m | c][v] = u;
          }
        }
      }
    }
    const full = (1 << k) - 1;
    let end = -1;
    for (let i = 0; i < n; i++) {
      if (can[full][i] === 1) end = i;
    }
    $(`${round} 回目: 点に ${k} 色をくじで塗る。`, $g({ c: range(n) }, {}), { 塗った回数: round });
    if (end >= 0) {
      const $w = [end];
      for (let $m = full, $v = end; $from[$m][$v] >= 0; ) { const $u = $from[$m][$v]; $m ^= 1 << color[$v]; $v = $u; $w.push($v); }
      $(`4 色が全部違う道 ${$w.join(" - ")} が見つかった。`, $g({ d: $w }, { d: range(edges.length).filter((i) => $w.some((v, q) => q && edges[i].includes(v) && edges[i].includes($w[q - 1]))) }), { 塗った回数: round });
      return round;
    }
    $("全部違う色の道はなかった。塗り直す。", $g({ s: range(n) }, {}), { 塗った回数: round });
  }
  return 0;
}

export const card: Card = {
  id: "randomized-color-coding",
  name: "カラーコーディング",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(2ᵏ × 辺の数) を何度か",
  summary: "点にでたらめに k 色を塗り、「全部違う色の道」を探すことで、k 個の点を通る道を高い確率で見つける。",
  about: [
    "同じ点を 2 度通らない長さ k の道を探すには、通った点を全部覚えないといけない。1995 年、アロン・ユスター・ズウィックは、点にでたらめに色を塗り「通った色」だけを覚えればよいと気づいた。道があれば、何度か塗り直すうちに、ほぼ確実に全部違う色になる。",
  ],
  steps: [
    "点に、k 色のどれかをくじで塗る",
    "「使った色の集まり」と「いまの点」で、道があるかを順に調べる",
    "全部の色を使った道があれば見つかる。なければ塗り直す",
  ],
  traits: [
    "1 回でうまくいく確率: k! ÷ kᵏ(k = 4 なら約 9%)",
    "計算量: 通った点を覚える nᵏ に比べ、ずっと小さい",
  ],
  legend: { c: "塗った色", d: "見つかった道", s: "見つからなかった" },
  big: true,
  input: () => [8, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [0, 7], [1, 5]], 4, 2],
  main: colorCoding,
  check: (out: int) => out > 0,
};
