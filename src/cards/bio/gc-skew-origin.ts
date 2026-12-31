import { $, Cells, Plot, str, type Card, type int, type Pt } from "../kit.ts";

function skew(s: str): int {
  let v = 0, low = 0, high = 0, at = 0, end = 0;
  const $p: Pt[] = [[0, 0]];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === 'G') v++;
    if (s[i] === 'C') v--;
    if (v < low) {
      low = v;
      at = i + 1;
    }
    if (v > high) {
      high = v;
      end = i + 1;
    }
    const $a = $p.push([i + 1, v]);
    if (i % 3 === 2) $(`「${s.slice(i - 2, i + 1)}」まで読んだ。G − C は ${v}。最も低いのは ${at} 文字目の ${low}。`, Plot("G の数 − C の数", { line: { p: [$p.slice()] }, pt: { c: [[i + 1, v]], d: [[at, low]], s: high > 0 ? [[end, high]] : [] }, box: [0, -7, s.length, 4] }), Cells("読んでいる所", [...s.slice(Math.max(0, i - 11), i + 1)], { c: Math.min(11, i) }));
  }
  return at;
}

export const card: Card = {
  id: "gc-skew-origin",
  name: "GC スキュー(複製の始まりを探す)",
  category: "バイオインフォマティクス",
  sub: "ゲノムアセンブリ",
  cost: "O(塩基の数)",
  summary: "G なら +1、C なら −1 と足していき、合計がいちばん低くなる場所を、DNA の写し始めの場所と見当をつける。",
  about: [
    "細菌の輪の DNA は、1 か所から両側へ写されていく。その途中、片方の鎖だけが長く 1 本のままになるため、C が別の塩基に変わりやすく、G と C の割合に偏りが生まれる。1996 年、ロブリーは、この偏りの符号が変わる場所が写し始めと合うことに気づいた。実験をせず、足し算だけで見当がつく。",
  ],
  steps: [
    "左から読み、G で +1、C で −1 する",
    "合計の折れ線を描く",
    "いちばん低い所が、写し始めの候補",
    "いちばん高い所が、写し終わりの候補",
  ],
  traits: [
    "次の手: その近くで、たんぱく質が付く決まった並びを探す",
  ],
  legend: { c: "いま読んだ所", p: "合計の折れ線", d: "写し始めの候補", s: "写し終わりの候補" },
  input: () => ["CCTACCATCGCCAGGAGTGGTAGGCATGGCTGACCTCAC"],
  main: skew,
  check: (out: int) => out === (() => { let v = 0, b = 0, at = 0; [..."CCTACCATCGCCAGGAGTGGTAGGCATGGCTGACCTCAC"].forEach((c, i) => { v += c === "G" ? 1 : c === "C" ? -1 : 0; if (v < b) { b = v; at = i + 1; } }); return at; })(),
};
