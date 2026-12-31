import { $, INF, Table, Tree, eq, fill, grid, range, type Card, type int } from "../kit.ts";

function eisner(score: int[][]): int[] {
  // score[h][m] は h から m への矢印の点数。0 番は文の根
  const n = score.length;
  const done: int[][][] = [grid(n, n, 0), grid(n, n, 0)], open: int[][][] = [grid(n, n, -INF), grid(n, n, -INF)];
  const cutDone: int[][][] = [grid(n, n, -1), grid(n, n, -1)], cutOpen: int[][][] = [grid(n, n, -1), grid(n, n, -1)];
  const $w = ["根", "黒い", "猫", "寝る"], $t = (a: number[][]) => a.map((r, i) => r.map((v, j) => (j < i || v < -1000 ? null : v)));
  $("行の言葉から列の言葉への、矢印の点数。", Table("矢印の点数", score, {}, $w, $w));
  for (let len = 1; len < n; len++) {
    for (let i = 0; i + len < n; i++) {
      const j = i + len;
      for (let k = i; k < j; k++) {
        const v = done[0][i][k] + done[1][k + 1][j];
        if (v + score[i][j] > open[0][i][j]) {
          open[0][i][j] = v + score[i][j];
          cutOpen[0][i][j] = k;
        }
        if (i > 0 && v + score[j][i] > open[1][i][j]) {
          open[1][i][j] = v + score[j][i];
          cutOpen[1][i][j] = k;
        }
      }
      let a = -INF, b = -INF;
      for (let k = i + 1; k <= j; k++) {
        if (open[0][i][k] + done[0][k][j] > a) {
          a = open[0][i][k] + done[0][k][j];
          cutDone[0][i][j] = k;
        }
      }
      for (let k = i; k < j; k++) {
        if (done[1][i][k] + open[1][k][j] > b) {
          b = done[1][i][k] + open[1][k][j];
          cutDone[1][i][j] = k;
        }
      }
      done[0][i][j] = a;
      done[1][i][j] = b;
      $(`「${$w[i]}」〜「${$w[j]}」の区間。左の言葉を中心にすると、最もよくて ${a} 点。`, Table("左の言葉が中心の、完成した形", $t(done[0]), { c: [[i, j]] }, $w, $w), Table("右の言葉が中心の、完成した形", $t(done[1]), { c: [[i, j]] }, $w, $w));
    }
  }
  const head = fill(n, -1), todo: int[][] = [[0, 0, n - 1, 1]];
  while (todo.length > 0) {
    const [side, i, j, full] = todo.pop()!;
    if (i === j) continue;
    if (full === 1) {
      const k = cutDone[side][i][j];
      if (side === 0) {
        todo.push([0, k, j, 1]);
        todo.push([0, i, k, 0]);
      } else {
        todo.push([1, i, k, 1]);
        todo.push([1, k, j, 0]);
      }
    } else {
      const k = cutOpen[side][i][j];
      if (side === 0) head[j] = i;
      else head[i] = j;
      todo.push([0, i, k, 1]);
      todo.push([1, k + 1, j, 1]);
      $(`表を戻って、「${$w[side ? j : i]}」から「${$w[side ? i : j]}」への矢印を取り出した。`, Tree("係り受けの木", head, { c: side ? i : j }, { names: $w }));
    }
  }
  $(`点数の合計が最も高い(${done[0][0][n - 1]} 点)係り受けが決まった。`, Tree("係り受けの木", head, { d: range(n) }, { names: $w }));
  return head;
}

export const card: Card = {
  id: "eisner-dependency-parsing",
  name: "アイスナー法",
  category: "自然言語処理",
  sub: "系列ラベリング・構文解析",
  cost: "O(n³)",
  summary: "矢印が交わらないという条件のもとで、文の係り受けの最もよい組み合わせを求める。",
  about: [
    "「どの言葉がどの言葉を説明するか」を矢印で表すのが係り受け。ふつうに組み合わせを調べると O(n⁵) かかる。1996 年、アイスナーは文を「矢印を引いた直後の形」と「片側が完成した形」の 2 種類に分けてつなぐことで、O(n³) に減らした。",
  ],
  steps: [
    "短い区間から順に、最もよい点数を表に書く",
    "区間の両端を矢印でつなぐ「未完成」の形を作る",
    "未完成の形に、完成した形をつなげて「完成」の形にする",
  ],
  traits: [
    "計算量: O(n³)",
    "条件: 矢印が交わらないこと。日本語や英語の文の大部分で成り立つ",
  ],
  legend: { c: "いま決めた区間", d: "選んだ矢印" },
  input: () => [[[0, 5, 9, 2], [0, 0, 3, 1], [0, 8, 0, 7], [0, 1, 2, 0]]],
  main: eisner,
  check: (out: int[]) => eq(out, [-1, 2, 0, 2]),
};
