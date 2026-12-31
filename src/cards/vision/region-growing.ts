import { $, Heat, f, grid, type Card, type int } from "../kit.ts";

function regionGrow(img: int[][], seed: int[], gap: int): int[][] {
  const h = img.length, w = img[0].length, seen = grid(h, w, 0), out: int[][] = [seed], q: int[][] = [seed];
  seen[seed[0]][seed[1]] = 1;
  let total = img[seed[0]][seed[1]];
  $("この点から始める。", Heat("画像", img, { c: [seed] }, 0, 10), { 領域の平均: total });
  while (q.length > 0) {
    const [y, x] = q.shift()!;
    const $in: int[][] = [], $no: int[][] = [];
    for (const [a, b] of [[y - 1, x], [y, x + 1], [y + 1, x], [y, x - 1]]) {
      if (a < 0 || a >= h || b < 0 || b >= w || seen[a][b] === 1) continue;
      if (Math.abs(img[a][b] - total / out.length) > gap) {
        $no.push([a, b]);
        continue;
      }
      seen[a][b] = 1;
      total += img[a][b];
      out.push([a, b]);
      q.push([a, b]);
      $in.push([a, b]);
    }
    $($in.length ? `となりを見て、平均に近い ${$in.length} 画素を取り込んだ。` : "取り込める画素は、となりにない。", Heat("画像", img, { p: out.filter((p) => (p[0] !== y || p[1] !== x) && !$in.some((u) => u[0] === p[0] && u[1] === p[1])).concat($in), c: [[y, x]], s: $no }, 0, 10), { 領域の平均: f(total / out.length), 画素の数: out.length });
  }
  $("右上にも似た明るさがあるが、つながっていないので選ばれない。", Heat("画像", img, { d: out }, 0, 10), { 画素の数: out.length });
  return out;
}

export const card: Card = {
  id: "region-growing",
  name: "領域拡張法",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(画素数)",
  summary: "1 つの点から始めて、似た明るさのとなりを次々に取り込み、ひとまとまりの物を切り出す。",
  about: [
    "画像の中の 1 つの臓器だけを取り出したいとき、全体に同じしきい値を使うと、別の場所まで選ばれてしまう。種になる点を決め、つながった似た画素だけを広げていけば、その物だけが選べる。お絵かきソフトの「自動選択」も同じ考え。",
  ],
  steps: [
    "種になる画素を決める",
    "となりの画素が、いまの領域の平均に近ければ取り込む",
    "取り込める画素がなくなったら終わり",
  ],
  traits: [
    "計算量: 画素数に比例",
    "弱点: 境目が 1 か所でもぼやけていると、外へ漏れる",
  ],
  legend: { p: "取り込んだ領域", c: "いま見ている画素", s: "取り込まない画素", d: "切り出した領域" },
  input: () => [[[2, 2, 3, 2, 7, 8], [2, 7, 8, 3, 7, 7], [3, 8, 9, 8, 2, 8], [2, 7, 8, 8, 3, 2], [2, 3, 7, 2, 2, 3], [3, 2, 2, 3, 2, 2]], [2, 2], 3],
  main: regionGrow,
  check: (out: int[][]) => out.length === 9 && !out.some(([, x]) => x > 3),
};
