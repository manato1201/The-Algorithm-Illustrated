import { $, Cells, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function pruferCode(n: int, edges: int[][]): int[] {
  const deg = fill(n, 0), gone = fill(n, 0), out: int[] = [];
  for (const [a, b] of edges) {
    deg[a]++;
    deg[b]++;
  }
  for (let step = 0; step < n - 2; step++) {
    let leaf = 0;
    while (deg[leaf] !== 1 || gone[leaf] === 1) leaf++;
    let next = -1;
    for (const [a, b] of edges) {
      if (a === leaf && gone[b] === 0) next = b;
      if (b === leaf && gone[a] === 0) next = a;
    }
    out.push(next);
    $(`いちばん小さい葉は ${leaf}。隣の ${next} を書き出す。`, Graph("木", n, edges, { c: leaf, s: next, d: range(n).filter((v) => gone[v] === 1) }, { c: edges.map((e, i) => (e.includes(leaf) && e.includes(next) ? i : -1)), d: edges.map((e, i) => (gone[e[0]] || gone[e[1]] ? i : -1)) }), Cells("プリューファー列", out, { s: out.length - 1 }));
    gone[leaf] = 1;
    deg[next]--;
  }
  $("点が 2 つになったので終わり。この列だけで、もとの木に戻せる。", Graph("木", n, edges, { d: range(n).filter((v) => gone[v] === 1) }), Cells("プリューファー列", out, { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "prufer-code",
  name: "プリューファー列",
  category: "グラフ",
  sub: "最小全域木",
  cost: "O(n log n)(工夫で O(n))",
  summary: "名前のついた木を、長さ n−2 の数の列に置きかえる。",
  about: [
    "n 個の点を結ぶ木は何通りあるか。答えは n の n−2 乗(ケイリーの公式)。1918 年にプリューファーが、木と「長さ n−2 の列」を 1 対 1 に結びつけて証明した。木をでたらめに 1 つ選ぶときにも、数列を選んで戻せばよい。",
  ],
  steps: [
    "いちばん番号の小さい葉を探す",
    "その隣の番号を書き出し、葉を取り除く",
    "点が 2 つになるまで繰り返す",
  ],
  traits: [
    "列の意味: 点 v が出てくる回数は、つながる辺の数 − 1",
    "戻し方: 列に出てこない最小の番号を、先頭の番号とつなぐのを繰り返す",
    "応用: 偏りのないランダムな木を作る",
  ],
  legend: { c: "取り除く葉", s: "書き出した隣", d: "取り除いた点" },
  input: () => [7, [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6]]],
  main: pruferCode,
  check: (out: int[], n: int) => eq(out, [3, 3, 3, 4, 5]) && out.length === n - 2,
};
