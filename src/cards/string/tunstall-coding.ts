import { $, Table, f, str, type Card, type int, type float } from "../kit.ts";

function tunstall(rate: int[], limit: int): str[] {
  const word: str[] = ["a", "b"], p: float[] = [rate[0] / 10, rate[1] / 10];
  $("a が 7 割、b が 3 割で出る。1 文字の並びから始める。", Table("並びと出やすさ", [word, p.map((v) => f(v, 3))], undefined, ["並び", "割合"]));
  while (word.length < limit) {
    let top = 0;
    for (let i = 1; i < p.length; i++) {
      if (p[i] > p[top]) top = i;
    }
    $(`いちばん出やすいのは ${word[top]}(${f(p[top], 3)})。これをのばす。`, Table("並びと出やすさ", [word, p.map((v) => f(v, 3))], { c: [[0, top], [1, top]] }, ["並び", "割合"]));
    const w = word[top], q = p[top];
    word[top] = w + "a";
    p[top] = (q * rate[0]) / 10;
    word.push(w + "b");
    p.push((q * rate[1]) / 10);
    $(`${w}a と ${w}b に分けた。`, Table("並びと出やすさ", [word, p.map((v) => f(v, 3))], { s: [[0, top], [0, word.length - 1]] }, ["並び", "割合"]));
  }
  $("8 個になったので、3 ビットの番号を付ける。", Table("並びと出やすさ", [word, p.map((v) => f(v, 3))], { d: word.map((_, i) => [0, i]) }, ["並び", "割合"], word.map((_, i) => i.toString(2).padStart(3, "0"))));
  return word;
}

export const card: Card = {
  id: "tunstall-coding",
  name: "タンストール符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(2ᵏ log 2ᵏ)",
  summary: "長さの違う並びを、同じ長さの符号に対応させる、ハフマン符号と逆の考えの圧縮。",
  about: [
    "ハフマン符号は「1 文字 → 違う長さの符号」。逆に「違う長さの並び → 同じ長さの符号」にすると、読む側は決まった数のビットずつ切ればよいので、とても速い。1 ビット壊れても、ずれが後ろに広がらない。",
  ],
  steps: [
    "1 文字ずつの並びから始める",
    "最も出やすい並びを、1 文字のばした並びに分ける",
    "符号の数がいっぱいになるまで続け、番号を付ける",
  ],
  traits: [
    "長所: 表を引くだけで戻せる。誤りが広がらない",
    "短所: 縮み方はハフマン符号に少し負けることが多い",
  ],
  legend: { c: "のばした並び", s: "新しくできた並び" },
  input: () => [[7, 3], 8],
  main: tunstall,
  check: (out: str[]) => out.length === 8 && out.every((a) => out.every((b) => a === b || !b.startsWith(a))),
};
