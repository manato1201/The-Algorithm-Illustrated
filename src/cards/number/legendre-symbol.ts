import { $, Table, range, type Card, type int } from "../kit.ts";

function euler(a: int, p: int): int {
  let r = 1, b = a % p, e = Math.floor((p - 1) / 2);
  while (e > 0) {
    if (e % 2 === 1) r = (r * b) % p;
    b = (b * b) % p;
    e = Math.floor(e / 2);
  }
  return r === p - 1 ? -1 : r;
}
function legendreTable(p: int): int[] {
  const out: int[] = [];
  for (let a = 1; a < p; a++) {
    out.push(euler(a, p));
    $(`${a} の ${(p - 1) / 2} 乗の余りは ${out[a - 1]}。${out[a - 1] === 1 ? `${range(p).filter((x) => x && (x * x) % p === a).join(" と ")} の 2 乗` : "どの数の 2 乗でもない"}。`, Table(`${p} で割った余りの世界`, [range(p).slice(1), range(p - 1).map((i) => out[i] ?? null)], { d: out.map((v, i) => (v === 1 && i < a - 1 ? [1, i] : [-1, -1])), s: out.map((v, i) => (v === -1 && i < a - 1 ? [1, i] : [-1, -1])), c: [[0, a - 1], [1, a - 1]] }, ["a", "記号"]));
  }
  return out;
}

export const card: Card = {
  id: "legendre-symbol",
  name: "ルジャンドル記号",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(log p)",
  summary: "a が素数 p の世界で「何かの 2 乗」になっているかを、べき乗 1 回で判定する。",
  about: [
    "余りの世界にも平方数がある。p が素数なら、0 以外のちょうど半分が平方数(平方剰余)になる。オイラーの基準によれば、a の (p−1)/2 乗が 1 なら平方数、−1 なら違う。全部の数を 2 乗してみなくてよい。",
  ],
  steps: [
    "a を (p−1)/2 乗した余りを、繰り返し 2 乗で求める",
    "1 なら平方剰余、p−1(つまり −1)なら非剰余",
  ],
  traits: [
    "計算量: log p 回の掛け算",
    "平方根まで求める: トネリ・シャンクス法を使う",
    "使いどころ: 楕円曲線の点の有無、暗号の部品",
  ],
  legend: { d: "平方剰余", s: "非剰余", c: "いま調べた数" },
  input: () => [13],
  main: legendreTable,
  check: (out: int[], p: int) => out.every((v, i) => v === (range(p).some((x) => x && (x * x) % p === i + 1) ? 1 : -1)),
};
