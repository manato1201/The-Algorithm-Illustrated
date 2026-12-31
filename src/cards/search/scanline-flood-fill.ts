import { $, Table, grid, range, str, type Card, type int } from "../kit.ts";

function scanlineFill(g: str[], startRow: int, startCol: int): int[][] {
  const rows = g.length, cols = g[0].length, paint = grid(rows, cols, 0);
  const stack: int[][] = [[startRow, startCol]];
  const $see = () => paint.map((v, r) => v.map((d, c) => (g[r][c] === "#" ? "壁" : d ? "塗" : "")));
  $("塗り始めるマスを積む。", Table("絵", $see(), { c: stack }));
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    if (paint[r][c] === 1) continue;
    let left = c, right = c;
    while (left > 0 && g[r][left - 1] === '.' && paint[r][left - 1] === 0) left--;
    while (right < cols - 1 && g[r][right + 1] === '.' && paint[r][right + 1] === 0) right++;
    for (let x = left; x <= right; x++) paint[r][x] = 1;
    for (const y of [r - 1, r + 1]) {
      if (y < 0 || y >= rows) continue;
      let inside = false;
      for (let x = left; x <= right; x++) {
        const open = g[y][x] === '.' && paint[y][x] === 0;
        // 区間が始まる所だけを積む
        if (open && !inside) stack.push([y, x]);
        inside = open;
      }
    }
    $(`${r} 行の ${left}〜${right} を一気に塗り、上下の区間の始まりを積んだ。`, Table("絵", $see(), { d: paint.flatMap((v, i) => v.map((q, j) => [i, j, q])).filter((q) => q[2] === 1), s: range(cols).filter((x) => x >= left && x <= right).map((x) => [r, x]), c: stack }), { 積んである数: stack.length });
  }
  $("塗れる所がなくなった。", Table("絵", $see(), { d: paint.flatMap((v, i) => v.map((q, j) => [i, j, q])).filter((q) => q[2] === 1) }));
  return paint;
}

export const card: Card = {
  id: "scanline-flood-fill",
  name: "スキャンライン塗りつぶし",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(マスの数)",
  summary: "横一列をまとめて塗り、上下の列には区間の始まりだけを積む塗りつぶし。",
  about: [
    "お絵かきソフトの「バケツ」。1 マスずつ上下左右を調べると、同じマスを何度も見て、積む数も増える。横につながる区間を一気に塗り、上下の行で新しい区間が始まる所だけを積めば、積む数がずっと少なくなる。",
  ],
  steps: [
    "積んだマスから、左右の端まで一気に塗る",
    "塗った区間の上の行を見て、塗れる区間ごとに 1 つだけ積む",
    "下の行も同じようにする",
    "積んだものがなくなるまで続ける",
  ],
  traits: [
    "計算量: O(マスの数)。1 マスを見るのは数回まで",
    "良い所: 横に並んだデータを続けて読むので、キャッシュに乗りやすい",
    "注意: 色の近さで広げるときは、もとの色との差で判定する",
  ],
  legend: { s: "いま塗った区間", d: "塗ったマス", c: "積んである始まり" },
  input: () => [["..#.....", ".##..##.", ".#..#...", "....#.#.", "##....#."], 0, 3],
  main: scanlineFill,
  check: (out: int[][], g: str[]) => out.every((v, r) => v.every((x, c) => x === 0 || g[r][c] === ".")) && out.flat().reduce((a, b) => a + b, 0) === g.join("").split(".").length - 1,
};
