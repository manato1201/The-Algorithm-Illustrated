import { $, Table, range, type Card, type int, type bool } from "../kit.ts";

function luhn(digits: int[]): bool {
  let total = 0;
  const n = digits.length, $v: (number | null)[] = digits.map(() => null);
  $("右から 1 つおきの桁を 2 倍する。", Table("桁", [digits, $v], { p: range(n).filter((i) => (n - 1 - i) % 2 === 1).map((i) => [0, i]) }, ["番号", "足す数"]));
  for (let i = n - 1; i >= 0; i--) {
    let v = digits[i];
    if ((n - 1 - i) % 2 === 1) {
      v *= 2;
      if (v > 9) v -= 9;
    }
    total += v;
    $v[i] = v;
    $(`${digits[i]} は ${(n - 1 - i) % 2 ? "2 倍して" : "そのまま"} ${v}。合計 ${total}。`, Table("桁", [digits, $v], { c: [[0, i], [1, i]], d: range(n).filter((k) => k > i).map((k) => [1, k]) }, ["番号", "足す数"]), { 合計: total });
  }
  return total % 10 === 0;
}

export const card: Card = {
  id: "luhn-check-digit",
  name: "ルーンのアルゴリズム",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(桁数)",
  summary: "番号の打ち間違いを見つける、最後の 1 桁の決め方。",
  about: [
    "カード番号を 1 桁打ち間違えたとき、すぐに気づきたい。1 つおきに 2 倍して足し、10 で割り切れるようにしておくと、1 桁の間違いは全部、隣どうしの入れ替えもほとんど見つかる。1954 年に考えられ、いまも使われる。",
  ],
  steps: [
    "右から数えて、1 つおきの桁を 2 倍する",
    "2 桁になったら 9 を引く(各桁の和と同じ)",
    "全部足して 10 で割り切れれば正しい",
  ],
  traits: [
    "見つかる: 1 桁の間違いはすべて",
    "見つからない: 0 と 9 が隣どうしで入れ替わった場合",
    "目的: 打ち間違いの検査。偽造を防ぐ力はない",
  ],
  legend: { p: "2 倍する桁", c: "いまの桁", d: "足した桁" },
  model: "番号は、説明のために作ったもの。",
  input: () => [[7, 9, 9, 2, 7, 3, 9, 8, 7, 1, 3]],
  main: luhn,
  check: (out: bool) => out === true,
};
