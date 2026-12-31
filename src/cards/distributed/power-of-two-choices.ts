import { $, Bars, fill, maxOf, nextRand, type Card, type int } from "../kit.ts";

function twoChoices(n: int, jobs: int, seed: int): int[] {
  const one = fill(n, 0), two = fill(n, 0);
  let s = seed;
  for (let t = 1; t <= jobs; t++) {
    s = nextRand(s);
    const a = Math.floor(s / 64) % n;
    s = nextRand(s);
    const b = Math.floor(s / 64) % n;
    one[a]++;
    const k = two[b] < two[a] ? b : a;
    if (t < 6 || t % 6 === 0) $(`${t} 件目。台 ${a}(${two[a]} 件)と台 ${b}(${two[b]} 件)を比べ、空いている台 ${k} へ。`, Bars("くじで 1 台だけ選ぶとき", one, { s: a }), Bars("2 台を比べるとき", [...two.map((v, i) => (i === k ? v + 1 : v))], { c: k, p: k === a ? (a === b ? -1 : b) : a }), { "いちばん混む台(1 択)": maxOf(one), "いちばん混む台(2 択)": Math.max(maxOf(two), two[k] + 1) });
    two[k]++;
  }
  return [maxOf(one), maxOf(two)];
}

export const card: Card = {
  id: "power-of-two-choices",
  name: "2 択の力(混み具合を 2 つだけ見る)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "1 件が O(1)",
  summary: "くじで選んだ 2 台のうち空いている方へ送るだけで、全部を調べた場合に近いくらい、仕事が均等になる。",
  about: [
    "何百台もの混み具合を毎回調べるのは大変だ。かといって、くじで 1 台だけ選ぶと、運の悪い台に集まる。1990 年代、アザーらやミッツェンマッハーは、2 台を選んで空いている方に入れるだけで、いちばん混む台の量が log n から log log n へ、急に小さくなることを示した。",
  ],
  steps: [
    "くじで 2 台を選ぶ",
    "たまっている仕事の少ない方に送る",
  ],
  traits: [
    "分かること: 1 択 → 2 択の効果が大きく、3 択以上はわずかな差",
    "使われ方: 負荷分散、2 つのハッシュを使う表",
  ],
  legend: { c: "2 択で選んだ台", p: "比べた相手", s: "1 択で送った台" },
  big: true,
  input: () => [12, 96, 5],
  main: twoChoices,
  check: (out: int[]) => out[1] < out[0],
};
