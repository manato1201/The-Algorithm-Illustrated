import { $, Cells, code, eq, mod, range, str, type Card, type int, type bool } from "../kit.ts";

function hashCompare(s: str, asks: int[][]): bool[] {
  const p = 1000003, base = 131, h: int[] = [0], pw: int[] = [1];
  for (const c of s) {
    h.push((h[h.length - 1] * base + code(c)) % p);
    pw.push((pw[pw.length - 1] * base) % p);
  }
  $("先頭からの値を全部計算しておく。", Cells("文字列", [...s]), Cells("先頭からの値", h));
  const out: bool[] = [];
  for (const [a, b, len] of asks) {
    const x = mod(h[a + len] - h[a] * pw[len], p), y = mod(h[b + len] - h[b] * pw[len], p);
    out.push(x === y);
    $(`${a} 番からと ${b} 番からの ${len} 文字を比べる。先頭からの値 ${a}・${a + len} 番と ${b}・${b + len} 番を使う。`, Cells("文字列", [...s], { c: range(len).map((i) => a + i), p: range(len).map((i) => b + i) }), Cells("先頭からの値", h, { c: [a, a + len], p: [b, b + len] }));
    $(`値は ${x} と ${y}。${x === y ? "同じ" : "違う"}。`, Cells("答え", out.map((v) => (v ? "同じ" : "違う")), { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "polynomial-rolling-hash",
  name: "部分文字列のハッシュ比較",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "準備 O(n)、比較 O(1)",
  summary: "先頭からのハッシュ値を表にし、どの部分文字列どうしも一瞬で比べる。",
  about: [
    "長い文字列の 2 か所が同じかを何度も聞かれるとき、毎回比べるのは重い。文字列を大きな位取りの数と見て、先頭からの値を累積しておけば、引き算だけで好きな部分の値が出る。累積和の文字列版と言える。",
  ],
  steps: [
    "h[i] = 先頭 i 文字を位取りの数と見た値の余り",
    "部分 [l, r) の値は h[r] − h[l] × 底^(r−l)",
    "値が違えば必ず違う文字列。同じなら、ほぼ確実に同じ",
  ],
  traits: [
    "計算量: 1 回の比較が O(1)",
    "ぶつかり: 違う文字列が同じ値になることがある。大きな素数を使って減らす",
    "組み合わせ: 二分探索と合わせると、共通の長さが O(log n)",
  ],
  legend: { c: "比べる部分 1", p: "比べる部分 2" },
  big: true,
  input: () => ["abracadabra", [[0, 7, 4], [1, 8, 3], [0, 3, 3], [2, 9, 2]]],
  main: hashCompare,
  check: (out: bool[], s: str, asks: int[][]) => eq(out, asks.map(([a, b, n]) => s.slice(a, a + n) === s.slice(b, b + n))),
};
