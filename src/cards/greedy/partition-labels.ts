import { $, Cells, eq, range, str, type Card, type int, type ch } from "../kit.ts";

function partitionLabels(s: str): int[] {
  const last = new Map<ch, int>(), out: int[] = [];
  for (let i = 0; i < s.length; i++) last.set(s[i], i);
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i])!);
    $(`${s[i]} の最後は ${last.get(s[i])} 番。区切りは ${end} 番までは切れない。`, Cells("文字列", [...s], { c: i, p: end, d: range(start) }), Cells("区切りの長さ", out));
    if (i === end) {
      out.push(end - start + 1);
      start = i + 1;
      $(`終わりに追いついたので、ここで切る。長さは ${out.at(-1)}。`, Cells("文字列", [...s], { d: range(start) }), Cells("区切りの長さ", out, { d: range(out.length) }));
    }
  }
  return out;
}

export const card: Card = {
  id: "partition-labels",
  name: "文字の区切り分け",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n)",
  summary: "同じ文字が 1 つの区切りだけに入るように、文字列をできるだけ細かく分ける。",
  about: [
    "ある文字を区切りに入れたら、その文字の最後の場所までは切れない。最後の場所をあらかじめ調べておけば、「いまの区切りがどこまで延びるか」を持って 1 回なぞるだけで、最も細かい分け方が決まる。",
  ],
  steps: [
    "文字ごとに、最後に出る場所を調べる",
    "左から見て、区切りの終わりを「見た文字の最後の場所」まで延ばす",
    "いまの場所が終わりに追いついたら、そこで切る",
  ],
  traits: [
    "計算量: 2 回なぞるだけの O(n)",
    "見方: 文字ごとの「最初〜最後」の区間を合併しているのと同じ",
  ],
  legend: { c: "いまの文字", p: "区切りの終わり", d: "決まった区切り" },
  input: () => ["ababcbacadefegde"],
  main: partitionLabels,
  check: (out: int[]) => eq(out, [9, 7]),
};
