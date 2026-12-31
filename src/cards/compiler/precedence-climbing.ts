import { $, Cells, range, type Card, type int, type ch } from "../kit.ts";

function climb(num: int[], op: ch[]): int {
  // 再帰のかわりに、待っている左側の値と演算子を積む
  const left: int[] = [], wait: ch[] = [];
  const $s = num.flatMap((v, i) => (i < op.length ? [v, op[i]] : [v]));
  let now = num[0];
  $(`まず ${now} を読む。`, Cells("式", $s, { c: 0 }), Cells("待っている値", left), Cells("待っている演算子", wait), { いまの値: now });
  for (let i = 0; i < op.length; i++) {
    const level = op[i] === '*' ? 2 : 1;
    while (wait.length > 0 && (wait[wait.length - 1] === '*' ? 2 : 1) >= level) {
      const o = wait.pop()!;
      const a = left.pop()!;
      const $b = now;
      now = o === '*' ? a * now : o === '+' ? a + now : a - now;
      $(`次の ${op[i]} は、待っている ${o} より強くない。先に ${a} ${o} ${$b} = ${now} を計算する。`, Cells("式", $s, { c: i * 2 + 1 }), Cells("待っている値", left), Cells("待っている演算子", wait), { いまの値: now });
    }
    left.push(now);
    wait.push(op[i]);
    now = num[i + 1];
    $(`${op[i]} は待たせておき、右側の ${now} を読む。`, Cells("式", $s, { c: [i * 2 + 1, i * 2 + 2] }), Cells("待っている値", left, { p: left.length - 1 }), Cells("待っている演算子", wait, { p: wait.length - 1 }), { いまの値: now });
  }
  while (wait.length > 0) {
    const o = wait.pop()!;
    const a = left.pop()!;
    now = o === '*' ? a * now : o === '+' ? a + now : a - now;
    $(`式が終わったので、待っていた ${o} を計算して ${now}。`, Cells("式", $s, { d: range($s.length) }), Cells("待っている値", left), Cells("待っている演算子", wait), { いまの値: now });
  }
  return now;
}

export const card: Card = {
  id: "precedence-climbing",
  name: "優先順位の駆け上がり法",
  category: "コンパイラ・構文解析",
  sub: "構文解析",
  cost: "O(記号の数)",
  summary: "「この強さ以上の演算子だけを取り込む」という 1 つの関数を呼び合い、式を正しい順に計算する。",
  about: [
    "足し算と掛け算の強さごとに規則を書くと、演算子が増えるたびに関数も増えてしまう。1979 年ごろ、クラークやリチャーズは、強さを数で渡せば 1 つの関数で済むことを示した。C 言語のような演算子の多い言語でも、短く書ける。",
  ],
  steps: [
    "まず数を 1 つ読む",
    "次の演算子が、渡された強さ以上なら取り込む",
    "右側は「それより 1 つ強い」条件で、同じ関数で読む",
  ],
  traits: [
    "計算量: 記号の数に比例",
    "仲間: プラット構文解析と、ほとんど同じ考え",
  ],
  legend: { c: "読んでいる記号", p: "待っている計算", d: "計算した値" },
  input: () => [[2, 3, 4, 10, 3, 2], ['+', '*', '-', '-', '*']],
  main: climb,
  check: (out: int) => out === 2 + 3 * 4 - 10 - 3 * 2,
};
