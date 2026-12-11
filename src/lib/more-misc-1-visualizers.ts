import type { StateColorKey } from "./design-tokens.ts";
import { fnv1a, type HashFrame, type HashKey, type HashMeta, type HashRow } from "./hash.ts";
import type { CharState, StringMatchFrame } from "./string-visualizers.ts";
import type { TrieFrame, TrieNode, TrieNodeState } from "./trie-visualizer.ts";

/**
 * misc バッチ(string 9 件 + hash 6 件 + trie 1 件)の可視化。
 * 全て小さい固定入力で実計算する。乱数を使うものは固定シード。
 * ※ 相対 import に拡張子(.ts)を付けているのは Node の型除去実行から読めるようにするため。
 */

type Marks = Partial<Record<number, CharState>>;

function sf(text: string, pattern: string, description: string, textHighlight: Marks = {}, patternHighlight: Marks = {}, patternOffset = 0): StringMatchFrame {
  return { text, pattern, textHighlight, patternOffset, patternHighlight, description };
}

function rangeMarks(from: number, to: number, state: CharState, into: Marks = {}): Marks {
  for (let i = from; i < to; i++) if (into[i] !== "matched") into[i] = state;
  return into;
}

/** トークン列を空白でつないだ文字列中での、各トークンの開始位置。 */
function tokenStarts(tokens: string[]): number[] {
  const starts: number[] = [];
  let pos = 0;
  for (const t of tokens) {
    starts.push(pos);
    pos += t.length + 1;
  }
  return starts;
}

function markTokens(tokens: string[], indices: Iterable<number>, state: CharState, into: Marks = {}): Marks {
  const starts = tokenStarts(tokens);
  for (const i of indices) rangeMarks(starts[i], starts[i] + tokens[i].length, state, into);
  return into;
}

const fmt = (x: number, digits = 4): string => x.toFixed(digits);

// ===========================================================================
// BLEU スコア: 候補文と参照訳の n-gram 修正適合率(n=1..4)の幾何平均 × BP
// ===========================================================================

export const BLEU_CANDIDATE = ["the", "cat", "sat", "on", "the", "mat"];
export const BLEU_REFERENCE = ["the", "cat", "sat", "on", "a", "mat"];

function ngrams(tokens: string[], n: number): string[] {
  return tokens.slice(0, tokens.length - n + 1).map((_, i) => tokens.slice(i, i + n).join(" "));
}

function bleuSteps(): StringMatchFrame[] {
  const cand = BLEU_CANDIDATE;
  const ref = BLEU_REFERENCE;
  const candText = cand.join(" ");
  const refText = ref.join(" ");
  const frames: StringMatchFrame[] = [
    sf(candText, refText, `初期状態: 候補文 ${cand.length} 語「${candText}」と参照訳 ${ref.length} 語「${refText}」。n=1〜4 の n-gram について、参照訳の出現回数で上限を付けた(クリッピング)修正適合率 p_n を求める`),
  ];
  const precisions: number[] = [];
  for (let n = 1; n <= 4; n++) {
    const candGrams = ngrams(cand, n);
    const refCounts = new Map<string, number>();
    for (const g of ngrams(ref, n)) refCounts.set(g, (refCounts.get(g) ?? 0) + 1);
    const used = new Map<string, number>();
    let clipped = 0;
    const candMarks: Marks = {};
    candGrams.forEach((g, i) => {
      const already = used.get(g) ?? 0;
      const ok = already < (refCounts.get(g) ?? 0);
      if (ok) {
        clipped++;
        used.set(g, already + 1);
      }
      const idx = Array.from({ length: n }, (_, k) => i + k);
      markTokens(cand, idx, ok ? "matched" : "mismatch", candMarks);
    });
    const p = clipped / candGrams.length;
    precisions.push(p);
    const refMarks: Marks = {};
    ngrams(ref, n).forEach((g, i) => {
      if (candGrams.includes(g)) markTokens(ref, Array.from({ length: n }, (_, k) => i + k), "matching", refMarks);
    });
    const clipNote = n === 1 ? "。候補文の the は 2 回出るが参照訳では 1 回なので、2 回目は数えない(クリッピング)" : "";
    frames.push(sf(candText, refText, `n=${n}: 候補文の ${n}-gram は ${candGrams.length} 個、参照訳に上限付きで一致したのは ${clipped} 個 → p_${n} = ${clipped}/${candGrams.length} = ${fmt(p)}${clipNote}`, candMarks, refMarks));
  }
  const c = cand.length;
  const r = ref.length;
  const bp = c > r ? 1 : Math.exp(1 - r / c);
  frames.push(sf(candText, refText, `簡潔性ペナルティ BP: 候補文長 c=${c}、参照訳長 r=${r} で c ≧ r なので BP = 1.0000(短い候補文で適合率だけ稼ぐのを防ぐ項)`));
  const geo = Math.exp(precisions.reduce((s, p) => s + Math.log(p), 0) / 4);
  const bleu = bp * geo;
  frames.push(sf(candText, refText, `結論: BLEU = BP × (p_1·p_2·p_3·p_4)^(1/4) = ${fmt(bp)} × (${precisions.map((p) => fmt(p, 3)).join("×")})^(1/4) = ${fmt(bleu)}(0〜1、1 が完全一致)`));
  return frames;
}

// ===========================================================================
// BZip2: BWT → MTF → ハフマン符号のパイプライン
// ===========================================================================

export const BZIP2_INPUT = "banana bandana";

type HuffNode = { weight: number; symbol: number; left?: HuffNode; right?: HuffNode; minSymbol: number };

function bzip2Steps(): StringMatchFrame[] {
  const input = BZIP2_INPUT;
  const text = `${input}$`;
  const rotations = Array.from({ length: text.length }, (_, i) => text.slice(i) + text.slice(0, i));
  const sorted = [...rotations].sort();
  const bwt = sorted.map((rot) => rot[rot.length - 1]).join("");
  const primary = sorted.indexOf(text);
  const frames: StringMatchFrame[] = [
    sf(text, "", `初期状態: 入力「${input}」(${input.length} 文字)に終端記号 $ を付けた ${text.length} 文字を、bzip2 の 3 段階(BWT → MTF → ハフマン符号)で圧縮する。ブロック分割・RLE・CRC は省略した縮小版`),
    sf(text, bwt, `第1段 BWT: 全 ${text.length} 通りの回転を辞書順に並べ、最終列「${bwt}」を取り出す(元の文字列は ${primary} 行目)。圧縮はしないが、同じ文脈の文字が隣に集まる`, {}, rangeMarks(0, bwt.length, "matching")),
  ];
  // MTF
  const alphabet = [...new Set(text)].sort();
  const list = [...alphabet];
  const mtfOut: number[] = [];
  let mtfText = "";
  for (let i = 0; i < bwt.length; i++) {
    const idx = list.indexOf(bwt[i]);
    mtfOut.push(idx);
    mtfText = mtfText === "" ? String(idx) : `${mtfText},${idx}`;
    list.splice(idx, 1);
    list.unshift(bwt[i]);
    frames.push(sf(bwt, mtfText, `第2段 MTF: 「${bwt[i]}」は現在のリストの ${idx} 番目 → ${idx} を出力して先頭へ移す。リストは今 [${list.join("")}]。同じ文字が続くほど 0 に近い数が並ぶ`, { [i]: "matched" }, { [mtfText.length - 1]: "matched" }));
  }
  const zeros = mtfOut.filter((v) => v === 0).length;
  // ハフマン符号(同重みは最小シンボルで決定的に)
  const freq = new Map<number, number>();
  for (const v of mtfOut) freq.set(v, (freq.get(v) ?? 0) + 1);
  let nodes: HuffNode[] = [...freq.entries()].map(([symbol, weight]) => ({ weight, symbol, minSymbol: symbol }));
  const merges: string[] = [];
  while (nodes.length > 1) {
    nodes.sort((a, b) => a.weight - b.weight || a.minSymbol - b.minSymbol);
    const [a, b] = [nodes[0], nodes[1]];
    merges.push(`重み ${a.weight} と ${b.weight} を統合 → ${a.weight + b.weight}`);
    nodes = [...nodes.slice(2), { weight: a.weight + b.weight, symbol: -1, left: a, right: b, minSymbol: Math.min(a.minSymbol, b.minSymbol) }];
  }
  const codes = new Map<number, string>();
  const walk = (node: HuffNode, prefix: string): void => {
    if (node.symbol >= 0) {
      codes.set(node.symbol, prefix === "" ? "0" : prefix);
      return;
    }
    if (node.left) walk(node.left, `${prefix}0`);
    if (node.right) walk(node.right, `${prefix}1`);
  };
  walk(nodes[0], "");
  const codeText = [...codes.entries()].sort((a, b) => a[0] - b[0]).map(([s, code]) => `${s}:${code}(×${freq.get(s)})`).join(" ");
  frames.push(sf(mtfText, codeText, `第3段 ハフマン符号: MTF 出力 ${mtfOut.length} 個のうち 0 が ${zeros} 個と偏っている。頻度から木を作る(${merges.join("、")})→ 符号表 ${codeText}`));
  const bits = mtfOut.map((v) => codes.get(v) ?? "").join("");
  frames.push(sf(mtfText, bits, `結論: 符号化結果は ${bits.length} ビット「${bits}」。元の ${input.length} 文字 × 8 = ${input.length * 8} ビットに対して ${fmt((bits.length / (input.length * 8)) * 100, 1)}%(符号表・終端記号の分は別)。BWT が集め、MTF が小さい数に偏らせ、ハフマンが短い符号を割り当てた`, {}, rangeMarks(0, bits.length, "matched")));
  return frames;
}

// ===========================================================================
// 回文木(Eertree): 文字を1つずつ足し、異なる回文部分文字列を数える
// ===========================================================================

export const EERTREE_INPUT = "abacaba";

type EerNode = { len: number; link: number; next: Map<string, number> };

