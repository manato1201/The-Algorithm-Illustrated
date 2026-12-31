import { $, INF, Table, fill, grid, range, str, type Card, type int, type CellMarks } from "../kit.ts";

function inverseReward(rows: str[], demo: int[][], rounds: int): int[] {
  const map: int[][] = [], cost = [2, 1, 1];
  for (const r of rows) {
    const line: int[] = [];
    for (const c of r) line.push(c === 'g' ? 1 : c === 'r' ? 2 : 0);
    map.push(line);
  }
  const n = map.length, want = fill(3, 0);
  for (const [y, x] of demo) want[map[y][x]]++;
  for (let t = 0; t < rounds; t++) {
    // 右と下だけに進む、いちばん費用の小さい道
    const best = grid(n, n, 0);
    for (let y = n - 1; y >= 0; y--) {
      for (let x = n - 1; x >= 0; x--) {
        let v = INF;
        if (y + 1 < n) v = Math.min(v, best[y + 1][x]);
        if (x + 1 < n) v = Math.min(v, best[y][x + 1]);
        best[y][x] = cost[map[y][x]] + (v === INF ? 0 : v);
      }
    }
    let y = 0, x = 0;
    const got = fill(3, 0), path: int[][] = [[0, 0]];
    got[map[0][0]]++;
    while (y + x < 2 * n - 2) {
      if (x === n - 1 || (y < n - 1 && best[y + 1][x] < best[y][x + 1])) y++;
      else x++;
      got[map[y][x]]++;
      path.push([y, x]);
    }
    const $say = got[0] === want[0] && got[1] === want[1], $see = (m: CellMarks) => [Table("地図", map.map((r) => r.map((v) => ["道", "草", "岩"][v])), m), Table("種類ごと", [cost, want, got], { c: range(3).map((k) => [2, k]), d: range(3).map((k) => [1, k]) }, ["通る費用", "手本が通った数", "計算した道の数"], ["道", "草", "岩"])];
    $($say ? "計算した道が、手本と同じ種類を通るようになった。" : `いまの重みでは、草や岩を通る道がよいことになる。手本と違う。`, ...$see({ c: path }), { 回: t + 1 });
    if (got[0] === want[0] && got[1] === want[1]) break;
    for (let k = 0; k < 3; k++) {
      if (got[k] > want[k]) cost[k]++;
    }
    $("手本より多く通った種類の費用を上げる。", ...$see({ d: demo }), { 回: t + 1 });
  }
  return cost;
}

export const card: Card = {
  id: "inverse-reinforcement-learning",
  name: "逆強化学習(得を推し量る)",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 回が O(計画の計算)",
  summary: "人の動きが「いちばんよい動き」になるような得の重みを探し、何を大切にしているかを読み取る。",
  about: [
    "まねるだけでは、道が変わると役に立たない。「なぜそう動いたか」が分かれば、知らない場所でも同じ考えで動ける。2000 年、ンとラッセルが問題として示し、2004 年には、手本との特徴の差で重みを直す方法が作られた。運転の好みを学ぶ研究などに使われている。",
  ],
  steps: [
    "いまの重みで、最もよい道を計算する",
    "手本の道と、通ったマスの種類の数を比べる",
    "手本が多く通った種類の重みを上げ、少ない種類を下げる",
  ],
  traits: [
    "終わり: 計算した道が、手本と同じになったとき",
    "注意: 同じ動きを説明できる得は、いくつもある",
  ],
  legend: { d: "手本の道", c: "いまの重みで選んだ道", p: "草", s: "岩" },
  input: () => [["..g.", ".rg.", "..r.", "...."], [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3]], 8],
  main: inverseReward,
  check: (out: int[]) => out[1] > out[0] && out[2] > out[0],
};
