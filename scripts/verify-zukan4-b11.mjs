// zukan4 バッチ b11(string 型 20 件)の検証。
// 可視化コードを信頼せず、総当たり・定義式・既知の正解値・別実装で独立に照合する。
// 入力定数だけを担当ファイルから共有し、計算はここで書き直す。

import * as M from "../src/lib/zukan4-b11-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, eps = 1e-4) => Math.abs(a - b) <= eps;

function bruteOccurrences(text, pattern) {
  const out = [];
  for (let i = 0; i + pattern.length <= text.length; i++) {
    if (text.startsWith(pattern, i)) out.push(i);
  }
  return out;
}

function editDistance(a, b) {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function runZukan4B11Checks({ check, section, checkWellFormed }) {
  const registry = M.ZUKAN4_B11_VISUALIZERS;
  section("zukan4-b11: 全20件の構造と決定性");
  check("zukan4-b11: 登録が20件", Object.keys(registry).length === 20, String(Object.keys(registry).length));
  for (const [id, fn] of Object.entries(registry)) {
    const frames = fn();
    checkWellFormed(id, frames);
    check(`${id}: フレーム数が 5〜120 の範囲(${frames.length})`, frames.length >= 5 && frames.length <= 120);
    check(`${id}: description が全て非空`, frames.every((f) => typeof f.description === "string" && f.description.length > 0));
    check(`${id}: 2回生成しても同一(決定的)`, same(fn(), frames));
  }
  const lastDesc = (id) => registry[id]().at(-1).description;
  // 目視改善した8件は、2行とも画面幅(約18文字)に収まり右端で切れないこと
  for (const id of ["damerau-levenshtein-distance", "minimal-dawg-construction", "myers-bit-vector-algorithm",
    "patricia-trie", "sequitur-grammar-compression", "snowball-stemmer",
    "symspell-spelling-correction", "ternary-search-tree"]) {
    const frames = registry[id]();
    check(`${id}: 全フレームが18文字幅に収まる`,
      frames.every((f) => f.text.length <= 18 && f.patternOffset + f.pattern.length <= 18),
      frames.map((f) => `${f.text.length}/${f.patternOffset + f.pattern.length}`).join(","));
  }
  const lastPattern = (id) => registry[id]().at(-1).pattern;
  const parseList = (desc) => desc.match(/\[([0-9, ]*)\]/)[1].split(",").map((v) => Number(v.trim()));

  // ---- 完全一致照合 4 件: 総当たりと照合 ----
  section("zukan4-b11: Morris-Pratt / Sunday / BNDM / Shift-Or");
  for (const [id, text, pattern] of [
    ["morris-pratt-string-matching", M.B11_MP_TEXT, M.B11_MP_PATTERN],
    ["quick-search-sunday-algorithm", M.B11_SUNDAY_TEXT, M.B11_SUNDAY_PATTERN],
    ["backward-nondeterministic-dawg-matching", M.B11_BNDM_TEXT, M.B11_BNDM_PATTERN],
    ["shift-or-algorithm", M.B11_SHIFTOR_TEXT, M.B11_SHIFTOR_PATTERN],
  ]) {
    check(`${id}: 出現位置が総当たりと一致`, same(parseList(lastDesc(id)), bruteOccurrences(text, pattern)), lastDesc(id));
  }

  // ---- Myers / Wu-Manber: 編集距離の定義で照合 ----
  section("zukan4-b11: Myers / Wu-Manber");
  {
    const expected = editDistance(M.B11_MYERS_PATTERN, M.B11_MYERS_TEXT);
    const got = Number(lastPattern("myers-bit-vector-algorithm").match(/score=([0-9]+)/)[1]);
    check(`myers-bit-vector-algorithm: 距離 ${got} が DP 再計算 ${expected} と一致`, got === expected);
    check("myers-bit-vector-algorithm: 既知の kitten→sitting 距離 3", got === 3);
  }
  {
    const text = M.B11_WM_TEXT;
    const pattern = M.B11_WM_PATTERN;
    const expected = [];
    for (let end = 0; end < text.length; end++) {
      let best = Infinity;
      for (let start = 0; start <= end + 1; start++) {
        best = Math.min(best, editDistance(pattern, text.slice(start, end + 1)));
      }
      if (best <= M.B11_WM_K) expected.push(end);
    }
    check("wu-manber-approximate-matching: 終端位置が総当たり(全部分文字列の編集距離)と一致",
      same(parseList(lastDesc("wu-manber-approximate-matching")), expected), lastDesc("wu-manber-approximate-matching"));
  }

  // ---- Damerau-Levenshtein: BFS 総当たり / Jaro-Winkler: 定義式 ----
  section("zukan4-b11: Damerau-Levenshtein / Jaro-Winkler");
  {
    // 編集操作の BFS で最小操作数を独立に求める
    const target = M.B11_DL_B;
    const seen = new Map([[M.B11_DL_A, 0]]);
    const queue = [M.B11_DL_A];
    const alphabet = [...new Set(M.B11_DL_A + M.B11_DL_B)];
    while (queue.length > 0) {
      const cur = queue.shift();
      const dist = seen.get(cur);
      if (cur === target) break;
      const neighbors = new Set();
      for (let i = 0; i < cur.length; i++) neighbors.add(cur.slice(0, i) + cur.slice(i + 1));
      for (let i = 0; i <= cur.length; i++) {
        for (const ch of alphabet) neighbors.add(cur.slice(0, i) + ch + cur.slice(i));
      }
      for (let i = 0; i < cur.length; i++) {
        for (const ch of alphabet) neighbors.add(cur.slice(0, i) + ch + cur.slice(i + 1));
      }
      for (let i = 0; i + 1 < cur.length; i++) {
        neighbors.add(cur.slice(0, i) + cur[i + 1] + cur[i] + cur.slice(i + 2));
      }
      for (const next of neighbors) {
        if (next.length <= target.length + 1 && !seen.has(next)) {
          seen.set(next, dist + 1);
          queue.push(next);
        }
      }
    }
    const got = Number(lastPattern("damerau-levenshtein-distance").match(/distance=([0-9]+)/)[1]);
    check(`damerau-levenshtein-distance: 距離 ${got} が BFS 総当たり ${seen.get(target)} と一致`, got === seen.get(target));
    check("damerau-levenshtein-distance: OSA と異なる真の距離 2(ca→abc)", got === 2);
  }
  {
    const a = M.B11_JW_A;
    const b = M.B11_JW_B;
    const radius = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
    const bUsed = new Array(b.length).fill(false);
    const aSeq = [];
    const bIdx = [];
    for (let i = 0; i < a.length; i++) {
      for (let j = Math.max(0, i - radius); j <= Math.min(b.length - 1, i + radius); j++) {
        if (!bUsed[j] && b[j] === a[i]) {
          bUsed[j] = true;
          aSeq.push(a[i]);
          bIdx.push(j);
          break;
        }
      }
    }
    const bSeq = bIdx.sort((x, y) => x - y).map((j) => b[j]);
    const mismatches = aSeq.filter((ch, i) => ch !== bSeq[i]).length;
    const m = aSeq.length;
    const jaro = (m / a.length + m / b.length + (m - mismatches / 2) / m) / 3;
    let prefix = 0;
    while (prefix < Math.min(4, a.length, b.length) && a[prefix] === b[prefix]) prefix++;
    // Winkler補正はJaroが閾値0.7を超えたときだけ加える
    const winkler = jaro > 0.7 ? jaro + prefix * 0.1 * (1 - jaro) : jaro;
    const got = lastPattern("jaro-winkler-similarity");
    check("jaro-winkler-similarity: Jaro が定義式の再計算と一致", near(Number(got.match(/jaro=([0-9.]+)/)[1]), jaro));
    check("jaro-winkler-similarity: Winkler が既知の値 0.9611 と一致", near(Number(got.match(/winkler=([0-9.]+)/)[1]), 0.9611));
    check("jaro-winkler-similarity: Winkler 再計算と一致", near(Number(got.match(/winkler=([0-9.]+)/)[1]), winkler));
  }

  // ---- Sequitur: 文法の展開と 2 条件 / ユニグラム: 全分割総当たり ----
  section("zukan4-b11: Sequitur / ユニグラム");
  {
    const grammar = new Map();
    const grammarText = lastDesc("sequitur-grammar-compression").match(/文法は (S:[^。]+)。/)[1];
    for (const part of grammarText.split("|")) {
      const [name, body] = part.split(":");
      grammar.set(name, body.split(" "));
    }
    const expand = (tok) => (grammar.has(tok) ? grammar.get(tok).map(expand).join("") : tok);
    check("sequitur-grammar-compression: 文法の展開が入力に戻る",
      grammar.get("S").map(expand).join("") === M.B11_SEQUITUR_INPUT);
    const usage = new Map();
    const digrams = new Map();
    for (const body of grammar.values()) {
      for (const tok of body) usage.set(tok, (usage.get(tok) ?? 0) + 1);
      for (let i = 0; i + 1 < body.length; i++) {
        const key = `${body[i]} ${body[i + 1]}`;
        digrams.set(key, (digrams.get(key) ?? 0) + 1);
      }
    }
    check("sequitur-grammar-compression: 全規則が2回以上使われる",
      [...grammar.keys()].filter((n) => n !== "S").every((n) => (usage.get(n) ?? 0) >= 2));
    check("sequitur-grammar-compression: 同じ二つ組が文法中に重複しない",
      [...digrams.values()].every((c) => c === 1));
  }
  {
    const vocab = new Map(M.B11_UNIGRAM_VOCAB);
    const pieces = lastPattern("unigram-language-model-tokenizer").split("|");
    check("unigram-language-model-tokenizer: ピース連結が入力に戻る", pieces.join("") === M.B11_UNIGRAM_TEXT);
    let best = -Infinity;
    const search = (pos, score) => {
      if (pos === M.B11_UNIGRAM_TEXT.length) {
        best = Math.max(best, score);
        return;
      }
      for (let end = pos + 1; end <= M.B11_UNIGRAM_TEXT.length; end++) {
        const piece = M.B11_UNIGRAM_TEXT.slice(pos, end);
        if (vocab.has(piece)) search(end, score + vocab.get(piece));
      }
    };
    search(0, 0);
    const got = pieces.reduce((s, p) => s + vocab.get(p), 0);
    check("unigram-language-model-tokenizer: 分割が全分割中の最尤", near(got, best, 1e-9), `${got} vs ${best}`);
  }

  // ---- ステマー 2 件: 既知の語幹と一致 ----
  section("zukan4-b11: Snowball / Lancaster");
  check("snowball-stemmer: 語幹が既知の Porter2 出力と一致",
    lastDesc("snowball-stemmer").includes("caress / poni / run / relat / generous"), lastDesc("snowball-stemmer"));
  check("lancaster-stemmer: 語幹が規則表の手計算と一致し Snowball より短い",
    lastPattern("lancaster-stemmer") === "caress poni run rel gener", lastPattern("lancaster-stemmer"));

  // ---- SymSpell: 辞書全語との距離で総当たり ----
  section("zukan4-b11: SymSpell");
  {
    // 転置を1操作と数える制限付きDamerau-Levenshtein距離(OSA)で総当たりする
    const osaDistance = (a, b) => {
      const dp = Array.from({ length: a.length + 1 }, (_, i) =>
        Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
      for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
          }
        }
      }
      return dp[a.length][b.length];
    };
    const ranked = M.B11_SYMSPELL_DICT
      .map(([word, freq]) => ({ word, freq, dist: osaDistance(M.B11_SYMSPELL_QUERY, word) }))
      .filter((c) => c.dist <= M.B11_SYMSPELL_MAX_DIST)
      .sort((x, y) => x.dist - y.dist || y.freq - x.freq);
    check("symspell-spelling-correction: 最有力候補が辞書総当たりと一致",
      lastPattern("symspell-spelling-correction") === ranked[0].word, lastPattern("symspell-spelling-correction"));
    const rankingDesc = registry["symspell-spelling-correction"]().at(-2).description;
    check("symspell-spelling-correction: 候補順位が総当たりと一致",
      rankingDesc.includes(ranked.map((c) => `${c.word}(d=${c.dist},f=${c.freq})`).join(" > ")), rankingDesc);
  }

  // ---- 最小 DAWG: 遷移表で受理判定を総当たり ----
  section("zukan4-b11: 最小DAWG / Patricia / 三進探索木");
  {
    const transitions = new Map();
    const states = new Set([0]);
    const transText = lastDesc("minimal-dawg-construction").match(/遷移は ([0-9a-z\-> ]+)、受理状態/)[1];
    for (const part of transText.split(" ")) {
      const match = part.match(/^([0-9]+)-(.+)>([0-9]+)$/);
      transitions.set(`${match[1]}:${match[2]}`, Number(match[3]));
      states.add(Number(match[1]));
      states.add(Number(match[3]));
    }
    const finals = new Set(parseList(lastDesc("minimal-dawg-construction").match(/受理状態 (\[[0-9, ]*\])/)[1]));
    const accepts = (word) => {
      let state = 0;
      for (const ch of word) {
        state = transitions.get(`${state}:${ch}`);
        if (state === undefined) return false;
      }
      return finals.has(state);
    };
    const wordSet = new Set(M.B11_DAWG_WORDS);
    let ok = true;
    const gen = (prefix, depth) => {
      if (depth === 0) {
        if (accepts(prefix) !== wordSet.has(prefix)) ok = false;
        return;
      }
      for (const ch of "catdogs") gen(prefix + ch, depth - 1);
    };
    for (let d = 1; d <= 4; d++) gen("", d);
    check("minimal-dawg-construction: 長さ4以下の全文字列で受理判定が辞書と一致", ok);
    check(`minimal-dawg-construction: 状態数 ${states.size} がトライ頂点数 9 より小さい`, states.size === 7);
  }
  {
    // 辺リストからキーを復元する
    const edges = lastDesc("patricia-trie").match(/辺は \[([^\]]+)\]/)[1].split(" ");
    const children = new Map();
    for (const edge of edges) {
      const dash = edge.indexOf("-");
      const from = edge.slice(0, dash);
      let label = edge.slice(dash + 1);
      const isFinal = label.endsWith("*");
      if (isFinal) label = label.slice(0, -1);
      const list = children.get(from) ?? [];
      list.push({ label, isFinal, to: (from === "root" ? "" : from) + label });
      children.set(from, list);
    }
    const keys = [];
    const walk = (node, prefix) => {
      for (const edge of children.get(node) ?? []) {
        if (edge.isFinal) keys.push(prefix + edge.label);
        walk(edge.to, prefix + edge.label);
      }
    };
    walk("root", "");
    check("patricia-trie: 辺リストから復元したキー集合が入力と一致",
      same([...keys].sort(), [...M.B11_PATRICIA_KEYS].sort()), keys.join(","));
    check("patricia-trie: 頂点数が圧縮なしトライ(10)より小さい",
      Number(lastDesc("patricia-trie").match(/頂点 ([0-9]+) 個/)[1]) === 7);
  }
  {
    check("ternary-search-tree: 検索結果が集合所属と一致",
      lastDesc("ternary-search-tree").includes(
        M.B11_TST_QUERIES.map((q) => `${q}:${M.B11_TST_WORDS.includes(q) ? "あり" : "なし"}`).join(" ")),
      lastDesc("ternary-search-tree"));
  }

  // ---- 符号化 4 件: 復号して入力に戻るか ----
  section("zukan4-b11: 算術符号化 / Golomb-Rice / Elias gamma / 可変長バイト");
  {
    const tag = Number(lastPattern("arithmetic-coding").match(/tag=([0-9.]+)/)[1]);
    const probs = new Map(M.B11_ARITH_PROBS);
    const order = M.B11_ARITH_PROBS.map(([s]) => s);
    let low = 0;
    let high = 1;
    let decoded = "";
    for (let i = 0; i < M.B11_ARITH_TEXT.length; i++) {
      const width = high - low;
      let acc = low;
      for (const s of order) {
        const next = acc + width * probs.get(s);
        if (tag >= acc && tag < next) {
          decoded += s;
          low = acc;
          high = next;
          break;
        }
        acc = next;
      }
    }
    check("arithmetic-coding: タグを復号すると入力に戻る", decoded === M.B11_ARITH_TEXT, decoded);
    const width = M.B11_ARITH_TEXT.split("").reduce((w, ch) => w * probs.get(ch), 1);
    check("arithmetic-coding: 区間幅が確率の積と一致", near(high - low, width, 1e-9));
  }
  {
    const bitsText = lastPattern("golomb-rice-coding");
    const decoded = [];
    let pos = 0;
    while (pos < bitsText.length) {
      let q = 0;
      while (bitsText[pos] === "1") {
        q++;
        pos++;
      }
      pos++; // 区切りの 0
      const r = parseInt(bitsText.slice(pos, pos + M.B11_GOLOMB_K), 2);
      pos += M.B11_GOLOMB_K;
      decoded.push(q * 2 ** M.B11_GOLOMB_K + r);
    }
    check("golomb-rice-coding: 復号すると入力に戻る", same(decoded, M.B11_GOLOMB_VALUES), decoded.join(","));
  }
  {
    const bitsText = lastPattern("elias-gamma-coding");
    const decoded = [];
    let pos = 0;
    while (pos < bitsText.length) {
      let zeros = 0;
      while (bitsText[pos] === "0") {
        zeros++;
        pos++;
      }
      decoded.push(parseInt(bitsText.slice(pos, pos + zeros + 1), 2));
      pos += zeros + 1;
    }
    check("elias-gamma-coding: 復号すると入力に戻る", same(decoded, M.B11_ELIAS_VALUES), decoded.join(","));
  }
  {
    const bytes = lastPattern("variable-byte-encoding").split(" ").map((h) => parseInt(h, 16));
    const decoded = [];
    let value = 0;
    for (const byte of bytes) {
      value = value * 128 + (byte & 0x7f);
      if ((byte & 0x80) === 0) {
        decoded.push(value);
        value = 0;
      }
    }
    check("variable-byte-encoding: 復号すると入力に戻る", same(decoded, M.B11_VBYTE_VALUES), decoded.join(","));
    check("variable-byte-encoding: 127以下は1バイト・16384は3バイト", bytes.length === 7);
  }
}

// 直接実行時の簡易ランナー: node scripts/verify-zukan4-b11.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  let passed = 0;
  let failed = 0;
  const check = (name, ok, detail = "") => {
    if (ok) {
      passed++;
    } else {
      failed++;
      console.log(`FAIL: ${name}${detail ? ` (${detail})` : ""}`);
    }
  };
  const section = (name) => console.log(`== ${name}`);
  const checkWellFormed = (name, frames) => {
    check(`${name}: 構造が正常`, Array.isArray(frames) && frames.length > 0 &&
      typeof frames.at(-1)?.description === "string" && frames.at(-1).description.length > 0);
  };
  runZukan4B11Checks({ check, section, checkWellFormed });
  console.log(`zukan4-b11 verify: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}
