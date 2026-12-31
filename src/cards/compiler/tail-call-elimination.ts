import { $, Cells, range, type Card, type int } from "../kit.ts";

function gcdTail(a: int, b: int): int {
  let x = a, y = b;
  const $st = [`gcd(${a}, ${b})`];
  $(`gcd(${a}, ${b}) を呼ぶ。`, Cells("ふつうの呼び出しで積まれるもの", $st, { s: 0 }), Cells("引数(書きかえるだけ)", [x, y], { c: [0, 1] }), { 使う場所: `${$st.length} 段 と 1 段` });
  while (y !== 0) {
    const r = x % y;
    x = y;
    y = r;
    $st.push(`gcd(${x}, ${y})`);
    $(`最後の仕事は gcd(${x}, ${y}) を呼ぶことだけ。引数を書きかえて先頭へ戻る。`, Cells("ふつうの呼び出しで積まれるもの", $st, { s: $st.length - 1 }), Cells("引数(書きかえるだけ)", [x, y], { c: [0, 1] }), { 使う場所: `${$st.length} 段 と 1 段` });
  }
  $(`y が 0 になったので、答えは ${x}。積まれたものを 1 つずつ戻る必要もない。`, Cells("ふつうの呼び出しで積まれるもの", $st, { s: range($st.length) }), Cells("引数(書きかえるだけ)", [x, y], { d: 0 }), { 使う場所: `${$st.length} 段 と 1 段` });
  return x;
}

export const card: Card = {
  id: "tail-call-elimination",
  name: "末尾呼び出しの除去",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(1) の場所",
  summary: "最後に自分を呼ぶだけの関数を、先頭へ戻るくり返しに変え、積み重なりをなくす。",
  about: [
    "再帰は分かりやすいが、呼ぶたびに戻り先を積むので、深くなるとあふれてしまう。呼んだ後に何もしないなら、戻り先を覚えておく必要はない。1977 年にスティールは、手続きの呼び出しを「引数を持った飛び先」とみなせると示し、Scheme の約束になった。",
  ],
  steps: [
    "関数の最後の仕事が、自分を呼ぶことだけか確かめる",
    "引数の値を新しいものに書きかえる",
    "呼ぶかわりに、関数の先頭へ戻る",
  ],
  traits: [
    "場所: 深さによらず一定",
    "なる・ならない: 「呼んでから足す」形は対象外。足した値を引数で渡せば対象になる",
  ],
  legend: { c: "いまの引数", s: "積み重なる方法", d: "答え" },
  input: () => [252, 105],
  main: gcdTail,
  check: (out: int) => out === 21,
};