function eertreeSteps(): StringMatchFrame[] {
  const s = EERTREE_INPUT;
  const nodes: EerNode[] = [
    { len: -1, link: 0, next: new Map() },
    { len: 0, link: 0, next: new Map() },
  ];
  let last = 1;
  const distinct: string[] = [];
  const frames: StringMatchFrame[] = [
    sf(s, "", `初期状態: 「${s}」を左から読む。長さ -1 と 0 の根を 2 つ用意し(奇数長・偶数長の回文の土台)、接尾辞リンクで「次に長い回文接尾辞」へ飛べるようにする`),
  ];
  for (let pos = 0; pos < s.length; pos++) {
    const ch = s[pos];
    let cur = last;
    let hops = 0;
    while (s[pos - 1 - nodes[cur].len] !== ch) {
      cur = nodes[cur].link;
      hops++;
    }
    const existing = nodes[cur].next.get(ch);
    let created = false;
    if (existing !== undefined) {
      last = existing;
    } else {
      created = true;
      const newLen = nodes[cur].len + 2;
      const id = nodes.length;
      nodes.push({ len: newLen, link: 0, next: new Map() });
      nodes[cur].next.set(ch, id);
      if (newLen === 1) {
        nodes[id].link = 1;
      } else {
        let linkCur = nodes[cur].link;
        while (s[pos - 1 - nodes[linkCur].len] !== ch) linkCur = nodes[linkCur].link;
        nodes[id].link = nodes[linkCur].next.get(ch) ?? 1;
      }
      last = id;
      distinct.push(s.slice(pos - newLen + 1, pos + 1));
    }
    const suffixPal = s.slice(pos - nodes[last].len + 1, pos + 1);
    const marks = rangeMarks(pos - nodes[last].len + 1, pos + 1, "matched", { [pos]: "matching" });
    frames.push(sf(s, distinct.join("|"), `${pos + 1} 文字目「${ch}」: 接尾辞リンクを ${hops} 回たどって両端に「${ch}」を足せる回文を見つけ、${created ? `新しい回文「${suffixPal}」(長さ ${nodes[last].len})の頂点を作成` : `既存の回文「${suffixPal}」(長さ ${nodes[last].len})に到達(新しい頂点は作らない)`}。異なる回文はここまで ${distinct.length} 個`, marks));
  }
  frames.push(sf(s, distinct.join("|"), `結論: 「${s}」の異なる回文部分文字列は ${distinct.length} 個(${distinct.join("、")})で、頂点数は根 2 個 + ${distinct.length} 個 = ${nodes.length}。各文字の処理は償却 O(1) で全体 O(n)`));
  return frames;
}

// ===========================================================================
// レンマ化: 不規則形辞書 + 品詞ごとの接尾辞規則で見出し語へ
// ===========================================================================

export const LEMMA_WORDS: { word: string; pos: string }[] = [
  { word: "running", pos: "動詞" },
  { word: "studies", pos: "動詞" },
  { word: "children", pos: "名詞" },
  { word: "better", pos: "形容詞" },
  { word: "went", pos: "動詞" },
  { word: "boxes", pos: "名詞" },
];

const LEMMA_IRREGULAR: Record<string, string> = { children: "child", better: "good", went: "go" };

function lemmatize(word: string, pos: string): { lemma: string; rule: string } {
  if (LEMMA_IRREGULAR[word]) return { lemma: LEMMA_IRREGULAR[word], rule: `不規則形辞書に「${word} → ${LEMMA_IRREGULAR[word]}」と登録済み(規則では作れない)` };
  if (word.endsWith("ies") && word.length > 3) return { lemma: `${word.slice(0, -3)}y`, rule: `規則「-ies → -y」を適用` };
  if (word.endsWith("ing") && pos === "動詞") {
    let stem = word.slice(0, -3);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      const doubled = stem;
      stem = stem.slice(0, -1);
      return { lemma: stem, rule: `規則「-ing を外す」で「${doubled}」、末尾の重なった子音を 1 つに戻す` };
    }
    return { lemma: stem, rule: `規則「-ing を外す」を適用` };
  }
  if (/(s|x|z|ch|sh)es$/.test(word)) return { lemma: word.slice(0, -2), rule: `規則「s/x/z/ch/sh の後の -es を外す」を適用` };
  if (word.endsWith("s")) return { lemma: word.slice(0, -1), rule: `規則「末尾の -s を外す」を適用` };
  return { lemma: word, rule: `どの規則にも当たらず、そのまま見出し語` };
}

function lemmatizationSteps(): StringMatchFrame[] {
  const words = LEMMA_WORDS.map((w) => w.word);
  const text = words.join(" ");
  const lemmas: string[] = [];
  const frames: StringMatchFrame[] = [
    sf(text, "", `初期状態: ${words.length} 語を品詞つきでレンマ化する。まず不規則形辞書(${Object.keys(LEMMA_IRREGULAR).length} 件)を引き、なければ品詞ごとの接尾辞規則を順に試す。ステミングと違い、結果は必ず実在する見出し語になる`),
  ];
  LEMMA_WORDS.forEach(({ word, pos }, i) => {
    const { lemma, rule } = lemmatize(word, pos);
    lemmas.push(lemma);
    const marks = markTokens(words, [i], "matched");
    frames.push(sf(text, lemmas.join(" "), `「${word}」(${pos}): ${rule} → 見出し語「${lemma}」(${i + 1}/${words.length} 語目)`, marks, markTokens(lemmas, [lemmas.length - 1], "matched")));
  });
  frames.push(sf(text, lemmas.join(" "), `結論: ${words.join(" / ")} → ${lemmas.join(" / ")}。辞書引き ${LEMMA_WORDS.filter((w) => LEMMA_IRREGULAR[w.word]).length} 語・規則適用 ${LEMMA_WORDS.length - LEMMA_WORDS.filter((w) => LEMMA_IRREGULAR[w.word]).length} 語で、検索や集計では活用形の違いを吸収できる`));
  return frames;
}

// ===========================================================================
// ミニマイザ: ウィンドウ内でハッシュ最小の k-mer だけを残すスケッチ
// ===========================================================================

export const MINIMIZER_SEQ = "ACGTACGTTGCAACGTACGT";
export const MINIMIZER_K = 4;
export const MINIMIZER_W = 3;
export const MINIMIZER_SEED = 0x9e3779b9;

/** 正準 k-mer(逆相補との小さい方)を 2 ビット符号化し、固定シードで混ぜたハッシュ(0〜999)。 */
function kmerHash(kmer: string): number {
  const comp: Record<string, string> = { A: "T", C: "G", G: "C", T: "A" };
  const revcomp = [...kmer].reverse().map((c) => comp[c]).join("");
  const canon = kmer < revcomp ? kmer : revcomp;
  const code: Record<string, number> = { A: 0, C: 1, G: 2, T: 3 };
  let v = MINIMIZER_SEED >>> 0;
  for (const c of canon) v = (Math.imul(v ^ code[c], 0x01000193) ^ (v >>> 13)) >>> 0;
  v ^= v >>> 16;
  v = Math.imul(v, 0x85ebca6b) >>> 0;
  v ^= v >>> 13;
  return (v >>> 0) % 1000;
}

function minimizerSteps(): StringMatchFrame[] {
  const seq = MINIMIZER_SEQ;
  const k = MINIMIZER_K;
  const w = MINIMIZER_W;
  const kmers = Array.from({ length: seq.length - k + 1 }, (_, i) => seq.slice(i, i + k));
  const hashes = kmers.map(kmerHash);
  const chosen: { pos: number; kmer: string }[] = [];
  const frames: StringMatchFrame[] = [
    sf(seq, "", `初期状態: 配列 ${seq.length} 塩基から k=${k} の k-mer を ${kmers.length} 個作り、連続 ${w} 個のウィンドウごとにハッシュ最小の k-mer(ミニマイザ)を 1 つ選ぶ。ハッシュは正準 k-mer の固定シード混ぜ(0〜999)`),
  ];
  for (let start = 0; start + w <= kmers.length; start++) {
    let best = start;
    for (let i = start + 1; i < start + w; i++) if (hashes[i] < hashes[best]) best = i;
    const isNew = chosen.length === 0 || chosen[chosen.length - 1].pos !== best;
    if (isNew) chosen.push({ pos: best, kmer: kmers[best] });
    const marks = rangeMarks(start, start + w + k - 1, "matching");
    rangeMarks(best, best + k, "matched", marks);
    const windowText = Array.from({ length: w }, (_, i) => `${kmers[start + i]}:${hashes[start + i]}`).join(" ");
    frames.push(sf(seq, chosen.map((c) => c.kmer).join(","), `ウィンドウ ${start + 1}/${kmers.length - w + 1}(位置 ${start}〜${start + w + k - 2}): ${windowText} → 最小は ${kmers[best]}(ハッシュ ${hashes[best]}、位置 ${best})。${isNew ? "新しいミニマイザとして記録" : "直前と同じミニマイザなので重複記録しない"}`, marks));
  }
  const distinct = new Set(chosen.map((c) => c.kmer)).size;
  frames.push(sf(seq, chosen.map((c) => c.kmer).join(","), `結論: ミニマイザは ${chosen.length} 件(異なる k-mer は ${distinct} 種)で、全 ${kmers.length} 個の k-mer の ${fmt((chosen.length / kmers.length) * 100, 0)}%。似た配列は同じミニマイザを共有しやすいので、この要約だけで類似度や索引を作れる`));
  return frames;
}

// ===========================================================================
// Move-to-Front 変換: リスト内の位置を出力し、使った文字を先頭へ
// ===========================================================================

export const MTF_INPUT = "banana";

function mtfSteps(): StringMatchFrame[] {
  const input = MTF_INPUT;
  const list = [...new Set(input)].sort();
  const out: number[] = [];
  const frames: StringMatchFrame[] = [
    sf(input, `list:${list.join("")}`, `初期状態: 「${input}」を変換する。初期リストは出現文字の辞書順 [${list.join("")}] の ${list.length} 文字版(実物は 256 バイト全て)。各文字についてリスト内の位置を出力し、その文字を先頭へ移す`),
  ];
  for (let i = 0; i < input.length; i++) {
    const idx = list.indexOf(input[i]);
    out.push(idx);
    list.splice(idx, 1);
    list.unshift(input[i]);
    const pattern = `list:${list.join("")} out:${out.join(",")}`;
    frames.push(sf(input, pattern, `${i + 1} 文字目「${input[i]}」は位置 ${idx} → ${idx} を出力して先頭へ。リストは [${list.join("")}]。直前に使った文字ほど小さい数になる`, { [i]: "matched" }, { 5: "matched" }));
  }
  const small = out.filter((v) => v <= 1).length;
  frames.push(sf(input, out.join(","), `結論: 「${input}」→ [${out.join(", ")}]。${out.length} 個中 ${small} 個が 0〜1 の小さい数で、この偏りを後段のエントロピー符号化(bzip2 のハフマン符号など)が利用する。逆変換は同じリスト操作で一意に戻る`));
  return frames;
}

// ===========================================================================
// ROUGE: n-gram 重なりと最長共通部分列(LCS)による P / R / F1
// ===========================================================================

export const ROUGE_CANDIDATE = ["the", "cat", "sat", "on", "mat"];
export const ROUGE_REFERENCE = ["the", "cat", "sat", "on", "the", "mat"];

