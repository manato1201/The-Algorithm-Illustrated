import { $, Cells, range, str, subsets, type Card, type int, type ch } from "../kit.ts";

function smallest(s: str, k: int): str {
  const stack: ch[] = [];
  let spare = s.length - k;
  for (let i = 0; i < s.length; i++) {
    const $gone: string[] = [];
    while (stack.length > 0 && spare > 0 && stack[stack.length - 1] > s[i]) {
      const top = stack.pop()!;
      const $q = $gone.push(top);
      spare--;
    }
    stack.push(s[i]);
    $(`「${s[i]}」が来た。${$gone.length ? `上の「${$gone.join("」「")}」の方が大きいので捨てる。` : ""}積む。`, Cells("文字", [...s], { c: i }), Cells("積み重ね", stack, { c: stack.length - 1, p: range(stack.length - 1) }), Cells("いま捨てた文字", $gone.length ? $gone : [""], { s: $gone.length ? range($gone.length) : [] }), { あと捨ててよい数: spare });
  }
  let out = "";
  for (let i = 0; i < k; i++) out += stack[i];
  $(`下から ${k} 個を取って「${out}」。`, Cells("文字", [...s], {}), Cells("積み重ね", stack, { d: range(k) }), Cells("いま捨てた文字", [""], {}), { あと捨ててよい数: spare });
  return out;
}

export const card: Card = {
  id: "lexicographically-smallest-subsequence",
  name: "辞書順で最小の部分列",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n)",
  summary: "並びから k 個を順を変えずに選び、辞書順でいちばん前になるようにする。後で困らない分だけ、大きい物を捨てる。",
  about: [
    "先頭をできるだけ小さくしたいが、後ろに十分な数が残っていないと k 個そろわない。「あと何個まで捨ててよいか」を数えながら、積んだ物より小さい物が来たら、余裕のある限り上から捨てる。単調な積み重ね(単調スタック)の使い方の 1 つ。",
  ],
  steps: [
    "捨ててよい数 = 全体 − k",
    "来た物より大きい物が上にあり、余裕があれば捨てる",
    "積む",
    "最後に、下から k 個を取る",
  ],
  traits: [
    "仲間: 桁を消して最小の数にする問題、重なる文字を除く問題",
  ],
  legend: { c: "いま来た文字", p: "積んである文字", s: "捨てた文字", d: "答え" },
  input: () => ["leetcodesign", 5],
  main: smallest,
  check: (out: str) => subsets([..."leetcodesign"]).every((q) => q.length !== 5 || q.join("") >= out) && subsets([..."leetcodesign"]).some((q) => q.join("") === out),
};
