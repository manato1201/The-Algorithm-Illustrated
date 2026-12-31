import { $, Tree, fill, range, str, type Card, type int, type ch } from "../kit.ts";

function charAt(parts: str[], at: int): ch {
  // 葉の数だけの「左側の長さ」を持つ、右に下りる木として読む
  const n = parts.length, weight: int[] = [];
  let size = 1;
  while (size < n) size *= 2;
  const len = fill(2 * size, 0);
  for (let i = 0; i < n; i++) len[size + i] = parts[i].length;
  for (let u = size - 1; u > 0; u--) len[u] = len[2 * u] + len[2 * u + 1];
  for (let u = 1; u < size; u++) weight.push(len[2 * u]);
  const $keep = range(2 * size).filter((v) => v && len[v]), $see = (m: number, d: number) => Tree("ロープ(内側の数字は左側の長さ)", $keep.map((v) => (v > 1 ? $keep.indexOf(Math.floor(v / 2)) : -1)), { c: $keep.indexOf(m), d: $keep.indexOf(d) }, { names: $keep.map((v) => (v < size ? weight[v - 1] : parts[v - size])) });
  $(`${at} 番目の文字を探す。`, $see(-1, -1), { 残りの番号: at });
  let v = 1, rest = at;
  while (v < size) {
    const goLeft = rest < weight[v - 1];
    $(goLeft ? `${rest} は左側の長さ ${weight[v - 1]} より小さいので、左へ。` : `左側の ${weight[v - 1]} 文字を飛ばして、右へ。`, $see(v, -1), { 残りの番号: rest });
    if (goLeft) {
      v = 2 * v;
    } else {
      rest -= weight[v - 1];
      v = 2 * v + 1;
    }
  }
  $(`葉「${parts[v - size]}」の ${rest} 番目で、${parts[v - size][rest]}。`, $see(-1, v), { 残りの番号: rest });
  return parts[v - size][rest];
}

export const card: Card = {
  id: "rope-string",
  name: "ロープ",
  category: "データ構造",
  sub: "木構造",
  cost: "結合・分割 O(log n)",
  summary: "長い文字列を小さく分けて木の葉に置き、つなぐ・切るを速くする。",
  about: [
    "1 本の長い配列に文を入れると、途中への挿入のたびに後ろを全部ずらすことになる。文を葉に分け、つなぐときは新しい親を 1 つ作るだけにすれば、何 MB の文章でもすぐに編集できる。文章を書く道具の中で使われている。",
  ],
  steps: [
    "葉に短い文字列、内側の点に「左側の長さ」を持つ",
    "i 番目の文字を探すとき、左の長さより小さければ左へ",
    "そうでなければ左の長さを引いて右へ",
    "つなぐときは、新しい根を 1 つ作るだけ",
  ],
  traits: [
    "計算量: i 番目を読むのが O(log n)、結合は O(1)",
    "苦手: 端から順に読むのは、1 本の配列より少し遅い",
    "別の方法: ギャップバッファ、ピーステーブル",
  ],
  legend: { c: "いまの点", d: "見つかった文字のある葉" },
  input: () => [["Hello_", "my_", "na", "me_i", "s", "_Simon"], 11],
  main: charAt,
  check: (out: ch, parts: str[], at: int) => out === [...parts.join("")][at],
};