function rougeSteps(): StringMatchFrame[] {
  const cand = ROUGE_CANDIDATE;
  const ref = ROUGE_REFERENCE;
  const candText = cand.join(" ");
  const refText = ref.join(" ");
  const frames: StringMatchFrame[] = [
    sf(candText, refText, `初期状態: 候補要約 ${cand.length} 語と参照要約 ${ref.length} 語。ROUGE は「参照の内容をどれだけ拾えたか(再現率)」を中心に、適合率と F1 も併せて測る`),
  ];
  const scores: Record<string, { p: number; r: number; f: number }> = {};
  for (const n of [1, 2]) {
    const candGrams = ngrams(cand, n);
    const refCounts = new Map<string, number>();
    for (const g of ngrams(ref, n)) refCounts.set(g, (refCounts.get(g) ?? 0) + 1);
    let overlap = 0;
    const marks: Marks = {};
    candGrams.forEach((g, i) => {
      const left = refCounts.get(g) ?? 0;
      const ok = left > 0;
      if (ok) {
        overlap++;
        refCounts.set(g, left - 1);
      }
      markTokens(cand, Array.from({ length: n }, (_, k) => i + k), ok ? "matched" : "mismatch", marks);
    });
    const p = overlap / candGrams.length;
    const r = overlap / ngrams(ref, n).length;
    const f = (2 * p * r) / (p + r);
    scores[`ROUGE-${n}`] = { p, r, f };
    frames.push(sf(candText, refText, `ROUGE-${n}: 重なる ${n}-gram は ${overlap} 個。適合率 P = ${overlap}/${candGrams.length} = ${fmt(p)}、再現率 R = ${overlap}/${ngrams(ref, n).length} = ${fmt(r)}、F1 = ${fmt(f)}`, marks));
  }
  // LCS(DP)
  const dp: number[][] = Array.from({ length: cand.length + 1 }, () => Array(ref.length + 1).fill(0));
  for (let i = 1; i <= cand.length; i++) {
    for (let j = 1; j <= ref.length; j++) {
      dp[i][j] = cand[i - 1] === ref[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const lcsLen = dp[cand.length][ref.length];
  const lcsWords: string[] = [];
  let i = cand.length;
  let j = ref.length;
  const candIdx: number[] = [];
  while (i > 0 && j > 0) {
    if (cand[i - 1] === ref[j - 1]) {
      lcsWords.unshift(cand[i - 1]);
      candIdx.unshift(i - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  const pL = lcsLen / cand.length;
  const rL = lcsLen / ref.length;
  const fL = (2 * pL * rL) / (pL + rL);
  scores["ROUGE-L"] = { p: pL, r: rL, f: fL };
  frames.push(sf(candText, refText, `ROUGE-L: 語順を保った最長共通部分列(LCS)を DP で求めると「${lcsWords.join(" ")}」の ${lcsLen} 語。P = ${lcsLen}/${cand.length} = ${fmt(pL)}、R = ${lcsLen}/${ref.length} = ${fmt(rL)}、F1 = ${fmt(fL)}`, markTokens(cand, candIdx, "matched")));
  const summary = Object.entries(scores).map(([name, s]) => `${name} F1=${fmt(s.f)}`).join("、");
  frames.push(sf(candText, refText, `結論: ${summary}。候補要約は参照の語をほぼ拾えているが、the の欠落で再現率が下がる。BLEU(適合率中心)と逆に、要約評価では拾い漏らしを重く見る`));
  return frames;
}

// ===========================================================================
// SentencePiece: ▁ で空白を文字化し、ユニグラム言語モデルを間引いて学習、Viterbi 分割
// ===========================================================================

export const SP_CORPUS: { word: string; count: number }[] = [
  { word: "▁low", count: 5 },
  { word: "▁lower", count: 2 },
  { word: "▁newest", count: 6 },
  { word: "▁widest", count: 3 },
];
export const SP_TARGET_VOCAB = 14;
export const SP_TARGET = "▁lowest";

type SpRound = { vocabSize: number; removed: string[]; logLik: number; vocab: string[] };

function spSegment(word: string, vocab: Map<string, number>): { pieces: string[]; score: number } {
  const n = word.length;
  const best: number[] = Array(n + 1).fill(-Infinity);
  const back: number[] = Array(n + 1).fill(-1);
  best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] === -Infinity) continue;
    for (let j = i + 1; j <= n; j++) {
      const piece = word.slice(i, j);
      const logp = vocab.get(piece);
      if (logp === undefined) continue;
      if (best[i] + logp > best[j]) {
        best[j] = best[i] + logp;
        back[j] = i;
      }
    }
  }
  const pieces: string[] = [];
  let pos = n;
  while (pos > 0) {
    const prev = back[pos];
    pieces.unshift(word.slice(prev, pos));
    pos = prev;
  }
  return { pieces, score: best[n] };
}

/**
 * ユニグラム学習の縮小版: 候補サブワード(長さ4以下)全部から始め、
 * Viterbi 分割で数えた使用回数(対数尤度への寄与の近似)が小さいものから間引く。
 * 1 文字のピースは分割不能にならないよう残す。
 */
function spTrain(): { vocab: Map<string, number>; rounds: SpRound[]; seedSize: number } {
  const seedCounts = new Map<string, number>();
  for (const { word, count } of SP_CORPUS) {
    for (let i = 0; i < word.length; i++) {
      for (let len = 1; len <= 4 && i + len <= word.length; len++) {
        const piece = word.slice(i, i + len);
        seedCounts.set(piece, (seedCounts.get(piece) ?? 0) + count);
      }
    }
  }
  const total = [...seedCounts.values()].reduce((s, v) => s + v, 0);
  let vocab = new Map([...seedCounts.entries()].map(([piece, c]) => [piece, Math.log(c / total)]));
  const seedSize = vocab.size;
  const rounds: SpRound[] = [];
  while (vocab.size > SP_TARGET_VOCAB) {
    const usage = new Map<string, number>();
    let logLik = 0;
    for (const { word, count } of SP_CORPUS) {
      const seg = spSegment(word, vocab);
      logLik += count * seg.score;
      for (const piece of seg.pieces) usage.set(piece, (usage.get(piece) ?? 0) + count);
    }
    const removable = [...vocab.keys()]
      .filter((piece) => piece.length > 1)
      .sort((a, b) => (usage.get(a) ?? 0) - (usage.get(b) ?? 0) || (a < b ? -1 : 1));
    const removeCount = Math.min(removable.length, Math.max(1, Math.ceil(vocab.size * 0.25)), vocab.size - SP_TARGET_VOCAB);
    const removed = removable.slice(0, removeCount);
    for (const piece of removed) vocab.delete(piece);
    // 残ったピースの確率を、使用回数から再推定する(ハード EM の 1 ステップ)
    const keptTotal = [...vocab.keys()].reduce((s, piece) => s + (usage.get(piece) ?? 0) + 0.1, 0);
    vocab = new Map([...vocab.keys()].map((piece) => [piece, Math.log(((usage.get(piece) ?? 0) + 0.1) / keptTotal)]));
    rounds.push({ vocabSize: vocab.size, removed, logLik, vocab: [...vocab.keys()].sort() });
  }
  return { vocab, rounds, seedSize };
}

const SP_TRAINED = spTrain();
/** 学習済み語彙(ピースと対数確率)。verify が分割の最適性を総当たりで確かめるために公開する。 */
export const SP_VOCAB: [string, number][] = [...SP_TRAINED.vocab.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));

function sentencePieceSteps(): StringMatchFrame[] {
  const corpusText = SP_CORPUS.map(({ word, count }) => `${word}×${count}`).join(" ");
  const frames: StringMatchFrame[] = [
    sf(corpusText, "", `初期状態: 生テキストの空白を ▁ に置き換えたコーパス ${SP_CORPUS.length} 種(合計 ${SP_CORPUS.reduce((s, w) => s + w.count, 0)} 語)から学習する。単語分割を前提にしないので日本語のような言語でも同じ手順。候補サブワードは長さ 4 以下の部分文字列 ${SP_TRAINED.seedSize} 個から始める`),
  ];
  SP_TRAINED.rounds.forEach((round, i) => {
    frames.push(sf(corpusText, round.vocab.join(" "), `間引き ${i + 1} 回目: 各語を現在の確率で最尤分割し、使用回数(尤度への寄与の近似)が小さい ${round.removed.length} 個(${round.removed.join(" ")})を語彙から除く → 語彙 ${round.vocabSize} 個、コーパス対数尤度は約 ${fmt(round.logLik, 1)}。BPE と逆に大きい候補集合から減らしていく`));
  });
  const vocab = SP_TRAINED.vocab;
  frames.push(sf(SP_TARGET, SP_VOCAB.map(([piece]) => piece).join(" "), `学習完了: 語彙 ${vocab.size} 個(目標 ${SP_TARGET_VOCAB} 個)。未知語「${SP_TARGET}」を、ピース確率の積が最大になる分割で分ける(Viterbi 型の DP)`));
  // Viterbi DP の途中経過
  const word = SP_TARGET;
  const best: number[] = Array(word.length + 1).fill(-Infinity);
  const back: number[] = Array(word.length + 1).fill(-1);
  best[0] = 0;
  for (let i = 0; i < word.length; i++) {
    for (let j = i + 1; j <= word.length; j++) {
      const logp = vocab.get(word.slice(i, j));
      if (logp !== undefined && best[i] + logp > best[j]) {
        best[j] = best[i] + logp;
        back[j] = i;
      }
    }
    if (i + 1 <= word.length && best[i + 1] > -Infinity) {
      frames.push(sf(word, word.slice(0, i + 1), `DP: 先頭 ${i + 1} 文字「${word.slice(0, i + 1)}」までの最良スコアは ${fmt(best[i + 1], 2)}(直前の区切りは位置 ${back[i + 1]})`, rangeMarks(0, i + 1, "matching")));
    }
  }
  const seg = spSegment(word, vocab);
  frames.push(sf(word, seg.pieces.join("|"), `結論: 「${word}」→ [${seg.pieces.join(" | ")}] の ${seg.pieces.length} ピース、対数確率 ${fmt(seg.score, 2)} が全分割の中で最大。ピースを連結すれば ▁ ごと元に戻る(可逆)`, rangeMarks(0, word.length, "matched"), rangeMarks(0, seg.pieces.join("|").length, "matched")));
  return frames;
}

// ===========================================================================
// Two-Way 照合: 臨界分解で右半分→左半分の順に比べ、定数メモリでずらす
// ===========================================================================

export const TWOWAY_TEXT = "ababaab ababaca ababa".replace(/ /g, "");
export const TWOWAY_PATTERN = "ababa";

function maximalSuffix(pattern: string, reversedOrder: boolean): number {
  const key = (s: string): string => (reversedOrder ? [...s].map((c) => String.fromCharCode(255 - c.charCodeAt(0))).join("") : s);
  let best = 0;
  for (let i = 1; i < pattern.length; i++) {
    if (key(pattern.slice(i)) > key(pattern.slice(best))) best = i;
  }
  return best;
}

function twoWaySteps(): StringMatchFrame[] {
  const text = TWOWAY_TEXT;
  const pattern = TWOWAY_PATTERN;
  const m = pattern.length;
  const msNormal = maximalSuffix(pattern, false);
  const msReversed = maximalSuffix(pattern, true);
  const ell = Math.max(msNormal, msReversed);
  let period = m;
  for (let p = 1; p <= m; p++) {
    if (pattern.split("").every((c, i) => i < p || c === pattern[i - p])) {
      period = p;
      break;
    }
  }
  const frames: StringMatchFrame[] = [
    sf(text, pattern, `初期状態: テキスト ${text.length} 文字からパターン「${pattern}」(${m} 文字)を探す。前処理で最大接尾辞を求める(通常の順序では位置 ${msNormal}「${pattern.slice(msNormal)}」、逆順序では位置 ${msReversed}「${pattern.slice(msReversed)}」)。大きい方 ℓ=${ell} が臨界分解点で、左 u=「${pattern.slice(0, ell)}」・右 v=「${pattern.slice(ell)}」、周期 p=${period}`),
  ];
  const occurrences: number[] = [];
  let pos = 0;
  let memory = 0;
  let comparisons = 0;
  while (pos <= text.length - m) {
    let j = Math.max(ell, memory);
    const startJ = j;
    while (j < m && pattern[j] === text[pos + j]) {
      j++;
      comparisons++;
    }
    if (j < m) comparisons++;
    if (j < m) {
      const shift = j - ell + 1;
      const marks = rangeMarks(pos + startJ, pos + j, "matching", { [pos + j]: "mismatch" });
      frames.push(sf(text, pattern, `位置 ${pos}: 右半分 v を左から比べ、pattern[${j}]=「${pattern[j]}」と text[${pos + j}]=「${text[pos + j]}」で不一致。${shift} 文字ずらしてよいことが臨界分解から保証される(メモリは 0 に戻す)`, marks, rangeMarks(startJ, j, "matching", { [j]: "mismatch" }), pos));
      pos += shift;
      memory = 0;
      continue;
    }
    let left = ell - 1;
    while (left >= memory && pattern[left] === text[pos + left]) {
      left--;
      comparisons++;
    }
    if (left >= memory) comparisons++;
    if (left < memory) {
      occurrences.push(pos);
      frames.push(sf(text, pattern, `位置 ${pos}: 右半分 v が一致し、左半分 u も右から左へ全部一致(メモリ ${memory} 文字分は再比較しない)→ 出現を発見。周期 p=${period} だけずらし、一致済みの ${m - period} 文字をメモリに覚える`, rangeMarks(pos, pos + m, "matched"), rangeMarks(0, m, "matched"), pos));
    } else {
      frames.push(sf(text, pattern, `位置 ${pos}: 右半分 v は一致したが、左半分で pattern[${left}]=「${pattern[left]}」と text[${pos + left}]=「${text[pos + left]}」が不一致。周期 p=${period} だけずらし、${m - period} 文字をメモリに覚える`, rangeMarks(pos + ell, pos + m, "matching", { [pos + left]: "mismatch" }), rangeMarks(ell, m, "matching", { [left]: "mismatch" }), pos));
    }
    pos += period;
    memory = m - period;
  }
  frames.push(sf(text, pattern, `結論: 出現位置は [${occurrences.join(", ")}] の ${occurrences.length} 件。文字比較は合計 ${comparisons} 回で、表を持たず定数個の変数(ℓ・p・メモリ)だけで線形時間に照合できた`));
  return frames;
}

export const MORE_MISC_1_STRING_VISUALIZERS: Record<string, () => StringMatchFrame[]> = {
  "bleu-score": bleuSteps,
  "bzip2-compression": bzip2Steps,
  "eertree-palindromic-tree": eertreeSteps,
  lemmatization: lemmatizationSteps,
  "minimizer-sketching": minimizerSteps,
  "move-to-front-transform": mtfSteps,
  "rouge-score": rougeSteps,
  "sentencepiece-tokenization": sentencePieceSteps,
  "two-way-string-matching": twoWaySteps,
};

// ===========================================================================
// hash 型の共通ヘルパー
// ===========================================================================

function hf(description: string, rows: HashRow[], keys: HashKey[], readout: { label: string; value: string }[]): HashFrame {
  return { description, rows, keys, links: [], readout };
}

const hex8 = (v: number): string => (v >>> 0).toString(16).padStart(8, "0");

// ===========================================================================
// HAMT: ハッシュを5ビットずつ使い、ビットマップ+圧縮配列の32分岐木に置く
// ===========================================================================

export const HAMT_ENTRIES: { key: string; value: number }[] = [
  { key: "jade", value: 1 },
  { key: "nut", value: 2 },
  { key: "apple", value: 3 },
  { key: "date", value: 4 },
  { key: "pear", value: 5 },
  { key: "banana", value: 6 },
  { key: "honey", value: 7 },
];
export const HAMT_UPDATE = { key: "jade", value: 99 };

type HamtEntry = { kind: "leaf"; key: string; value: number } | { kind: "node"; node: HamtNode };
type HamtNode = { bitmap: number; entries: HamtEntry[] };

const hamtChunk = (key: string, depth: number): number => (fnv1a(key) >>> (27 - 5 * depth)) & 31;
const popcount = (v: number): number => {
  let c = 0;
  let x = v >>> 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
};

/** 永続更新: 経路上のノードだけ複製して新しい根を返す。複製したノード数も数える。 */
function hamtInsert(node: HamtNode, key: string, value: number, depth: number, copied: { count: number }): HamtNode {
  copied.count++;
  const chunk = hamtChunk(key, depth);
  const bit = 2 ** chunk;
  const idx = popcount(node.bitmap % bit);
  const entries = [...node.entries];
  if (Math.floor(node.bitmap / bit) % 2 === 0) {
    entries.splice(idx, 0, { kind: "leaf", key, value });
    return { bitmap: node.bitmap + bit, entries };
  }
  const existing = entries[idx];
  if (existing.kind === "leaf" && existing.key === key) {
    entries[idx] = { kind: "leaf", key, value };
    return { bitmap: node.bitmap, entries };
  }
  if (existing.kind === "node") {
    entries[idx] = { kind: "node", node: hamtInsert(existing.node, key, value, depth + 1, copied) };
    return { bitmap: node.bitmap, entries };
  }
  // 別のキーが同じチャンク: 子ノードを作って両方を深い階層へ
  let child: HamtNode = { bitmap: 0, entries: [] };
  child = hamtInsert(child, existing.key, existing.value, depth + 1, copied);
  child = hamtInsert(child, key, value, depth + 1, copied);
  entries[idx] = { kind: "node", node: child };
  return { bitmap: node.bitmap, entries };
}

function hamtLookup(node: HamtNode, key: string, depth = 0): number | undefined {
  const chunk = hamtChunk(key, depth);
  const bit = 2 ** chunk;
  if (Math.floor(node.bitmap / bit) % 2 === 0) return undefined;
  const entry = node.entries[popcount(node.bitmap % bit)];
  if (entry.kind === "leaf") return entry.key === key ? entry.value : undefined;
  return hamtLookup(entry.node, key, depth + 1);
}

function hamtRows(root: HamtNode, activeKey?: string): HashRow[] {
  const rows: HashRow[] = [];
  const visit = (node: HamtNode, path: string, depth: number): void => {
    const chunks: number[] = [];
    for (let c = 0; c < 32; c++) if (Math.floor(node.bitmap / 2 ** c) % 2 === 1) chunks.push(c);
    rows.push({
      id: `hamt-${path}`,
      label: `${path === "root" ? "根" : `子 ${path}`} bitmap=${hex8(node.bitmap)} popcount=${popcount(node.bitmap)}`,
      slots: node.entries.map((entry, i) => {
        const chunk = chunks[i];
        if (entry.kind === "leaf") {
          return { value: `${entry.key}=${entry.value}`, state: (entry.key === activeKey ? "settled" : "idle") as StateColorKey, note: `chunk ${chunk}` };
        }
        return { value: "→子", state: "pivot" as StateColorKey, note: `chunk ${chunk}` };
      }),
    });
    node.entries.forEach((entry, i) => {
      if (entry.kind === "node") visit(entry.node, path === "root" ? String(chunks[i]) : `${path}/${chunks[i]}`, depth + 1);
    });
  };
  visit(root, "root", 0);
  return rows;
}

type HamtRowTemplate = { id: string; path: string; chunks: number[] };

/** 最終形の行構成(id と各行の chunk 列)。全フレームでこの形状に揃える。 */
function hamtTemplate(root: HamtNode): HamtRowTemplate[] {
  const template: HamtRowTemplate[] = [];
  const visit = (node: HamtNode, path: string): void => {
    const chunks: number[] = [];
    for (let c = 0; c < 32; c++) if (Math.floor(node.bitmap / 2 ** c) % 2 === 1) chunks.push(c);
    template.push({ id: `hamt-${path}`, path, chunks });
    node.entries.forEach((entry, i) => {
      if (entry.kind === "node") visit(entry.node, path === "root" ? String(chunks[i]) : `${path}/${chunks[i]}`);
    });
  };
  visit(root, "root");
  return template;
}

/**
 * 現在の木を最終形の行・スロット数に合わせて描く。
 * まだ無い行・未使用の chunk は空きマス(value: null)で置き、
 * 既存のエントリは最終形での位置(chunk 順)に固定するので途中でレイアウトが変わらない。
 */
function hamtRowsFixed(root: HamtNode, template: HamtRowTemplate[], activeKey?: string): HashRow[] {
  const current = new Map<string, { node: HamtNode; byChunk: Map<number, HamtEntry> }>();
  const visit = (node: HamtNode, path: string): void => {
    const chunks: number[] = [];
    for (let c = 0; c < 32; c++) if (Math.floor(node.bitmap / 2 ** c) % 2 === 1) chunks.push(c);
    current.set(`hamt-${path}`, { node, byChunk: new Map(node.entries.map((entry, i) => [chunks[i], entry])) });
    node.entries.forEach((entry, i) => {
      if (entry.kind === "node") visit(entry.node, path === "root" ? String(chunks[i]) : `${path}/${chunks[i]}`);
    });
  };
  visit(root, "root");
  return template.map(({ id, path, chunks }) => {
    const cur = current.get(id);
    return {
      id,
      label: `${path === "root" ? "根" : `子 ${path}`} bitmap=${hex8(cur?.node.bitmap ?? 0)} popcount=${popcount(cur?.node.bitmap ?? 0)}`,
      slots: chunks.map((chunk) => {
        const entry = cur?.byChunk.get(chunk);
        if (!entry) return { value: null, state: "idle" as StateColorKey, note: `chunk ${chunk}` };
        if (entry.kind === "leaf") {
          return { value: `${entry.key}=${entry.value}`, state: (entry.key === activeKey ? "settled" : "idle") as StateColorKey, note: `chunk ${chunk}` };
        }
        return { value: "→子", state: "pivot" as StateColorKey, note: `chunk ${chunk}` };
      }),
    };
  });
}

function hamtSteps(): HashFrame[] {
  const allKeys = HAMT_ENTRIES.map((e) => e.key);
  // 行形状を全フレームで一定にするため、全挿入+更新後の最終形を先に求めてテンプレートにする
  let finalRoot: HamtNode = { bitmap: 0, entries: [] };
  for (const { key, value } of HAMT_ENTRIES) finalRoot = hamtInsert(finalRoot, key, value, 0, { count: 0 });
  finalRoot = hamtInsert(finalRoot, HAMT_UPDATE.key, HAMT_UPDATE.value, 0, { count: 0 });
  const template = hamtTemplate(finalRoot);
  const rows = (node: HamtNode, activeKey?: string): HashRow[] => hamtRowsFixed(node, template, activeKey);
  const keys = (active?: string, states: Partial<Record<string, StateColorKey>> = {}): HashKey[] =>
    allKeys.map((key) => ({
      id: key,
      key,
      state: states[key] ?? (key === active ? "pivot" : "idle"),
      note: `h=${hex8(fnv1a(key))} chunk ${hamtChunk(key, 0)},${hamtChunk(key, 1)},${hamtChunk(key, 2)}`,
    }));
  let root: HamtNode = { bitmap: 0, entries: [] };
  const frames: HashFrame[] = [
    hf(`初期状態: 空の HAMT。キーの 32 ビットハッシュ(FNV-1a)を先頭から 5 ビットずつ切り、0〜31 の枝番号にする。各ノードは使われている枝だけをビットマップ+圧縮配列で持つ`, rows(root), keys(), [
      { label: "分岐", value: "32(5 ビット)" },
      { label: "入れるキー", value: `${HAMT_ENTRIES.length} 個` },
    ]),
  ];
  for (const { key, value } of HAMT_ENTRIES) {
    const before = root;
    const copied = { count: 0 };
    root = hamtInsert(root, key, value, 0, copied);
    const chunk = hamtChunk(key, 0);
    const collided = hamtRows(before).length < hamtRows(root).length;
    frames.push(hf(`「${key}=${value}」を挿入: ハッシュ ${hex8(fnv1a(key))} の先頭 5 ビットは ${chunk}。${collided ? `枝 ${chunk} には別のキーがいたので子ノードを作り、次の 5 ビット(${hamtChunk(key, 1)} など)で振り分けた` : `枝 ${chunk} に葉を置いた`}。根の bitmap は ${hex8(root.bitmap)}(popcount ${popcount(root.bitmap)} = 圧縮配列の長さ)`, rows(root, key), keys(key), [
      { label: "chunk 列", value: `${hamtChunk(key, 0)}, ${hamtChunk(key, 1)}, ${hamtChunk(key, 2)}` },
      { label: "複製したノード", value: `${copied.count} 個` },
    ]));
  }
  const found = hamtLookup(root, "pear");
  frames.push(hf(`検索「pear」: chunk ${hamtChunk("pear", 0)} → 子ノードで chunk ${hamtChunk("pear", 1)} とたどり、値 ${found} を発見。深さは最大でも ceil(32/5)=7 段`, rows(root, "pear"), keys("pear", { pear: "settled" }), [
    { label: "結果", value: `pear = ${found}` },
  ]));
  const oldRoot = root;
  const copied = { count: 0 };
  root = hamtInsert(root, HAMT_UPDATE.key, HAMT_UPDATE.value, 0, copied);
  frames.push(hf(`更新「${HAMT_UPDATE.key}」を ${HAMT_UPDATE.value} に: 経路上の ${copied.count} ノードだけ複製し、他の部分木は旧版と共有する。旧版の根から引くと jade=${hamtLookup(oldRoot, "jade")} のまま、新版では jade=${hamtLookup(root, "jade")}(永続性)`, rows(root, HAMT_UPDATE.key), keys(HAMT_UPDATE.key, { [HAMT_UPDATE.key]: "settled" }), [
    { label: "複製したノード", value: `${copied.count} 個` },
    { label: "旧版 jade", value: String(hamtLookup(oldRoot, "jade")) },
    { label: "新版 jade", value: String(hamtLookup(root, "jade")) },
  ]));
  frames.push(hf(`結論: ${HAMT_ENTRIES.length} キーを深さ 2 段までの木に収め、更新は経路の ${copied.count} ノード複製だけで済んだ。32 分岐なので要素数が増えても深さはゆっくりしか伸びず、旧版もそのまま使える`, rows(root), keys(undefined, Object.fromEntries(allKeys.map((k) => [k, "settled" as StateColorKey]))), [
    { label: "キー数", value: String(HAMT_ENTRIES.length) },
    { label: "根の popcount", value: String(popcount(root.bitmap)) },
  ]));
  return frames;
}

// ===========================================================================
// 線形探査: 衝突したら次のマスへ。削除は墓石(tombstone)を残す
// ===========================================================================

export const LP_SIZE = 11;
export const LP_KEYS = [22, 33, 12, 23, 5, 16];
export const LP_SEARCH = 23;
export const LP_DELETE = 33;
export const LP_MISS = 44;

function linearProbingSteps(): HashFrame[] {
  const size = LP_SIZE;
  const table: (number | "×" | null)[] = Array(size).fill(null);
  const ops = [...LP_KEYS.map((k) => `${k} 挿入`), `${LP_SEARCH} 検索`, `${LP_DELETE} 削除`, `${LP_SEARCH} 再検索`, `${LP_MISS} 検索`];
  const row = (marks: Partial<Record<number, StateColorKey>> = {}, notes: Partial<Record<number, string>> = {}): HashRow[] => [
    {
      id: "table",
      label: `表(サイズ ${size}、h(k) = k mod ${size})`,
      slots: table.map((v, i) => ({ value: v, state: marks[i] ?? (v === null ? "idle" : v === "×" ? "swapping" : "settled"), note: notes[i] ?? (v === "×" ? "墓石" : undefined) })),
    },
  ];
  const keys = (active: number): HashKey[] => ops.map((op, i) => ({ id: `op${i}`, key: op, state: i === active ? "pivot" : i < active ? "settled" : "idle" }));
  const frames: HashFrame[] = [
    hf(`初期状態: サイズ ${size} の空の表。h(k) = k mod ${size} のマスが埋まっていたら、空きが見つかるまで 1 つずつ右へ探る(線形探査)`, row(), keys(-1), [
      { label: "サイズ", value: String(size) },
      { label: "挿入するキー", value: LP_KEYS.join(", ") },
    ]),
  ];
  let opIndex = 0;
  for (const key of LP_KEYS) {
    const home = key % size;
    let idx = home;
    const probes: number[] = [];
    while (table[idx] !== null) {
      probes.push(idx);
      idx = (idx + 1) % size;
    }
    table[idx] = key;
    const marks: Partial<Record<number, StateColorKey>> = { [idx]: "settled" };
    for (const p of probes) marks[p] = "comparing";
    frames.push(hf(`「${key}」を挿入: h(${key}) = ${home}${probes.length ? ` だが ${probes.map((p) => `マス ${p}(${table[p]})`).join("、")} が埋まっているので右へ探り` : ""} マス ${idx} に置く(探査 ${probes.length + 1} 回)`, row(marks, { [home]: "本来の位置" }), keys(opIndex), [
      { label: "h(k)", value: String(home) },
      { label: "置いたマス", value: String(idx) },
      { label: "探査回数", value: String(probes.length + 1) },
    ]));
    opIndex++;
  }
  const search = (key: number, label: string): void => {
    const home = key % size;
    let idx = home;
    const path: number[] = [];
    while (table[idx] !== null && table[idx] !== key) {
      path.push(idx);
      idx = (idx + 1) % size;
    }
    const found = table[idx] === key;
    const marks: Partial<Record<number, StateColorKey>> = {};
    for (const p of path) marks[p] = "comparing";
    marks[idx] = found ? "settled" : "swapping";
    frames.push(hf(`${label}「${key}」: h(${key}) = ${home} から ${[...path, idx].join(" → ")} と探り、${found ? `マス ${idx} で発見` : `空きマス ${idx} に当たったので「なし」と確定`}(探査 ${path.length + 1} 回)`, row(marks), keys(opIndex), [
      { label: "探査したマス", value: [...path, idx].join(", ") },
      { label: "結果", value: found ? `発見(マス ${idx})` : "なし" },
    ]));
    opIndex++;
  };
  search(LP_SEARCH, "検索");
  const delIdx = table.indexOf(LP_DELETE);
  table[delIdx] = "×";
  frames.push(hf(`「${LP_DELETE}」を削除: マス ${delIdx} を空きに戻すと、その先に置かれたキーの探査が途中で止まってしまう。代わりに墓石 × を残し、探査は通過できるようにする`, row({ [delIdx]: "swapping" }), keys(opIndex), [
    { label: "墓石のマス", value: String(delIdx) },
  ]));
  opIndex++;
  search(LP_SEARCH, "再検索(墓石を通過して)");
  search(LP_MISS, "検索");
  const used = table.filter((v) => v !== null && v !== "×").length;
  frames.push(hf(`結論: ${used} キーがマス ${table.map((v, i) => (typeof v === "number" ? i : -1)).filter((i) => i >= 0).join(", ")} に入り、負荷率は ${used}/${size} = ${fmt(used / size, 2)}。衝突が塊(クラスタ)を作ると探査が長くなるのが線形探査の弱点で、墓石が増えたら再ハッシュが必要`, row(), keys(ops.length), [
    { label: "負荷率", value: `${used}/${size}` },
    { label: "墓石", value: "1 個" },
  ]));
  return frames;
}

// ===========================================================================
// SHA-256: パディング → メッセージスケジュール → 64 ラウンドの圧縮
// ===========================================================================

export const SHA256_MESSAGE = "abc";

const SHA_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const SHA_H0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

function sha256Steps(): HashFrame[] {
  const msg = SHA256_MESSAGE;
  const bytes = [...msg].map((c) => c.charCodeAt(0));
  const bitLen = bytes.length * 8;
  const padded = [...bytes, 0x80];
  while (padded.length % 64 !== 56) padded.push(0);
  for (let i = 7; i >= 0; i--) padded.push(Math.floor(bitLen / 2 ** (8 * i)) % 256);
  const words: number[] = [];
  for (let i = 0; i < 16; i++) {
    words.push(((padded[4 * i] << 24) | (padded[4 * i + 1] << 16) | (padded[4 * i + 2] << 8) | padded[4 * i + 3]) >>> 0);
  }
  const rotr = (x: number, n: number): number => ((x >>> n) | (x << (32 - n))) >>> 0;
  const w = [...words];
  for (let t = 16; t < 64; t++) {
    const s0 = (rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3)) >>> 0;
    const s1 = (rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10)) >>> 0;
    w.push((w[t - 16] + s0 + w[t - 7] + s1) >>> 0);
  }
  const stateRow = (state: number[], label: string): HashRow => ({
    id: "state",
    label,
    slots: state.map((v, i) => ({ value: hex8(v), state: "idle" as StateColorKey, note: "abcdefgh"[i] })),
  });
  const wRow = (from: number): HashRow => ({
    id: "w",
    label: `メッセージスケジュール W[${from}..${from + 7}]`,
    slots: w.slice(from, from + 8).map((v, i) => ({ value: hex8(v), state: "pivot" as StateColorKey, note: `W${from + i}` })),
  });
  const keys: HashKey[] = [{ id: "msg", key: `"${msg}"`, state: "pivot", note: `${bytes.length} バイト = ${bitLen} ビット` }];
  const frames: HashFrame[] = [
    hf(`初期状態: 「${msg}」(${bitLen} ビット)の SHA-256 を計算する。初期ハッシュ値 H は素数の平方根の小数部から作られた 8 個の 32 ビット定数`, [stateRow(SHA_H0, "初期値 H(作業変数 a〜h)"), wRow(0)], keys, [
      { label: "入力", value: `"${msg}"` },
      { label: "出力", value: "256 ビット" },
    ]),
    hf(`パディング: 末尾に 1 ビット(0x80)を付け、長さが 512 ビットの倍数になるよう 0 で埋め、最後の 64 ビットに元の長さ ${bitLen} を書く → 1 ブロック(64 バイト)。先頭ワード W0 = ${hex8(words[0])} は「abc\\x80」そのもの`, [stateRow(SHA_H0, "初期値 H(作業変数 a〜h)"), wRow(0)], keys, [
      { label: "ブロック数", value: "1(512 ビット)" },
      { label: "W0", value: hex8(words[0]) },
      { label: "W15(長さ)", value: hex8(words[15]) },
    ]),
    hf(`メッセージスケジュール: W[16..63] を W[t] = W[t-16] + σ0(W[t-15]) + W[t-7] + σ1(W[t-2]) で拡張する。例えば W16 = ${hex8(w[16])}。16 ワードのブロックが 64 ラウンド分の材料に膨らむ`, [stateRow(SHA_H0, "初期値 H(作業変数 a〜h)"), wRow(16)], keys, [
      { label: "W16", value: hex8(w[16]) },
      { label: "W63", value: hex8(w[63]) },
    ]),
  ];
  let [a, b, c, d, e, f, g, h] = SHA_H0;
  for (let group = 0; group < 8; group++) {
    for (let t = group * 8; t < group * 8 + 8; t++) {
      const s1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (h + s1 + ch + SHA_K[t] + w[t]) >>> 0;
      const s0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0; d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    const state = [a, b, c, d, e, f, g, h];
    frames.push(hf(`圧縮ラウンド ${group * 8}〜${group * 8 + 7}: 各ラウンドで Σ・Ch・Maj のビット演算と定数 K[t]・W[t] を混ぜ、作業変数をずらす。${group * 8 + 8} ラウンド後の a = ${hex8(a)}、e = ${hex8(e)}`, [stateRow(state, `作業変数 a〜h(${group * 8 + 8} ラウンド後)`), wRow(group * 8)], keys, [
      { label: "ラウンド", value: `${group * 8 + 8} / 64` },
      { label: "a", value: hex8(a) },
      { label: "e", value: hex8(e) },
    ]));
  }
  const digestWords = [a, b, c, d, e, f, g, h].map((v, i) => (v + SHA_H0[i]) >>> 0);
  const digest = digestWords.map(hex8).join("");
  frames.push(hf(`結論: 64 ラウンド後の作業変数に初期値 H を足し戻すと、SHA-256("${msg}") = ${digest}。入力が 1 ビット変わるだけで出力全体が変わる(雪崩効果)ため、改ざん検知や指紋に使える`, [stateRow(digestWords, "ダイジェスト(8 ワード × 32 ビット)"), wRow(56)], [{ ...keys[0], state: "settled" }], [
    { label: "SHA-256", value: digest },
  ]));
  return frames;
}

// ===========================================================================
// 静的完全ハッシュ(FKS): 2 段構成で最悪でも 2 回のアクセスで引ける
// ===========================================================================

export const FKS_KEYS = [10, 22, 37, 40, 52, 60, 75, 88];
export const FKS_P = 101;
export const FKS_M = 8;
export const FKS_LOOKUP = 60;
export const FKS_MISS = 41;

type FksTable = {
  a: number;
  b: number;
  tries: number;
  buckets: number[][];
  level2: { a: number; b: number; size: number; slots: (number | null)[] }[];
};

function fksBuild(): FksTable {
  const hash = (a: number, b: number, k: number, m: number): number => ((a * k + b) % FKS_P) % m;
  let a = 1;
  let b = 0;
  let tries = 0;
  let buckets: number[][] = [];
  outer: for (a = 1; a < FKS_P; a++) {
    for (b = 0; b < FKS_P; b++) {
      tries++;
      buckets = Array.from({ length: FKS_M }, () => []);
      for (const k of FKS_KEYS) buckets[hash(a, b, k, FKS_M)].push(k);
      const sumSq = buckets.reduce((s, bucket) => s + bucket.length * bucket.length, 0);
      if (sumSq <= 2 * FKS_KEYS.length) break outer;
    }
  }
  const level2 = buckets.map((bucket) => {
    const size = Math.max(1, bucket.length * bucket.length);
    for (let a2 = 1; a2 < FKS_P; a2++) {
      for (let b2 = 0; b2 < FKS_P; b2++) {
        const slots: (number | null)[] = Array(size).fill(null);
        let ok = true;
        for (const k of bucket) {
          const idx = hash(a2, b2, k, size);
          if (slots[idx] !== null) {
            ok = false;
            break;
          }
          slots[idx] = k;
        }
        if (ok) return { a: a2, b: b2, size, slots };
      }
    }
    return { a: 1, b: 0, size, slots: Array(size).fill(null) };
  });
  return { a, b, tries, buckets, level2 };
}

function fksSteps(): HashFrame[] {
  const table = fksBuild();
  const hash = (a: number, b: number, k: number, m: number): number => ((a * k + b) % FKS_P) % m;
  const sumSq = table.buckets.reduce((s, bucket) => s + bucket.length * bucket.length, 0);
  const level1Row = (marks: Partial<Record<number, StateColorKey>> = {}): HashRow => ({
    id: "level1",
    label: `第1段(${FKS_M} バケット、h(k) = ((${table.a}k+${table.b}) mod ${FKS_P}) mod ${FKS_M})`,
    slots: table.buckets.map((bucket, i) => ({
      value: bucket.length ? bucket.join(",") : null,
      state: marks[i] ?? (bucket.length ? "idle" : "idle"),
      note: `n=${bucket.length}`,
    })),
  });
  // 行形状を全フレームで一定にするため、未構築(built=false)でも全行を空きマスで出す
  const level2Rows = (marks: Partial<Record<string, StateColorKey>> = {}, built = true): HashRow[] =>
    table.level2.map((l2, i) => ({
      id: `level2-${i}`,
      label: built
        ? `第2段 バケット${i}(サイズ ${l2.size}${table.buckets[i].length > 1 ? ` = ${table.buckets[i].length}²` : ""}、a=${l2.a}, b=${l2.b})`
        : `第2段 バケット${i}(サイズ ${l2.size}、未構築)`,
      slots: l2.slots.map((v, j) =>
        built
          ? { value: v, state: marks[`${i}:${j}`] ?? (v === null ? "idle" : "settled") }
          : { value: null, state: "idle" as StateColorKey },
      ),
    }));
  const keys = (active?: number): HashKey[] =>
    FKS_KEYS.map((k) => ({
      id: String(k),
      key: String(k),
      state: k === active ? "pivot" : "idle",
      note: `バケット ${hash(table.a, table.b, k, FKS_M)}`,
    }));
  const frames: HashFrame[] = [
    hf(`初期状態: キー集合 {${FKS_KEYS.join(", ")}} は固定(静的)。衝突が一切起きない完全ハッシュを、2 段構成で作る。第1段は ${FKS_M} バケットへ振り分け、第2段はバケットごとに衝突しない関数を選ぶ`, [level1Row(), ...level2Rows({}, false)], keys(), [
      { label: "キー数 n", value: String(FKS_KEYS.length) },
      { label: "素数 p", value: String(FKS_P) },
    ]),
    hf(`第1段の関数選び: h(k) = ((a·k+b) mod ${FKS_P}) mod ${FKS_M} の (a, b) を順に試し、${table.tries} 通り目 (a=${table.a}, b=${table.b}) で Σn_i² = ${sumSq} ≦ 2n = ${2 * FKS_KEYS.length} を満たした。第2段の総サイズが O(n) に収まる保証になる`, [level1Row(), ...level2Rows({}, false)], keys(), [
      { label: "a, b", value: `${table.a}, ${table.b}` },
      { label: "Σn_i²", value: String(sumSq) },
      { label: "バケット sizes", value: table.buckets.map((bucket) => bucket.length).join(",") },
    ]),
  ];
  table.buckets.forEach((bucket, i) => {
    if (bucket.length < 2) return;
    const l2 = table.level2[i];
    frames.push(hf(`第2段 バケット ${i}: キー {${bucket.join(", ")}} に対してサイズ ${l2.size} = ${bucket.length}² の表を用意し、衝突しない (a=${l2.a}, b=${l2.b}) を探した。サイズを二乗にするので、衝突しない関数が見つかる確率が高い`, [level1Row({ [i]: "pivot" }), ...level2Rows()], keys(), [
      { label: `バケット ${i}`, value: bucket.join(", ") },
      { label: "第2段サイズ", value: String(l2.size) },
    ]));
  });
  const lookupBucket = hash(table.a, table.b, FKS_LOOKUP, FKS_M);
  const lookupSlot = hash(table.level2[lookupBucket].a, table.level2[lookupBucket].b, FKS_LOOKUP, table.level2[lookupBucket].size);
  frames.push(hf(`検索「${FKS_LOOKUP}」: 第1段でバケット ${lookupBucket}、第2段でマス ${lookupSlot} を見ると ${table.level2[lookupBucket].slots[lookupSlot]} が入っている。アクセスは常に 2 回だけ(最悪でも定数時間)`, [level1Row({ [lookupBucket]: "pivot" }), ...level2Rows({ [`${lookupBucket}:${lookupSlot}`]: "settled" })], keys(FKS_LOOKUP), [
    { label: "バケット", value: String(lookupBucket) },
    { label: "マス", value: String(lookupSlot) },
    { label: "アクセス回数", value: "2" },
  ]));
  const missBucket = hash(table.a, table.b, FKS_MISS, FKS_M);
  const missSlot = hash(table.level2[missBucket].a, table.level2[missBucket].b, FKS_MISS, table.level2[missBucket].size);
  const missValue = table.level2[missBucket].slots[missSlot];
  frames.push(hf(`検索「${FKS_MISS}」(集合にない): バケット ${missBucket} のマス ${missSlot} には ${missValue === null ? "何も入っていない" : `${missValue} が入っていて一致しない`}ので「なし」。衝突がない分、空きマスが多くなるのが代償`, [level1Row({ [missBucket]: "comparing" }), ...level2Rows({ [`${missBucket}:${missSlot}`]: "swapping" })], keys(), [
    { label: "結果", value: "なし" },
    { label: "アクセス回数", value: "2" },
  ]));
  const totalSlots = table.level2.reduce((s, l2) => s + l2.size, 0);
  frames.push(hf(`結論: 第2段の総マス数は ${totalSlots}(キー ${FKS_KEYS.length} 個に対して約 ${fmt(totalSlots / FKS_KEYS.length, 1)} 倍)で、検索は最悪でも 2 回のアクセス。キー集合が変わらない辞書やキーワード表に向く`, [level1Row(), ...level2Rows()], FKS_KEYS.map((k) => ({ id: String(k), key: String(k), state: "settled" as StateColorKey, note: `バケット ${hash(table.a, table.b, k, FKS_M)}` })), [
    { label: "総マス数", value: String(totalSlots) },
    { label: "最悪アクセス", value: "2 回" },
  ]));
  return frames;
}

// ===========================================================================
// 置換表: αβ 探索で調べた局面をハッシュ表に覚え、同じ局面を再探索しない
// ===========================================================================

export const TT_BOARD = "XO.X..O..";
export const TT_SIZE = 16;

type TtEntry = { board: string; depth: number; value: number; flag: "exact" | "lower" | "upper" };

function ttWinner(board: string): string | null {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (const [x, y, z] of lines) {
    if (board[x] !== "." && board[x] === board[y] && board[y] === board[z]) return board[x];
  }
  return board.includes(".") ? null : "draw";
}

function transpositionTableSteps(): HashFrame[] {
  const root = TT_BOARD;
  const empties = [...root].filter((c) => c === ".").length;
  const table: (TtEntry | null)[] = Array(TT_SIZE).fill(null);
  const rootMoves = [...root].map((c, i) => (c === "." ? i : -1)).filter((i) => i >= 0);
  const moveValues = new Map<number, number>();
  let visits = 0;
  let hits = 0;
  let stores = 0;
  const frames: HashFrame[] = [];
  const row = (marks: Partial<Record<number, StateColorKey>> = {}): HashRow[] => [
    {
      id: "tt",
      label: `置換表(${TT_SIZE} マス、局面コード mod ${TT_SIZE})`,
      slots: table.map((entry, i) => ({
        value: entry ? `${entry.value > 0 ? "+" : ""}${entry.value}${entry.flag === "exact" ? "" : entry.flag === "lower" ? "↑" : "↓"}` : null,
        state: marks[i] ?? (entry ? "settled" : "idle"),
        note: entry ? `深さ${entry.depth}` : undefined,
      })),
    },
  ];
  const keys = (): HashKey[] =>
    rootMoves.map((move) => ({
      id: `move${move}`,
      key: `X→マス${move}`,
      state: moveValues.has(move) ? "settled" : "idle",
      note: moveValues.has(move) ? `評価 ${moveValues.get(move)}` : "未評価",
    }));
  const boardText = (board: string): string => [0, 1, 2].map((r) => board.slice(r * 3, r * 3 + 3)).join("/");
  frames.push(hf(`初期状態: 三目並べの局面 ${boardText(root)}(X の手番、空き ${empties} マス)を αβ 探索する。調べた局面は置換表(${TT_SIZE} マス)に「深さ・評価値・種別(確定/下限↑/上限↓)」で覚え、別の手順で同じ局面に来たら再探索しない`, row(), keys(), [
    { label: "局面", value: boardText(root) },
    { label: "空きマス", value: String(empties) },
  ]));
  const code = (board: string): number => [...board].reduce((s, c) => s * 3 + (c === "X" ? 1 : c === "O" ? 2 : 0), 0);
  const search = (board: string, turn: "X" | "O", alpha: number, beta: number, depth: number): number => {
    visits++;
    const winner = ttWinner(board);
    if (winner) return winner === "X" ? 1 : winner === "O" ? -1 : 0;
    const idx = code(board) % TT_SIZE;
    const entry = table[idx];
    if (entry && entry.board === board && entry.depth >= depth) {
      if (entry.flag === "exact" || (entry.flag === "lower" && entry.value >= beta) || (entry.flag === "upper" && entry.value <= alpha)) {
        hits++;
        frames.push(hf(`置換表ヒット: 局面 ${boardText(board)}(${turn} の手番)は深さ ${entry.depth} で探索済み、評価 ${entry.value}(${entry.flag === "exact" ? "確定値" : entry.flag === "lower" ? "下限" : "上限"})をそのまま使う。再探索を丸ごと省けた`, row({ [idx]: "comparing" }), keys(), [
          { label: "局面", value: boardText(board) },
          { label: "ヒット累計", value: String(hits) },
        ]));
        return entry.value;
      }
    }
    const alphaOrig = alpha;
    let value = turn === "X" ? -Infinity : Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== ".") continue;
      const next = `${board.slice(0, i)}${turn}${board.slice(i + 1)}`;
      const child = search(next, turn === "X" ? "O" : "X", alpha, beta, depth - 1);
      if (turn === "X") {
        value = Math.max(value, child);
        alpha = Math.max(alpha, value);
      } else {
        value = Math.min(value, child);
        beta = Math.min(beta, value);
      }
      if (alpha >= beta) break;
    }
    const flag: TtEntry["flag"] = value <= alphaOrig ? "upper" : value >= beta ? "lower" : "exact";
    table[idx] = { board, depth, value, flag };
    stores++;
    frames.push(hf(`局面 ${boardText(board)}(${turn} の手番、残り深さ ${depth})の評価は ${value}(${flag === "exact" ? "確定値" : flag === "lower" ? "β カットによる下限" : "上限"})→ 置換表マス ${idx} に保存(保存 ${stores} 件目)`, row({ [idx]: "settled" }), keys(), [
      { label: "局面", value: boardText(board) },
      { label: "評価値", value: String(value) },
      { label: "α, β", value: `${alphaOrig}, ${beta}` },
    ]));
    return value;
  };
  for (const move of rootMoves) {
    const next = `${root.slice(0, move)}X${root.slice(move + 1)}`;
    // 根の候補手は全て正確な評価値が欲しいので、窓を狭めずに探索する(置換表は共有)
    const value = search(next, "O", -Infinity, Infinity, empties - 1);
    moveValues.set(move, value);
  }
  const best = Math.max(...moveValues.values());
  const bestMoves = rootMoves.filter((move) => moveValues.get(move) === best);
  // 比較用: 置換表も αβ もなしの素朴なミニマックスの訪問数
  let plainVisits = 0;
  const plain = (board: string, turn: "X" | "O"): number => {
    plainVisits++;
    const winner = ttWinner(board);
    if (winner) return winner === "X" ? 1 : winner === "O" ? -1 : 0;
    const values: number[] = [];
    for (let i = 0; i < 9; i++) {
      if (board[i] === ".") values.push(plain(`${board.slice(0, i)}${turn}${board.slice(i + 1)}`, turn === "X" ? "O" : "X"));
    }
    return turn === "X" ? Math.max(...values) : Math.min(...values);
  };
  plain(root, "X");
  frames.push(hf(`結論: X の最善手はマス ${bestMoves.join(", ")} で評価 ${best}(${best > 0 ? "X の勝ち" : best < 0 ? "O の勝ち" : "引き分け"})。訪問局面は ${visits} 件(素朴なミニマックスの ${plainVisits} 件に対して)、置換表ヒット ${hits} 回・保存 ${stores} 件。手順が違っても同じ局面になる「置換」を覚えるのが効く`, row(), keys(), [
    { label: "最善手", value: `マス ${bestMoves.join(", ")}` },
    { label: "評価値", value: String(best) },
    { label: "訪問局面", value: `${visits} / 素朴 ${plainVisits}` },
    { label: "ヒット", value: `${hits} 回` },
  ]));
  return frames;
}

