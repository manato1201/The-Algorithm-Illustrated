import { $, Cells, Graph, chars, circleXY, fill, lists, range, str, text, type Card, type int, type Marks } from "../kit.ts";

function eulerAssembly(read: str[]): str {
  const node: str[] = [], next: int[][] = lists(2 * read.length), deg = fill(2 * read.length, 0);
  const $e: [number, number][] = [];
  for (const r of read) {
    const a = chars(r), ends: int[] = [];
    for (const s of [text(a.slice(0, a.length - 1)), text(a.slice(1, a.length))]) {
      if (!node.includes(s)) node.push(s);
      ends.push(node.indexOf(s));
    }
    next[ends[0]].push(ends[1]);
    deg[ends[0]]++;
    deg[ends[1]]--;
    $e.push([ends[0], ends[1]]);
  }
  const n = node.length, $used = $e.map(() => false), $g = (m: Marks, em: Marks = {}) => Graph("断片を矢印にしたグラフ", n, $e, m, em, { dir: true, names: node, xy: circleXY(n) });
  $("断片 ATG は、AT から TG への矢印になる。", $g({ c: [0, 1] }, { c: 0 }));
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (deg[i] === 1) start = i;
  }
  const st = [start], path: int[] = [];
  while (st.length > 0) {
    const u = st[st.length - 1];
    if (next[u].length > 0) {
      const v = next[u].pop()!;
      st.push(v);
      const $k = range($e.length).find((k) => !$used[k] && $e[k][0] === u && $e[k][1] === v)!;
      $used[$k] = true;
      $(`${node[u]} から ${node[v]} へ進む。`, $g({ c: v }, { c: $k, i: [] as number[] } as Marks), Cells("進んだ道", st.map((i) => node[i]), { c: st.length - 1 }));
    } else {
      const last = st.pop()!;
      path.push(last);
    }
  }
  path.reverse();
  let out = node[path[0]];
  for (let i = 1; i < path.length; i++) {
    const c = chars(node[path[i]]);
    out = out + str(c[c.length - 1]);
  }
  $(`全部の矢印を 1 回ずつ通った。つなぐと ${out}。`, $g({ d: range(n) }), Cells("進んだ道", path.map((i) => node[i]), { d: range(path.length) }));
  return out;
}

export const card: Card = {
  id: "euler-path-assembly",
  name: "オイラー路によるアセンブリ",
  category: "バイオインフォマティクス",
  sub: "ゲノムアセンブリ",
  cost: "O(断片の数)",
  summary: "断片を矢印とみなして全部を 1 回ずつ通る道を求め、くり返しのある配列も速く組み立てる。",
  about: [
    "断片を点とみなすと「全部の点を 1 回ずつ通る道」を探すことになり、とても難しい。2001 年、ペヴズナーたちは、断片を点ではなく矢印とみなせば「全部の矢印を 1 回ずつ通る道」になり、一瞬で解けることを示した。今の組み立てソフトの多くが、この考えを使う。",
  ],
  steps: [
    "長さ k の断片を、前の k−1 文字から後ろの k−1 文字への矢印にする",
    "入る数より出る数が多い点から始める",
    "行き止まりまで進み、戻りながら道を書く(ヒールホルツァー法)",
  ],
  traits: [
    "計算量: 断片の数に比例",
    "弱点: 道が何通りもあると、1 つには決まらない",
  ],
  legend: { c: "いまいる点", p: "まだ残る矢印のある点", d: "道に書いた点" },
  input: () => [["ATG", "TGG", "GGC", "GCG", "CGT", "GTG", "TGC", "GCA"]],
  main: eulerAssembly,
  check: (out: str) => out === "ATGGCGTGCA" || out === "ATGCGTGGCA",
};
