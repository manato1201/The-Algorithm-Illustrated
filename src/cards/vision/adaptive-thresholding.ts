import { $, Cells, Plot, eq, f, range, series, type Card, type int } from "../kit.ts";

function adaptive(a: int[], half: int, gap: int): int[] {
  const n = a.length, s = [0], out: int[] = [];
  const $mean: number[] = [];
  for (const v of a) s.push(s[s.length - 1] + v);
  $("右へ行くほど影が濃い。1 つの境目(灰色の線)では、文字と影を分けられない。", Plot("1 行ぶんの明るさ", { line: { i: [series(a), [[0, 4.5], [n - 1, 4.5]]] } }));
  for (let i = 0; i < n; i++) {
    const lo = Math.max(0, i - half), hi = Math.min(n, i + half + 1);
    const mean = (s[hi] - s[lo]) / (hi - lo);
    const ink = a[i] < mean - gap ? 1 : 0;
    out.push(ink);
    $mean.push(mean - gap);
    $(`まわりの平均は ${f(mean, 1)}。明るさ ${a[i]} は、${ink ? `それより ${gap} 以上暗いので文字` : "文字ではない"}。`, Plot("1 行ぶんの明るさ", { line: { i: [series(a)], p: [series($mean)] }, pt: { c: ink ? [] : [[i, a[i]]], d: out.flatMap((v, k) => (v ? [[k, a[k]]] : [])) } }), Cells("文字なら 1", out, { d: range(out.length).filter((k) => out[k]) }));
  }
  return out;
}

export const card: Card = {
  id: "adaptive-thresholding",
  name: "適応的しきい値処理",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(画素数)",
  summary: "まわりの平均と比べて白黒を決め、影のかかった書類でも文字だけを取り出す。",
  about: [
    "スマートフォンで撮った書類には、手の影が入る。全体で 1 つの境目を使うと、影の部分が真っ黒につぶれる。「まわりより暗いか」を場所ごとに比べれば、影の中の文字も見分けられる。まわりの平均は、積分画像ですぐに求まる。",
  ],
  steps: [
    "画素ごとに、まわりの窓の平均を求める",
    "平均より決まった分だけ暗ければ、文字とみなす",
    "全部の画素で行う",
  ],
  traits: [
    "計算量: 積分画像を使えば、窓の広さによらず一定",
    "決めること: 窓の広さと、どれだけ暗ければ文字とするか",
  ],
  legend: { c: "調べている画素", p: "まわりの平均", d: "文字と判断した画素" },
  input: () => [[9, 9, 5, 9, 8, 8, 4, 8, 7, 6, 2, 6, 5, 5, 1, 4, 4, 0, 4, 4], 2, 2],
  main: adaptive,
  check: (out: int[], a: int[]) => eq(out, a.map((_, i) => [2, 6, 10, 14, 17].includes(i) ? 1 : 0)),
};