// ===========================================================================
// ゾブリストハッシュ: 駒×マスの乱数を XOR し、着手で差分更新する
// ===========================================================================

export const ZOBRIST_SEED = 0x12345678;
export const ZOBRIST_PIECES = ["K", "Q", "k", "p"];
/** 4×4 盤面(左上が a4)。大文字が白、小文字が黒。 */
export const ZOBRIST_START: (string | null)[] = [
  null, null, null, "k",
  null, null, "p", null,
  null, null, null, null,
  "K", "Q", null, null,
];

function splitmix32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
}

function zobristSteps(): HashFrame[] {
  const rng = splitmix32(ZOBRIST_SEED);
  const table = new Map<string, number>();
  for (const piece of ZOBRIST_PIECES) {
    for (let square = 0; square < 16; square++) table.set(`${piece}@${square}`, rng());
  }
  const sideKey = rng();
  const coord = (square: number): string => `${"abcd"[square % 4]}${4 - Math.floor(square / 4)}`;
  const boardRows = (board: (string | null)[], marks: Partial<Record<number, StateColorKey>> = {}): HashRow[] =>
    [0, 1, 2, 3].map((r) => ({
      id: `rank${4 - r}`,
      label: `ランク ${4 - r}`,
      slots: board.slice(r * 4, r * 4 + 4).map((piece, c) => ({
        value: piece,
        state: marks[r * 4 + c] ?? (piece ? "idle" : "idle"),
        note: coord(r * 4 + c),
      })),
    }));
  const pieceKeys = (board: (string | null)[]): HashKey[] =>
    board.flatMap((piece, square) =>
      piece
        ? [{ id: `${piece}@${square}`, key: `${piece} ${coord(square)}`, state: "idle" as StateColorKey, note: `乱数 ${hex8(table.get(`${piece}@${square}`) ?? 0)}` }]
        : [],
    );
  const fullHash = (board: (string | null)[], blackToMove: boolean): number => {
    let hash = blackToMove ? sideKey : 0;
    board.forEach((piece, square) => {
      if (piece) hash = (hash ^ (table.get(`${piece}@${square}`) ?? 0)) >>> 0;
    });
    return hash >>> 0;
  };
  const board = [...ZOBRIST_START];
  let blackToMove = false;
  let hash = fullHash(board, blackToMove);
  const frames: HashFrame[] = [
    hf(`初期状態: 4×4 盤面の縮小版(実物は 8×8・64 ビット、ここは表示のため 32 ビット)。駒 ${ZOBRIST_PIECES.length} 種 × 16 マスと手番に、固定シード ${hex8(ZOBRIST_SEED)} の乱数を割り当てる。局面ハッシュは置かれた駒の乱数の XOR で、初期局面は ${hex8(hash)}`, boardRows(board), pieceKeys(board), [
      { label: "局面ハッシュ", value: hex8(hash) },
      { label: "手番", value: "白" },
    ]),
  ];
  const move = (from: number, to: number, label: string): void => {
    const piece = board[from] ?? "";
    const captured = board[to];
    hash = (hash ^ (table.get(`${piece}@${from}`) ?? 0) ^ (table.get(`${piece}@${to}`) ?? 0) ^ sideKey) >>> 0;
    if (captured) hash = (hash ^ (table.get(`${captured}@${to}`) ?? 0)) >>> 0;
    board[to] = piece;
    board[from] = null;
    blackToMove = !blackToMove;
    frames.push(hf(`${label}: ${piece} を ${coord(from)} から ${coord(to)} へ${captured ? `、${captured} を取る` : ""}。ハッシュは「移動前の乱数・移動先の乱数${captured ? "・取った駒の乱数" : ""}・手番の乱数」を XOR するだけで更新でき、盤面全体を計算し直さない → ${hex8(hash)}`, boardRows(board, { [from]: "comparing", [to]: "settled" }), pieceKeys(board), [
      { label: "局面ハッシュ", value: hex8(hash) },
      { label: "手番", value: blackToMove ? "黒" : "白" },
    ]));
  };
  // 白 Q b1→b2(13→9)、黒は待機手として k d4→d3(3→7)…ではなく置換の実演を先に行う
  move(13, 9, "1手目(白)");
  move(3, 7, "2手目(黒)");
  const hashAfterTwo = hash;
  // 別手順: 先に黒 k、次に白 Q で同じ局面になることを示す
  const altBoard = [...ZOBRIST_START];
  altBoard[7] = "k";
  altBoard[3] = null;
  altBoard[9] = "Q";
  altBoard[13] = null;
  const altHash = fullHash(altBoard, false);
  frames.push(hf(`置換の確認: 手順を入れ替えて「黒 k d4→d3、白 Q b1→b2」の順でも同じ局面になり、ハッシュは ${hex8(altHash)} で一致する(${hex8(hashAfterTwo)} と同じ)。XOR は順序によらないため、置換表のキーとして使える`, boardRows(altBoard), pieceKeys(altBoard), [
    { label: "別手順のハッシュ", value: hex8(altHash) },
    { label: "元の手順", value: hex8(hashAfterTwo) },
  ]));
  move(12, 8, "3手目(白 K が上がる)");
  move(6, 9, "4手目(黒 p が Q を取る)");
  const recomputed = fullHash(board, blackToMove);
  frames.push(hf(`結論: 差分更新で得たハッシュ ${hex8(hash)} は、盤面全体から計算し直した ${hex8(recomputed)} と一致。着手のたびに数回の XOR で局面の指紋が更新できるので、探索中の置換表引きが高速になる`, boardRows(board), pieceKeys(board).map((k) => ({ ...k, state: "settled" as StateColorKey })), [
    { label: "差分更新", value: hex8(hash) },
    { label: "全体再計算", value: hex8(recomputed) },
  ]));
  return frames;
}

