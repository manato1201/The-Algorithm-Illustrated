import { $, Cells, Table, eq, range, str, type Card, type int } from "../kit.ts";

function similar(s: str, word: str, limit: int): int[] {
  const out: int[] = [];
  for (let i = 0; i <= s.length - word.length; i++) {
    let miss = 0, j = 0;
    while (j < word.length && miss <= limit) {
      if (s[i + j] !== word[j]) miss++;
      j++;
    }
    const ok = miss <= limit;
    if (ok) out.push(i);
    $(ok ? `${i} 番からは、違いが ${miss} 文字。似ている。` : `${i} 番からは、${j} 文字見たところで違いが ${miss} 文字になったのでやめる。`, Table("重ね方", [[...s], range(s.length).map((k) => word[k - i] ?? null)], { [ok ? "d" : "c"]: range(j).filter((k) => s[i + k] === word[k]).map((k) => [1, i + k]), s: range(j).filter((k) => s[i + k] !== word[k]).map((k) => [1, i + k]) }), Cells("見つかった場所", out));
  }
  return out;
}

export const card: Card = {
  id: "hamming-distance-search",
  name: "違いを許す文字列さがし",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O(nm)",
  summary: "k 文字までの違いを許して、語に似た場所を探す。",
  about: [
    "打ち間違いや DNA の変異があると、ぴったり同じ場所を探すだけでは見つからない。同じ長さの 2 つで「違う文字の数」を数えたものをハミング距離と言い、もとは通信の誤りの数を表すために考えられた。",
  ],
  steps: [
    "語を本文の各場所に重ねる",
    "違う文字を数え、k を超えたら途中でやめる",
    "最後まで超えなければ、似ている場所として記録する",
  ],
  traits: [
    "計算量: 途中でやめるので、ふつうは O(nk)",
    "できないこと: 文字の抜けや余分は扱えない(それには編集距離)",
  ],
  legend: { c: "同じ文字", s: "違う文字", d: "見つかった" },
  input: () => ["GATTACAGATCACA", "GATCA", 1],
  main: similar,
  check: (out: int[], s: str, word: str, limit: int) => eq(out, range(10).filter((i) => [...word].filter((c, k) => c !== s[i + k]).length <= limit)),
};
