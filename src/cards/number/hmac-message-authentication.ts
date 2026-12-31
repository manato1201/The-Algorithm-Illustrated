import { $, Cells, Table, range, type Card, type int } from "../kit.ts";

function mix(data: int[]): int {
  let h = 40389;
  for (const b of data) h = ((h ^ b) * 403) % 65536;
  return h;
}
function hmac(key: int[], msg: int[], fake: int[]): int[] {
  const out: int[] = [];
  const $t = (a: number[]) => String.fromCharCode(...a);
  for (let k = 0; k < 2; k++) {
    const m = k === 0 ? msg : fake, inner: int[] = [], outer: int[] = [];
    for (const b of key) {
      inner.push(b ^ 54);
      outer.push(b ^ 92);
    }
    for (const b of m) inner.push(b);
    const h = mix(inner);
    const $see = (say: string, data: number[], from: number, d: boolean) => $(say, Cells("混ぜるバイト(16 進)", data.map((v) => v.toString(16).padStart(2, "0")), { p: range(key.length), c: range(data.length - key.length).map((i) => i + key.length) }), Table("印", [["本物の文", out[0]?.toString(16).padStart(4, "0") ?? ""], ["書きかえた文", out[1]?.toString(16).padStart(4, "0") ?? ""]], d ? { [k ? "s" : "d"]: [[k, 1]] } : {}));
    $see(`「${$t(m)}」の内側。鍵を 0x36 と XOR した物の後ろに、文をつなぐ。`, inner, 0, false);
    outer.push(Math.floor(h / 256));
    outer.push(h % 256);
    $see(`内側の結果は ${h.toString(16).padStart(4, "0")}。鍵を 0x5c と XOR した物の後ろにつなぐ。`, outer, 0, false);
    out.push(mix(outer));
    $see(k === 0 ? `もう一度混ぜて、印は ${out[0].toString(16).padStart(4, "0")}。文といっしょに送る。` : `文を 1 文字変えると、印は ${out[1].toString(16).padStart(4, "0")} になる。送られた印と合わないので、ばれる。`, outer, 0, true);
  }
  return out;
}

export const card: Card = {
  id: "hmac-message-authentication",
  name: "HMAC(鍵つきの改ざん検査)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(文の長さ)",
  summary: "合い言葉と文を混ぜてハッシュを取る。外側でもう一度混ぜることで、文の後ろに足されるごまかしを防ぐ。",
  about: [
    "「鍵 + 文」のハッシュを付けるだけでは、よくあるハッシュは続きから計算できるので、鍵を知らない人が文の後ろに書き足せてしまう。1996 年、ベラーレたちは、鍵を 2 通りに変えて内側と外側で 2 回混ぜる形を考え、もとのハッシュが丈夫なら安全だと証明した。ウェブの通信や合い言葉の仕組みで広く使われている。",
  ],
  steps: [
    "鍵を、内側用(0x36 と XOR)と外側用(0x5c と XOR)に変える",
    "内側: 内側の鍵 + 文 のハッシュを取る",
    "外側: 外側の鍵 + 内側の結果 のハッシュを取る",
    "受け取る側も同じ計算をして比べる",
  ],
  traits: [
    "比べ方: 途中で止めず最後まで比べる。時間の差から漏れるのを防ぐ",
  ],
  legend: { c: "いま混ぜたバイト", p: "鍵のバイト", d: "印", s: "合わない" },
  model: "ハッシュは、仕組みを見せるための小さな物(FNV-1a の 16 ビット版)で、本物の安全さはない。",
  input: () => [[83, 101, 99], [112, 97, 121, 49, 48], [112, 97, 121, 57, 48]],
  main: hmac,
  check: (out: int[]) => out[0] !== out[1] && out.every((v) => v >= 0 && v < 65536),
};
