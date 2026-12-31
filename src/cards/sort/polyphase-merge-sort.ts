import { $, Cells, eq, sorted, type Card, type int } from "../kit.ts";

function mergeTwo(x: int[], y: int[]): int[] {
  const out: int[] = [];
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (j >= y.length || (i < x.length && x[i] <= y[j])) {
      out.push(x[i]);
      i++;
    } else {
      out.push(y[j]);
      j++;
    }
  }
  return out;
}
function polyphaseMerge(runs: int[][]): int[] {
  // 本数に合う、隣り合うフィボナッチ数 big, small を探す
  let big = 1, small = 0;
  while (big + small < runs.length) {
    const next = big + small;
    small = big;
    big = next;
  }
  let a: int[][] = [], b: int[][] = [], c: int[][] = [];
  for (let i = 0; i < runs.length; i++) {
    if (i < big) a.push(runs[i]);
    else b.push(runs[i]);
  }
  while (a.length + b.length < big + small) b.push([]);
  const $see = (t: int[][]) => (t.length ? t.map((r) => `[${r}]`) : [null]);
  $(`列を ${a.length} 本と ${b.length} 本に配った。`, Cells("テープ A", $see(a)), Cells("テープ B", $see(b)), Cells("テープ C", $see(c)), { "A・B・C の本数": `${a.length}・${b.length}・${c.length}` });
  while (a.length + b.length > 1) {
    const x = a.shift()!;
    const y = b.shift()!;
    c.push(mergeTwo(x, y));
    $(`[${x}] と [${y}] を混ぜて、空いたテープに書いた。`, Cells("テープ A", $see(a), { c: 0 }), Cells("テープ B", $see(b), { c: 0 }), Cells("テープ C", $see(c), { s: c.length - 1 }), { "A・B・C の本数": `${a.length}・${b.length}・${c.length}` });
    if (b.length === 0) {
      // 空になったテープを、次の書き先にする
      b = a;
      a = c;
      c = [];
      if (a.length < b.length) {
        const t = a;
        a = b;
        b = t;
      }
      $("片方が空になったので、役割を回す。", Cells("テープ A", $see(a), a.length + b.length === 1 ? { d: 0 } : undefined), Cells("テープ B", $see(b)), Cells("テープ C", $see(c)));
    }
  }
  return a.length > 0 ? a[0] : b[0];
}

export const card: Card = {
  id: "polyphase-merge-sort",
  name: "多相マージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)",
  summary: "テープ 3 本で、空きテープを作らずに混ぜ続けるソート。列の数をフィボナッチ数にする。",
  about: [
    "磁気テープの時代、混ぜた結果をまた分けて戻す手間が大きかった。列の本数を 2 本のテープにフィボナッチ数で配ると、片方が空になるたびに役割を回すだけで混ぜ続けられ、分け直しが要らない。",
  ],
  steps: [
    "列の本数が隣り合うフィボナッチ数になるように、2 本のテープに配る",
    "両方のテープから 1 列ずつ取って混ぜ、空のテープに書く",
    "片方が空になったら、そこを次の書き先にする",
    "列が 1 本になるまで続ける",
  ],
  traits: [
    "なぜフィボナッチ数か: 5 と 3 を混ぜると 3 と 2 が残り、いつも 1 本だけが先に空になる",
    "足りないとき: 空の列(ダミー)を足して数を合わせる",
    "いま: テープは減ったが、並列の読み書きの割り当てに考え方が残る",
  ],
  legend: { c: "混ぜる列", s: "書いた列", d: "完成" },
  input: () => [[[3, 8], [1, 9], [2, 7], [5, 6], [4, 10]]],
  main: polyphaseMerge,
  check: (out: int[], runs: int[][]) => eq(out, sorted(runs.flat())),
};
