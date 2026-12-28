/**
 * 図鑑の検索の中身(アルゴリズム図鑑・基礎学習図鑑・色彩図鑑で同じファイル)。
 * 空白区切りの AND。ひらがな・カタカナ・全角半角・長音の違いは同じ文字として扱い、
 * 名前 → 英字名・id → 小分類 → 分類 → 説明 の順に近い項目を上に出す。
 */
export type SearchDoc = {
  id: string;
  name: string;
  nameEn?: string;
  category: string;
  subcategory: string;
  summary: string;
  /** 検索だけに使う文字(HEX 値など) */
  extra?: string;
};

/** 全角半角・大小・カタカナとひらがなをそろえる(記号と空白は残す) */
function soften(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

const DROP = /[ー\-‐-―・\s_/()「」『』、。,.:;'"’]/g;

/** soften に加えて、長音・区切りの記号・空白を取る。「+」「#」は C++・C# のために残す */
export function normalize(s: string): string {
  return soften(s).replace(DROP, "");
}

const LATIN = /^[a-z0-9#+]+$/;
const isWordChar = (c: string | undefined): boolean => c !== undefined && /[a-z0-9]/.test(c);

type Term = { word: string; latin: boolean };

export function toTerms(query: string): Term[] {
  return query
    .split(/[\s ]+/)
    .map(normalize)
    .filter(Boolean)
    .map((word) => ({ word, latin: LATIN.test(word) }));
}

/** 記号を残した文(soft)と、取った文(tight)の両方を持つ */
type Text = { soft: string; tight: string };
const toText = (s: string): Text => {
  const soft = soften(s);
  return { soft, tight: soft.replace(DROP, "") };
};

/**
 * 語の位置。短い英字(go・C など)は、algorithm の中の go に当たらないよう、単語の頭だけを見る。
 * 1 文字の英字は、その 1 文字だけの単語にだけ当てる。
 */
function findIn(soft: string, tight: string, term: Term): boolean {
  if (!term.latin || term.word.length >= 4) return tight.includes(term.word);
  let from = 0;
  for (;;) {
    const at = soft.indexOf(term.word, from);
    if (at < 0) return false;
    const headOk = !isWordChar(soft[at - 1]);
    const tailOk = term.word.length > 1 || !isWordChar(soft[at + 1]);
    if (headOk && tailOk) return true;
    from = at + 1;
  }
}
const has = (text: Text, term: Term): boolean => findIn(text.soft, text.tight, term);

type Row = { name: Text; base: string; en: Text; id: Text; sub: Text; cat: Text; rest: Text };
const rows = new WeakMap<SearchDoc, Row>();

function rowOf(doc: SearchDoc): Row {
  let row = rows.get(doc);
  if (!row) {
    row = {
      name: toText(doc.name),
      // 「朱色(しゅいろ)」は、読みを除いた「朱色」だけでも完全一致とみなす
      base: normalize(doc.name.split(/[((]/)[0]),
      en: toText(doc.nameEn ?? ""),
      id: toText(doc.id),
      sub: toText(doc.subcategory),
      cat: toText(doc.category),
      rest: toText(`${doc.summary} ${doc.extra ?? ""}`),
    };
    rows.set(doc, row);
  }
  return row;
}

/** 近さ。0 は当てはまらない */
export function score(doc: SearchDoc, terms: readonly Term[]): number {
  const r = rowOf(doc);
  let sum = 0;
  for (const term of terms) {
    const w = term.word;
    const s =
      r.name.tight === w || r.base === w
        ? 100
        : r.en.tight === w || r.id.tight === w
          ? 80
          : has(r.name, term)
            ? // 名前のうち検索語が占める割合が大きいほど近い(「二分」なら 二分探索 が先)
              (r.name.tight.startsWith(w) ? 70 : 55) + (9 * w.length) / r.name.tight.length
            : has(r.en, term) || has(r.id, term)
              ? 34
              : has(r.sub, term)
                ? 18
                : has(r.cat, term)
                  ? 12
                  : has(r.rest, term)
                    ? 8
                    : 0;
    if (s === 0) return 0;
    sum += s;
  }
  return sum;
}

export function matches(doc: SearchDoc, query: string): boolean {
  const terms = toTerms(query);
  return terms.length === 0 || score(doc, terms) > 0;
}

/** 近い順。同じ近さは元の並びのまま */
export function rank<T extends SearchDoc>(docs: readonly T[], query: string): T[] {
  const terms = toTerms(query);
  if (terms.length === 0) return [...docs];
  return docs
    .map((doc) => ({ doc, s: score(doc, terms) }))
    .filter((hit) => hit.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((hit) => hit.doc);
}

const pairs = (s: string): Set<string> =>
  new Set(Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2)));

/** 当てはまる項目が無いときに出す、つづりの近い項目 */
export function closest<T extends SearchDoc>(docs: readonly T[], query: string, max = 6): T[] {
  const a = pairs(normalize(query));
  if (a.size === 0) return [];
  const near = (text: string): number => {
    const b = pairs(text);
    if (b.size === 0) return 0;
    let n = 0;
    for (const x of a) if (b.has(x)) n++;
    // 長い名前(「C++ のコンパイルとリンク」)でも拾えるよう、検索語の側から見た割合を重くみる
    return (0.7 * n) / a.size + (0.6 * n) / (a.size + b.size);
  };
  return docs
    .map((doc) => {
      const r = rowOf(doc);
      return { doc, s: Math.max(near(r.base), near(r.name.tight), near(r.en.tight), near(r.id.tight)) };
    })
    .filter((hit) => hit.s > 0.42)
    .sort((x, y) => y.s - x.s)
    .slice(0, max)
    .map((hit) => hit.doc);
}

/** 文のうち、検索語に当たった範囲(元の文字の位置。重なりはまとめる) */
export function matchRanges(text: string, query: string): [number, number][] {
  const terms = toTerms(query);
  if (terms.length === 0) return [];
  let soft = "";
  const softAt: number[] = [];
  let tight = "";
  const tightAt: number[] = [];
  Array.from({ length: text.length }, (_, i) => i).forEach((i) => {
    for (const c of soften(text[i])) {
      soft += c;
      softAt.push(i);
      if (c.replace(DROP, "")) {
        tight += c;
        tightAt.push(i);
      }
    }
  });
  const ranges: [number, number][] = [];
  for (const term of terms) {
    const short = term.latin && term.word.length < 4;
    const [body, at] = short ? [soft, softAt] : [tight, tightAt];
    let from = 0;
    for (;;) {
      const hit = body.indexOf(term.word, from);
      if (hit < 0) break;
      from = hit + 1;
      if (short && (isWordChar(body[hit - 1]) || (term.word.length === 1 && isWordChar(body[hit + 1])))) continue;
      ranges.push([at[hit], at[hit + term.word.length - 1] + 1]);
      from = hit + term.word.length;
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}
