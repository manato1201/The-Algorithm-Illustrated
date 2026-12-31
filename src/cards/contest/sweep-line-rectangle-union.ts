import { $, Bars, Plane, fill, range, sortBy, type Card, type int } from "../kit.ts";

function unionArea(rects: int[][]): int {
  const ev: int[][] = [], cover = fill(8, 0);
  for (const [x1, y1, x2, y2] of rects) {
    ev.push([x1, 1, y1, y2]);
    ev.push([x2, -1, y1, y2]);
  }
  sortBy(ev, (e) => e[0]);
  let out = 0, last = 0;
  const $box: number[][][] = [], $r = rects.map(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]]);
  for (const [x, kind, y1, y2] of ev) {
    let len = 0;
    for (const c of cover) {
      if (c > 0) len++;
    }
    const w = x - last;
    out += w * len;
    for (let $y = 0; $y < 8; $y++) if (cover[$y] > 0 && w > 0) $box.push([[last, $y], [x, $y], [x, $y + 1], [last, $y + 1]]);
    $(w > 0 && len > 0 ? `線が ${last} から ${x} へ動く。覆われた長さ ${len} × 幅 ${w} = ${len * w} を足す。` : `線が ${x} へ動く。まだ何も覆われていない。`, Plane("長方形", { box: [0, 0, 10, 7], poly: { i: $r, d: $box }, seg: { c: [[x, 0, x, 7]] } }), Bars("その高さを覆う長方形の数", cover, { p: range(8).filter((k) => cover[k]) }), { 面積: out });
    for (let y = y1; y < y2; y++) cover[y] += kind;
    last = x;
  }
  return out;
}

export const card: Card = {
  id: "sweep-line-rectangle-union",
  name: "長方形の和集合の面積",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n log n)",
  summary: "縦の線を左から動かし、線が長方形に覆われている長さ × 進んだ幅を足して、重なりを 2 度数えずに面積を求める。",
  about: [
    "1977 年、クリーが「重なった区間の長さの合計」を速く求める問題を出し、ベントレーがすぐに 2 次元へ広げた。重なり方をすべて考えると大変だが、縦の線で切ってみれば、そこには重なった区間があるだけ。線は、長方形の左右の端でしか変わらない。",
  ],
  steps: [
    "左の端で「始まり」、右の端で「終わり」の出来事を作り、x の順に並べる",
    "前の出来事からの幅 × 覆われている長さを、面積に足す",
    "覆われている区間を書きかえる",
  ],
  traits: [
    "計算量: セグメント木で長さを持つと O(n log n)",
    "見えない工夫: y も座標圧縮しておく",
  ],
  legend: { c: "動く線", d: "足した面積", i: "長方形" },
  input: () => [[[1, 1, 5, 4], [3, 2, 8, 6], [6, 0, 9, 3]]],
  main: unionArea,
  check: (out: int, rects: int[][]) => out === (() => { const s = new Set<number>(); for (const [a, b, c, d] of rects) for (let x = a; x < c; x++) for (let y = b; y < d; y++) s.add(x * 100 + y); return s.size; })(),
};