export const MORE_MISC_1_HASH_VISUALIZERS: Record<string, () => HashFrame[]> = {
  "hash-array-mapped-trie": hamtSteps,
  "linear-probing-search": linearProbingSteps,
  "sha-256": sha256Steps,
  "static-perfect-hashing": fksSteps,
  "transposition-table": transpositionTableSteps,
  "zobrist-hashing": zobristSteps,
};

const HASH_LEGEND: HashMeta["legend"] = [
  { key: "pivot", label: "いま扱うキー・本来の位置" },
  { key: "comparing", label: "探査・衝突・ヒット" },
  { key: "swapping", label: "墓石・なし・不一致" },
  { key: "settled", label: "確定・発見・保存済み" },
];

export const MORE_MISC_1_HASH_META: Record<string, HashMeta> = {
  "hash-array-mapped-trie": {
    chips: ["32 分岐(5 ビットずつ)", "ビットマップ+圧縮配列", `キー ${HAMT_ENTRIES.length} 個`, "永続更新(経路だけ複製)"],
    keysTitle: "キー",
    legend: HASH_LEGEND,
  },
  "linear-probing-search": {
    chips: [`サイズ ${LP_SIZE}`, `h(k) = k mod ${LP_SIZE}`, `キー ${LP_KEYS.length} 個`, "削除は墓石"],
    keysTitle: "操作",
    legend: HASH_LEGEND,
  },
  "sha-256": {
    chips: [`入力 "${SHA256_MESSAGE}"`, "512 ビットブロック", "64 ラウンド", "出力 256 ビット"],
    keysTitle: "入力",
    legend: HASH_LEGEND,
  },
  "static-perfect-hashing": {
    chips: [`キー ${FKS_KEYS.length} 個(静的)`, `第1段 ${FKS_M} バケット`, "第2段サイズ = n_i²", "検索は最悪 2 回"],
    keysTitle: "キー",
    legend: HASH_LEGEND,
  },
  "transposition-table": {
    chips: ["三目並べ αβ 探索", `置換表 ${TT_SIZE} マス`, "確定値/下限/上限を区別"],
    keysTitle: "根の候補手",
    legend: HASH_LEGEND,
  },
  "zobrist-hashing": {
    chips: ["4×4 盤面(縮小版)", "32 ビット乱数 XOR", `シード ${hex8(ZOBRIST_SEED)}`, "着手で差分更新"],
    keysTitle: "駒と乱数",
    legend: HASH_LEGEND,
  },
};

