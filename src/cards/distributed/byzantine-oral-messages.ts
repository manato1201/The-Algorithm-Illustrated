import { $, Cells, Table, eq, fill, grid, range, type Card, type int } from "../kit.ts";

function oral(n: int, order: int, liars: int[]): int[][] {
  // liar = 0 なら司令官がうそつき。ほかは、その副官がうそつき
  const out: int[][] = [], $w = ["退く", "攻める"];
  for (const liar of liars) {
    const heard = fill(n, 0), said = grid(n, n, -1), $lie: number[][] = [];
    const $see = (say: string, m: object, d: (string | number)[], q: number[] = []) => $(say, Table(`行 = 聞いた人、列 = 話した人(うそつきは ${liar ? `副官 ${liar}` : "司令官"})`, range(n - 1).map((i) => range(n).map((j) => (said[i + 1][j] < 0 ? "" : $w[said[i + 1][j]]))), m, range(n - 1).map((i) => `副官 ${i + 1}`), range(n).map((j) => (j ? `副官 ${j}` : "司令官"))), Cells("副官の決定", d, { d: q }));
    for (let i = 1; i < n; i++) {
      heard[i] = liar === 0 && i === 2 ? 1 - order : order;
      said[i][0] = heard[i];
      if (heard[i] !== order) { const $q = $lie.push([i - 1, 0]); }
      $see(heard[i] !== order ? `司令官が、副官 ${i} にだけ違う命令を送る(うそ)。` : `司令官が副官 ${i} に「${$w[heard[i]]}」と伝える。`, { c: [[i - 1, 0]].filter(() => heard[i] === order), s: $lie }, ["", "", ""]);
    }
    for (let j = 1; j < n; j++) {
      const $c: number[][] = [];
      for (let i = 1; i < n; i++) {
        if (i === j) continue;
        said[i][j] = j === liar ? 1 - heard[j] : heard[j];
        const $q = (j === liar ? $lie : $c).push([i - 1, j]);
      }
      $see(j === liar ? `副官 ${j} は「${$w[1 - heard[j]]}と聞いた」とうそをつく。` : `副官 ${j} が、聞いたとおり「${$w[heard[j]]}」と伝える。`, { p: $c, s: $lie }, ["", "", ""]);
    }
    const plan: int[] = [];
    for (let i = 1; i < n; i++) {
      let yes = 0;
      for (let j = 0; j < n; j++) {
        if (said[i][j] === 1) yes++;
      }
      plan.push(yes * 2 > n - 1 ? 1 : 0);
    }
    $see(`それぞれが 3 つの話の多数決を取る。正直な副官は、みな「${$w[plan[0]]}」に決まる。`, { s: $lie }, plan.map((v) => $w[v]), range(n - 1).filter((i) => i + 1 !== liar));
    out.push(plan);
  }
  return out;
}

export const card: Card = {
  id: "byzantine-oral-messages",
  name: "ビザンチン将軍問題(口頭の知らせ)",
  category: "分散システム",
  sub: "合意形成",
  cost: "知らせは O(人数²)(裏切り 1 人)",
  summary: "うそをつく仲間が混じっていても、聞いた命令を互いに伝え合って多数決を取れば、正直な者どうしは同じ決定になる。",
  about: [
    "1982 年、ランポートたちは、裏切り者のいる将軍たちの話として、こわれた機械がでたらめを言う場合の合意を考えた。3 人のうち 1 人がうそをつくと決められないが、4 人いれば決められる。一般に、うそつきの 3 倍より多くの人数が必要になる。飛行機の制御や、暗号資産の仕組みにもつながった。",
  ],
  steps: [
    "司令官が、全員に命令を送る",
    "受けた者どうしが「自分はこう聞いた」と伝え合う",
    "自分が聞いた分も入れて、多数決で決める",
  ],
  traits: [
    "必要な人数: うそつき f 人に対して 3f + 1 人",
    "署名を使えば: うそを見破れるので、少ない人数で済む",
  ],
  legend: { c: "司令官の命令", p: "伝え合った内容", s: "うそ", d: "決定" },
  input: () => [4, 1, [0, 2]],
  main: oral,
  check: (out: int[][]) => eq(out, [[1, 1, 1], [1, 1, 1]]),
};
