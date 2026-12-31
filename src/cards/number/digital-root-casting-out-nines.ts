import { $, Cells, Table, eq, range, type Card, type int } from "../kit.ts";

function digitalRoot(nums: int[]): int[] {
  const out: int[] = [];
  const $n = ["1 つ目の数", "2 つ目の数", "掛けた答え", "間違えた答え"];
  for (const x of nums) {
    let v = x;
    while (v >= 10) {
      let s = 0, r = v;
      while (r > 0) {
        s += r % 10;
        r = Math.floor(r / 10);
      }
      const $v = v;
      v = s;
      $(`${$n[out.length]} ${x}。${[...String($v)].join(" + ")} = ${v}。`, Cells("いまの数", [...String($v)], { c: range(String($v).length) }), Table("1 桁にした数", $n.map((q, k) => [q, k < out.length ? out[k] : k === out.length && v < 10 ? v : ""]), { d: range(out.length).map((k) => [k, 1]) }));
    }
    out.push(v);
  }
  $(`${out[0]} × ${out[1]} = ${out[0] * out[1]} → ${((out[0] * out[1] - 1) % 9) + 1}。掛けた答えも ${out[2]} で合う。間違えた答えも ${out[3]} になり、桁の入れ違いは見つけられない。`, Cells("いまの数", [out[0], out[1], out[2], out[3]], { p: [0, 1], d: [2], c: [3] }), Table("1 桁にした数", $n.map((q, k) => [q, out[k]]), { d: range(4).map((k) => [k, 1]) }));
  return out;
}

export const card: Card = {
  id: "digital-root-casting-out-nines",
  name: "九去法(桁を足して確かめる)",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(桁数)",
  summary: "桁の数字を足し続けて 1 桁にすると、9 で割った余りになる。計算の答えが合っているかを、すぐに確かめられる。",
  about: [
    "そろばんや筆算で計算していた時代、大きな掛け算の間違いを見つけるために、インドやアラビアの数学者が千年以上前から使っていた。10 を 9 で割ると 1 余るので、どの桁の数字も「そのままの余り」になる。間違いの 9 回に 8 回は見つけられる。",
  ],
  steps: [
    "桁の数字を全部足す",
    "2 桁以上なら、もう一度足す",
    "残った 1 桁が、9 で割った余り(0 は 9 と書く)",
    "掛け算の両辺で比べ、違えば間違い",
  ],
  traits: [
    "見つけられない物: 桁の入れ違い、9 の倍数だけのずれ",
  ],
  legend: { c: "いま足す桁", d: "1 桁になった数", p: "比べる数" },
  input: () => [[4872, 3956, 19273632, 19273362]],
  main: digitalRoot,
  check: (out: int[]) => eq(out, [4872, 3956, 19273632, 19273362].map((v) => (v % 9 === 0 ? 9 : v % 9))),
};
