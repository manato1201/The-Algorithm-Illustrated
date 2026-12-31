import { $, Cells, Heat, INF, Table, grid, range, type Card, type int } from "../kit.ts";

function haarFeature(img: int[][]): int {
  const h = img.length, w = img[0].length, s = grid(h + 1, w + 1, 0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) s[y + 1][x + 1] = img[y][x] + s[y][x + 1] + s[y + 1][x] - s[y][x];
  }
  $("左上からの合計を、全部の場所で用意する。", Heat("顔の画像", img, undefined, 0, 10), Table("積分画像", s));
  let best = 0, top = -INF;
  const $v: int[] = [];
  for (let y = 0; y + 2 <= h; y++) {
    // 上の 1 行(明るいはず)と、下の 1 行(目は暗いはず)を比べる
    const light = s[y + 1][w - 1] - s[y][w - 1] - s[y + 1][1] + s[y][1];
    const dark = s[y + 2][w - 1] - s[y + 1][w - 1] - s[y + 2][1] + s[y + 1][1];
    $v.push(light - dark);
    if (light - dark > top) {
      top = light - dark;
      best = y;
    }
    $(`上の帯の合計は ${light}、下の帯は ${dark}。差は ${light - dark}。`, Heat("顔の画像", img, { c: range(1, w - 1).map((x) => [y, x]), p: range(1, w - 1).map((x) => [y + 1, x]) }, 0, 10), Table("積分画像", s, { c: [[y, 1], [y, w - 1], [y + 1, 1], [y + 1, w - 1], [y + 2, 1], [y + 2, w - 1]] }), Cells("特徴の値", $v, { c: y }));
  }
  $(`差がいちばん大きいのは ${best} 行目。そのすぐ下が、目の場所。`, Heat("顔の画像", img, { d: range(1, w - 1).map((x) => [best + 1, x]) }, 0, 10), Cells("特徴の値", $v, { d: best }));
  return best;
}

export const card: Card = {
  id: "haar-like-features",
  name: "ハール風特徴",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "1 つが O(1)",
  summary: "白と黒の長方形の合計の差だけで、「目のあたりは暗い」といった特徴を一瞬で計算する。",
  about: [
    "2001 年、ヴィオラとジョーンズは、ふつうのパソコンで動画の中の顔をその場で見つけてみせた。長方形の合計の差という、とても粗い特徴を使い、積分画像で大きさに関係なく数回の足し引きで計算する。カメラの顔検出が、これで身近になった。",
  ],
  steps: [
    "左上からの合計を並べた「積分画像」を作る",
    "長方形の合計を、4 すみの足し引きで求める",
    "明るい部分と暗い部分の差を、特徴の値にする",
  ],
  traits: [
    "計算量: 積分画像を作った後は、大きさによらず一定",
    "組み合わせ: たくさんの特徴を、アダブーストで選んで使う",
  ],
  legend: { c: "明るい側", p: "暗い側", d: "いちばん強い場所" },
  input: () => [[[8, 8, 8, 8, 8, 8, 8], [8, 7, 8, 8, 8, 7, 8], [8, 2, 1, 7, 1, 2, 8], [8, 7, 8, 7, 8, 8, 8], [8, 8, 8, 6, 8, 8, 8], [8, 8, 3, 3, 3, 8, 8], [8, 8, 8, 8, 8, 8, 8]]],
  main: haarFeature,
  check: (out: int) => out === 1,
};
