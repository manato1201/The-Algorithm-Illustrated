import { $, Cells, Lanes, eq, range, sorted, type Card, type int } from "../kit.ts";

function sleepSort(a: int[]): int[] {
  const n = a.length, out: int[] = [];
  let time = 0;
  while (out.length < n) {
    time++;
    const $woke: int[] = [];
    for (let i = 0; i < n; i++) {
      if (a[i] === time) {
        out.push(a[i]);
        $woke.push(i);
      }
    }
    $($woke.length ? `時刻 ${time}: ${a[$woke[0]]} が起きて、自分を書き出した。` : `時刻 ${time}: まだ誰も起きない。`, Lanes("眠っている処理", a.map((x) => [`値 ${x}`, [[0, x, x, x === time ? "s" : x < time ? "d" : "c"]]]), time), Cells("書き出した順", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "sleep-sort",
  name: "スリープソート",
  category: "ソート",
  sub: "非比較ベース",
  cost: "O(max + n log n)(見かけ上)",
  summary: "値の大きさだけ眠らせて、起きた順に並べる冗談から生まれたソート。",
  about: [
    "2011 年に掲示板で広まった冗談のソート。値ごとに処理を 1 つ作り、値の長さだけ眠らせると、小さい値から起きてくる。比べていないように見えるが、起こす順番を管理する OS の中で、優先度つきキューが整列をしている。",
  ],
  steps: [
    "値ごとに「時刻 0 から値の長さだけ眠る」処理を作る",
    "時刻を進め、起きた処理から値を書き出す",
    "全員が起きたら、書き出した順に整列している",
  ],
  traits: [
    "計算量: 待ち時間は最大値に比例する。大きい値が 1 つあるだけで遅い",
    "正しさ: 近い値は、起きる順番が入れ替わることがある",
    "学べること: 仕事が消えたのではなく、OS の予定表に移っただけ",
  ],
  legend: { c: "眠っている", s: "いま起きた", d: "書き出した" },
  model: "実際の眠りは使わず、時刻を 1 ずつ進めて同じ順番を再現している",
  input: () => [[5, 2, 7, 3, 1]],
  main: sleepSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
