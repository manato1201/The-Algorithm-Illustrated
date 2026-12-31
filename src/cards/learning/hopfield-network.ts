import { $, Plot, Table, eq, grid, range, series, type Card, type int } from "../kit.ts";

function hopfield(memory: int[][], broken: int[]): int[] {
  const n = memory[0].length, w = grid(n, n, 0), now: int[] = [];
  for (const m of memory) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j) w[i][j] += (2 * m[i] - 1) * (2 * m[j] - 1);
      }
    }
  }
  for (let i = 0; i < n; i++) now.push(broken.includes(i) ? 1 - memory[0][i] : memory[0][i]);
  const $g = (a: number[]) => range(5).map((y) => a.slice(y * 5, y * 5 + 5).map(() => "")), $at = (q: (i: number) => boolean) => range(n).filter(q).map((i) => [Math.floor(i / 5), i % 5]);
  const $e: number[] = [], $energy = () => -range(n).reduce((p, i) => p + range(n).reduce((q, j) => q + (w[i][j] * (2 * now[i] - 1) * (2 * now[j] - 1)) / 2, 0), 0);
  const $see = (say: string, c: number) => { const $z = $e.push($energy()); $(say, Table("覚えた絵 1", $g(memory[0]), { d: $at((i) => memory[0][i] === 1) }), Table("覚えた絵 2", $g(memory[1]), { d: $at((i) => memory[1][i] === 1) }), Table("いま思い出している絵", $g(now), { d: $at((i) => now[i] === 1 && i !== c), c: c < 0 ? [] : [[Math.floor(c / 5), c % 5]], s: $at((i) => now[i] !== memory[0][i] && i !== c && now[i] === 0) }), Plot("エネルギー(横は直した回数)", { line: { d: [series($e)], i: [[[0, -300], [broken.length, -300]]] } })); };
  $see(`絵 1 の ${broken.length} マスがこわれている。`, -1);
  let moved = true;
  while (moved) {
    moved = false;
    for (let i = 0; i < n; i++) {
      let v = 0;
      for (let j = 0; j < n; j++) v += w[i][j] * (2 * now[j] - 1);
      const next = v > 0 ? 1 : v < 0 ? 0 : now[i];
      if (next === now[i]) continue;
      now[i] = next;
      moved = true;
      $see(`マス ${i} のつながりの合計は ${v}。${next ? "黒" : "白"}に直す。エネルギーが下がる。`, i);
    }
  }
  return now;
}

export const card: Card = {
  id: "hopfield-network",
  name: "ホップフィールドネットワーク",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "1 部品が O(部品の数)",
  summary: "覚えた絵を谷底とする地形を作り、こわれた絵から坂を下るように部品を 1 つずつ直して、元の絵を思い出す。",
  about: [
    "人は、かすれた字や半分だけの顔からも、全体を思い出せる。1982 年、物理学者のホップフィールドは、磁石の仕組みに似た網で「一部から全体を思い出す記憶」を作り、必ず落ち着くことを、エネルギーが下がり続けることから示した。2024 年のノーベル物理学賞につながった仕事。",
  ],
  steps: [
    "覚える絵ごとに、同じ色の組はつながりを強め、違う色なら弱める",
    "部品を 1 つ選び、つながりの合計の符号に合わせる",
    "変わらなくなるまでくり返す",
  ],
  traits: [
    "覚えられる数: 部品の数のおよそ 14% まで",
    "弱点: 多く覚えすぎると、混ざった偽の記憶に落ちる",
  ],
  legend: { d: "黒いマス", c: "いま直したマス", s: "こわれているマス" },
  input: () => [[[0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1], [1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]], [0, 3, 7, 11, 16, 20, 24]],
  main: hopfield,
  check: (out: int[], memory: int[][]) => eq(out, memory[0]),
};
