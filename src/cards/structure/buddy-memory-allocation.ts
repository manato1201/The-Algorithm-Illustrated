import { $, Lanes, Table, lists, range, type Card, type int, type Mark } from "../kit.ts";

function buddy(size: int, ask: int[]): int {
  // free2[k] は、大きさ 2^k の空きの番地。割り当ては [番地, 段]
  const top = Math.round(Math.log2(size)), free2 = lists(top + 1), at: int[] = [], level: int[] = [], live: int[] = [];
  free2[top].push(0);
  const $see = (say: string, a: number, k: number) => $(say, Lanes("記憶の番地", [["使用中", at.flatMap((x, i) => (live[i] ? [[x, x + (1 << level[i]), String(i + 1), x === a ? "c" : "d"] as [number, number, string, Mark]] : []))], ["空き", free2.flatMap((l, j) => l.map((x) => [x, x + (1 << j), String(1 << j), x === a && j === k ? "c" : "p"] as [number, number, string, Mark]))]]), Table("大きさごとの空き", range(top + 1).map((j) => [1 << j, free2[j].join("・")]), { p: range(top + 1).filter((j) => free2[j].length).map((j) => [j, 1]) }, undefined, ["大きさ", "空きの番地"]));
  $see(`はじめは、大きさ ${size} の空きが 1 つ。`, -1, -1);
  for (const q of ask) {
    if (q > 0) {
      let k = 0;
      while (1 << k < q) k++;
      let j = k;
      while (free2[j].length === 0) j++;
      const a = free2[j].pop()!;
      while (j > k) {
        j--;
        free2[j].push(a + (1 << j));
      }
      at.push(a);
      level.push(k);
      live.push(1);
      $see(`大きさ ${q} の頼み。${1 << k} に切り上げ、番地 ${a} を渡す。割った残りの半分は空きにする。`, a, -1);
    } else {
      const i = -q - 1;
      let a = at[i], k = level[i];
      live[i] = 0;
      let joined = 0;
      while (k < top) {
        const mate = a ^ (1 << k);
        let p = -1;
        for (let q2 = 0; q2 < free2[k].length; q2++) {
          if (free2[k][q2] === mate) p = q2;
        }
        if (p < 0) break;
        free2[k].splice(p, 1);
        a = Math.min(a, mate);
        k++;
        joined++;
      }
      free2[k].push(a);
      $see(`${i + 1} 番が返された。${joined > 0 ? `空いている片割れと ${joined} 回くっつき、大きさ ${1 << k} の空きになった。` : "片割れは使用中か、割れているので、そのまま空きにする。"}`, a, k);
    }
  }
  return free2[top].length;
}

export const card: Card = {
  id: "buddy-memory-allocation",
  name: "バディ割り当て(半分ずつに分ける)",
  category: "データ構造",
  sub: "空間分割構造",
  cost: "O(log 全体)",
  summary: "記憶を 2 の累乗の大きさで管理し、足りる大きさまで半分に割って渡す。返されたら、空いている片割れとくっつけて元に戻す。",
  about: [
    "1963 年、マーコウィッツが使い、1965 年にノールトンが広めた。大きさがばらばらの空きを探すのは遅く、すき間も残りやすい。大きさを 2 の累乗にそろえると、片割れの場所は番地の 1 ビットを反転するだけで分かり、くっつけるのも一瞬で済む。Linux のページの割り当てが、この仕組み。",
  ],
  steps: [
    "頼まれた大きさを、2 の累乗に切り上げる",
    "ちょうどの空きがなければ、大きい空きを半分に割る",
    "返されたら、片割れ(番地 XOR 大きさ)が空いているかを見る",
    "空いていればくっつけ、さらに上でもくり返す",
  ],
  traits: [
    "むだ: 切り上げた分は使われない",
  ],
  legend: { c: "いま渡した所・返した所", d: "使用中", p: "空き" },
  input: () => [32, [5, 3, 8, -1, 4, -2, -3, -4]],
  main: buddy,
  check: (out: int) => out === 1,
};
