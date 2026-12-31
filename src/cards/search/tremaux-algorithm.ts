import { $, Graph, fill, type Card, type int } from "../kit.ts";

function tremaux(n: int, edges: int[][], start: int, goal: int): int[] {
  const mark = fill(edges.length, 0), seen = fill(n, 0);
  let at = start, came = -1;
  seen[start] = 1;
  const $show = (text: string) => $(text, Graph("迷路の通路", n, edges.map(([a, b], i) => [a, b, mark[i] ? "●".repeat(mark[i]) : ""]), { p: goal, c: at }, { p: mark.map((q, i) => (q === 1 ? i : -1)), d: mark.map((q, i) => (q === 2 ? i : -1)) }));
  $show("入口から歩き始める。");
  while (at !== goal) {
    let fresh = -1, back = -1;
    for (let i = 0; i < edges.length; i++) {
      if (edges[i][0] !== at && edges[i][1] !== at) continue;
      if (mark[i] === 0 && fresh < 0) fresh = i;
      if (mark[i] === 1 && i !== came) back = i;
    }
    // 新しい場所なら印のない通路へ。知っている場所に新しい通路から来たら、引き返す
    let go = fresh >= 0 ? fresh : back >= 0 ? back : came;
    if (seen[at] > 1 && came >= 0 && mark[came] === 1) go = came;
    mark[go]++;
    at = edges[go][0] === at ? edges[go][1] : edges[go][0];
    seen[at]++;
    came = go;
    $show(`通路を通って ${at} へ。この通路の印は ${mark[go]} つ。`);
  }
  const path: int[] = [start];
  at = start;
  came = -1;
  while (at !== goal) {
    for (let i = 0; i < edges.length; i++) {
      if (mark[i] === 1 && i !== came && (edges[i][0] === at || edges[i][1] === at)) {
        at = edges[i][0] === at ? edges[i][1] : edges[i][0];
        came = i;
        path.push(at);
        break;
      }
    }
  }
  $(`印が 1 つの通路だけをたどると、道は ${path.join(" → ")}。`, Graph("迷路の通路", n, edges.map(([a, b], i) => [a, b, mark[i] ? "●".repeat(mark[i]) : ""]), { s: path }, { s: mark.map((q, i) => (q === 1 ? i : -1)), d: mark.map((q, i) => (q === 2 ? i : -1)) }));
  return path;
}

export const card: Card = {
  id: "tremaux-algorithm",
  name: "トレモー法",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(通路の数)",
  summary: "通った通路に印を付けながら歩き、2 回印の付いた通路には入らない迷路の解き方。",
  about: [
    "19 世紀の迷路の解き方で、深さ優先探索のもとになった。右手法と違って、壁が離れ小島でもよい。どの通路も多くて 2 回しか通らないので、必ず終わる。地図がなくても、地面に印さえ付けられれば使える。",
  ],
  steps: [
    "分かれ道では、まだ印のない通路を選ぶ",
    "知っている分かれ道に戻ってしまったら、来た道を引き返す",
    "印のない通路がなければ、印が 1 つの通路を戻る",
    "出口に着いたとき、印が 1 つの通路だけをたどると道になる",
  ],
  traits: [
    "計算量: どの通路も 2 回まで",
    "右手法との差: 輪や離れ小島があっても必ず解ける",
    "関係: 印の付け方は、深さ優先探索の「行き」と「帰り」と同じ",
  ],
  legend: { c: "いまの位置", p: "印が 1 つの通路", d: "印が 2 つの通路", s: "出口までの道" },
  input: () => [8, [[0, 1], [1, 2], [2, 3], [3, 1], [2, 4], [3, 5], [5, 6], [5, 7]], 0, 7],
  main: tremaux,
  check: (out: int[], _n: int, edges: int[][], start: int, goal: int) => out[0] === start && out[out.length - 1] === goal && out.every((v, i) => i === 0 || edges.some(([a, b]) => (a === v && b === out[i - 1]) || (b === v && a === out[i - 1]))),
};
