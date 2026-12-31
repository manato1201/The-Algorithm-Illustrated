import { $, Bars, Cells, eq, nextRand, range, type Card, type int } from "../kit.ts";

function nucleus(rows: int[][], p: int, seed: int): int[][] {
  const out: int[][] = [];
  let s = seed;
  for (const row of rows) {
    let keep = 0, all = 0;
    while (all < p) {
      all += row[keep];
      keep++;
    }
    s = nextRand(s);
    let r = Math.floor(s / 64) % all, pick = 0;
    const $r = r;
    while (r >= row[pick]) {
      r -= row[pick];
      pick++;
    }
    out.push([keep, pick]);
    const $see = (say: string, c: number) => $(say, Bars("語の確率(%、高い順)", row, { p: range(keep).filter((k) => k !== c), s: range(row.length).filter((k) => k >= keep), c }), Cells("残した語の数", out.map(([k]) => k), { d: out.length - 1 }));
    $see(`${out.length} 語目。上から足して ${all}% になる ${keep} 語だけを残す。`, -1);
    $see(`残した ${all}% の中でくじを引く。${$r} なので、${pick} 番の語を選ぶ。`, pick);
  }
  return out;
}

export const card: Card = {
  id: "nucleus-sampling",
  name: "核サンプリング(top-p)",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語の種類 × log)",
  summary: "確率の高い順に語を足していき、合計が p に届いた所までの語だけから、次の語をくじで選ぶ。",
  about: [
    "いつも最も確率の高い語を選ぶと、同じ言い回しをくり返す文になる。全部から選ぶと、まれな語が混ざって文が壊れる。決まった個数で切る方法は、答えがほぼ 1 つの場面でも余計な語を残してしまう。2019 年、ホルツマンたちは、合計の確率で切れば、場面に合わせて候補の数が伸び縮みすることを示した。",
  ],
  steps: [
    "語を確率の高い順に並べる",
    "合計が p に届くまで取る",
    "残した語の確率を、合計が 1 になるように割り直す",
    "くじで 1 つ選ぶ",
  ],
  traits: [
    "自信のある場面: 候補は 1〜2 語に減る",
    "迷う場面: 候補が多く残る",
  ],
  legend: { p: "残した語", c: "選ばれた語", s: "切り捨てた語" },
  big: true,
  input: () => [[[62, 25, 6, 4, 2, 1], [24, 21, 19, 16, 12, 8], [90, 5, 2, 1, 1, 1], [35, 30, 15, 10, 6, 4]], 80, 77],
  main: nucleus,
  check: (out: int[][]) => eq(out.map(([k]) => k), [2, 4, 1, 3]),
};
