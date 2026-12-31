import { $, Cells, eq, mod, range, type Card, type int } from "../kit.ts";

function inverse(a: int, p: int): int {
  let r = 1, b = mod(a, p), e = p - 2;
  while (e > 0) {
    if (e % 2 === 1) r = (r * b) % p;
    b = (b * b) % p;
    e = Math.floor(e / 2);
  }
  return r;
}
function berlekampMassey(s: int[], p: int): int[] {
  const c: int[] = [];
  let old: int[] = [];
  let miss = 1, missAt = -1;
  for (let i = 0; i < s.length; i++) {
    let guess = 0;
    for (let j = 0; j < c.length; j++) guess = (guess + c[j] * s[i - 1 - j]) % p;
    const d = mod(s[i] - guess, p);
    $(`${i} 番の予想は ${guess}、本当は ${s[i]}。${d ? "外れた" : "合っている"}。`, Cells("数の列", s, d ? { s: i } : { c: i, d: range(i) }), Cells("漸化式の係数", c));
    if (d === 0) continue;
    const before = [...c];
    if (missAt < 0) {
      for (let k = 0; k <= i; k++) c.push(0);
    } else {
      const rate = (d * inverse(miss, p)) % p, shift = i - missAt - 1;
      while (c.length < shift + 1 + old.length) c.push(0);
      c[shift] = (c[shift] + rate) % p;
      for (let k = 0; k < old.length; k++) c[shift + 1 + k] = mod(c[shift + 1 + k] - rate * old[k], p);
    }
    $(`式を直した。係数は ${c.length} 個。`, Cells("漸化式の係数", c, { s: range(c.length) }));
    if (c.length > before.length) {
      old = before;
      miss = d;
      missAt = i;
    }
  }
  return c;
}

export const card: Card = {
  id: "berlekamp-massey",
  name: "バーレカンプ・マッシー法",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(n²)",
  summary: "数の列から、それを作る最も短い漸化式を見つけ出す。",
  about: [
    "「この列はどんな規則でできているか」を、余りの世界で自動で見つける。誤り訂正符号の復号のために 1960 年代に作られた。予想が外れるたびに、前に外れたときの式を足して直すと、いつも最短の式が保たれる。",
  ],
  steps: [
    "いまの漸化式で次の数を予想する",
    "合えばそのまま進む",
    "外れたら、前に外れたときの式をずらして足し、ずれを打ち消す",
  ],
  traits: [
    "計算量: 列の長さの 2 乗",
    "必要な長さ: 漸化式の長さの 2 倍あれば、決まる",
    "使いどころ: リード・ソロモン符号の復号、列の続きの予想",
  ],
  legend: { c: "予想した場所", s: "外れて直した式", d: "合った場所" },
  input: () => [[1, 1, 2, 4, 7, 13, 24, 44], 97],
  main: berlekampMassey,
  check: (out: int[]) => eq(out, [1, 1, 1]),
};
