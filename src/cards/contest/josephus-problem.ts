import { $, Cells, Graph, circleXY, range, type Card, type int } from "../kit.ts";

function josephus(n: int, k: int): int {
  const $a = range(n), $gone: number[] = [];
  for (let $p = 0; $a.length > 1; ) { $p = ($p + k - 1) % $a.length; const $x = $a.splice($p, 1)[0]; $(`${k} 人目の ${$x} 番が抜ける。`, Graph("輪", n, [], { s: $gone, c: $x }, {}, { xy: circleXY(n) }), Cells("抜けた順", [...$gone, $x])); $gone.push($x); }
  let ans = 0;
  const $t = [0];
  for (let m = 2; m <= n; m++) {
    ans = (ans + k) % m;
    $t.push(ans);
  }
  $(`式で求めても、残るのは ${ans} 番。`, Graph("輪", n, [], { s: $gone, d: ans }, {}, { xy: circleXY(n) }), Cells("人数が 1, 2, 3… のときの答え", $t, { d: n - 1 }));
  return ans;
}

export const card: Card = {
  id: "josephus-problem",
  name: "ヨセフスの問題",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "輪になって k 人目ごとに抜けるとき、最後に残る場所を、1 人の場合からさかのぼって求める。",
  about: [
    "1 世紀の歴史家ヨセフスの話にちなむ、古くからの数え遊び。日本でも「継子立て」として江戸時代の本に載っている。1 人抜けた後の輪は、番号をずらしただけの小さな同じ問題になる。この関係を逆にたどれば、実際に数えなくても答えが出る。",
  ],
  steps: [
    "残り 1 人なら、答えは 0 番",
    "人数を 1 人ずつ増やし、答えの番号を k だけずらす",
    "人数で割った余りを取る",
  ],
  traits: [
    "式: J(n) = (J(n−1) + k) を n で割った余り",
    "計算量: O(n)。k が小さければ O(k log n) にもできる",
  ],
  legend: { s: "抜けた人", c: "いま抜ける人", d: "最後に残る人" },
  input: () => [10, 3],
  main: josephus,
  check: (out: int, n: int, k: int) => (() => { const a = range(n); let p = 0; while (a.length > 1) { p = (p + k - 1) % a.length; a.splice(p, 1); } return out === a[0]; })(),
};
