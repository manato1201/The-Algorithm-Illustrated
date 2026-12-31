import { $, Cells, Lanes, type Card, type int } from "../kit.ts";

function patches(nums: int[], n: int): int {
  let m = 1, i = 0, out = 0;
  const $all: [number, boolean][] = [];
  while (m <= n) {
    let use = m;
    const own = i < nums.length && nums[i] <= m;
    if (own) {
      use = nums[i];
      i++;
    } else out++;
    const $b = m, $a = $all.push([use, own]);
    m += use;
    $(own ? `次の ${use} は ${$b} 以下。1〜${$b - 1} に ${use} を足した数も作れるので、${m - 1} までに伸びる。` : `${$b} が作れない。${$b} を足すのが、いちばん遠くまで伸びる。${m - 1} まで作れる。`, Cells("使った数", $all.map(([v]) => v), { [own ? "c" : "s"]: $all.length - 1 }), Lanes("作れる範囲", [["範囲", [[0, $b - 1, `〜${$b - 1}`, "d"], [$b - 1, m - 1, `+${use}`, own ? "c" : "s"]]], ["目標", [[0, n, `${n}`, "i"]]]]), { 足した数の個数: out });
  }
  return out;
}

export const card: Card = {
  id: "minimum-patches",
  name: "足りない数を足して全部作る",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(数の個数 + log 目標)",
  summary: "1 から n までの全部の数を、選んだ数の和で作れるように、足りない数をできるだけ少なく足す。",
  about: [
    "おもりの組で、1 グラムから n グラムまで全部を量れるようにしたい。「1〜m−1 まで作れる」と分かっているとき、m 以下の数を 1 つ足せば、作れる範囲がその分だけ伸びる。足りないときに足すべきなのは、いちばん遠くまで伸びる m そのもの。この見方だけで、組み合わせを調べずに済む。",
  ],
  steps: [
    "「m より小さい数は全部作れる」という m を覚える(初めは 1)",
    "次の数が m 以下なら、m に足す",
    "そうでなければ m を新しく入れて、m を 2 倍にする",
    "m が n を超えたら終わり",
  ],
  traits: [
    "仲間: 2 進法のおもり 1, 2, 4, 8 …",
  ],
  legend: { c: "いま使った数", d: "作れる範囲", s: "足した数" },
  input: () => [[1, 5, 10, 31], 100],
  main: patches,
  check: (out: int) => out === 4,
};