// ===========================================================================
// Ukkonen 法: 接尾辞リンクとアクティブポイントで接尾辞木を線形時間構築
// 辺ラベルは区間 [start, end] で持ち、表示用に 1 文字ずつの頂点へ展開する
// ===========================================================================

export const UKKONEN_TEXT = "mississippi";
export const UKKONEN_QUERY = "issi";

type UkkNode = { children: Map<string, number>; link: number; start: number; end: number };

function ukkonenSteps(): TrieFrame[] {
  const text = `${UKKONEN_TEXT}$`;
  const nodes: UkkNode[] = [{ children: new Map(), link: 0, start: -1, end: -1 }];
  let activeNode = 0;
  let activeEdge = -1;
  let activeLen = 0;
  let remainder = 0;
  let leafEnd = -1;
  let lastNew = -1;
  const edgeLen = (id: number): number => (nodes[id].end === -1 ? leafEnd : nodes[id].end) - nodes[id].start + 1;
  const edgeLabel = (id: number): string => text.slice(nodes[id].start, (nodes[id].end === -1 ? leafEnd : nodes[id].end) + 1);

  /** 圧縮辺を 1 文字ずつの頂点列に展開して TrieFrame の形にする。 */
  const snapshot = (description: string, highlightPath: string, newIds: Set<string>): TrieFrame => {
    const trieNodes: Record<string, TrieNode> = { root: { id: "root", char: "", children: {}, isEndOfWord: false } };
    const states: Record<string, TrieNodeState> = {};
    const build = (ukkId: number, parentTrieId: string, path: string): void => {
      for (const childId of [...nodes[ukkId].children.values()].sort((x, y) => (edgeLabel(x) < edgeLabel(y) ? -1 : 1))) {
        const label = edgeLabel(childId);
        let parent = parentTrieId;
        let currentPath = path;
        for (let i = 0; i < label.length; i++) {
          currentPath += label[i];
          const trieId = `u${childId}:${i}`;
          const isBranchEnd = i === label.length - 1;
          trieNodes[trieId] = {
            id: trieId,
            char: label[i],
            children: {},
            isEndOfWord: isBranchEnd && nodes[childId].end === -1,
            word: isBranchEnd ? currentPath : undefined,
          };
          trieNodes[parent].children[label[i]] = trieId;
          if (newIds.has(trieId)) states[trieId] = "inserted";
          else if (highlightPath.startsWith(currentPath) && currentPath.length <= highlightPath.length) states[trieId] = "visiting";
          parent = trieId;
        }
        build(childId, parent, currentPath);
      }
    };
    build(0, "root", "");
    return { nodes: trieNodes, rootId: "root", nodeStates: states, description };
  };
  const trieIds = (): Set<string> => new Set(Object.keys(snapshot("", "", new Set()).nodes));

  const frames: TrieFrame[] = [
    snapshot(`初期状態: 「${UKKONEN_TEXT}」に終端記号 $ を付けた「${text}」(${text.length} 文字)の接尾辞木を、1 文字ずつ読みながら構築する。辺ラベルは区間で持ち、葉の終端は全て現在の位置を共有するので、暗黙の拡張が一斉に伸びる`, "", new Set()),
  ];
  for (let pos = 0; pos < text.length; pos++) {
    const before = trieIds();
    leafEnd = pos;
    remainder++;
    lastNew = -1;
    const rules: number[] = [];
    let splits = 0;
    while (remainder > 0) {
      if (activeLen === 0) activeEdge = pos;
      const ch = text[activeEdge];
      const child = nodes[activeNode].children.get(ch);
      if (child === undefined) {
        const leaf = nodes.length;
        nodes.push({ children: new Map(), link: 0, start: pos, end: -1 });
        nodes[activeNode].children.set(ch, leaf);
        rules.push(2);
        if (lastNew !== -1) nodes[lastNew].link = activeNode;
        lastNew = -1;
      } else {
        const len = edgeLen(child);
        if (activeLen >= len) {
          activeEdge += len;
          activeLen -= len;
          activeNode = child;
          continue;
        }
        if (text[nodes[child].start + activeLen] === text[pos]) {
          rules.push(3);
          if (lastNew !== -1 && activeNode !== 0) nodes[lastNew].link = activeNode;
          activeLen++;
          break;
        }
        const split = nodes.length;
        nodes.push({ children: new Map(), link: 0, start: nodes[child].start, end: nodes[child].start + activeLen - 1 });
        nodes[activeNode].children.set(ch, split);
        const leaf = nodes.length;
        nodes.push({ children: new Map(), link: 0, start: pos, end: -1 });
        nodes[split].children.set(text[pos], leaf);
        nodes[child].start += activeLen;
        nodes[split].children.set(text[nodes[child].start], child);
        rules.push(2);
        splits++;
        if (lastNew !== -1) nodes[lastNew].link = split;
        lastNew = split;
      }
      remainder--;
      if (activeNode === 0 && activeLen > 0) {
        activeLen--;
        activeEdge = pos - remainder + 1;
      } else if (activeNode !== 0) {
        activeNode = nodes[activeNode].link;
      }
    }
    const after = trieIds();
    const newIds = new Set([...after].filter((id) => !before.has(id)));
    const activePath = activeLen > 0 ? text.slice(activeEdge, activeEdge + activeLen) : "";
    const ruleText = rules.includes(3)
      ? `規則3(既に暗黙に存在)で早期終了し、残り ${remainder} 接尾辞は次フェーズへ持ち越し`
      : `規則2で葉を ${rules.length} 枚追加${splits ? `(辺の分割 ${splits} 回)` : ""}し、残りは 0`;
    frames.push(snapshot(`フェーズ ${pos + 1}: 文字「${text[pos]}」(位置 ${pos})を追加。${ruleText}。アクティブポイントは頂点 ${activeNode} から「${activePath}」を ${activeLen} 文字進んだ位置、圧縮頂点数は ${nodes.length}`, activePath, newIds));
  }
  // 完成した木で部分文字列検索
  const query = UKKONEN_QUERY;
  const occurrences: number[] = [];
  for (let i = 0; i + query.length <= UKKONEN_TEXT.length; i++) {
    if (UKKONEN_TEXT.startsWith(query, i)) occurrences.push(i);
  }
  const finalFrame = snapshot(`検索: 「${query}」を根からたどると ${query.length} 文字で到達でき、部分文字列であることが分かる(出現位置 ${occurrences.join(", ")})。接尾辞木では任意の部分文字列の有無がその長さの時間で判定できる`, query, new Set());
  for (const id of Object.keys(finalFrame.nodeStates)) finalFrame.nodeStates[id] = "matched";
  frames.push(finalFrame);
  const distinctSubstrings = new Set<string>();
  for (let i = 0; i < UKKONEN_TEXT.length; i++) {
    for (let j = i + 1; j <= UKKONEN_TEXT.length; j++) distinctSubstrings.add(UKKONEN_TEXT.slice(i, j));
  }
  frames.push(snapshot(`結論: 「${text}」の接尾辞木が圧縮頂点 ${nodes.length} 個(上限 2n = ${2 * text.length})で完成。「${UKKONEN_TEXT}」の異なる部分文字列は ${distinctSubstrings.size} 個あり、全てこの木の根からの経路として表れる。構築は接尾辞リンクのおかげで全体 O(n)`, "", new Set()));
  return frames;
}

export const MORE_MISC_1_TRIE_VISUALIZERS: Record<string, () => TrieFrame[]> = {
  "suffix-tree-ukkonen": ukkonenSteps,
};
