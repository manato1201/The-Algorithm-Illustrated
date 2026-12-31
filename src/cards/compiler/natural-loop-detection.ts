import { $, Cells, Graph, eq, fill, layerXY, range, type Card, type int, type Marks } from "../kit.ts";

function naturalLoop(n: int, edges: int[][]): int[] {
  const state = fill(n, 0), st = [0];
  const $xy = layerXY([[0], [1], [2], [3, 4], [5], [6], [7]], true), $g = (m: Marks, em: Marks = {}) => Graph("プログラムの流れ", n, edges as [number, number][], m, em, { dir: true, xy: $xy });
  let head = -1, tail = -1;
  while (st.length > 0) {
    const u = st[st.length - 1];
    if (state[u] === 0) {
      state[u] = 1;
      $(`${u} に入る。`, $g({ c: u }), Cells("いまの道", range(n).filter((i) => state[i] === 1)));
    }
    let next = -1;
    for (const e of edges) {
      if (e[0] !== u) continue;
      if (state[e[1]] === 1) {
        head = e[1];
        tail = u;
      } else if (state[e[1]] === 0 && next < 0) next = e[1];
    }
    if (next >= 0) st.push(next);
    else {
      state[u] = 2;
      st.pop();
    }
  }
  $(`${tail} から ${head} へは、いまの道の途中へ戻る矢印。${head} がループの入り口。`, $g({ c: tail, p: head }, { s: edges.findIndex((e) => e[0] === tail && e[1] === head) }));
  const inside = fill(n, false), q = [tail], out: int[] = [];
  inside[head] = true;
  inside[tail] = true;
  while (q.length > 0) {
    const u = q.shift()!;
    for (const e of edges) {
      if (e[1] === u && !inside[e[0]]) {
        inside[e[0]] = true;
        q.push(e[0]);
        $(`${u} へ来る矢印を逆にたどり、${e[0]} もループの中と分かった。`, $g({ c: e[0], p: head, d: range(n).filter((i) => inside[i] && i !== e[0] && i !== head) }));
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (inside[i]) out.push(i);
  }
  $(`ループの中身は ${out.join("・")}。`, $g({ d: out }));
  return out;
}

export const card: Card = {
  id: "natural-loop-detection",
  name: "自然ループの検出",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(点の数 + 矢印の数)",
  summary: "後ろへ戻る矢印を見つけ、その間にある命令を逆向きにたどって、ループの範囲を決める。",
  about: [
    "機械の命令には while も for もなく、飛び先があるだけ。最適化の多くはループの中を速くするものなので、まず「どこがループか」を見つけ直す必要がある。入り口を必ず通る点へ戻る矢印があれば、そこがループの印になる。",
  ],
  steps: [
    "前から順にたどり、いまの道の上にある点へ戻る矢印を探す",
    "戻る矢印の出発点から、入り口に着くまで逆向きにたどる",
    "たどった点の集まりが、ループの中身",
  ],
  traits: [
    "計算量: グラフを数回たどるだけ",
    "使いどころ: 不変式の移動、展開、レジスタの割り当ての重み付け",
  ],
  legend: { c: "いまの点", s: "戻る矢印", p: "入り口", d: "ループの中身" },
  input: () => [8, [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [5, 2], [5, 6], [6, 7]]],
  main: naturalLoop,
  check: (out: int[]) => eq(out, [2, 3, 4, 5]),
};
