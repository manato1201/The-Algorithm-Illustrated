import { $, Table, fill, popcount, range, type Card, type int } from "../kit.ts";

function queens(n: int): int {
  const full = (1 << n) - 1, at = fill(n, -1), left = fill(n + 1, 0), down = fill(n + 1, 0), up = fill(n + 1, 0), free = fill(n + 1, 0);
  free[0] = full;
  let r = 0, found = 0, $k = 0;
  const $see = (say: string, d: boolean) => $(say, Table("盤", range(n).map((y) => range(n).map((x) => (at[y] === x ? "♛" : ""))), d ? { d: range(n).map((y) => [y, at[y]]) } : { p: range(r).filter((y) => y < r - 1).map((y) => [y, at[y]]), c: r > 0 ? [[r - 1, at[r - 1]]] : [], s: r < n ? range(n).filter((x) => ((left[r] | down[r] | up[r]) >> x) & 1).map((x) => [r, x]) : [] }), { 見つかった数: found });
  while (r >= 0) {
    if (free[r] === 0) {
      r--;
      if (r >= 0) at[r] = -1;
      continue;
    }
    const bit = free[r] & -free[r];
    free[r] ^= bit;
    let c = 0;
    while (1 << c !== bit) c++;
    at[r] = c;
    const $c = c;
    if (r === n - 1) {
      found++;
      $see(`最後の行にも置けた。${found} 通り目。`, true);
      at[r] = -1;
      continue;
    }
    left[r + 1] = left[r] | bit;
    down[r + 1] = ((down[r] | bit) << 1) & full;
    up[r + 1] = (up[r] | bit) >> 1;
    r++;
    free[r] = full & ~(left[r] | down[r] | up[r]);
    if ($k++ < 14) $see(`${r - 1} 行目の ${$c} 列に置く。次の行で置けるのは ${popcount(free[r])} 列。${free[r] === 0 ? "ないので戻る。" : ""}`, false);
  }
  return found;
}

export const card: Card = {
  id: "n-queens-bitmask",
  name: "N クイーン(ビットで持つ)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n!) より小さい",
  summary: "縦と 2 つの斜めの効き筋を 3 つの整数で持ち、置ける列をビット演算で一度に求めながら、全部の置き方を数える。",
  about: [
    "8 個のクイーンが互いに取れないように置く問題は、1848 年にベッツェルが出し、ガウスも考えた。答えは 92 通り。盤を調べ直すと遅いが、効き筋をビットで持てば、次の行では左右に 1 つずらすだけでよい。再帰と枝刈りの見本として、いまも速さの競争が続いている。",
  ],
  steps: [
    "縦・右下がり・左下がりの効き筋を、整数 3 つで持つ",
    "置ける列 = どの筋にも入っていない列",
    "いちばん下のビットの列に置き、斜めの筋をずらして次の行へ",
    "最後の行まで置けたら、1 通りと数える",
  ],
  traits: [
    "速さのわけ: 1 マスずつの確かめが要らない",
  ],
  legend: { c: "いま置いた列", p: "置いたクイーン", s: "置けない列", d: "全部置けた" },
  input: () => [6],
  main: queens,
  check: (out: int) => out === 4,
};
