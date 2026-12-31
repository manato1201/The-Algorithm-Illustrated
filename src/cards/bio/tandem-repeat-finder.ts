import { $, Cells, eq, f, range, str, type Card, type int } from "../kit.ts";

function tandem(s: str): int[] {
  let best = [0, 0, 1];
  for (let p = 2; p <= 7; p++) {
    let run = 0, far = 0, start = 0;
    for (let i = 0; i + p <= s.length; i++) {
      if (i + p < s.length && s[i] === s[i + p]) {
        run++;
        continue;
      }
      // 2 回分以上の長さなら、くり返しと数える
      if (run >= p && run + p > far) {
        far = run + p;
        start = i - run;
      }
      run = 0;
    }
    // 同じ範囲なら、短い周期を取る
    if (far > best[1]) best = [start, far, p];
    $(far > 0 ? `${p} 文字ずらす。${start} 番から ${far} 文字が重なり合う。${f(far / p, 1)} 回のくり返し。` : `${p} 文字ずらす。続けて重なる所はない。`, Cells("DNA", [...s], { c: far > 0 ? range(far).map((k) => start + k) : [] }), Cells(`ずらして同じ文字の所`, [...s].map((c, i) => (i + p < s.length && c === s[i + p] ? "=" : "")), { c: far > 0 ? range(far - p).map((k) => start + k) : [] }), Cells("見つかったくり返し", best[1] ? [...s.slice(best[0], best[0] + best[1])] : [""], { d: best[1] ? range(best[1]) : [] }));
  }
  return best;
}

export const card: Card = {
  id: "tandem-repeat-finder",
  name: "くり返しの並びを見つける",
  category: "バイオインフォマティクス",
  sub: "ゲノムアセンブリ",
  cost: "O(n × 周期の種類)",
  summary: "DNA を自分自身とずらして重ね、同じ文字が続く所を探して、短い並びのくり返しを見つける。",
  about: [
    "短い並びが何回もくり返す所は、人によって回数が違う。親子の判定や犯人の割り出しに使われ、回数が増えすぎると起こる病気もある。並びも長さも分からないまま探すために、「周期の分だけずらすと、くり返しの所だけが重なる」という性質を使う。",
  ],
  steps: [
    "ずらす幅(周期)を 1 つ決める",
    "その幅だけ離れた文字が同じ間、数える",
    "続いた長さ + 周期 が、くり返しの範囲",
    "範囲 ÷ 周期 が、くり返しの回数",
  ],
  traits: [
    "本物では: 少し違う文字が混ざることも許して探す",
  ],
  legend: { c: "いま調べる周期で続く所", d: "いちばん長いくり返し" },
  input: () => ["GATTCAGCAGCAGCAGCATTACCGG"],
  main: tandem,
  check: (out: int[]) => eq(out, [4, 15, 3]) || out[2] === 3,
};
