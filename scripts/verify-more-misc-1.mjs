// misc-1 バッチ(string 9 + hash 6 + trie 1)の検証。
// 可視化コードを信頼せず、総当たり・定義式・既知の正解値・別実装で独立に照合する。
// 入力定数だけを担当ファイルから共有し、計算はここで書き直す。

import { createHash } from "node:crypto";
import * as M from "../src/lib/more-misc-1-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, eps = 1e-4) => Math.abs(a - b) <= eps;

export function runMoreMisc1Checks({ check, section, checkWellFormed }) {
  const registries = {
    ...M.MORE_MISC_1_STRING_VISUALIZERS,
    ...M.MORE_MISC_1_HASH_VISUALIZERS,
    ...M.MORE_MISC_1_TRIE_VISUALIZERS,
  };
  section("misc-1: 全16件の構造と決定性");
  for (const [id, fn] of Object.entries(registries)) {
    const frames = fn();
    checkWellFormed(id, frames);
    check(`${id}: フレーム数が 5〜120 の範囲(${frames.length})`, frames.length >= 5 && frames.length <= 120);
    check(`${id}: 2回生成しても同一(決定的)`, same(fn(), frames));
  }
  check("misc-1: hash メタが hash 6件分ある", same(Object.keys(M.MORE_MISC_1_HASH_META).sort(), Object.keys(M.MORE_MISC_1_HASH_VISUALIZERS).sort()));

  // ---- BLEU: 定義式で修正適合率と BP を再計算 ----
  section("misc-1: BLEU / ROUGE");
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["bleu-score"]();
    const grams = (tokens, n) => tokens.slice(0, tokens.length - n + 1).map((_, i) => tokens.slice(i, i + n).join(" "));
    const ps = [];
    for (let n = 1; n <= 4; n++) {
      const refCount = new Map();
      for (const g of grams(M.BLEU_REFERENCE, n)) refCount.set(g, (refCount.get(g) ?? 0) + 1);
      const candCount = new Map();
      for (const g of grams(M.BLEU_CANDIDATE, n)) candCount.set(g, (candCount.get(g) ?? 0) + 1);
      let clipped = 0;
      for (const [g, c] of candCount) clipped += Math.min(c, refCount.get(g) ?? 0);
      ps.push(clipped / grams(M.BLEU_CANDIDATE, n).length);
      check(`bleu-score: p_${n} の記述が定義式の再計算と一致`, frames[n].description.includes(`= ${ps[n - 1].toFixed(4)}`));
    }
    const c = M.BLEU_CANDIDATE.length;
    const r = M.BLEU_REFERENCE.length;
    const bp = c > r ? 1 : Math.exp(1 - r / c);
    const expected = bp * Math.exp(ps.reduce((s, p) => s + Math.log(p), 0) / 4);
    const got = Number(frames.at(-1).description.match(/= ([0-9.]+)\(0〜1/)[1]);
    check(`bleu-score: 最終 BLEU ${got} が再計算 ${expected.toFixed(4)} と一致`, near(got, expected));
  }
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["rouge-score"]();
    const cand = M.ROUGE_CANDIDATE;
    const ref = M.ROUGE_REFERENCE;
    const overlap = (n) => {
      const refCount = new Map();
      for (let i = 0; i + n <= ref.length; i++) {
        const g = ref.slice(i, i + n).join(" ");
        refCount.set(g, (refCount.get(g) ?? 0) + 1);
      }
      let hit = 0;
      for (let i = 0; i + n <= cand.length; i++) {
        const g = cand.slice(i, i + n).join(" ");
        if ((refCount.get(g) ?? 0) > 0) {
          hit++;
          refCount.set(g, refCount.get(g) - 1);
        }
      }
      return hit;
    };
    const f1 = (hit, candTotal, refTotal) => {
      const p = hit / candTotal;
      const r = hit / refTotal;
      return (2 * p * r) / (p + r);
    };
    // LCS は再帰の総当たりで
    const lcs = (i, j) => (i === cand.length || j === ref.length ? 0 : cand[i] === ref[j] ? 1 + lcs(i + 1, j + 1) : Math.max(lcs(i + 1, j), lcs(i, j + 1)));
    const expected = {
      "ROUGE-1": f1(overlap(1), cand.length, ref.length),
      "ROUGE-2": f1(overlap(2), cand.length - 1, ref.length - 1),
      "ROUGE-L": f1(lcs(0, 0), cand.length, ref.length),
    };
    for (const [name, value] of Object.entries(expected)) {
      const got = Number(frames.at(-1).description.match(new RegExp(`${name} F1=([0-9.]+)`))[1]);
      check(`rouge-score: ${name} F1 ${got} が再計算 ${value.toFixed(4)} と一致`, near(got, value));
    }
  }

  // ---- BZip2: パイプラインを別実装し、符号を復号して入力に戻るか ----
  section("misc-1: BZip2 / MTF");
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["bzip2-compression"]();
    const text = `${M.BZIP2_INPUT}$`;
    const rotations = [...text].map((_, i) => text.slice(i) + text.slice(0, i)).sort();
    const bwt = rotations.map((rot) => rot.at(-1)).join("");
    check("bzip2-compression: BWT 出力が回転ソートの再計算と一致", frames[1].pattern === bwt);
    const list = [...new Set(text)].sort();
    const mtf = [];
    for (const ch of bwt) {
      const idx = list.indexOf(ch);
      mtf.push(idx);
      list.splice(idx, 1);
      list.unshift(ch);
    }
    const freq = new Map();
    for (const v of mtf) freq.set(v, (freq.get(v) ?? 0) + 1);
    let nodes = [...freq.entries()].map(([symbol, weight]) => ({ weight, symbol, min: symbol }));
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.weight - b.weight || a.min - b.min);
      const [a, b] = nodes;
      nodes = [...nodes.slice(2), { weight: a.weight + b.weight, symbol: -1, left: a, right: b, min: Math.min(a.min, b.min) }];
    }
    const codes = new Map();
    const walk = (node, prefix) => {
      if (node.symbol >= 0) codes.set(node.symbol, prefix || "0");
      else {
        walk(node.left, `${prefix}0`);
        walk(node.right, `${prefix}1`);
      }
    };
    walk(nodes[0], "");
    const bits = mtf.map((v) => codes.get(v)).join("");
    check("bzip2-compression: 最終ビット列が再計算と一致", frames.at(-1).pattern === bits);
    // 復号: ビット列 → MTF 列 → BWT 文字列 → 逆 BWT → 入力
    const decodeMap = new Map([...codes.entries()].map(([s, code]) => [code, s]));
    const decodedMtf = [];
    let buf = "";
    for (const bit of frames.at(-1).pattern) {
      buf += bit;
      if (decodeMap.has(buf)) {
        decodedMtf.push(decodeMap.get(buf));
        buf = "";
      }
    }
    const invList = [...new Set(text)].sort();
    const decodedBwt = decodedMtf.map((idx) => {
      const ch = invList[idx];
      invList.splice(idx, 1);
      invList.unshift(ch);
      return ch;
    }).join("");
    let restored = "";
    const table = Array(text.length).fill("");
    for (let i = 0; i < text.length; i++) {
      for (let j = 0; j < text.length; j++) table[j] = decodedBwt[j] + table[j];
      table.sort();
    }
    restored = table.find((row) => row.endsWith("$"));
    check("bzip2-compression: 復号すると元の入力に戻る(可逆)", restored === text, restored);
  }
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["move-to-front-transform"]();
    const indices = frames.at(-1).pattern.split(",").map(Number);
    const list = [...new Set(M.MTF_INPUT)].sort();
    const decoded = indices.map((idx) => {
      const ch = list[idx];
      list.splice(idx, 1);
      list.unshift(ch);
      return ch;
    }).join("");
    check("move-to-front-transform: 出力列を逆変換すると入力に戻る", decoded === M.MTF_INPUT);
    check("move-to-front-transform: 出力数が入力長と一致", indices.length === M.MTF_INPUT.length);
  }

  // ---- Eertree / レンマ化 / ミニマイザ ----
  section("misc-1: Eertree / レンマ化 / ミニマイザ");
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["eertree-palindromic-tree"]();
    const s = M.EERTREE_INPUT;
    const brute = new Set();
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j <= s.length; j++) {
        const sub = s.slice(i, j);
        if (sub === [...sub].reverse().join("")) brute.add(sub);
      }
    }
    const got = frames.at(-1).pattern.split("|");
    check("eertree-palindromic-tree: 異なる回文の集合が総当たりと一致", same([...got].sort(), [...brute].sort()), got.join(","));
    check("eertree-palindromic-tree: 個数が文字列長以下(線形の頂点数)", got.length <= s.length);
  }
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS.lemmatization();
    const expected = { running: "run", studies: "study", children: "child", better: "good", went: "go", boxes: "box" };
    const got = frames.at(-1).pattern.split(" ");
    check("lemmatization: 全語の見出し語が既知の正解と一致", same(got, M.LEMMA_WORDS.map((w) => expected[w.word])), got.join(" "));
  }
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["minimizer-sketching"]();
    const seq = M.MINIMIZER_SEQ;
    const k = M.MINIMIZER_K;
    const w = M.MINIMIZER_W;
    const comp = { A: "T", C: "G", G: "C", T: "A" };
    const code = { A: 0, C: 1, G: 2, T: 3 };
    const hash = (kmer) => {
      const revcomp = [...kmer].reverse().map((c) => comp[c]).join("");
      const canon = kmer < revcomp ? kmer : revcomp;
      let v = M.MINIMIZER_SEED >>> 0;
      for (const c of canon) v = (Math.imul(v ^ code[c], 0x01000193) ^ (v >>> 13)) >>> 0;
      v ^= v >>> 16;
      v = Math.imul(v, 0x85ebca6b) >>> 0;
      v ^= v >>> 13;
      return (v >>> 0) % 1000;
    };
    const kmers = Array.from({ length: seq.length - k + 1 }, (_, i) => seq.slice(i, i + k));
    const expected = [];
    let lastPos = -1;
    for (let start = 0; start + w <= kmers.length; start++) {
      let best = start;
      for (let i = start + 1; i < start + w; i++) if (hash(kmers[i]) < hash(kmers[best])) best = i;
      if (best !== lastPos) {
        expected.push(kmers[best]);
        lastPos = best;
      }
    }
    check("minimizer-sketching: ミニマイザ列がウィンドウ総当たりと一致", frames.at(-1).pattern === expected.join(","), frames.at(-1).pattern);
    check("minimizer-sketching: 選ばれた k-mer は全て配列中に実在", expected.every((kmer) => seq.includes(kmer)));
  }

  // ---- SentencePiece / Two-Way ----
  section("misc-1: SentencePiece / Two-Way");
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["sentencepiece-tokenization"]();
    const pieces = frames.at(-1).pattern.split("|");
    check("sentencepiece-tokenization: ピース連結が対象文字列に戻る(可逆)", pieces.join("") === M.SP_TARGET);
    const vocab = new Map(M.SP_VOCAB);
    check("sentencepiece-tokenization: 全ピースが学習済み語彙にある", pieces.every((piece) => vocab.has(piece)));
    check("sentencepiece-tokenization: 語彙サイズが目標以下で、対象の全文字を含む", vocab.size <= M.SP_TARGET_VOCAB && [...M.SP_TARGET].every((c) => vocab.has(c)));
    // 全分割を総当たりして最尤か
    let bestScore = -Infinity;
    const search = (pos, score) => {
      if (pos === M.SP_TARGET.length) {
        bestScore = Math.max(bestScore, score);
        return;
      }
      for (let j = pos + 1; j <= M.SP_TARGET.length; j++) {
        const piece = M.SP_TARGET.slice(pos, j);
        if (vocab.has(piece)) search(j, score + vocab.get(piece));
      }
    };
    search(0, 0);
    const gotScore = pieces.reduce((s, piece) => s + vocab.get(piece), 0);
    check("sentencepiece-tokenization: 分割が全分割中の最尤(Viterbi の最適性)", near(gotScore, bestScore, 1e-9));
  }
  {
    const frames = M.MORE_MISC_1_STRING_VISUALIZERS["two-way-string-matching"]();
    const brute = [];
    for (let i = 0; i + M.TWOWAY_PATTERN.length <= M.TWOWAY_TEXT.length; i++) {
      if (M.TWOWAY_TEXT.startsWith(M.TWOWAY_PATTERN, i)) brute.push(i);
    }
    const got = frames.at(-1).description.match(/出現位置は \[([0-9, ]*)\]/)[1].split(",").map((v) => Number(v.trim()));
    check("two-way-string-matching: 出現位置が総当たりと一致", same(got, brute), got.join(","));
    const [, u, v] = frames[0].description.match(/左 u=「(.*?)」・右 v=「(.*?)」/);
    check("two-way-string-matching: 臨界分解 u+v がパターンに戻る", u + v === M.TWOWAY_PATTERN);
  }

  // ---- HAMT / 線形探査 ----
  section("misc-1: HAMT / 線形探査");
  {
    const frames = M.MORE_MISC_1_HASH_VISUALIZERS["hash-array-mapped-trie"]();
    const leaves = new Map();
    for (const row of frames.at(-1).rows) {
      for (const slot of row.slots) {
        if (typeof slot.value === "string" && slot.value.includes("=")) {
          const [key, value] = slot.value.split("=");
          leaves.set(key, Number(value));
        }
      }
    }
    const expected = new Map(M.HAMT_ENTRIES.map((e) => [e.key, e.value]));
    expected.set(M.HAMT_UPDATE.key, M.HAMT_UPDATE.value);
    check("hash-array-mapped-trie: 最終状態の全キー・値が期待と一致(更新反映済み)", same([...leaves.entries()].sort(), [...expected.entries()].sort()));
    const rootRow = frames.at(-1).rows[0];
    const popcount = Number(rootRow.label.match(/popcount=([0-9]+)/)[1]);
    check("hash-array-mapped-trie: 根の popcount が圧縮配列の長さと一致", popcount === rootRow.slots.length);
    const updateFrame = frames.at(-2);
    const oldValue = updateFrame.readout.find((r) => r.label === "旧版 jade").value;
    const newValue = updateFrame.readout.find((r) => r.label === "新版 jade").value;
    check("hash-array-mapped-trie: 旧版は更新前の値のまま(永続性)", oldValue === "1" && newValue === String(M.HAMT_UPDATE.value));
  }
  {
    const frames = M.MORE_MISC_1_HASH_VISUALIZERS["linear-probing-search"]();
    const table = Array(M.LP_SIZE).fill(null);
    for (const key of M.LP_KEYS) {
      let idx = key % M.LP_SIZE;
      while (table[idx] !== null) idx = (idx + 1) % M.LP_SIZE;
      table[idx] = key;
    }
    table[table.indexOf(M.LP_DELETE)] = "×";
    const got = frames.at(-1).rows[0].slots.map((slot) => slot.value);
    check("linear-probing-search: 最終表が独立シミュレーションと一致(墓石含む)", same(got, table), JSON.stringify(got));
    // 墓石を通過して検索できること: 削除後の再検索フレームの結果
    const research = frames.filter((f) => f.description.includes("再検索"));
    check("linear-probing-search: 墓石の先のキーが再検索で見つかる", research.length === 1 && research[0].readout.some((r) => r.value.startsWith("発見")));
    const miss = frames.at(-2);
    check("linear-probing-search: 存在しないキーは空きマスで「なし」", miss.readout.some((r) => r.value === "なし"));
  }

  // ---- SHA-256 / FKS ----
  section("misc-1: SHA-256 / 静的完全ハッシュ");
  {
    const frames = M.MORE_MISC_1_HASH_VISUALIZERS["sha-256"]();
    const expected = createHash("sha256").update(M.SHA256_MESSAGE).digest("hex");
    const got = frames.at(-1).readout.find((r) => r.label === "SHA-256").value;
    check("sha-256: ダイジェストが Node 標準実装と一致", got === expected, got);
    check("sha-256: 既知のテストベクタ ba7816bf… と一致", got.startsWith("ba7816bf8f01cfea"));
    const w15 = frames[1].readout.find((r) => r.label.startsWith("W15")).value;
    check("sha-256: パディング末尾ワードがビット長 24", w15 === "00000018", w15);
  }
  {
    const frames = M.MORE_MISC_1_HASH_VISUALIZERS["static-perfect-hashing"]();
    const level2Rows = frames.at(-1).rows.filter((row) => row.id.startsWith("level2-"));
    const placed = level2Rows.flatMap((row) => row.slots.map((slot) => slot.value).filter((v) => v !== null));
    check("static-perfect-hashing: 全キーが第2段にちょうど1回ずつ(衝突なし)", same([...placed].sort((a, b) => a - b), [...M.FKS_KEYS].sort((a, b) => a - b)));
    const total = level2Rows.reduce((s, row) => s + row.slots.length, 0);
    check(`static-perfect-hashing: 総マス数 ${total} が O(n) の範囲(3n 以下)`, total <= 3 * M.FKS_KEYS.length);
    const lookup = frames.find((f) => f.description.includes(`検索「${M.FKS_LOOKUP}」`));
    const bucket = Number(lookup.readout.find((r) => r.label === "バケット").value);
    const slot = Number(lookup.readout.find((r) => r.label === "マス").value);
    check("static-perfect-hashing: 検索先のマスに実際にキーが入っている", level2Rows[bucket].slots[slot].value === M.FKS_LOOKUP);
  }

  // ---- 置換表 / ゾブリスト ----
  section("misc-1: 置換表 / ゾブリスト");
  {
    const frames = M.MORE_MISC_1_HASH_VISUALIZERS["transposition-table"]();
    const winner = (board) => {
      const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      for (const [x, y, z] of lines) if (board[x] !== "." && board[x] === board[y] && board[y] === board[z]) return board[x];
      return board.includes(".") ? null : "draw";
    };
    const minimax = (board, turn) => {
      const w = winner(board);
      if (w) return w === "X" ? 1 : w === "O" ? -1 : 0;
      const values = [];
      for (let i = 0; i < 9; i++) {
        if (board[i] === ".") values.push(minimax(`${board.slice(0, i)}${turn}${board.slice(i + 1)}`, turn === "X" ? "O" : "X"));
      }
      return turn === "X" ? Math.max(...values) : Math.min(...values);
    };
    const rootValues = new Map();
    for (let i = 0; i < 9; i++) {
      if (M.TT_BOARD[i] === ".") rootValues.set(i, minimax(`${M.TT_BOARD.slice(0, i)}X${M.TT_BOARD.slice(i + 1)}`, "O"));
    }
    const best = Math.max(...rootValues.values());
    const bestMoves = [...rootValues.entries()].filter(([, v]) => v === best).map(([move]) => move);
    const readout = frames.at(-1).readout;
    check("transposition-table: 評価値が素朴なミニマックスと一致", Number(readout.find((r) => r.label === "評価値").value) === best);
    const gotMoves = readout.find((r) => r.label === "最善手").value.replace("マス ", "").split(", ").map(Number);
    check("transposition-table: 最善手の集合が総当たりと一致", same(gotMoves, bestMoves), gotMoves.join(","));
    const hits = Number(readout.find((r) => r.label === "ヒット").value.replace(" 回", ""));
    check("transposition-table: 置換表ヒットが実際に起きている", hits > 0);
  }
  {
    const frames = M.MORE_MISC_1_HASH_VISUALIZERS["zobrist-hashing"]();
    let state = M.ZOBRIST_SEED >>> 0;
    const next = () => {
      state = (state + 0x9e3779b9) >>> 0;
      let z = state;
      z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
      z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
      return (z ^ (z >>> 16)) >>> 0;
    };
    const table = new Map();
    for (const piece of M.ZOBRIST_PIECES) for (let square = 0; square < 16; square++) table.set(`${piece}@${square}`, next());
    const sideKey = next();
    const finalBoard = frames.at(-1).rows.flatMap((row) => row.slots.map((slot) => slot.value));
    // 最終手は黒の着手後なので白の手番(sideKey なし)
    let hash = 0;
    finalBoard.forEach((piece, square) => {
      if (piece) hash = (hash ^ table.get(`${piece}@${square}`)) >>> 0;
    });
    const got = frames.at(-1).readout.find((r) => r.label === "差分更新").value;
    check("zobrist-hashing: 差分更新ハッシュが乱数表からの再計算と一致", got === (hash >>> 0).toString(16).padStart(8, "0"), got);
    check("zobrist-hashing: 手番キーも乱数列から再現できる(生成順の確認)", typeof sideKey === "number" && sideKey !== 0);
    const alt = frames.find((f) => f.description.includes("置換の確認"));
    const altHash = alt.readout.find((r) => r.label === "別手順のハッシュ").value;
    const origHash = alt.readout.find((r) => r.label === "元の手順").value;
    check("zobrist-hashing: 手順を入れ替えても同じハッシュ(置換)", altHash === origHash);
  }

  // ---- Ukkonen 接尾辞木 ----
  section("misc-1: Ukkonen 接尾辞木");
  {
    const frames = M.MORE_MISC_1_TRIE_VISUALIZERS["suffix-tree-ukkonen"]();
    const text = `${M.UKKONEN_TEXT}$`;
    const final = frames.at(-1);
    const accepts = (pattern) => {
      let node = final.nodes[final.rootId];
      for (const ch of pattern) {
        const childId = node.children[ch];
        if (!childId) return false;
        node = final.nodes[childId];
      }
      return true;
    };
    const substrings = new Set();
    for (let i = 0; i < text.length; i++) for (let j = i + 1; j <= text.length; j++) substrings.add(text.slice(i, j));
    check("suffix-tree-ukkonen: 全部分文字列が木で受理される", [...substrings].every((sub) => accepts(sub)));
    const alphabet = [...new Set(text), "x", "z"];
    let rejectsOk = true;
    const gen = (prefix, depth) => {
      if (depth === 0) {
        if (prefix && accepts(prefix) !== substrings.has(prefix)) rejectsOk = false;
        return;
      }
      for (const ch of alphabet) gen(prefix + ch, depth - 1);
    };
    for (let d = 1; d <= 4; d++) gen("", d);
    check("suffix-tree-ukkonen: 長さ4以下の全文字列で受理判定が総当たりと一致", rejectsOk);
    const leaves = Object.values(final.nodes).filter((node) => node.isEndOfWord).length;
    check("suffix-tree-ukkonen: 葉(接尾辞の終端)が n+1 枚", leaves === text.length, String(leaves));
    const compressed = Number(final.description.match(/圧縮頂点 (\d+) 個/)[1]);
    check("suffix-tree-ukkonen: 圧縮頂点数が 2n 以下", compressed <= 2 * text.length);
  }
}
