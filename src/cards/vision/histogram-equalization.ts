import { $, Bars, Cells, Heat, fill, range, type Card, type int } from "../kit.ts";

function equalize(img: int[][], top: int): int[][] {
  const count = fill(top + 1, 0), map = fill(top + 1, 0);
  let total = 0;
  for (const r of img) {
    for (const v of r) {
      count[v]++;
      total++;
    }
  }
  $("明るさが 3〜6 に固まっていて、くすんで見える。", Heat("画像", img, undefined, 0, top), Bars("明るさごとの画素の数", count));
  let sofar = 0, first = 0;
  for (let v = 0; v <= top; v++) {
    if (count[v] === 0) continue;
    if (sofar === 0) first = count[v];
    sofar += count[v];
    map[v] = Math.floor(((sofar - first) * top) / (total - first));
    $(`明るさ ${v} までに ${sofar} 画素ある。新しい明るさは ${map[v]}。`, Bars("明るさごとの画素の数", count, { c: v }), Cells("置きかえの表", map, { c: v }));
  }
  const out: int[][] = [];
  for (const r of img) {
    const row: int[] = [];
    for (const v of r) row.push(map[v]);
    out.push(row);
  }
  $("表のとおりに置きかえた。暗い所から明るい所まで広く使われている。", Heat("画像", out, undefined, 0, top), Bars("明るさごとの画素の数", range(top + 1).map((v) => out.flat().filter((w) => w === v).length), { d: range(top + 1).filter((v) => out.flat().includes(v)) }));
  return out;
}

export const card: Card = {
  id: "histogram-equalization",
  name: "ヒストグラム平坦化",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "明るさの分布が全体に広がるように値を置きかえ、くすんだ画像をはっきりさせる。",
  about: [
    "霧の中の写真は、明るさが狭い範囲に固まっていて見づらい。明るさの順位は変えずに、どの明るさもだいたい同じ数だけ使われるように引き伸ばせば、細かい違いが見えてくる。設定の数字を決めなくてよいので、医療の画像などで広く使われる。",
  ],
  steps: [
    "明るさごとに画素の数を数える",
    "小さい方から足していき、累積の数を求める",
    "累積の割合に最大の明るさを掛けた値へ置きかえる",
  ],
  traits: [
    "計算量: 画像を 2 回見るだけ",
    "弱点: 平らな所のノイズまで目立つ。小さな区画ごとに行う改良版がある",
  ],
  legend: { c: "いま見ている明るさ", d: "置きかえた後" },
  input: () => [[[3, 3, 4, 4, 3, 3], [3, 4, 5, 5, 4, 3], [4, 5, 6, 6, 5, 4], [4, 5, 6, 6, 5, 4], [3, 4, 5, 5, 4, 3], [3, 3, 4, 4, 3, 3]], 9],
  main: equalize,
  check: (out: int[][], img: int[][]) => Math.max(...out.flat()) === 9 && img.flat().every((v, i) => img.flat().every((w, j) => v <= w ? out.flat()[i] <= out.flat()[j] : true)),
};
