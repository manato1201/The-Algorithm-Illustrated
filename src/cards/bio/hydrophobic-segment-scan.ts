import { $, Bars, Cells, chars, eq, range, str, type Card, type int } from "../kit.ts";

function bestSegment(s: str): int[] {
  const a = chars(s);
  let now = 0, best = 0, from = 0;
  let out: int[] = [0, 0];
  const $v: number[] = [];
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    let p = -1;
    if (c === 'I' || c === 'V' || c === 'L' || c === 'F') p = 3;
    else if (c === 'A' || c === 'W' || c === 'M') p = 1;
    else if (c === 'K' || c === 'R' || c === 'D' || c === 'E' || c === 'N' || c === 'Q') p = -4;
    now += p;
    const zero = now <= 0;
    if (zero) {
      now = 0;
      from = i + 1;
    }
    if (now > best) {
      best = now;
      out = [from, i + 1];
    }
    $v.push(now);
    $(zero ? `「${c}」は ${p} 点。合計が 0 以下になったので、数え直す。` : `「${c}」は ${p > 0 ? "+" : ""}${p} 点。合計は ${now}。`, Cells("アミノ酸の並び", a, { [zero ? "s" : "c"]: i }), Bars("ここまでの合計", $v, { [zero ? "s" : "c"]: i }), { いちばん高い: best });
  }
  $(`${out[0]}〜${out[1] - 1} 番が、水を嫌う部分が集まった区間。膜を貫く所の候補。`, Cells("アミノ酸の並び", a, { d: range(out[0], out[1]) }), Bars("ここまでの合計", $v, { d: range(out[0], out[1]) }), { いちばん高い: best });
  return out;
}

export const card: Card = {
  id: "hydrophobic-segment-scan",
  name: "疎水性区間の探索",
  category: "バイオインフォマティクス",
  sub: "配列アラインメント",
  cost: "O(n)",
  summary: "性質の点数を足していき、負になったら 0 に戻すことで、膜を貫く部分などの目立つ区間を見つける。",
  about: [
    "たんぱく質の中で、水を嫌うアミノ酸が続く所は、細胞の膜を貫いている部分のことが多い。アミノ酸ごとに点数を決め、「合計が最も大きい区間」を探せばよい。1990 年、カーリンとアルチュルは、その点数が偶然でどのくらい出るかも計算できることを示した。",
  ],
  steps: [
    "アミノ酸ごとに、水を嫌うなら +、好むなら − の点を付ける",
    "左から足し、負になったら 0 に戻して数え直す",
    "最も高くなった区間を取り出す",
  ],
  traits: [
    "計算量: 長さに比例",
    "つながり: 1 本の並びだけで行うスミス・ウォーターマン法と同じ考え",
  ],
  legend: { c: "いま足した所", s: "0 に戻した所", d: "見つけた区間" },
  input: () => ["KDSLLVAIFLLVWRKQAGLSEN"],
  main: bestSegment,
  check: (out: int[]) => eq(out, [3, 13]),
};
