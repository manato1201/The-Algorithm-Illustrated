import { $, Bars, range, type Card, type int } from "../kit.ts";

function findPeak(a: int[]): int {
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2), up = a[mid] < a[mid + 1];
    $(`${a[mid]} と右隣の ${a[mid + 1]} を比べる。${up ? "右へ登っている" : "右へ下っている"}。`, Bars("高さ", a, { c: [mid, mid + 1] }, { lo, hi }));
    if (up) lo = mid + 1;
    else hi = mid;
    $(`山は ${lo}〜${hi} のどこかに必ずある。`, Bars("高さ", a, { p: range(a.length).filter((i) => i >= lo && i <= hi) }, { lo, hi }));
  }
  $(`${lo} 番の ${a[lo]} は、両隣より高い。`, Bars("高さ", a, { d: lo }));
  return lo;
}

export const card: Card = {
  id: "peak-finding",
  name: "ピーク探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(log n)",
  summary: "隣より大きい場所(山)を、整列していない配列から二分探索で 1 つ見つける。",
  about: [
    "二分探索は「整列していること」が条件だと思われがちだが、本当に要るのは「どちらの半分に答えがあるか」が分かること。右隣が高ければ、右のどこかに必ず山がある。だから登る方へ進めばよい。",
  ],
  steps: [
    "真ん中と、その右隣を比べる",
    "右隣の方が高ければ、右側に山がある",
    "そうでなければ、真ん中を含む左側に山がある",
    "範囲が 1 点になったら、そこが山",
  ],
  traits: [
    "計算量: O(log n)。端の外は「いちばん低い」とみなす",
    "見つかるもの: どれか 1 つの山。最も高い山とは限らない",
    "次の一歩: 2 次元の格子でも、列の最大を使えば同じ考えで解ける",
  ],
  input: () => [[2, 5, 4, 6, 9, 8, 3, 7]],
  main: findPeak,
  check: (out: int, a: int[]) => (out === 0 || a[out] > a[out - 1]) && (out === a.length - 1 || a[out] > a[out + 1]),
};
