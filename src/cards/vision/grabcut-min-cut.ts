import { $, Cells, Graph, INF, eq, fill, grid, range, type Card, type int } from "../kit.ts";

function graphCut(a: int[]): int[] {
  // 0〜n−1 が画素、n が「物」(明るい)、n+1 が「背景」(暗い)
  const n = a.length, s = n, t = n + 1, cap = grid(n + 2, n + 2, 0);
  for (let i = 0; i < n; i++) {
    cap[s][i] = a[i];
    cap[i][t] = 10 - a[i];
    if (i + 1 < n) {
      const same = 6 - Math.floor(Math.abs(a[i] - a[i + 1]) / 2);
      cap[i][i + 1] = same;
      cap[i + 1][i] = same;
    }
  }
  const $xy = [...range(n).map((i) => [i / (n - 1), 0.5]), [0.5, 0], [0.5, 1]] as [number, number][], $e: number[][] = [];
  for (const $i of range(n)) { $e.push([s, $i], [$i, t]); if ($i + 1 < n) $e.push([$i, $i + 1]); }
  const $name = [...a.map(String), "物", "背景"], $lab = () => $e.map(([u, v]) => [u, v, cap[u][v]] as [number, number, number]);
  $("上が「物」、下が「背景」。数字は残りの太さ。", Graph("画素のグラフ", n + 2, $lab(), {}, {}, { names: $name, xy: $xy }));
  let flow = 0;
  while (true) {
    const from = fill(n + 2, -1), q = [s];
    from[s] = s;
    while (q.length > 0) {
      const u = q.shift()!;
      for (let v = 0; v < n + 2; v++) {
        if (from[v] < 0 && cap[u][v] > 0) {
          from[v] = u;
          q.push(v);
        }
      }
    }
    if (from[t] < 0) {
      const out: int[] = [];
      for (let i = 0; i < n; i++) out.push(from[i] >= 0 ? 1 : 0);
      $(`もう流せない。「物」から届く画素だけを切り抜く。流れの合計は ${flow}。`, Graph("画素のグラフ", n + 2, $lab(), { d: [s, ...range(n).filter((i) => out[i])] }, { s: range($e.length).filter((k) => from[$e[k][0]] >= 0 !== from[$e[k][1]] >= 0) }, { names: $name, xy: $xy }), Cells("切り抜き(1 が物)", out, { d: range(n).filter((i) => out[i]) }));
      return out;
    }
    let low = INF, v = t;
    const $way = [t];
    while (v !== s) {
      low = Math.min(low, cap[from[v]][v]);
      v = from[v];
      $way.push(v);
    }
    v = t;
    while (v !== s) {
      cap[from[v]][v] -= low;
      cap[v][from[v]] += low;
      v = from[v];
    }
    flow += low;
    $(`${low} だけ流せる道が見つかった。`, Graph("画素のグラフ", n + 2, $lab(), { c: $way }, { c: range($e.length).filter((k) => range($way.length - 1).some((i) => $way[i + 1] === $e[k][0] && $way[i] === $e[k][1])) }, { names: $name, xy: $xy }), { 流れの合計: flow });
  }
}

export const card: Card = {
  id: "grabcut-min-cut",
  name: "グラフカットによる切り抜き",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "最大流の計算量",
  summary: "画素を点、似たとなりを太い枝としたグラフを、いちばん細い所で切って物を切り抜く。",
  about: [
    "「物の色らしさ」だけで画素を決めると、ごま塩のような切り抜きになる。となりどうしは同じ側になりやすい、という条件も入れると、全体の最もよい分け方は「最小カット」の問題になり、最大流で正確に解ける。2001 年ごろから広まった。",
  ],
  steps: [
    "「物」と「背景」の 2 つの点を加え、画素との枝に色らしさを書く",
    "となりの画素を、似ているほど太い枝でつなぐ",
    "最大流を流し、詰まった所で切る",
  ],
  traits: [
    "保証: この式の中では、いちばんよい分け方が必ず見つかる",
    "発展: 囲むだけで切り抜ける GrabCut",
  ],
  legend: { c: "流した道", s: "切った枝", d: "物の側" },
  input: () => [[8, 9, 4, 9, 2, 1]],
  main: graphCut,
  check: (out: int[]) => eq(out, [1, 1, 1, 1, 0, 0]),
};
