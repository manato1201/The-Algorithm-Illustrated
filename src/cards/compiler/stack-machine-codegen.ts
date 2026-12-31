import { $, Cells, Tree, chars, code, str, type Card, type int } from "../kit.ts";

function stackCode(parent: int[], label: str[]): int {
  const n = parent.length, todo: int[] = [0], order: int[] = [], prog: str[] = [];
  while (todo.length > 0) {
    const u = todo.pop()!;
    order.push(u);
    for (let v = 1; v < n; v++) {
      if (parent[v] === u) todo.push(v);
    }
  }
  order.reverse();
  for (const u of order) {
    prog.push(label[u]);
    $(`「${label[u]}」の${label[u] >= "0" ? "値を積む" : "演算をする"}命令を出す。`, Tree("式の木", parent, { c: u, d: order.slice(0, prog.length - 1) }, { names: label }), Cells("命令の列", prog, { c: prog.length - 1 }));
  }
  const st: int[] = [];
  for (let i = 0; i < prog.length; i++) {
    const c = chars(prog[i])[0];
    if (c >= '0' && c <= '9') st.push(code(c) - 48);
    else {
      const b = st.pop()!;
      const a = st.pop()!;
      st.push(c === '+' ? a + b : c === '-' ? a - b : a * b);
    }
    $(c >= '0' && c <= '9' ? `${c} を積む。` : `上の 2 つを取り出して ${c} を計算し、${st.at(-1)} を積む。`, Cells("命令の列", prog, { c: i }), Cells("積まれた値", st, { [i === prog.length - 1 ? "d" : "p"]: st.length - 1 }));
  }
  return st[0];
}

export const card: Card = {
  id: "stack-machine-codegen",
  name: "スタックマシンへの変換",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(式の大きさ)",
  summary: "式の木を後ろから順にたどるだけで、積んで計算する機械の命令列を作る。",
  about: [
    "レジスタの数を気にして命令を作るのは難しい。値をすべて積み重ねる機械を考えれば、「左を計算、右を計算、演算」の順に命令を並べるだけで済む。Java や Python、WebAssembly の中間の命令も、この形をしている。",
  ],
  steps: [
    "左の式の命令を出す",
    "右の式の命令を出す",
    "最後に演算の命令を出す(上の 2 つを取り出し、答えを積む)",
  ],
  traits: [
    "計算量: 式の大きさに比例",
    "長所: 命令が短く、どんな CPU にも移しやすい",
  ],
  legend: { c: "いま実行した命令", p: "積まれた値", d: "答え" },
  input: () => [[-1, 0, 0, 1, 1, 2, 2], ["*", "+", "-", "3", "4", "9", "2"]],
  main: stackCode,
  check: (out: int) => out === (3 + 4) * (9 - 2),
};
