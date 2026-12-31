import { $, Cells, range, type Card, type int } from "../kit.ts";

function bbs(p: int, q: int, seed: int, count: int): int[] {
  const n = p * q, out: int[] = [];
  let x = seed;
  const $x = [x];
  $(`n = ${p} × ${q} = ${n}。種は ${seed}。`, Cells("値", $x), Cells("出力", out));
  for (let i = 0; i < count; i++) {
    x = (x * x) % n;
    out.push(x % 2);
    $x.push(x);
    $(`2 乗した余りは ${x}。いちばん下のビット ${x % 2} を出す。`, Cells("値", $x, { c: i + 1 }), Cells("出力", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "blum-blum-shub",
  name: "BBS 乱数",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(1)/ビット",
  summary: "2 乗して余りを取るだけの、安全さが証明された乱数の作り方。",
  about: [
    "ふつうの乱数は速いが、続きを当てられる。この方法は、続きを当てることが「大きな数の素因数分解」と同じくらい難しいと 1986 年に証明された。1 回の計算で 1 ビットしか出さないので遅く、理論の土台として知られる。",
  ],
  steps: [
    "4 で割ると 3 余る素数を 2 つ選び、積を n とする",
    "値を 2 乗して n で割った余りにする",
    "いちばん下のビットだけを出力する",
  ],
  traits: [
    "安全さ: 平方剰余の問題が難しいことによる",
    "速さ: 1 ビットごとに大きな数の 2 乗。実用には遅い",
    "おもしろい性質: 素因数を知っていれば、途中を飛ばして好きな番目を計算できる",
  ],
  legend: { c: "いまの値", d: "出力したビット" },
  input: () => [11, 23, 3, 12],
  main: bbs,
  check: (out: int[], p: int, q: int, seed: int, count: int) => out.length === count && (() => { const n = p * q; let x = seed; return out.every((b) => (x = (x * x) % n) % 2 === b); })(),
};
