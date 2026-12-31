import { $, Cells, chars, code, fill, range, str, type Card, type Marks } from "../kit.ts";

function bigMultiply(a: str, b: str): str {
  const x = chars(a), y = chars(b), n = x.length, m = y.length, box = fill(n + m, 0);
  const $see = (c: Marks) => Cells("箱(右が下の桁)", [...box].reverse(), Object.fromEntries(Object.entries(c).map(([k, v]) => [k, (v as number[]).map((i) => n + m - 1 - i)])));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) box[i + j] += (code(y[m - 1 - i]) - 48) * (code(x[n - 1 - j]) - 48);
    $(`${a} × ${y[m - 1 - i]} を、${i} 桁ずらして箱に足す。`, Cells("掛けられる数", x, { c: range(n) }), Cells("掛ける数", y, { c: m - 1 - i }), $see({ p: range(i, i + n) }));
  }
  for (let i = 0; i + 1 < n + m; i++) {
    const up = Math.floor(box[i] / 10);
    box[i + 1] += up;
    box[i] %= 10;
    $(up ? `10 以上の分の ${up} を、左の箱へ送る。` : "くり上がりはない。", $see({ d: range(i + 1), c: [i + 1] }));
  }
  let out = "", top = n + m - 1;
  while (top > 0 && box[top] === 0) top--;
  for (let i = top; i >= 0; i--) out = out + str(box[i]);
  return out;
}

export const card: Card = {
  id: "big-integer-multiplication",
  name: "多倍長の足し算と掛け算(筆算)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(桁数²)",
  summary: "1 桁ずつの箱に分けて、くり上がりを左へ送りながら、とても大きな数を正確に計算する。",
  about: [
    "計算機の整数には大きさの限りがあり、20 桁を超えるとあふれてしまう。人が紙の上で行う筆算を、そのまま配列で行えば、何百桁でも正確に計算できる。暗号や円周率の計算の土台で、多くの言語の「大きな整数」も、初めはこの方法で掛けている。",
  ],
  steps: [
    "下の桁から順に、桁ごとの箱に入れる",
    "掛け算は、i 桁目 × j 桁目を i + j 桁目に足す",
    "それぞれの箱を 10 で割り、商を次の箱へ送る",
  ],
  traits: [
    "計算量: 足し算は O(n)、掛け算は O(n²)",
    "速くするには: 1 箱に 9 桁入れる、カラツバ法や FFT を使う",
  ],
  legend: { c: "いま掛けた桁", p: "足した箱", d: "くり上がりを済ませた箱" },
  input: () => ["4096", "789"],
  main: bigMultiply,
  check: (out: str) => out === String(4096 * 789),
};
