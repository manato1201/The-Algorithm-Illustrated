import { $, Cells, Table, range, str, sum, type Card, type int, type ch } from "../kit.ts";

function spaceSaving(s: str, k: int): int[] {
  const name: ch[] = [], count: int[] = [], over: int[] = [];
  let $i = 0;
  for (const c of s) {
    let at = -1, low = 0;
    for (let i = 0; i < name.length; i++) {
      if (name[i] === c) at = i;
      if (count[i] < count[low]) low = i;
    }
    let $s = -1;
    if (at >= 0) {
      count[at]++;
    } else if (name.length < k) {
      name.push(c);
      count.push(1);
      over.push(0);
    } else {
      $s = low;
      name[low] = c;
      over[low] = count[low];
      count[low]++;
    }
    $(at >= 0 ? `${c} の札に 1 足す。` : $s < 0 ? `${c} の札を新しく作る。` : `いちばん少ない札を ${c} に付けかえ、数を引き継いで ${count[$s]} にする。`, Cells("流れてくる値", [...s], { c: $i }), Table("札", [range(k).map((q) => name[q] ?? null), range(k).map((q) => count[q] ?? null), range(k).map((q) => over[q] ?? null)], $s < 0 ? { c: at < 0 ? [] : [[1, at]] } : { s: [[0, $s], [1, $s], [2, $s]] }, ["値", "数", "引き継いだ分"]));
    $i++;
  }
  return count;
}

export const card: Card = {
  id: "space-saving",
  name: "Space-Saving",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(n log k)、場所 O(k)",
  summary: "札が足りなくなったら、いちばん少ない札を引き継いで、よく出る値を見つける。",
  about: [
    "札のない値が来たとき、いちばん数の少ない札を取り上げ、その数を引き継いで 1 足す。よく出る値の札は数が大きいので、取り上げられない。2005 年のこの方法は、少ない場所で上位の値と回数の見積もりが両方得られ、アクセス解析などで広く使われる。",
  ],
  steps: [
    "札があれば 1 足す。余っていれば新しく作る",
    "いっぱいなら、最小の札を新しい値に付けかえ、その数 + 1 にする",
    "引き継いだ数を「多く数えすぎているかもしれない分」として覚える",
  ],
  traits: [
    "保証: 本当の回数は「数 − 引き継いだ分」以上、「数」以下",
    "ミスラ・グリースとの違い: 少なめではなく、多めに見積もる",
  ],
  legend: { c: "いまの値", s: "付けかえた札" },
  input: () => ["abacabadaebaf", 3],
  main: spaceSaving,
  check: (out: int[], s: str) => sum(out) === s.length && out[0] === 6,
};
