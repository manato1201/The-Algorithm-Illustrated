import { $, Cells, range, type Card, type int } from "../kit.ts";

function sqrtByDigits(n: int): int {
  let bit = 1;
  while (bit * 4 <= n) bit *= 4;
  let rest = n, root = 0;
  const $d: number[] = [];
  $(`${n} を 2 進数で 2 桁ずつ区切る。`, Cells("もとの数(2 桁ずつ)", (n.toString(2).length % 2 ? "0" : "").concat(n.toString(2)).match(/../g)!), Cells("答えの桁", $d), { 残り: rest });
  while (bit > 0) {
    const fits = rest >= root + bit;
    $(`残り ${rest} から ${root + bit} が引けるかを見る。`, Cells("もとの数(2 桁ずつ)", (n.toString(2).length % 2 ? "0" : "").concat(n.toString(2)).match(/../g)!, { c: $d.length }), { 引く数: root + bit });
    if (fits) {
      rest -= root + bit;
      root = Math.floor(root / 2) + bit;
    } else {
      root = Math.floor(root / 2);
    }
    bit = Math.floor(bit / 4);
    $d.push(fits ? 1 : 0);
    $(fits ? "引けたので、この桁は 1。" : "引けないので、この桁は 0。", Cells("答えの桁", $d, { d: range($d.length) }), { 残り: rest });
  }
  return root;
}

export const card: Card = {
  id: "digit-by-digit-square-root",
  name: "開平法",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(桁数)",
  summary: "平方根を、筆算のように上の桁から 1 つずつ決める。",
  about: [
    "(a + b)² = a² + (2a + b)b という展開を使い、次の桁を決めるたびに残りから引いていく。割り算も小数もいらない。2 進数で行えば、比べて引くだけになるので、回路やゲーム機の小さな計算機で長く使われた。",
  ],
  steps: [
    "2 ビットずつ、上の桁から取り出す",
    "「いままでの答えの 4 倍 + 1」が残りから引けるかを比べる",
    "引ければその桁は 1、引けなければ 0",
  ],
  traits: [
    "計算量: 桁の数の半分だけ、比べて引く",
    "長所: 掛け算も割り算も使わない",
    "筆算: 10 進数で行えば、学校で習う開平の筆算になる",
  ],
  legend: { c: "いまの桁", d: "決まった桁" },
  input: () => [200],
  main: sqrtByDigits,
  check: (out: int, n: int) => out * out <= n && (out + 1) * (out + 1) > n,
};
