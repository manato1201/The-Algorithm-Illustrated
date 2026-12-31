import { $, Table, Tree, code, eq, lists, range, sortBy, str, type Card, type int } from "../kit.ts";

function complete(words: str[], hot: int[], k: int, typed: str): int[] {
  const parent = [-1], letter = [32], top = lists(1), order = range(words.length);
  sortBy(order, (i) => -hot[i]);
  const $see = (say: string, m: object, now: number[]) => $(say, Tree("トライ", parent, m, { names: letter.map((c) => (c === 32 ? "・" : String.fromCharCode(c))), sub: top.map((r) => `${r.length}`) }), Table("この節で覚えている候補", now.length ? now.map((i) => [words[i], hot[i]]) : [["", ""]], now.length ? { d: now.flatMap((_, i) => [[i, 0], [i, 1]]) } : {}, undefined, ["語", "人気"]));
  for (const i of order) {
    let at = 0;
    const $p = [0];
    for (const c of words[i]) {
      let next = -1;
      for (let v = 1; v < parent.length; v++) {
        if (parent[v] === at && letter[v] === code(c)) next = v;
      }
      if (next < 0) {
        next = parent.length;
        parent.push(at);
        letter.push(code(c));
        const empty: int[] = [];
        top.push(empty);
      }
      at = next;
      if (top[at].length < k) top[at].push(i);
      $p.push(at);
    }
    $see(`人気の高い順に入れる。「${words[i]}」の通り道の節に、空きがあれば名前を残す。`, { p: $p }, []);
  }
  let at = 0;
  const $q = [0];
  for (const c of typed) {
    for (let v = 1; v < parent.length; v++) {
      if (parent[v] === at && letter[v] === code(c)) {
        at = v;
        break;
      }
    }
    $q.push(at);
    $see(`「${c}」と打った。この節が覚えている候補を、そのまま出す。`, { c: at, p: $q.slice(0, -1) }, top[at]);
  }
  return top[at];
}

export const card: Card = {
  id: "autocomplete-top-k-trie",
  name: "入力補完(上位候補つきトライ)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "1 文字が O(1)",
  summary: "トライの節ごとに「この先で人気の高い語」を前もって入れておき、1 文字打つたびに候補をすぐに出す。",
  about: [
    "1 文字打つごとに全部の語を調べていては、指に追い付かない。打った文字までの節の下にある語を毎回集めるのも、短い文字だと何万語にもなる。そこで、上位の数語だけを節に覚えさせておけば、たどるだけで答えが出る。検索の窓や、携帯の予測変換でおなじみの仕組み。",
  ],
  steps: [
    "語を 1 文字ずつ節に分けて木に入れる",
    "通った節に、人気の順で上位 k 語を残す",
    "打った文字の節へ進み、覚えてある候補を出す",
  ],
  traits: [
    "長所: 候補を出す時間が、語の数によらない",
    "弱点: 人気が変わると、通り道の節を全部直す",
  ],
  legend: { c: "いま打った文字の節", p: "通ってきた道", d: "出した候補" },
  input: () => [["car", "cat", "care", "dog", "cart", "cap"], [50, 90, 70, 60, 20, 40], 3, "car"],
  main: complete,
  check: (out: int[]) => eq(out, [2, 0, 4]),
};
