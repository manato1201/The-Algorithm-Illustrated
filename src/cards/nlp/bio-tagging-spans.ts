import { $, Cells, Table, eq, range, str, type Card } from "../kit.ts";

function decodeBio(word: str[], tag: str[]): str[] {
  const out: str[] = [];
  let now: str = "";
  let $s = 0;
  for (let i = 0; i <= word.length; i++) {
    const t = i < word.length ? tag[i] : "O";
    if (t !== "I" && now !== "") {
      out.push(now);
      $(`${i < word.length ? `「${word[i]}」は続きではない` : "文が終わった"}ので、「${now}」を閉じる。`, Table("単語と印", [word, tag], { d: range($s, i).map((k) => [0, k]), c: i < word.length ? [[1, i]] : [] }, ["単語", "印"]), Cells("取り出したまとまり", out, { d: out.length - 1 }));
      now = "";
    }
    if (i === word.length) break;
    if (t === "B" || (t === "I" && now === "")) {
      now = word[i];
      $s = i;
    } else if (t === "I") {
      now = now + word[i];
    }
    $(t === "O" ? `「${word[i]}」は外。` : t === "B" ? `「${word[i]}」から、新しいまとまりが始まる。` : `「${word[i]}」は続き。`, Table("単語と印", [word, tag], { p: now === "" ? [] : range($s, i).map((k) => [0, k]), c: [[0, i], [1, i]] }, ["単語", "印"]), Cells("取り出したまとまり", out));
  }
  return out;
}

export const card: Card = {
  id: "bio-tagging-spans",
  name: "BIO タグ付け",
  category: "自然言語処理",
  sub: "系列ラベリング・構文解析",
  cost: "O(単語の数)",
  summary: "単語ごとに「始まり・続き・外」の印を付け、まとまりを探す問題を印付けに変える。",
  about: [
    "文の中から人名や地名を取り出したいが、何語のまとまりかは決まっていない。1995 年、ラムショーとマーカスは、単語 1 つずつに B(始まり)・I(続き)・O(外)の印を付ければ、ふつうの分類の問題として解けることを示した。",
  ],
  steps: [
    "単語ごとに B・I・O の印を付ける(モデルが予測する)",
    "B が来たら、新しいまとまりを始める",
    "I が続く間は伸ばし、O か次の B で閉じる",
  ],
  traits: [
    "直し方: O の次にいきなり I が来たら、B とみなす",
    "利点: となり合う 2 つの名前も、B で区切れる",
  ],
  legend: { c: "読んでいる単語", p: "いまのまとまり", d: "取り出したまとまり" },
  input: () => [["東京", "都", "の", "松", "子", "竹", "男", "が", "来た"], ["B", "I", "O", "B", "I", "B", "I", "O", "O"]],
  main: decodeBio,
  check: (out: str[]) => eq(out, ["東京都", "松子", "竹男"]),
};
