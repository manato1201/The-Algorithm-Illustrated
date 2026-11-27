/**
 * 詳細画面の SPEC パネルの「数値チップ」。frontmatter の `complexity`(自由な文章)から、
 * O(…)・Θ(…)・Ω(…) の式だけを取り出す(括弧の対応を数える)。新しい値は作らない。
 * - 式の直後の短い補足((時間)・(空間)など 6 文字以内)は、チップに添える。
 * - 式の直前の「平均」「最悪」などの語も添える。
 * 式が 1 つも無い(「構造に関するパターン」など)ときは空の配列(チップを出さない)。
 */
const LEAD_WORDS = ["平均", "最悪", "最良", "償却", "期待値"] as const;
const MAX_CHIPS = 4;
const MAX_NOTE = 6;

export function complexityChips(text: string): string[] {
  const chips: string[] = [];
  const pattern = /[OΘΩ]\(/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null && chips.length < MAX_CHIPS) {
    const start = match.index;
    // 「IO(」のような語の途中は式ではない
    if (start > 0 && /[A-Za-z0-9_]/.test(text[start - 1])) continue;
    let depth = 0;
    let end = -1;
    for (let i = start + 1; i < text.length; i++) {
      if (text[i] === "(") depth++;
      else if (text[i] === ")") {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end < 0) break;
    let chip = text.slice(start, end + 1);
    const before = text.slice(0, start).trimEnd();
    const lead = LEAD_WORDS.find((word) => before.endsWith(word));
    if (lead) chip = `${lead} ${chip}`;
    if (text[end + 1] === "(") {
      const close = text.indexOf(")", end + 2);
      const inner = close > 0 ? text.slice(end + 2, close).trim() : "";
      if (inner && inner.length <= MAX_NOTE && !/[、,]/.test(inner)) chip = `${chip} ${inner}`;
    }
    if (!chips.includes(chip)) chips.push(chip);
    pattern.lastIndex = end + 1;
  }
  return chips;
}
