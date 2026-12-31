import { $, Bars, Table, eq, range, type Card, type int } from "../kit.ts";

function strengthReduce(base: int, size: int, n: int): int[] {
  const out: int[] = [];
  let at = base;
  const $slow: number[] = [];
  let $c1 = 0, $c2 = 0;
  for (let i = 0; i < n; i++) {
    out.push(at);
    $slow.push(base + i * size);
    $c1 += 4;
    $c2 += 1;
    $(i ? `${i} 番目。前の場所に ${size} を足すだけで ${at}。${base} + ${i} × ${size} と同じ。` : `最初の場所は ${base}。`, Table("場所の計算", [["掛け算", ...$slow.map(String)], ["足し算", ...out.map(String)]], { s: [[0, i + 1]], d: [[1, i + 1]] }), Bars("計算の手間(掛け算 = 3、足し算 = 1 とした目安)", [$c1, $c2], { s: 0, d: 1 }), { i });
    at += size;
  }
  return out;
}

export const card: Card = {
  id: "strength-reduction",
  name: "強さの軽減",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(命令の数)",
  summary: "ループの中の掛け算を、前の値への足し算に置きかえて速くする。",
  about: [
    "配列の i 番目の場所は「先頭 + i × 大きさ」で、くり返すたびに掛け算をしている。i が 1 ずつ増えるなら、場所は大きさ分ずつ増えるだけ。昔の CPU では掛け算が足し算の何倍も遅かったので、とても効いた。今も、場所の計算で使われている。",
  ],
  steps: [
    "1 ずつ増える変数 i を見つける",
    "i × 定数 の計算を見つける",
    "前の値に定数を足す計算に置きかえる",
  ],
  traits: [
    "ほかの例: 2 倍を足し算に、8 で割るのをビットのずらしに",
    "いま: 掛け算も速いので、場所の計算と割り算で効く",
  ],
  legend: { c: "いまの回", s: "掛け算で求めた場所", d: "足し算で求めた場所" },
  input: () => [100, 12, 7],
  main: strengthReduce,
  check: (out: int[]) => eq(out, range(7).map((i) => 100 + 12 * i)),
};
