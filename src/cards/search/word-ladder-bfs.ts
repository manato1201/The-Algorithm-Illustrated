import { $, Graph, fill, pairs, str, type Card, type int } from "../kit.ts";

function wordLadder(words: str[], start: str, goal: str): str[] {
  const same = new Map<str, int[]>();
  for (let i = 0; i < words.length; i++) {
    for (let k = 0; k < words[i].length; k++) {
      const mask = words[i].slice(0, k) + "*" + words[i].slice(k + 1);
      if (!same.has(mask)) same.set(mask, []);
      same.get(mask)!.push(i);
    }
  }
  const $e = pairs(words.length).filter(([i, j]) => [...words[i]].filter((c, k) => c !== words[j][k]).length === 1);
  $("1 文字だけ違う単語どうしがつながる。", Graph("単語のつながり", words.length, $e, { p: words.indexOf(start), s: words.indexOf(goal) }, undefined, { names: words }));
  const from = fill(words.length, -1), queue: int[] = [words.indexOf(start)];
  from[queue[0]] = queue[0];
  const $done: int[] = [], end = words.indexOf(goal);
  while (queue.length > 0) {
    const v = queue.shift()!;
    if (v === end) break;
    for (let k = 0; k < words[v].length; k++) {
      const mask = words[v].slice(0, k) + "*" + words[v].slice(k + 1);
      for (const to of same.get(mask)!) {
        if (from[to] < 0) {
          from[to] = v;
          queue.push(to);
        }
      }
    }
    $done.push(v);
    $(`${words[v]} と 1 文字違いの単語を待ち列へ。`, Graph("単語のつながり", words.length, $e, { d: $done, p: queue, c: v }, { d: $e.map(([a, b], i) => (from[a] === b || from[b] === a ? i : -1)) }, { names: words }));
  }
  const path: str[] = [goal];
  let at = end;
  while (words[at] !== start) {
    at = from[at];
    path.push(words[at]);
  }
  path.reverse();
  $(`最短の手順は ${path.join(" → ")}。`, Graph("単語のつながり", words.length, $e, { s: path.map((w) => words.indexOf(w)) }, { s: $e.map(([a, b], i) => (path.includes(words[a]) && path.includes(words[b]) && Math.abs(path.indexOf(words[a]) - path.indexOf(words[b])) === 1 ? i : -1)) }, { names: words }));
  return path;
}

export const card: Card = {
  id: "word-ladder-bfs",
  name: "単語のはしご",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(語数 × 文字数 × 26)",
  summary: "1 文字ずつ変えて別の単語へ行く最短の手順を、幅優先探索で求める。",
  about: [
    "ルイス・キャロルが考えた言葉遊び。全部の単語の組を比べて辺を作ると、語数の 2 乗かかる。1 文字を伏せた形(c*t など)を共通の目印にすれば、隣の単語をすぐに集められる。",
  ],
  steps: [
    "各単語の 1 文字を伏せた形を作り、同じ形の単語をまとめる",
    "始めの単語から幅優先探索をする",
    "隣は、同じ「伏せた形」を持つ単語",
    "目標に届いたら、来た道を逆にたどる",
  ],
  traits: [
    "計算量: 伏せた形は 語数 × 文字数 だけ。組を全部比べるより少ない",
    "速くする方法: 始まりと終わりの両方から広げる(双方向探索)",
    "考え方: 目印でまとめる工夫は、似た文字列の検索でも使う",
  ],
  legend: { c: "いまの単語", d: "調べた単語", p: "待っている単語", s: "答えの道" },
  input: () => [["cat", "cot", "cog", "dog", "dot", "car", "bar", "bag", "hog"], "bar", "dog"],
  main: wordLadder,
  check: (out: str[], _words: str[], start: str, goal: str) => out[0] === start && out[out.length - 1] === goal && out.every((w, i) => i === 0 || [...w].filter((c, k) => c !== out[i - 1][k]).length === 1) && out.length === 6,
};
