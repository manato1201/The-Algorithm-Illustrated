import { $, Cells, Table, grid, perms, range, str, type Card, type int } from "../kit.ts";

function countBefore(mark: str): int {
  const n = mark.length, ways = grid(n + 1, n + 1, 0);
  ways[0][0] = 1;
  const $w = { "-": "同じ", U: "上がった", D: "下がった" } as Record<string, string>, $see = (say: string, i: number, k: "c" | "d") => $(say, Cells("今年の順位ごとの印", [...mark].map((m) => $w[m]), { c: i - 1 }), Table("通り数(行 = 見た順位、列 = 保留の数)", ways, { [k]: range(n + 1).map((j) => [i, j]).filter(([a, b]) => ways[a][b] > 0 || (k === "c" && b === 0)), p: i > 0 ? range(n + 1).filter((j) => ways[i - 1][j] > 0).map((j) => [i - 1, j]) : [] }, range(n + 1), range(n + 1)));
  $see("何も見ていない状態。保留は 0。", 0, "c");
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (ways[i][j] === 0) continue;
      const v = ways[i][j];
      if (mark[i] === '-') ways[i + 1][j] += v;
      if (mark[i] === 'U') {
        // 今年の人は保留。去年のこの順位は、保留の人が使うか、後の人のために空ける
        ways[i + 1][j] += v * j;
        ways[i + 1][j + 1] += v;
      }
      if (mark[i] === 'D') {
        // 今年の人は、上の空きから選ぶ。去年のこの順位は、保留の人が使うか、空ける
        ways[i + 1][j] += v * j;
        if (j > 0) ways[i + 1][j - 1] += v * j * j;
      }
    }
    $see(`${i + 1} 位の人は「${$w[mark[i]]}」。保留の数ごとに、通り数を次の行へ配る。`, i + 1, "c");
  }
  $see(`保留が 0 で終わる並べ方は ${ways[n][0]} 通り。`, n, "d");
  return ways[n][0];
}

export const card: Card = {
  id: "connected-components-dp",
  name: "連結成分 DP(箱根駅伝 DP)",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n³)",
  summary: "前後の順位の表に「まだ決まっていない人が何組あるか」だけを覚えて、順位が上がった・下がったの条件に合う並べ方を数える。",
  about: [
    "「上がった人・下がった人・同じ人」の数だけが分かっているとき、前の順位が何通りあるか。だれがどこかを覚えると多すぎる。順位を上から見て、保留にしている人数だけを覚えれば、相手はその中から選ぶだけになる。日本の競技プログラミングで、駅伝の問題から名前が付いた。",
  ],
  steps: [
    "順位を上から 1 つずつ見る",
    "同じ順位の人は、そのまま組にする",
    "上がった人が今の順位にいれば、前の順位は下にある。前の順位の空きは後で埋める",
    "下がった人の前の順位は上にある。保留の空きから 1 つ選ぶ",
  ],
  traits: [
    "覚える数: 保留の数 1 つだけ",
    "広げると: 順位の差の合計なども、一緒に覚えられる",
  ],
  legend: { c: "いまの順位", p: "前の行", d: "答え" },
  input: () => ["-UDUD"],
  main: countBefore,
  check: (out: int, mark: str) => out === perms(range(5)).filter((p) => p.every((v, i) => (mark[i] === "-" ? v === i : mark[i] === "U" ? v > i : v < i))).length,
};
