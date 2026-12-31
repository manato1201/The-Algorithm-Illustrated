import { $, Cells, Tree, maxOf, pairs, range, type Card, type int } from "../kit.ts";

function maxXor(a: int[], bits: int): int {
  const kid = [[-1, -1]];
  const $parent = [-1], $lab = [""];
  for (const x of a) {
    let v = 0;
    for (let b = bits - 1; b >= 0; b--) {
      const d = (x >> b) & 1;
      if (kid[v][d] < 0) {
        kid[v][d] = kid.length;
        kid.push([-1, -1]);
        const $a = $parent.push(v), $b = $lab.push(String(d));
      }
      v = kid[v][d];
    }
  }
  $("全部の数を、上の桁から木に入れた。", Tree("ビットの木", $parent, { p: range($parent.length) }, { names: $lab }), Cells("数", a, { p: range(a.length) }));
  let best = 0;
  for (let i = 0; i < a.length; i++) {
    let v = 0, got = 0;
    const $path = [0];
    for (let b = bits - 1; b >= 0; b--) {
      const want = 1 - ((a[i] >> b) & 1);
      if (kid[v][want] >= 0) {
        got |= 1 << b;
        v = kid[v][want];
      } else v = kid[v][1 - want];
      const $a = $path.push(v);
    }
    best = Math.max(best, got);
    $(`${a[i]} = ${a[i].toString(2).padStart(bits, "0")}。反対の枝へ下りると ${(a[i] ^ got).toString(2).padStart(bits, "0")} に着く。${a[i]} xor ${a[i] ^ got} = ${got}。`, Tree("ビットの木", $parent, { c: $path }, { names: $lab }), Cells("数", a, { c: i, d: a[i] === (a[i] ^ got) ? -1 : a.indexOf(a[i] ^ got) }), { 最大: best });
  }
  return best;
}

export const card: Card = {
  id: "maximum-xor-pair-trie",
  name: "XOR が最大の組(ビットの木)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n × ビット数)",
  summary: "数を上の桁から木に入れておき、調べる数と反対のビットの枝へ下りていくことで、XOR が最大になる相手を見つける。",
  about: [
    "全部の組を試すと 2 乗の手間がかかる。XOR では、上の桁が 1 になることが、下の桁を全部合わせたより価値がある。だから上の桁から順に「反対の枝があれば必ずそちらへ」と決めてよい。欲ばりな選び方が正しいことと、木の形がぴったり合った問題。",
  ],
  steps: [
    "数を 2 進数にして、上の桁から木に入れる",
    "調べる数の上の桁から、反対のビットの枝を探す",
    "あれば進んで、答えのその桁を 1 にする",
    "なければ同じビットの枝へ進む",
  ],
  traits: [
    "使い道: 区間の XOR の最大も、累積の XOR を入れれば求まる",
  ],
  legend: { c: "調べている数の道", d: "見つかった相手", p: "木に入れた数" },
  input: () => [[3, 10, 5, 15, 2, 8], 4],
  main: maxXor,
  check: (out: int, a: int[]) => out === maxOf(pairs(6).map(([i, j]) => a[i] ^ a[j])),
};
