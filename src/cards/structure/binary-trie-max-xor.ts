import { $, Cells, Tree, type Card, type int } from "../kit.ts";

function maxXor(a: int[], bits: int): int {
  const next: int[][] = [[-1, -1]];
  const $p: number[] = [-1], $n: string[] = ["根"];
  for (const v of a) {
    let u = 0;
    const $path = [0];
    for (let b = bits - 1; b >= 0; b--) {
      const c = (v >> b) & 1;
      if (next[u][c] < 0) {
        next[u][c] = next.length;
        next.push([-1, -1]);
        $p.push(u);
        $n.push(String(c));
      }
      u = next[u][c];
      $path.push(u);
    }
    $(`${v} = ${v.toString(2).padStart(bits, "0")} を木に入れた。`, Tree("二進トライ木", $p, { d: $path }, { names: $n }), Cells("数", a, { d: a.indexOf(v) }));
  }
  let best = 0;
  for (const v of a) {
    let u = 0, got = 0;
    const $path = [0];
    for (let b = bits - 1; b >= 0; b--) {
      const want = 1 - ((v >> b) & 1);
      const c = next[u][want] >= 0 ? want : 1 - want;
      if (c === want) got += 1 << b;
      u = next[u][c];
      $path.push(u);
    }
    best = Math.max(best, got);
    $(`${v}(${v.toString(2).padStart(bits, "0")})と反対のビットへ進むと、排他的論理和は ${got}。`, Tree("二進トライ木", $p, { c: $path }, { names: $n }), Cells("数", a, { c: a.indexOf(v) }), { 最大: best });
  }
  return best;
}

export const card: Card = {
  id: "binary-trie-max-xor",
  name: "二進トライ木と最大の排他的論理和",
  category: "データ構造",
  sub: "木構造",
  cost: "O(n × ビット数)",
  summary: "数を 2 進数の上の桁から木に入れ、排他的論理和が最大になる相手を探す。",
  about: [
    "どの 2 つの数を選ぶと排他的論理和が最大か。全部の組を試すと O(n²)。上の桁ほど値に大きく効くので、上の桁から「自分と反対のビット」へ進めるときは必ず進む、という欲張りな選び方が正しい。木にしておけば、ビットの数だけ下りるだけで決まる。",
  ],
  steps: [
    "数を、上の桁から順に木へ入れる",
    "相手を探すとき、反対のビットの枝があればそちらへ進む",
    "なければ同じビットの枝へ進む",
  ],
  traits: [
    "計算量: 1 回の質問がビットの数だけ",
    "なぜ欲張ってよいか: 上の 1 桁は、下の桁全部の合計より大きい",
  ],
  legend: { c: "たどった道", d: "木に入れた数" },
  input: () => [[3, 10, 5, 12, 6], 4],
  main: maxXor,
  check: (out: int, a: int[]) => out === Math.max(...a.flatMap((x) => a.map((y) => x ^ y))),
};
