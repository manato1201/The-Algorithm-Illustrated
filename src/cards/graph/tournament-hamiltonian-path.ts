import { $, Cells, Graph, circleXY, eq, range, sorted, type Card, type int } from "../kit.ts";

function lineUp(win: int[][]): int[] {
  const line: int[] = [];
  const $g = win.flatMap((r, i) => r.map((x, j) => [i, j, x])).filter((q) => q[2] === 1).map(([i, j]) => [i, j]);
  for (let v = 0; v < win.length; v++) {
    let at = 0;
    while (at < line.length && win[v][line[at]] === 0) at++;
    $(`${v} さんが勝てる最初の人は${at < line.length ? ` ${line[at]} さん。その前に入る` : "いない。最後に入る"}。`, Graph("勝ち → 負け", win.length, $g, { d: line, c: v, p: at < line.length ? line[at] : -1 }, undefined, { dir: true, xy: circleXY(win.length) }), Cells("列", line, { p: at < line.length ? at : -1 }));
    line.push(v);
    for (let k = line.length - 1; k > at; k--) line[k] = line[k - 1];
    line[at] = v;
  }
  $("隣どうしは、どこを見ても前の人が勝っている。", Graph("勝ち → 負け", win.length, $g, { d: line }, { s: $g.map(([i, j], k) => (line.indexOf(j) === line.indexOf(i) + 1 ? k : -1)) }, { dir: true, xy: circleXY(win.length) }), Cells("列", line, { d: range(line.length) }));
  return line;
}

export const card: Card = {
  id: "tournament-hamiltonian-path",
  name: "総当たり戦の一列並べ",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(n²)",
  summary: "全員が 1 回ずつ戦った結果から、「前の人が次の人に勝っている」列を必ず作る。",
  about: [
    "じゃんけんのように A が B に、B が C に、C が A に勝つこともある。それでも「隣どうしは前の人が勝ち」という並び方は必ず 1 つはある(レーデイの定理、1934 年)。証明がそのまま、挿入ソートと同じ作り方になっている。",
  ],
  steps: [
    "1 人ずつ、できている列に入れる",
    "前から見て、自分が勝てる最初の人の前に入る",
    "誰にも勝てなければ最後に入る",
  ],
  traits: [
    "なぜ入れるか: 前の人には負けているので、前の人 → 自分 → 勝てる人、と続く",
    "速くする: 二分探索にすると、比べる回数は O(n log n)",
    "注意: 列の先頭が「最も強い」とは限らない",
  ],
  legend: { c: "入れる人", p: "勝てる最初の人", d: "できている列" },
  input: () => [[[0, 1, 0, 1, 0], [0, 0, 1, 1, 0], [1, 0, 0, 0, 1], [0, 0, 1, 0, 1], [1, 1, 0, 0, 0]]],
  main: lineUp,
  check: (out: int[], win: int[][]) => eq(sorted(out), range(5)) && out.every((v, i) => i === 0 || win[out[i - 1]][v] === 1),
};
