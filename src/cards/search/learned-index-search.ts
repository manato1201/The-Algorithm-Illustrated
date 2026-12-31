import { $, Cells, Plot, curve, f, range, type Card, type int } from "../kit.ts";

function learnedSearch(a: int[], x: int): int {
  const n = a.length;
  // 最小二乗法で、位置 = w * 値 + b を求める
  let sx = 0.0, sy = 0.0, sxx = 0.0, sxy = 0.0;
  for (let i = 0; i < n; i++) {
    sx += a[i];
    sy += i;
    sxx += a[i] * a[i];
    sxy += a[i] * i;
  }
  const w = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - w * sx) / n;
  let worst = 0;
  for (let i = 0; i < n; i++) worst = Math.max(worst, Math.abs(i - Math.round(w * a[i] + b)));
  const $fit = curve((v) => w * v + b, a[0], a[n - 1], 2), $pts = a.map((v, i) => [v, i]);
  $("値(横)と位置(縦)に、直線を当てはめた。", Plot("値と位置", { line: { p: [$fit] }, pt: { i: $pts } }), Cells("配列", a), { 傾き: w, 最大の誤差: worst });
  for (let $i = 0; $i < n; $i += 4) $(`${a[$i]} の予測は ${f(w * a[$i] + b, 1)} 番、本当は ${$i} 番。`, Plot("値と位置", { line: { p: [$fit] }, pt: { i: $pts, c: [$pts[$i]] } }), Cells("配列", a, { c: $i }));
  const guess = Math.max(0, Math.min(n - 1, Math.round(w * x + b)));
  let lo = Math.max(0, guess - worst), hi = Math.min(n - 1, guess + worst);
  $(`${x} の位置を ${guess} と予測した。前後 ${worst} の範囲だけを探す。`, Plot("値と位置", { line: { p: [$fit] }, pt: { i: $pts, c: [[x, w * x + b]] } }), Cells("配列", a, { p: range(n).filter((i) => i >= lo && i <= hi), c: guess }));
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    $(`${mid} 番の ${a[mid]} と比べる。`, Cells("配列", a, { p: range(n).filter((i) => i >= lo && i <= hi), c: mid }));
    if (a[mid] === x) {
      $(`${mid} 番で見つけた。`, Cells("配列", a, { d: mid }));
      return mid;
    }
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

export const card: Card = {
  id: "learned-index-search",
  name: "学習型インデックス",
  category: "探索",
  sub: "配列探索",
  cost: "O(log 誤差)",
  summary: "値から位置を予測する式を作り、予測の近くだけを探す。",
  about: [
    "索引とは「値を入れると位置が返る関数」だ、と見れば、直線の当てはめで代わりができる。2018 年の論文が、B 木をこの予測に置きかえて話題になった。予測の外れの最大を覚えておけば、その幅だけを探せば必ず見つかる。",
  ],
  steps: [
    "値と位置の関係に、直線を当てはめる",
    "すべての値で予測の外れを調べ、最大の誤差を覚える",
    "探すときは、予測した位置の前後「最大の誤差」だけを二分探索する",
  ],
  traits: [
    "計算量: 予測は定数時間。探すのは誤差の幅だけ",
    "場所: 直線なら数が 2 つ。木に比べてとても小さい",
    "弱い所: 値の分布が直線に合わないと、誤差が大きくなる(区間ごとに式を分ける)",
  ],
  legend: { c: "調べる位置", p: "探す範囲", d: "見つけた" },
  input: () => [[3, 7, 12, 14, 21, 26, 28, 35, 41, 44, 52, 55], 41],
  main: learnedSearch,
  check: (out: int, a: int[], x: int) => out === a.indexOf(x),
};
