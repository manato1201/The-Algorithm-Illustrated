import { $, Cells, Graph, fill, layerXY, range, type Card, type int, type bool } from "../kit.ts";

function tryPlace(v: int, likes: int[][], mate: int[], seen: int[]): bool {
  for (const w of likes[v]) {
    if (seen[w] === 1) continue;
    seen[w] = 1;
    if (mate[w] >= 0) $(`左${v} は右${w} を希望。いまの相手の左${mate[w]} に、別の相手を探してもらう。`, Graph("左の点(上)と右の点(下)", 8, likes.flatMap((q, i) => q.map((x) => [i, x + 4])), { c: [v, w + 4], p: mate[w] }, { d: likes.flatMap((q, i) => q.map((x) => [i, x])).map(([i, x], k) => (mate[x] === i ? k : -1)), c: likes.flatMap((q, i) => q.map((x) => [i, x])).findIndex(([i, x]) => i === v && x === w) }, { names: ["左0", "左1", "左2", "左3", "右0", "右1", "右2", "右3"], xy: layerXY([range(4), [4, 5, 6, 7]]) }));
    if (mate[w] < 0 || tryPlace(mate[w], likes, mate, seen)) {
      mate[w] = v;
      $(`左${v} と右${w} を組にした。`, Graph("左の点(上)と右の点(下)", 8, likes.flatMap((q, i) => q.map((x) => [i, x + 4])), { s: [v, w + 4] }, { d: likes.flatMap((q, i) => q.map((x) => [i, x])).map(([i, x], k) => (mate[x] === i ? k : -1)) }, { names: ["左0", "左1", "左2", "左3", "右0", "右1", "右2", "右3"], xy: layerXY([range(4), [4, 5, 6, 7]]) }));
      return true;
    }
  }
  return false;
}
function kuhn(left: int, right: int, likes: int[][]): int {
  const mate = fill(right, -1);
  let count = 0;
  for (let v = 0; v < left; v++) {
    const seen = fill(right, 0);
    if (tryPlace(v, likes, mate, seen)) count++;
    $(`左${v} まで済んだ。組は ${count} つ。`, Cells("右の点の相手", mate.map((x) => (x < 0 ? null : `左${x}`)), { d: range(right).filter((x) => mate[x] >= 0) }), { 組の数: count });
  }
  return count;
}

export const card: Card = {
  id: "bipartite-matching-kuhn",
  name: "クーン法(二部マッチング)",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "O(VE)",
  summary: "左の点を 1 つずつ入れ、相手が埋まっていれば、その人に別の相手を探してもらう。",
  about: [
    "仕事と人の割り当て。先に来た人がよい相手を取ってしまっても、「ずれてもらう」ことで組を増やせる。このずらす道(増加道)がなくなったとき、組の数が最大になっている(ベルジュの定理)。",
  ],
  steps: [
    "左の点から、つながる右の点を順に見る",
    "右の点が空いていれば、組にする",
    "埋まっていれば、いまの相手に別の右の点を探してもらう",
    "探せたら入れ替え、だめなら次を試す",
  ],
  traits: [
    "計算量: 左の点 1 つに O(E)、全体で O(VE)",
    "もっと速く: 短い増加道をまとめて使うのがホップクロフト・カープ法",
    "注意: 1 回の探索の中で、同じ右の点は 2 度見ない",
  ],
  legend: { c: "いま探している点", s: "組になった", d: "決まっている組" },
  input: () => [4, 4, [[0, 1], [0, 2], [2], [1, 3]]],
  main: kuhn,
  check: (out: int) => out === 4,
};
