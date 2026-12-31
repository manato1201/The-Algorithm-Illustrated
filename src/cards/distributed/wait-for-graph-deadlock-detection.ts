import { $, Cells, Graph, eq, fill, lists, maxOf, range, type Card, type int } from "../kit.ts";

function visit(v: int, to: int[][], state: int[], path: int[]): int[] {
  state[v] = 1;
  path.push(v);
  $(`仕事 ${v} を調べる。${to[v].length ? `仕事 ${to[v].join("・")} を待っている。` : "だれも待っていない。"}`, Graph("だれがだれを待つか", to.length, to.flatMap((r, i) => r.map((w) => [i, w])), { c: v, p: path.filter((w) => w !== v), d: range(to.length).filter((w) => state[w] === 2) }, {}, { dir: true }), Cells("たどってきた道", path));
  for (const w of to[v]) {
    if (state[w] === 1) {
      const from = path.indexOf(w), loop: int[] = [];
      for (let i = from; i < path.length; i++) loop.push(path[i]);
      $(`仕事 ${w} は、たどっている途中だ。輪が見つかった。`, Graph("だれがだれを待つか", to.length, to.flatMap((r, i) => r.map((x) => [i, x])), { s: loop, d: range(to.length).filter((x) => state[x] === 2) }, {}, { dir: true }), Cells("たどってきた道", path, { s: range(path.length).filter((i) => i >= from) }));
      return loop;
    }
    if (state[w] === 0) {
      const found = visit(w, to, state, path);
      if (found.length > 0) return found;
    }
  }
  state[v] = 2;
  path.pop();
  return [];
}
function deadlock(n: int, sites: int[][][]): int[] {
  const to = lists(n), state = fill(n, 0), path: int[] = [];
  let $k = 0;
  for (const part of sites) {
    for (const [a, b] of part) to[a].push(b);
    $k++;
    $(`台 ${$k} から、待ちの矢印が届いた。この台の中だけでは、輪は見えない。`, Graph("だれがだれを待つか", n, to.flatMap((r, i) => r.map((w) => [i, w])), { c: part.flat() }, {}, { dir: true }), Cells("たどってきた道", []));
  }
  let out: int[] = [];
  for (const v of [4, 0, 1, 2, 3, 5, 6]) {
    if (state[v] === 0 && out.length === 0) out = visit(v, to, state, path);
  }
  const $last = maxOf(out);
  $(`輪の中でいちばん新しい仕事 ${$last} を取り消すと、ほかが動き出す。`, Graph("だれがだれを待つか", n, to.flatMap((r, i) => r.map((w) => [i, w])).filter(([a]) => a !== $last), { s: $last, d: range(n).filter((v) => v !== $last) }, {}, { dir: true }), Cells("たどってきた道", []));
  return out;
}

export const card: Card = {
  id: "wait-for-graph-deadlock-detection",
  name: "待ちグラフでデッドロックを見つける",
  category: "分散システム",
  sub: "障害検出・選出",
  cost: "O(仕事 + 待ち)",
  summary: "「だれがだれを待っているか」を矢印でつなぎ、輪ができていたら、その中の 1 つをやめさせる。",
  about: [
    "鍵を取り合う仕事が輪になって待つと、永遠に動かない。台が 1 つずつ自分の中だけを見ていても、輪が何台にもまたがっていれば気付けない。そこで、それぞれの待ちの矢印を 1 か所に集め、輪を探す方法が使われる。見つけたら、手間の少ない仕事を 1 つ取り消す。",
  ],
  steps: [
    "それぞれの台が、待ちの矢印を送る",
    "まとめた図で、深さ優先探索をする",
    "たどっている途中の仕事に戻ったら、輪がある",
    "輪の中でいちばん新しい仕事を取り消す",
  ],
  traits: [
    "注意: 集めている間に状況が変わり、もうない輪を見つけることがある",
    "別の方法: 待つ順番を決めて、そもそも輪を作らせない",
  ],
  legend: { c: "いま調べている", p: "たどっている途中", d: "輪がないと分かった", s: "輪" },
  input: () => [7, [[[0, 1], [2, 3]], [[1, 2], [4, 5]], [[3, 1], [5, 6]]]],
  main: deadlock,
  check: (out: int[]) => eq(out, [1, 2, 3]),
};
