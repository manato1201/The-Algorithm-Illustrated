import { $, Heat, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function houghCircle(edge: int[][], radius: int, n: int): int[] {
  const vote = grid(n, n, 0);
  let br = 0, bc = 0;
  for (const [r, c] of edge) {
    const $ring: number[][] = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = Math.hypot(y - r, x - c);
        if (Math.abs(d - radius) < 0.5) {
          vote[y][x]++;
          const $a = $ring.push([y, x]);
          if (vote[y][x] > vote[br][bc]) {
            br = y;
            bc = x;
          }
        }
      }
    }
    $(`輪郭の点 (${r}, ${c}) から、半径 ${radius} の輪の上に 1 票ずつ入れる。`, Heat("票の数", vote, { c: $ring }, 0, 7), Table("輪郭の点", range(n).map((y) => range(n).map((x) => (edge.some((e) => e[0] === y && e[1] === x) ? "●" : ""))), { p: edge.filter((e) => e[0] !== r || e[1] !== c), c: [[r, c]] }));
  }
  $(`(${br}, ${bc}) に ${vote[br][bc]} 票が集まった。ここが円の中心。`, Heat("票の数", vote, { d: [[br, bc]] }, 0, 7), Table("輪郭の点", range(n).map((y) => range(n).map((x) => (edge.some((e) => e[0] === y && e[1] === x) ? "●" : ""))), { p: edge, d: [[br, bc]] }));
  return [br, bc];
}

export const card: Card = {
  id: "hough-circle-transform",
  name: "ハフ変換で円を探す",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(輪郭の点 × 角度)",
  summary: "輪郭の点のそれぞれが「自分から半径 r だけ離れた所」に投票すると、本当の円の中心に票が集まる。",
  about: [
    "1962 年にハフが特許を取った、直線を投票で探す方法は、式で書ける形なら何にでも使える。円の場合は、輪郭の点から半径の分だけ離れた輪を描いて投票する。輪郭が途切れていたり、よけいな点が混ざっていたりしても、票の多さで見つけられるのが強み。硬貨や目の検出に使われる。",
  ],
  steps: [
    "輪郭の点を集める",
    "点ごとに、半径 r の輪の上のマスへ 1 票ずつ入れる",
    "票のいちばん多いマスが中心",
    "半径が分からなければ、r を変えてくり返す",
  ],
  traits: [
    "強み: 輪郭が欠けていても見つかる",
    "速くするには: 輪郭の向きを使い、輪の代わりに 2 点だけに投票する",
  ],
  legend: { c: "いま投票した点の輪", p: "輪郭の点", d: "いちばん票の多いマス" },
  input: () => [[[2, 5], [8, 5], [5, 2], [5, 8], [3, 3], [7, 7], [3, 7], [1, 9], [9, 1]], 3, 11],
  main: houghCircle,
  check: (out: int[]) => eq(out, [5, 5]),
};
