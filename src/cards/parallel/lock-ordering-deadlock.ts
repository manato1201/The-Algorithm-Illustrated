import { $, Graph, eq, fill, range, sortAsc, type Card, type int, type bool } from "../kit.ts";

function transfer(want: int[][], order: bool): int {
  const n = want.length, owner = fill(2, -1), step = fill(n, 0), list: int[][] = [];
  for (const w of want) {
    const a = [...w];
    if (order) sortAsc(a);
    list.push(a);
  }
  const $name = order ? "番号順に取る" : "ばらばらに取る", $e: [number, number][] = [];
  let done = 0, stuck = 0, turn = 0;
  while (done < n && stuck < n) {
    const i = turn % n;
    turn++;
    if (step[i] > 1) continue;
    const k = list[i][step[i]];
    if (owner[k] >= 0) {
      stuck++;
      $e.push([i, n + k]);
      $(`${$name}: ${i} 番は鍵 ${k} がほしいが、${owner[k]} 番が持っている。待つ。`, Graph($name, n + 2, $e, { s: i }, { s: range($e.length) }, { dir: true, names: ["0 番", "1 番", "鍵 0", "鍵 1"], xy: [[0.2, 0], [0.8, 0], [0.2, 1], [0.8, 1]] }));
      continue;
    }
    owner[k] = i;
    stuck = 0;
    step[i]++;
    for (let $q = $e.length - 1; $q >= 0; $q--) if ($e[$q][0] === i && $e[$q][1] === n + k) $e.splice($q, 1);
    $e.push([n + k, i]);
    $(`${$name}: ${i} 番が鍵 ${k} を取る。`, Graph($name, n + 2, $e, { c: i }, {}, { dir: true, names: ["0 番", "1 番", "鍵 0", "鍵 1"], xy: [[0.2, 0], [0.8, 0], [0.2, 1], [0.8, 1]] }));
    if (step[i] === 2) {
      done++;
      for (let q = 0; q < 2; q++) {
        if (owner[q] === i) owner[q] = -1;
      }
      for (let $q = $e.length - 1; $q >= 0; $q--) if ($e[$q][1] === i) $e.splice($q, 1);
      $(`${$name}: ${i} 番は両方の鍵がそろい、仕事を終えて返した。`, Graph($name, n + 2, $e, { d: i }, {}, { dir: true, names: ["0 番", "1 番", "鍵 0", "鍵 1"], xy: [[0.2, 0], [0.8, 0], [0.2, 1], [0.8, 1]] }));
    }
  }
  if (done < n) $(`${$name}: 矢印が輪になった。だれも進めない。`, Graph($name, n + 2, $e, { s: range(n + 2) }, { s: range($e.length) }, { dir: true, names: ["0 番", "1 番", "鍵 0", "鍵 1"], xy: [[0.2, 0], [0.8, 0], [0.2, 1], [0.8, 1]] }));
  return done;
}
function lockOrdering(want: int[][]): int[] {
  const a = transfer(want, false), b = transfer(want, true);
  return [a, b];
}

export const card: Card = {
  id: "lock-ordering-deadlock",
  name: "鍵の順番づけ(デッドロックの防止)",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "O(鍵の数)",
  summary: "全員が鍵を同じ順番で取ると決め、たがいに待ち合って止まることを、しくみの上で起こらなくする。",
  about: [
    "A を持って B を待つ人と、B を持って A を待つ人がいると、永遠に止まる。1971 年、コフマンたちは止まるための 4 つの条件をまとめた。どれか 1 つを崩せばよく、いちばん簡単なのが「番号の小さい鍵から取る」という約束で、輪になった待ち合いができなくなる。",
  ],
  steps: [
    "すべての鍵に番号を付ける",
    "いくつか必要なときは、番号の小さい順に取る",
    "待ち合いの矢印が必ず大きい番号へ向かうので、輪ができない",
  ],
  traits: [
    "4 つの条件: 独り占め、持ったまま待つ、奪えない、輪になった待ち",
    "例: 口座どうしの送金では、口座番号の小さい方から鍵をかける",
  ],
  legend: { c: "いま動いた人", s: "待ち合い", d: "終わった人" },
  input: () => [[[0, 1], [1, 0]]],
  main: lockOrdering,
  check: (out: int[]) => eq(out, [0, 2]),
};
