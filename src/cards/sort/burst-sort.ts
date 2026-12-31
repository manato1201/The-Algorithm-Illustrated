import { $, Cells, Table, eq, keys, range, sortAsc, sorted, str, type Card, type int } from "../kit.ts";

function burstSort(words: str[], limit: int): str[] {
  const bucket = new Map<str, str[]>();
  const $view = () => sorted([...bucket.keys()]).map((k) => range(6).map((i) => (i ? (bucket.get(k)![i - 1] ?? null) : `${k}…`)));
  for (const w of words) {
    let key = w.slice(0, 1);
    // 分けた入れ物があれば、長い名前の方へ進む
    while (key.length < w.length && !bucket.has(key) && bucket.has(key + "*")) key = w.slice(0, key.length + 1);
    if (!bucket.has(key)) bucket.set(key, []);
    bucket.get(key)!.push(w);
    $(`${w} を「${key}」の入れ物へ。`, Table("入れ物", $view(), { c: [[sorted([...bucket.keys()]).indexOf(key), bucket.get(key)!.length]] }));
    if (bucket.get(key)!.length > limit) {
      const full: str[] = bucket.get(key)!;
      bucket.delete(key);
      bucket.set(key + "*", []);
      for (const x of full) {
        const longer = x.length > key.length ? x.slice(0, key.length + 1) : key + "*";
        if (!bucket.has(longer)) bucket.set(longer, []);
        bucket.get(longer)!.push(x);
      }
      $(`「${key}」が ${limit} 個を超えたので、次の文字で分けた。`, Table("入れ物", $view(), { s: sorted([...bucket.keys()]).map((k, r) => [r, k.startsWith(key) ? 0 : -1]) }));
    }
  }
  const out: str[] = [];
  for (const key of keys(bucket)) {
    const part: str[] = bucket.get(key)!;
    sortAsc(part);
    for (const x of part) out.push(x);
    $(`「${key}」の中だけを整列して並べる。`, Cells("結果", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "burst-sort",
  name: "バーストソート",
  category: "ソート",
  sub: "非比較ベース",
  cost: "O(文字の総数)に近い",
  summary: "文字列を木の入れ物に放り込み、いっぱいになった入れ物を 1 文字ぶん細かくするソート。",
  about: [
    "大量の文字列の整列では、キャッシュに乗るかどうかが速さを決める。小さい入れ物に集めておき、あふれたとき(バースト)だけ次の文字で分ける。最後に、小さい入れ物の中だけを整列すれば、どれもキャッシュに収まる。",
  ],
  steps: [
    "先頭の文字ごとの入れ物に、単語を順に入れる",
    "入れ物が決めた数を超えたら、次の文字で細かい入れ物に分ける",
    "最後に、入れ物の名前の順にたどり、中身を整列して並べる",
  ],
  traits: [
    "計算量: 見る文字の数にほぼ比例する",
    "速さの理由: 1 つの入れ物だけを触る時間が長く、キャッシュの外を読むことが少ない",
    "簡単化: ここでは入れ物を「先頭の文字列」の一覧で表している",
  ],
  legend: { c: "入れた入れ物", s: "あふれて分けた", d: "並べた" },
  input: () => [["cat", "car", "dog", "cab", "cow", "can", "cap", "do"], 3],
  main: burstSort,
  check: (out: str[], words: str[]) => eq(out, sorted(words)),
};
