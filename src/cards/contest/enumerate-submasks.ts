import { $, Cells, Table, chars, eq, range, type Card, type int } from "../kit.ts";

function submasks(mask: int, bits: int): int[] {
  const out: int[] = [];
  let s = mask;
  const $b = (v: number) => chars(v.toString(2).padStart(bits, "0"));
  while (true) {
    out.push(s);
    const $n = Math.max(0, s - 1);
    $(s ? `部分集合 ${s}。1 を引くと ${$n}、元の集合と and を取ると ${$n & mask}。` : "空の集合まで来た。これで全部。", Table("2 進数", [$b(mask), $b(s), $b($n), $b($n & mask)], { c: range(bits).filter((k) => (s >> (bits - 1 - k)) & 1).map((k) => [1, k]), p: range(bits).filter((k) => (($n & ~mask) >> (bits - 1 - k)) & 1).map((k) => [2, k]) }, ["元の集合", "s", "s − 1", "and"]), Cells("見つけた部分集合", out, { c: out.length - 1 }));
    if (s === 0) break;
    s = (s - 1) & mask;
  }
  return out;
}

export const card: Card = {
  id: "enumerate-submasks",
  name: "部分集合の部分集合を列挙する",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "全体で O(3ⁿ)",
  summary: "(s − 1) と元の集合の and を取るだけで、ある集合の部分集合を、むだなく全部たどる。",
  about: [
    "全部の数を調べて「部分集合か」を確かめると、すかすかの集合でも 2ⁿ 回かかる。1 を引くと、いちばん下の 1 が消えてその下が全部 1 になる。元の集合に無い所を and で消せば、ちょうど次に小さい部分集合になる。割り当ての動的計画法で必ず使う。",
  ],
  steps: [
    "s を元の集合 mask から始める",
    "s を (s − 1) and mask に置きかえる",
    "0 になったら終わり",
  ],
  traits: [
    "計算量: 全部の mask で行うと 3ⁿ(4ⁿ ではない)",
    "なぜ 3ⁿ: どの要素も「入らない・mask だけ・s にも」の 3 通り",
  ],
  legend: { c: "いまの部分集合", i: "元の集合にない桁", p: "引き算で変わった" },
  input: () => [13, 4],
  main: submasks,
  check: (out: int[]) => eq(out, range(14).filter((s) => (s & 13) === s).reverse()),
};
