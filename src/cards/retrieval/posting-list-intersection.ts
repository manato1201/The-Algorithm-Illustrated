import { $, Cells, eq, type Card, type int } from "../kit.ts";

function intersect(a: int[], b: int[]): int[] {
  const out: int[] = [];
  let from = 0;
  for (let i = 0; i < a.length; i++) {
    let step = 1;
    const $hop = [from];
    while (from + step < b.length && b[from + step] < a[i]) {
      $hop.push(from + step);
      step *= 2;
    }
    let lo = from, hi = Math.min(b.length, from + step + 1);
    $(`${a[i]} を探す。歩幅を倍にしながら飛び、${from}〜${hi - 1} 番の間にあると分かった。`, Cells("短いリスト", a, { c: i }), Cells("長いリスト", b, { s: $hop, d: out.map((v) => b.indexOf(v)).filter((k) => !$hop.includes(k)) }));
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (b[mid] < a[i]) lo = mid + 1;
      else hi = mid;
    }
    const hit = lo < b.length && b[lo] === a[i];
    if (hit) out.push(a[i]);
    from = lo;
    $(hit ? `${lo} 番にあった。両方に含まれる。` : `${a[i]} はなかった。`, Cells("短いリスト", a, { c: i }), Cells("長いリスト", b, { d: out.map((v) => b.indexOf(v)) }), Cells("両方にある文書", out));
  }
  return out;
}

export const card: Card = {
  id: "posting-list-intersection",
  name: "文書リストの積集合",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(m log(n/m))",
  summary: "「両方の語を含む文書」を、短いリストから順に、飛ばしながら見つける。",
  about: [
    "検索語を 2 つ入れたら、両方を含む文書だけがほしい。リストを頭から並べて比べると、長い方を全部読むことになる。短い方の番号ごとに、長い方を 1・2・4・8 と歩幅を倍にして飛べば、関係ない所を読まずに済む。",
  ],
  steps: [
    "短い方のリストから、文書の番号を 1 つ取る",
    "長い方で、歩幅を倍にしながら番号を超える所まで飛ぶ",
    "その間を二分探索し、同じ番号があれば答えに入れる",
  ],
  traits: [
    "計算量: 短い方の長さ × log(すき間)",
    "3 語以上: 短い順に積を取ると、すぐに小さくなる",
  ],
  legend: { c: "探している番号", s: "飛んだ場所", d: "両方にある" },
  input: () => [[8, 21, 40, 55], [1, 3, 5, 8, 9, 12, 15, 18, 21, 24, 27, 33, 36, 40, 44, 48, 52, 57, 60, 66]],
  main: intersect,
  check: (out: int[], a: int[], b: int[]) => eq(out, a.filter((v) => b.includes(v))),
};
