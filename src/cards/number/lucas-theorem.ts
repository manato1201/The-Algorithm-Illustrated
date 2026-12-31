import { $, Cells, Table, fill, range, type Card, type int } from "../kit.ts";

function smallBinomial(n: int, k: int, p: int): int {
  if (k > n) return 0;
  const row = fill(n + 1, 0);
  row[0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = i; j > 0; j--) row[j] = (row[j] + row[j - 1]) % p;
  }
  return row[k];
}
function lucasBinomial(n: int, k: int, p: int): int {
  let a = n, b = k, out = 1;
  const $a: number[] = [], $b: number[] = [], $c: number[] = [];
  $(`C(${n}, ${k}) を ${p} で割った余りを、${p} 進数の下の桁から計算する。`, Cells("n と k", [n, k]));
  while (a > 0 || b > 0) {
    const x = a % p, y = b % p;
    $a.push(x);
    $b.push(y);
    $(`${$a.length} 桁目は ${x} と ${y}。`, Table(`${p} 進数の桁(下から)`, [$a, $b, range($a.length).map((i) => $c[i] ?? null)], { c: [[0, $a.length - 1], [1, $a.length - 1]] }, ["n の桁", "k の桁", "C"]));
    const c = smallBinomial(x, y, p);
    $c.push(c);
    out = (out * c) % p;
    $(`C(${x}, ${y}) の余りは ${c}。掛け合わせて ${out}。`, Table(`${p} 進数の桁(下から)`, [$a, $b, $c], { d: range($c.length - 1).map((i) => [2, i]), c: [[2, $c.length - 1]] }, ["n の桁", "k の桁", "C"]), { ここまでの積: out });
    a = Math.floor(a / p);
    b = Math.floor(b / p);
  }
  return out;
}

export const card: Card = {
  id: "lucas-theorem",
  name: "リュカの定理",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(p + log n)",
  summary: "大きな二項係数を素数 p で割った余りを、p 進数の桁ごとの積で求める。",
  about: [
    "C(n, k) の階乗をそのまま割ろうとすると、p の倍数が出てきて逆数が使えない。1878 年のこの定理は、n と k を p 進数で書けば、桁ごとの二項係数を掛けるだけでよいという。何億でも一瞬で求まる。",
  ],
  steps: [
    "n と k を p 進数の桁に分ける",
    "桁ごとに C(n の桁, k の桁) を求める",
    "全部を掛けて余りを取る。1 つでも k の桁が大きければ 0",
  ],
  traits: [
    "計算量: 桁の数だけの小さい計算",
    "絵になる事実: パスカルの三角形を p で割った余りで塗ると、フラクタルになる",
    "条件: p が素数。素数のべきのときは工夫がいる",
  ],
  legend: { c: "いまの桁", d: "済んだ桁" },
  input: () => [1000, 300, 13],
  main: lucasBinomial,
  check: (out: int, n: int, k: int, p: int) => (() => { const row = [1]; for (let i = 1; i <= n; i++) for (let j = Math.min(i, k); j > 0; j--) row[j] = ((row[j] ?? 0) + row[j - 1]) % p; return row[k] === out; })(),
};
