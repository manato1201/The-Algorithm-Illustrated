import { $, Table, range, type Card, type int, type Marks, type CellMarks } from "../kit.ts";

function firstMissing(data: int[]): int {
  const a = [...data], n = a.length;
  const $ok = () => range(n).filter((k) => a[k] === k + 1), $see = (m: Marks) => Table("席と座っている数", [range(1, n + 1), a], { ...Object.fromEntries(Object.entries({ d: $ok(), ...m }).map(([k, v]) => [k, (typeof v === "number" ? [v] : (v as number[])).map((i) => [1, i])])) } as CellMarks, ["席の番号", "いる数"]);
  for (let i = 0; i < n; i++) {
    while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) {
      const to = a[i] - 1;
      $(`${i + 1} 番の席にいる ${a[i]} を、${a[i]} 番の席へ。そこの ${a[to]} と入れ替える。`, $see({ c: i, p: to }));
      const v = a[to];
      a[to] = a[i];
      a[i] = v;
    }
    $(a[i] === i + 1 ? `${i + 1} 番の席には、正しく ${i + 1} がいる。` : `${i + 1} 番の席の ${a[i]} は、行く席がない。次へ進む。`, $see({ c: a[i] === i + 1 ? [] : i }));
  }
  let k = 0;
  while (k < n && a[k] === k + 1) k++;
  $(`最初に合わないのは ${k + 1} 番の席。使われていない最小の数は ${k + 1}。`, $see(k < n ? { s: k } : {}));
  return k + 1;
}

export const card: Card = {
  id: "first-missing-positive",
  name: "最小の欠けた正の数",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "数 v を v−1 番目の席に座らせていき、最初に正しい人がいない席を答えとする。",
  about: [
    "「使われていない最も小さい番号」を、余分な場所を使わずに求めたい。答えは必ず 1〜n+1 の中にあるので、列そのものを座席表として使える。それぞれの数を自分の席へ入れ替えていけば、1 回の入れ替えで必ず 1 人が正しく座るので、全体でも n 回で終わる。",
  ],
  steps: [
    "いまの席の数 v が 1〜n で、自分の席にいなければ、その席の数と入れ替える",
    "正しい人が来るか、範囲の外の数が来るまでくり返す",
    "左から見て、最初に番号の合わない席が答え",
  ],
  traits: [
    "計算量: 入れ替えは全部で n 回以下",
    "場所: 列の中だけで済む",
  ],
  legend: { c: "いまの席", p: "行き先の席", d: "正しく座った", s: "答えの席" },
  input: () => [[4, 7, 1, -2, 3, 1, 6]],
  main: firstMissing,
  check: (out: int) => out === 2,
};
