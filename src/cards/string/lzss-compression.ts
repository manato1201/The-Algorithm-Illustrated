import { $, Cells, code, range, str, type Card, type int } from "../kit.ts";

function lzss(s: str, least: int): int[][] {
  const out: int[][] = [];
  let i = 0;
  while (i < s.length) {
    let best = 0, at = 0;
    for (let j = 0; j < i; j++) {
      let k = 0;
      while (i + k < s.length && s[j + k] === s[i + k]) k++;
      if (k > best) {
        best = k;
        at = j;
      }
    }
    const use = best >= least, step = use ? best : 1;
    out.push(use ? [i - at, best] : [0, code(s[i])]);
    $(use ? `${i - at} 文字前から ${best} 文字と同じ。組 (${i - at}, ${best}) で書く。` : best ? `同じ並びは ${best} 文字だけ。そのまま書く方が短い。` : "前に出ていないので、そのまま書く。", Cells("もとの文字列", [...s], { c: range(step).map((k) => i + k), p: use ? range(best).map((k) => at + k) : [], d: range(i).filter((x) => !use || x < at || x >= at + best) }), Cells("出力", out.map((o) => (o[0] ? `${o[0]},${o[1]}` : String.fromCharCode(o[1])))));
    i += step;
  }
  return out;
}

export const card: Card = {
  id: "lzss-compression",
  name: "LZSS 圧縮",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n × 窓)",
  summary: "前に出た並びを「何文字前から何文字」で書くが、短すぎて損なときはそのまま書く。",
  about: [
    "LZ77 は、一致がなくても必ず「距離・長さ・次の文字」の組を書くので、短い一致で損をする。LZSS は「そのままの文字か、組か」を 1 ビットで区別し、得になるときだけ組を使う。いまの ZIP などの圧縮も、この考えを受け継いでいる。",
  ],
  steps: [
    "いまの場所と同じ並びを、前の方から探す",
    "決めた長さ以上なら(距離, 長さ)を書く",
    "短ければ、文字をそのまま書く",
  ],
  traits: [
    "計算量: ハッシュ表を使えば、ほぼ O(n)",
    "組を使う目安: 書く大きさが、もとの文字より小さくなる長さ",
    "あとの工夫: DEFLATE は、結果をさらにハフマン符号で縮める",
  ],
  legend: { c: "いま書く部分", p: "前に出た同じ部分", d: "書き終えた部分" },
  input: () => ["abracadabra abracad", 3],
  main: lzss,
  check: (out: int[][], s: str) => (() => { let r = ""; for (const [d, l] of out) { if (d === 0) r += String.fromCharCode(l); else { for (let k = 0; k < l; k++) r += r[r.length - d]; } } return r === s; })(),
};
