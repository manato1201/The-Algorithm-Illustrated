import type { CharState, StringMatchFrame } from "./string-visualizers.ts";

/**
 * zukan4 バッチ b11(string 型 20 件)の可視化。
 * 全て小さい固定入力で実計算する。照合以外の題材は、補助構造
 * (ビット列・区間・規則表・辺リストなど)を pattern 行に表示して図で読める形にする。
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

/** 位置リストを同じ状態で塗る(図の節点・辺ラベルの強調用)。 */
function marksAt(positions: number[], state: CharState, into: Marks = {}): Marks {
  for (const i of positions) into[i] = state;
  return into;
}

/** ビット列表示(左端が最上位ビット)。 */
const bits = (v: number, m: number): string => v.toString(2).padStart(m, "0");
const fmt = (x: number, digits = 4): string => x.toFixed(digits);

// ===========================================================================
// Morris-Pratt 法: 失敗関数 next[] で不一致時にパターンだけをずらす(KMP の原形)
// ===========================================================================

export const B11_MP_TEXT = "ababaababa";
export const B11_MP_PATTERN = "ababa";

function mpNext(pattern: string): number[] {
  const next: number[] = new Array(pattern.length + 1).fill(-1);
  let j = -1;
  for (let i = 0; i < pattern.length; i++) {
    while (j >= 0 && pattern[j] !== pattern[i]) j = next[j];
    j++;
    next[i + 1] = j;
  }
  return next;
}

function morrisPrattSteps(): StringMatchFrame[] {
  const text = B11_MP_TEXT;
  const pattern = B11_MP_PATTERN;
  const next = mpNext(pattern);
  const frames: StringMatchFrame[] = [
    sf(text, `next [${next.join(",")}]`, `初期状態: テキスト ${text.length} 文字から「${pattern}」を探す。まず失敗関数 next を作る。next[j] は「pattern の先頭 j 文字と一致済みの状態で不一致が起きたら、j をどこまで戻すか」で、next[0]=-1 はテキストも 1 文字進める印`),
  ];
  const matches: number[] = [];
  let i = 0;
  let j = 0;
  while (i < text.length) {
    const ok = text[i] === pattern[j];
    const tm = rangeMarks(i - j, i, "matched", { [i]: ok ? "matching" : "mismatch" });
    const pm = rangeMarks(0, j, "matched", { [j]: ok ? "matching" : "mismatch" });
    frames.push(sf(text, pattern, `text[${i}]="${text[i]}" と pattern[${j}]="${pattern[j]}" を比較 → ${ok ? "一致" : `不一致。next[${j}]=${next[j]} へ j を戻す(テキスト位置 i=${i} は巻き戻さない)`}`, tm, pm, i - j));
    if (ok) {
      i++;
      j++;
      if (j === pattern.length) {
        matches.push(i - j);
        frames.push(sf(text, pattern, `位置 ${i - j} で完全一致を発見。next[${j}]=${next[j]} へ戻して重なる出現も探し続ける`, rangeMarks(i - j, i, "matched"), rangeMarks(0, j, "matched"), i - j));
        j = next[j];
      }
    } else if (j > 0) {
      j = next[j];
    } else {
      i++;
    }
  }
  frames.push(sf(text, pattern, `結論: 出現位置は [${matches.join(", ")}] の ${matches.length} 件。next 表 ${pattern.length + 1} 個の前処理で、テキストは一度も後戻りせず全体 O(n+m)`));
  return frames;
}

// ===========================================================================
// Quick Search(Sunday 法): 窓の直後の文字でずらし幅を決める
// ===========================================================================

export const B11_SUNDAY_TEXT = "mississippi";
export const B11_SUNDAY_PATTERN = "issi";

function sundaySteps(): StringMatchFrame[] {
  const text = B11_SUNDAY_TEXT;
  const pattern = B11_SUNDAY_PATTERN;
  const m = pattern.length;
  const shift = new Map<string, number>();
  for (let i = 0; i < m; i++) shift.set(pattern[i], m - i);
  const table = [...shift.entries()].sort().map(([c, s]) => `${c}:${s}`).join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, `shift ${table} *:5`, `初期状態: 「${pattern}」(${m} 文字)を探す。ずらし表は「窓の直後の文字 c がパターン内にあれば、その最右出現に合わせてずらす幅」。表にない文字は ${m + 1} 文字ずらせる(窓ごと飛ばせる)`),
  ];
  const matches: number[] = [];
  let pos = 0;
  while (pos <= text.length - m) {
    const window = text.slice(pos, pos + m);
    const isMatch = window === pattern;
    if (isMatch) matches.push(pos);
    const look = pos + m < text.length ? text[pos + m] : "";
    const step = look === "" ? 0 : (shift.get(look) ?? m + 1);
    const tm = rangeMarks(pos, pos + m, isMatch ? "matched" : "matching");
    if (look !== "") tm[pos + m] = "mismatch";
    frames.push(sf(text, pattern, `窓 [${pos}, ${pos + m - 1}]「${window}」は${isMatch ? "完全一致" : "不一致"}。${look === "" ? "直後の文字はないので終了" : `直後の文字 text[${pos + m}]="${look}" のずらし幅は ${step} → 次の窓は位置 ${pos + step}`}`, tm, rangeMarks(0, m, isMatch ? "matched" : "matching"), pos));
    if (look === "") break;
    pos += step;
  }
  frames.push(sf(text, pattern, `結論: 出現位置は [${matches.join(", ")}] の ${matches.length} 件。窓の直後 1 文字だけ見て最大 ${m + 1} 文字飛ばせるので、平均的にはテキストの全文字を比較せずに済む(最悪は O(nm))`));
  return frames;
}

// ===========================================================================
// BNDM: パターンの因子を後ろ向きにビット並列で判定する
// ===========================================================================

export const B11_BNDM_TEXT = "abracadabra";
export const B11_BNDM_PATTERN = "abra";

function bndmSteps(): StringMatchFrame[] {
  const text = B11_BNDM_TEXT;
  const pattern = B11_BNDM_PATTERN;
  const m = pattern.length;
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) mask.set(pattern[i], (mask.get(pattern[i]) ?? 0) | (1 << (m - 1 - i)));
  const maskText = [...mask.entries()].sort().map(([c, v]) => `${c}:${bits(v, m)}`).join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, `mask ${maskText}`, `初期状態: 「${pattern}」を探す。マスクは文字ごとに「パターン内の出現位置」をビットで表す(左端が pattern[0])。各窓では後ろから読み、状態 D のビットが「読んだ接尾辞がパターンの因子(部分文字列)である開始位置」を表す`),
  ];
  const matches: number[] = [];
  let pos = 0;
  while (pos <= text.length - m) {
    let d = (1 << m) - 1;
    let j = m;
    let last = m;
    while (j > 0) {
      const ch = text[pos + j - 1];
      d &= mask.get(ch) ?? 0;
      j--;
      const factor = (d & (1 << (m - 1))) !== 0;
      if (factor) {
        if (j > 0) last = j;
        else matches.push(pos);
      }
      const tm = rangeMarks(pos, pos + m, "matching", { [pos + j]: factor ? "matched" : "mismatch" });
      frames.push(sf(text, `D=${bits(d, m)}`, `窓位置 ${pos}: 後ろから ${m - j} 文字目 text[${pos + j}]="${ch}" を読む。D = D AND mask["${ch}"] = ${bits(d, m)}。${factor ? (j === 0 ? "最上位ビットが立ったまま窓を読み切った → 完全一致" : `最上位ビットが立つ = 読んだ接尾辞がパターンの接頭辞でもある → 次のずらし候補 last=${j}`) : "最上位ビットは 0(接頭辞にはなっていない)"}${d === 0 ? "。D=0 になったのでこの窓は打ち切り" : ""}`, tm, {}, pos));
      d = (d << 1) & ((1 << m) - 1);
      if (d === 0) break;
    }
    pos += last;
  }
  frames.push(sf(text, pattern, `結論: 出現位置は [${matches.join(", ")}] の ${matches.length} 件。因子でない接尾辞を検出すると窓ごと飛ばせるため平均は速いが、最悪計算量は O(nm)`));
  return frames;
}

// ===========================================================================
// Shift-Or 法: 0 ビットが「接頭辞と一致した長さ」を表すビット並列照合
// ===========================================================================

export const B11_SHIFTOR_TEXT = "abcabdabcabd";
export const B11_SHIFTOR_PATTERN = "abcabd";

function shiftOrSteps(): StringMatchFrame[] {
  const text = B11_SHIFTOR_TEXT;
  const pattern = B11_SHIFTOR_PATTERN;
  const m = pattern.length;
  const full = (1 << m) - 1;
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) mask.set(pattern[i], (mask.get(pattern[i]) ?? full) & ~(1 << i));
  const maskText = [...mask.entries()].sort().map(([c, v]) => `${c}:${bits(v, m)}`).join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, `mask ${maskText}`, `初期状態: 「${pattern}」(${m} 文字)を探す。マスクは「その文字が pattern[i] と一致する位置 i だけ 0」。状態は全ビット 1 から始め、1 文字読むごとに左シフトしてマスクと OR する(ビット列の右端が pattern[0] に対応)`),
  ];
  const matches: number[] = [];
  let state = full;
  for (let i = 0; i < text.length; i++) {
    state = (((state << 1) | (mask.get(text[i]) ?? full)) & full) >>> 0;
    const isMatch = ((state >> (m - 1)) & 1) === 0;
    if (isMatch) matches.push(i - m + 1);
    const tm: Marks = { [i]: isMatch ? "matched" : "matching" };
    if (isMatch) rangeMarks(i - m + 1, i + 1, "matched", tm);
    frames.push(sf(text, `state=${bits(state, m)}`, `${i + 1} 文字目 text[${i}]="${text[i]}": state = (state<<1) OR mask["${text[i]}"] = ${bits(state, m)}。0 のビット位置が「ここで終わる接尾辞と一致した接頭辞の長さ」を表し、${isMatch ? `最上位ビットが 0 → 位置 ${i - m + 1} で完全一致` : "最上位ビットは 1 なのでまだ完全一致ではない"}`, tm));
  }
  frames.push(sf(text, pattern, `結論: 出現位置は [${matches.join(", ")}] の ${matches.length} 件。1 文字あたり定数回のビット演算で O(n) だが、パターン長は機械語のビット幅以内に限られる`));
  return frames;
}

// ===========================================================================
// Myers のビットベクトル法: 編集距離をビット並列 DP で求める
// ===========================================================================

export const B11_MYERS_TEXT = "sitting";
export const B11_MYERS_PATTERN = "kitten";

function myersSteps(): StringMatchFrame[] {
  const text = B11_MYERS_TEXT;
  const pattern = B11_MYERS_PATTERN;
  const m = pattern.length;
  const full = (1 << m) - 1;
  const pm = new Map<string, number>();
  for (let i = 0; i < m; i++) pm.set(pattern[i], (pm.get(pattern[i]) ?? 0) | (1 << i));
  // Pv/Mv は DP 表の縦差分(+1/-1/0)を pattern の各行に割り当てたもの。
  // ビット列の羅列ではなく、pattern の文字の真下に差分記号を整列させて対応を見せる。
  const deltaRow = (pv: number, mv: number): string =>
    [...pattern].map((_, i) => (((pv >> i) & 1) === 1 ? "+" : ((mv >> i) & 1) === 1 ? "-" : "0")).join("");
  const deltaMarks = (row: string): Marks => {
    const marks: Marks = {};
    [...row].forEach((ch, i) => {
      if (ch === "+") marks[i] = "matching";
      else if (ch === "-") marks[i] = "mismatch";
    });
    return marks;
  };
  let pv = full;
  let mv = 0;
  let score = m;
  const frames: StringMatchFrame[] = [
    sf(`${pattern}  ·`, `${deltaRow(pv, mv)} =${score}`,
      `初期状態: 「${pattern}」と「${text}」の編集距離を求める。上段は pattern、下段は DP 表の縦差分の列(+ は Pv のビット=下へ +1、- は Mv のビット=下へ -1、0 は差なし)で、列が pattern の各文字に対応する。初期列は全て + で score=${score}(空文字列との距離)`,
      {}, deltaMarks(deltaRow(pv, mv))),
  ];
  for (let i = 0; i < text.length; i++) {
    const eq = pm.get(text[i]) ?? 0;
    const eqCols = [...pattern].map((_, k) => k).filter((k) => ((eq >> k) & 1) === 1);
    const before = score;
    const xv = eq | mv;
    const xh = (((((eq & pv) + pv) & full) ^ pv) | eq) & full;
    let ph = (mv | ~(xh | pv)) & full;
    let mh = pv & xh;
    if (((ph >> (m - 1)) & 1) === 1) score++;
    if (((mh >> (m - 1)) & 1) === 1) score--;
    ph = ((ph << 1) | 1) & full;
    mh = (mh << 1) & full;
    pv = (mh | ~(xv | ph)) & full;
    mv = ph & xv;
    const row = deltaRow(pv, mv);
    frames.push(sf(`${pattern}  ${text[i]}`, `${row} =${score}`,
      `${i + 1} 文字目 text[${i}]="${text[i]}"(右端): Eq が立つのは pattern の ${eqCols.length > 0 ? eqCols.map((k) => `${k} 列目「${pattern[k]}」`).join("・") : "どの列でもない"}。ビット演算だけで縦差分の列全体が ${row} に更新され、最下行の横差分で score は ${before}→${score}。これは「${pattern}」と「${text.slice(0, i + 1)}」の編集距離`,
      marksAt(eqCols, "matched", { [m + 2]: "matching" }),
      marksAt([m + 2], score === before ? "idle" : "matching", deltaMarks(row))));
  }
  frames.push(sf(`${pattern}  ·`, `${deltaRow(pv, mv)} score=${score}`,
    `結論: 編集距離は ${score}(k→s の置換、e→i の置換、g の挿入)。DP 表 ${m}×${text.length} マスを埋めず、縦差分の列を 2 本のビット列 Pv/Mv で持ち、1 文字あたり定数回のビット演算で済む(パターン長は語長以内)`,
    rangeMarks(0, m, "matched"), deltaMarks(deltaRow(pv, mv))));
  return frames;
}

// ===========================================================================
// Wu-Manber 近似照合: 誤り数ごとに Shift-Or 状態を並べる
// ===========================================================================

export const B11_WM_TEXT = "the cat sat";
export const B11_WM_PATTERN = "cat";
export const B11_WM_K = 1;

function wuManberSteps(): StringMatchFrame[] {
  const text = B11_WM_TEXT;
  const pattern = B11_WM_PATTERN;
  const k = B11_WM_K;
  const m = pattern.length;
  const full = (1 << m) - 1;
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) mask.set(pattern[i], (mask.get(pattern[i]) ?? full) & ~(1 << i));
  const maskText = [...mask.entries()].sort().map(([c, v]) => `${c}:${bits(v, m)}`).join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, `mask ${maskText}`, `初期状態: 「${pattern}」を誤り ${k} 個まで許して探す。Shift-Or の状態を誤り数ごとに R0〜R${k} と並べ、マスクは ${maskText}(右端が pattern[0])。R${k} の最上位ビットが 0 になった位置が「誤り ${k} 個以内で終わる」出現`),
  ];
  let r: number[] = Array.from({ length: k + 1 }, (_, d) => (full << d) & full);
  const ends: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const old = r;
    const s = mask.get(text[i]) ?? full;
    r = [(((old[0] << 1) | s) & full) >>> 0];
    for (let d = 1; d <= k; d++) {
      r.push(((((old[d] << 1) | s) & (old[d - 1] << 1) & old[d - 1] & (r[d - 1] << 1)) & full) >>> 0);
    }
    const hit = ((r[k] >> (m - 1)) & 1) === 0;
    if (hit) ends.push(i);
    frames.push(sf(text, r.map((v, d) => `R${d}=${bits(v, m)}`).join(" "), `${i + 1} 文字目 text[${i}]="${text[i]}": R0 は通常の Shift-Or、R${k} は「置換・挿入・削除を 1 回使う」遷移も AND で重ねる → ${r.map((v, d) => `R${d}=${bits(v, m)}`).join("、")}。${hit ? `R${k} の最上位ビットが 0 → 位置 ${i} で終わる部分文字列が誤り ${k} 個以内で一致` : "まだ出現ではない"}`, { [i]: hit ? "matched" : "matching" }));
  }
  frames.push(sf(text, pattern, `結論: 誤り ${k} 個以内で一致する出現の終端位置は [${ends.join(", ")}] の ${ends.length} 件(例: 位置 5 は「ca」で削除 1 回、位置 10 は「at」で削除 1 回)。1 文字あたり O(k) 回のビット演算`));
  return frames;
}

// ===========================================================================
// Damerau-Levenshtein 距離: 転置も 1 操作として数える真の距離
// ===========================================================================

export const B11_DL_A = "ca";
export const B11_DL_B = "abc";

function damerauSteps(): StringMatchFrame[] {
  const a = B11_DL_A;
  const b = B11_DL_B;
  const la = a.length;
  const lb = b.length;
  const maxDist = la + lb;
  const d: number[][] = Array.from({ length: la + 2 }, () => new Array<number>(lb + 2).fill(0));
  d[0][0] = maxDist;
  for (let i = 0; i <= la; i++) {
    d[i + 1][0] = maxDist;
    d[i + 1][1] = i;
  }
  for (let j = 0; j <= lb; j++) {
    d[0][j + 1] = maxDist;
    d[1][j + 1] = j;
  }
  const lastRow = new Map<string, number>();
  for (let i = 1; i <= la; i++) {
    let lastCol = 0;
    for (let j = 1; j <= lb; j++) {
      const i1 = lastRow.get(b[j - 1]) ?? 0;
      const j1 = lastCol;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      if (cost === 0) lastCol = j;
      d[i + 1][j + 1] = Math.min(
        d[i][j] + cost,
        d[i + 1][j] + 1,
        d[i][j + 1] + 1,
        d[i1][j1] + (i - i1 - 1) + 1 + (j - j1 - 1),
      );
    }
    lastRow.set(a[i - 1], i);
  }
  const dist = d[la + 1][lb + 1];
  // DP 表を行ごとに上下に整列表示する(列は b の接頭辞 0〜3 文字、行ラベルは a の文字)。
  const rowText = (i: number): string => `${i === 0 ? "·" : a[i - 1]}${d[i + 1].slice(1).join("")}`;
  const frames: StringMatchFrame[] = [
    sf(` ·${b}`, rowText(0),
      `初期状態: 「${a}」を「${b}」に変える最小操作数(挿入・削除・置換・隣接転置)を DP で求める。列は b の接頭辞(空・a・ab・abc)、初期行は空文字列からの距離 0,1,2,3。表の周囲には転置の飛び先を制御する番兵 ${maxDist} を置く(真の Damerau-Levenshtein 法)`),
    sf(rowText(0), rowText(1),
      `a の 1 文字目「${a[0]}」の行: [${d[2].slice(1).join(", ")}]。右端の 2 は「c」と「abc」の距離(置換+挿入 2 回など)`,
      {}, { [0]: "matching" }),
    sf(rowText(1), rowText(2),
      `a の 2 文字目「${a[1]}」の行: [${d[3].slice(1).join(", ")}]。右下の ${dist} が答えで、通常の 3 方向(置換・挿入・削除)では 3 になる所を、「同じ文字が前回現れた位置」から飛ぶ転置項が ${dist} に下げている`,
      {}, marksAt([0, lb], "matched")),
    // 転置そのものを、同じ列で文字が入れ替わる形で見せる。
    sf(`${a[0]} ${a[1]}`, `${a[1]} ${a[0]}`,
      `転置 1 回: 「${a}」の隣り合う ${a[0]} と ${a[1]} が列を入れ替えて「${a[1]}${a[0]}」になる。これが DP 右下を下げた操作で、制限付き版(OSA)と違い、転置した文字列をさらに編集できる`,
      marksAt([0, 2], "mismatch"), marksAt([0, 2], "mismatch")),
    sf(`${a[1]} · ${a[0]}`, `${b[0]} ${b[1]} ${b[2]}`,
      `挿入 1 回: 「${a[1]}${a[0]}」の空き列(·)に ${b[1]} を入れて「${b}」になる。転置+挿入の計 ${dist} 回で到達する`,
      marksAt([0, 4], "matched", { [2]: "mismatch" }),
      marksAt([0, 4], "matched", { [2]: "matching" })),
    sf(`${b[0]} ${b[1]} ${b[2]}`, `distance=${dist}`,
      `結論: 距離は ${dist}(「ca」→転置→「ac」→b を挿入→「abc」)。転置した文字列をさらに編集できるため、制限付き版(OSA)では 3 になる例でも真の距離は ${dist}`,
      marksAt([0, 2, 4], "matched"), {}),
  ];
  return frames;
}

// ===========================================================================
// Jaro-Winkler 類似度: 一致文字と転置、共通接頭辞で測る
// ===========================================================================

export const B11_JW_A = "MARTHA";
export const B11_JW_B = "MARHTA";

function jaroWinklerSteps(): StringMatchFrame[] {
  const a = B11_JW_A;
  const b = B11_JW_B;
  const radius = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const frames: StringMatchFrame[] = [
    sf(a, b, `初期状態: 「${a}」と「${b}」の類似度を測る。まず各文字について、相手文字列の ±${radius} の範囲(照合半径)にある同じ文字と対応付ける`),
  ];
  const bUsed = new Array<boolean>(b.length).fill(false);
  const aMatched: number[] = [];
  const bMatched: number[] = [];
  for (let i = 0; i < a.length; i++) {
    const lo = Math.max(0, i - radius);
    const hi = Math.min(b.length - 1, i + radius);
    let found = -1;
    for (let j = lo; j <= hi; j++) {
      if (!bUsed[j] && b[j] === a[i]) {
        found = j;
        break;
      }
    }
    if (found >= 0) {
      bUsed[found] = true;
      aMatched.push(i);
      bMatched.push(found);
    }
    const tm: Marks = {};
    for (const x of aMatched) tm[x] = "matched";
    tm[i] = found >= 0 ? "matched" : "mismatch";
    const pm: Marks = {};
    for (const y of bMatched) pm[y] = "matched";
    frames.push(sf(a, b, `a[${i}]="${a[i]}": 範囲 [${lo}, ${hi}] を探すと ${found >= 0 ? `b[${found}] と一致(一致はここまで ${aMatched.length} 文字)` : "一致なし"}`, tm, pm));
  }
  const m = aMatched.length;
  const aSeq = aMatched.map((i) => a[i]).join("");
  const bSeq = [...bMatched].sort((x, y) => x - y).map((j) => b[j]).join("");
  let mismatches = 0;
  for (let i = 0; i < m; i++) if (aSeq[i] !== bSeq[i]) mismatches++;
  const transpositions = mismatches / 2;
  const jaro = (m / a.length + m / b.length + (m - transpositions) / m) / 3;
  frames.push(sf(a, b, `一致文字を順に並べると a 側「${aSeq}」・b 側「${bSeq}」で、食い違い ${mismatches} か所 → 転置 t=${transpositions}。Jaro = (${m}/${a.length} + ${m}/${b.length} + (${m}-${transpositions})/${m}) / 3 = ${fmt(jaro)}`, rangeMarks(0, a.length, "matched"), rangeMarks(0, b.length, "matched")));
  let prefix = 0;
  while (prefix < Math.min(4, a.length, b.length) && a[prefix] === b[prefix]) prefix++;
  // Winkler補正はJaroが閾値0.7を超えたときだけ加える
  const winkler = jaro > 0.7 ? jaro + prefix * 0.1 * (1 - jaro) : jaro;
  frames.push(sf(a, `jaro=${fmt(jaro)} winkler=${fmt(winkler)}`, `結論: Jaro=${fmt(jaro)} は補正の閾値 0.7 を超えるので、共通接頭辞 ${prefix} 文字(上限 4)のボーナスを加えて Jaro-Winkler = ${fmt(jaro)} + ${prefix}×0.1×(1-${fmt(jaro)}) = ${fmt(winkler)}。Jaro が 0.7 以下なら補正は加えない`, rangeMarks(0, prefix, "matched"), rangeMarks(0, prefix, "matched")));
  return frames;
}

// ===========================================================================
// Sequitur: 繰り返す二つ組(digram)を文法規則に置き換える文法圧縮
// ===========================================================================

export const B11_SEQUITUR_INPUT = "abcabdabcabd";

function sequiturSteps(): StringMatchFrame[] {
  const input = B11_SEQUITUR_INPUT;
  // S のトークンごとに、元の入力のどの区間を占めるかを持ち、下段に区間幅で整列表示する。
  type Tok = { name: string; start: number; end: number };
  let startToks: Tok[] = [...input].map((name, i) => ({ name, start: i, end: i + 1 }));
  let start: string[] = startToks.map((t) => t.name);
  const rules = new Map<string, string[]>();
  let nextRule = 1;
  const inlinedNames: string[] = [];
  const grammarText = (): string =>
    [`S:${start.join(" ")}`, ...[...rules.entries()].map(([name, body]) => `${name}:${body.join(" ")}`)].join("|");
  const expandLen = (tok: string): number =>
    rules.has(tok) ? (rules.get(tok) ?? []).reduce((sum, t) => sum + expandLen(t), 0) : 1;
  // トークン名をその区間の左端に置き、残りを ─ で埋める(区間の対応が列で読める)。
  const spanRow = (): string => {
    const cells = new Array<string>(input.length).fill("─");
    for (const tok of startToks) {
      [...tok.name].forEach((ch, k) => {
        if (tok.start + k < tok.end) cells[tok.start + k] = ch;
      });
    }
    return cells.join("");
  };
  const spanMarks = (names: Set<string>, state: CharState): Marks => {
    const marks: Marks = {};
    for (const tok of startToks) if (names.has(tok.name)) rangeMarks(tok.start, tok.end, state, marks);
    return marks;
  };
  const frames: StringMatchFrame[] = [
    sf(input, spanRow(),
      `初期状態: 「${input}」を文法で表す。上段が入力、下段が開始規則 S のトークン列で、列位置が入力の区間に対応する。繰り返し現れる隣接二つ組(digram)を新しい規則に置き換え、「同じ二つ組は文法中に 1 回だけ」「各規則は 2 回以上使われる」という 2 条件を保つのが Sequitur の核(ここでは一括置換の縮小版で示す)`),
  ];
  for (;;) {
    // 使用回数 1 回の規則は展開して消す(規則の有用性)
    let inlined = true;
    while (inlined) {
      inlined = false;
      const usage = new Map<string, number>();
      for (const tok of [...start, ...[...rules.values()].flat()]) usage.set(tok, (usage.get(tok) ?? 0) + 1);
      for (const [name, body] of [...rules.entries()]) {
        if ((usage.get(name) ?? 0) <= 1) {
          const expand = (seq: string[]): string[] => seq.flatMap((tok) => (tok === name ? body : [tok]));
          start = expand(start);
          startToks = startToks.flatMap((tok) => {
            if (tok.name !== name) return [tok];
            let pos = tok.start;
            return body.map((b) => {
              const len = expandLen(b);
              const piece = { name: b, start: pos, end: pos + len };
              pos += len;
              return piece;
            });
          });
          for (const [other, otherBody] of rules.entries()) {
            if (other !== name) rules.set(other, expand(otherBody));
          }
          rules.delete(name);
          inlinedNames.push(name);
          inlined = true;
        }
      }
    }
    const sequences: string[][] = [start, ...rules.values()];
    // 候補は重ならない出現で評価する
    let best: { pair: [string, string]; count: number } | null = null;
    const seen = new Set<string>();
    for (const seq of sequences) {
      for (let i = 0; i + 1 < seq.length; i++) {
        const pair: [string, string] = [seq[i], seq[i + 1]];
        const key = pair.join(" ");
        if (seen.has(key)) continue;
        seen.add(key);
        let count = 0;
        for (const s of sequences) {
          let j = 0;
          while (j + 1 < s.length) {
            if (s[j] === pair[0] && s[j + 1] === pair[1]) {
              count++;
              j += 2;
            } else j++;
          }
        }
        if (count >= 2 && (best === null || count > best.count)) best = { pair, count };
      }
    }
    if (best === null) break;
    const name = `R${nextRule++}`;
    const [x, y] = best.pair;
    const replace = (seq: string[]): string[] => {
      const out: string[] = [];
      let i = 0;
      while (i < seq.length) {
        if (i + 1 < seq.length && seq[i] === x && seq[i + 1] === y) {
          out.push(name);
          i += 2;
        } else {
          out.push(seq[i]);
          i++;
        }
      }
      return out;
    };
    start = replace(start);
    {
      const out: Tok[] = [];
      let i = 0;
      while (i < startToks.length) {
        if (i + 1 < startToks.length && startToks[i].name === x && startToks[i + 1].name === y) {
          out.push({ name, start: startToks[i].start, end: startToks[i + 1].end });
          i += 2;
        } else {
          out.push(startToks[i]);
          i++;
        }
      }
      startToks = out;
    }
    for (const [other, body] of rules.entries()) rules.set(other, replace(body));
    rules.set(name, [x, y]);
    frames.push(sf(input, spanRow(),
      `二つ組「${x} ${y}」が ${best.count} 回現れる → 規則 ${name} → ${x} ${y} を作って全て置き換える。下段の ${name} が占める区間(─ の幅)が上段の出現位置と対応し、S は [${start.join(" ")}] になった`,
      spanMarks(new Set([name]), "matching"), spanMarks(new Set([name]), "matched")));
  }
  if (inlinedNames.length > 0) {
    frames.push(sf(input, spanRow(),
      `規則 ${inlinedNames.join("、")} は使用回数が 1 回になったため展開して削除する(規則の有用性の条件)。残る規則は全て 2 回以上使われ、同じ二つ組も文法中に重複しない`));
  }
  const expandRule = (tok: string): string => (rules.has(tok) ? (rules.get(tok) ?? []).map(expandRule).join("") : tok);
  const expanded = start.map(expandRule).join("");
  frames.push(sf(input, spanRow(),
    `結論: 文法は ${grammarText()}。下段の S の各トークンが入力の半分ずつを占め、展開すると「${expanded}」(${expanded.length} 文字)に戻る。繰り返し構造が階層化された`,
    rangeMarks(0, input.length, "matched"), rangeMarks(0, input.length, "matched")));
  return frames;
}

// ===========================================================================
// ユニグラム言語モデル・トークナイザ: ピース確率の積が最大の分割(Viterbi)
// ===========================================================================

export const B11_UNIGRAM_TEXT = "lowest";
export const B11_UNIGRAM_VOCAB: [string, number][] = [
  ["l", -4.0],
  ["o", -4.0],
  ["w", -4.0],
  ["e", -3.5],
  ["s", -3.5],
  ["t", -3.5],
  ["low", -2.0],
  ["west", -3.0],
  ["est", -2.5],
  ["lowest", -6.0],
];

function unigramSteps(): StringMatchFrame[] {
  const text = B11_UNIGRAM_TEXT;
  const vocab = new Map(B11_UNIGRAM_VOCAB);
  const frames: StringMatchFrame[] = [
    sf(text, B11_UNIGRAM_VOCAB.map(([p, s]) => `${p}:${fmt(s, 1)}`).join(" "), `初期状態: 「${text}」を、学習済み語彙 ${vocab.size} ピース(対数確率つき)で分割する。各ピースが独立に現れると仮定するユニグラムモデルでは、分割のスコアは対数確率の和で、最大化は Viterbi 型 DP で解ける`),
  ];
  const best: number[] = new Array(text.length + 1).fill(-Infinity);
  const back: number[] = new Array(text.length + 1).fill(-1);
  best[0] = 0;
  for (let end = 1; end <= text.length; end++) {
    const candidates: string[] = [];
    for (let startPos = 0; startPos < end; startPos++) {
      const piece = text.slice(startPos, end);
      const score = vocab.get(piece);
      if (score === undefined || best[startPos] === -Infinity) continue;
      candidates.push(`${piece}(${fmt(best[startPos], 1)}${score >= 0 ? "+" : ""}${fmt(score, 1)})`);
      if (best[startPos] + score > best[end]) {
        best[end] = best[startPos] + score;
        back[end] = startPos;
      }
    }
    frames.push(sf(text, `best[${end}]=${fmt(best[end], 2)}`, `先頭 ${end} 文字「${text.slice(0, end)}」までの最良スコア: 候補 ${candidates.join("、")} → best[${end}]=${fmt(best[end], 2)}(直前の区切りは位置 ${back[end]})`, rangeMarks(0, end, "matching")));
  }
  const pieces: string[] = [];
  let pos = text.length;
  while (pos > 0) {
    pieces.unshift(text.slice(back[pos], pos));
    pos = back[pos];
  }
  frames.push(sf(text, pieces.join("|"), `結論: 分割は [${pieces.join(" | ")}] の ${pieces.length} ピースでスコア ${fmt(best[text.length], 2)}。全体を 1 ピースにする案(-6.00)より、よく現れる部品の組合せの方が尤もらしい`, rangeMarks(0, text.length, "matched")));
  return frames;
}

// ===========================================================================
// Snowball ステマー(英語 Porter2): R1/R2 領域と段階的接尾辞規則
// ===========================================================================

export const B11_STEM_WORDS = ["caresses", "ponies", "running", "relational", "generously"];

const SNOWBALL_EXCEPTIONS: Record<string, string> = {
  skis: "ski", skies: "sky", dying: "die", lying: "lie", tying: "tie",
  idly: "idl", gently: "gentl", ugly: "ugli", early: "earli", only: "onli",
  singly: "singl", sky: "sky", news: "news", howe: "howe", atlas: "atlas",
  cosmos: "cosmos", bias: "bias", andes: "andes",
};

function snowballStem(word: string): { stem: string; steps: string[] } {
  const steps: string[] = [];
  if (SNOWBALL_EXCEPTIONS[word]) return { stem: SNOWBALL_EXCEPTIONS[word], steps: ["例外辞書"] };
  if (word.length <= 2) return { stem: word, steps: [] };
  // 子音として扱う y を Y に印付けする
  let w = "";
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    w += ch === "y" && (i === 0 || "aeiouy".includes(word[i - 1])) ? "Y" : ch;
  }
  const isVowel = (s: string, i: number): boolean => "aeiouy".includes(s[i]);
  const regionStart = (s: string, from: number): number => {
    for (let i = Math.max(1, from + 1); i < s.length; i++) {
      if (!isVowel(s, i) && isVowel(s, i - 1)) return i + 1;
    }
    return s.length;
  };
  let r1: number;
  if (w.startsWith("gener") || w.startsWith("arsen")) r1 = 5;
  else if (w.startsWith("commun")) r1 = 6;
  else r1 = regionStart(w, 0);
  const r2 = regionStart(w, r1);
  const apply = (next: string, label: string): void => {
    if (next !== w) {
      steps.push(`${label}: ${w.replace(/Y/g, "y")}→${next.replace(/Y/g, "y")}`);
      w = next;
    }
  };
  // Step 0
  for (const suf of ["'s'", "'s", "'"]) {
    if (w.endsWith(suf)) {
      apply(w.slice(0, -suf.length), "Step0");
      break;
    }
  }
  // Step 1a
  if (w.endsWith("sses")) apply(`${w.slice(0, -4)}ss`, "Step1a");
  else if (w.endsWith("ied") || w.endsWith("ies")) {
    const stemPart = w.slice(0, -3);
    apply(stemPart + (stemPart.length > 1 ? "i" : "ie"), "Step1a");
  } else if (w.endsWith("us") || w.endsWith("ss")) {
    // 何もしない
  } else if (w.endsWith("s")) {
    let hasVowel = false;
    for (let i = 0; i < w.length - 2; i++) if (isVowel(w, i)) hasVowel = true;
    if (hasVowel) apply(w.slice(0, -1), "Step1a");
  }
  // Step 1b
  const shortSyllable = (s: string, end: number): boolean => {
    if (end >= 3) {
      const a = end - 3;
      return !isVowel(s, a) && isVowel(s, a + 1) && !isVowel(s, a + 2) && !"wxY".includes(s[a + 2]);
    }
    return end === 2 && isVowel(s, 0) && !isVowel(s, 1);
  };
  let handled1b = false;
  for (const suf of ["eedly", "eed"]) {
    if (w.endsWith(suf)) {
      if (w.length - suf.length >= r1) apply(`${w.slice(0, -suf.length)}ee`, "Step1b");
      handled1b = true;
      break;
    }
  }
  if (!handled1b) {
    for (const suf of ["ingly", "edly", "ing", "ed"]) {
      if (w.endsWith(suf)) {
        const stemPart = w.slice(0, -suf.length);
        if ([...stemPart].some((_, i) => isVowel(stemPart, i))) {
          let next = stemPart;
          if (/(at|bl|iz)$/.test(next)) next += "e";
          else if (/(bb|dd|ff|gg|mm|nn|pp|rr|tt)$/.test(next)) next = next.slice(0, -1);
          else if (r1 >= next.length && shortSyllable(next, next.length)) next += "e";
          apply(next, "Step1b");
        }
        break;
      }
    }
  }
  // Step 1c
  if ((w.endsWith("y") || w.endsWith("Y")) && w.length > 2 && !isVowel(w, w.length - 2)) {
    apply(`${w.slice(0, -1)}i`, "Step1c");
  }
  // Step 2 / 3 / 4: 最長一致の接尾辞だけを対象にする
  const tableStep = (table: [string, string][], region: number, label: string, cond?: (suf: string, s: string) => boolean): void => {
    const sorted = [...table].sort((a, b) => b[0].length - a[0].length);
    for (const [suf, repl] of sorted) {
      if (w.endsWith(suf)) {
        if (w.length - suf.length >= region && (cond === undefined || cond(suf, w))) {
          apply(w.slice(0, -suf.length) + repl, label);
        }
        return;
      }
    }
  };
  tableStep(
    [["ational", "ate"], ["tional", "tion"], ["enci", "ence"], ["anci", "ance"], ["abli", "able"],
     ["entli", "ent"], ["izer", "ize"], ["ization", "ize"], ["alli", "al"], ["fulness", "ful"],
     ["ousli", "ous"], ["ousness", "ous"], ["alness", "al"], ["iviti", "ive"], ["biliti", "ble"],
     ["fulli", "ful"], ["lessli", "less"], ["logi", "log"]],
    r1, "Step2",
    (suf, s) => suf !== "logi" || s[s.length - 5] === "l",
  );
  tableStep(
    [["ational", "ate"], ["tional", "tion"], ["alize", "al"], ["icate", "ic"], ["iciti", "ic"],
     ["ical", "ic"], ["ness", ""], ["ful", ""]],
    r1, "Step3",
  );
  if (w.endsWith("ative") && w.length - 5 >= r2) apply(w.slice(0, -5), "Step3");
  tableStep(
    [["al", ""], ["ance", ""], ["ence", ""], ["er", ""], ["ic", ""], ["able", ""], ["ible", ""],
     ["ant", ""], ["ement", ""], ["ment", ""], ["ent", ""], ["ion", ""], ["ism", ""], ["ate", ""],
     ["iti", ""], ["ous", ""], ["ive", ""], ["ize", ""]],
    r2, "Step4",
    (suf, s) => suf !== "ion" || "st".includes(s[s.length - 4]),
  );
  // Step 5
  if (w.endsWith("e")) {
    const ePos = w.length - 1;
    if (ePos >= r2 || (ePos >= r1 && !shortSyllable(w, ePos))) apply(w.slice(0, -1), "Step5");
  } else if (w.endsWith("ll") && w.length - 1 >= r2) {
    apply(w.slice(0, -1), "Step5");
  }
  return { stem: w.replace(/Y/g, "y"), steps };
}

function snowballSteps(): StringMatchFrame[] {
  const words = B11_STEM_WORDS;
  // R1/R2 の境界を relational 上に | で示す(境界位置は定義どおり計算する)。
  const demo = "relational";
  const isVowel = (ch: string): boolean => "aeiouy".includes(ch);
  const regionStart = (from: number): number => {
    for (let i = Math.max(1, from + 1); i < demo.length; i++) {
      if (!isVowel(demo[i]) && isVowel(demo[i - 1])) return i + 1;
    }
    return demo.length;
  };
  const r1 = regionStart(0);
  const r2 = regionStart(r1);
  const marked = `${demo.slice(0, r1)}|${demo.slice(r1, r2)}|${demo.slice(r2)}`;
  const barRow = [...marked].map((ch) => (ch === "|" ? "|" : " ")).join("");
  const frames: StringMatchFrame[] = [
    sf(marked, barRow,
      `初期状態: ${words.length} 語を Snowball(英語 Porter2)で語幹化する。母音の後ろから始まる領域 R1・R2 を先に決め、「接尾辞が R1/R2 の中にあるときだけ」書き換えることで、短い語を壊しすぎない。例「${demo}」では左の | からが R1、右の | からが R2`,
      marksAt([r1, r2 + 1], "matching"), marksAt([r1, r2 + 1], "matching")),
  ];
  const stems: string[] = [];
  for (const word of words) {
    const { stem, steps } = snowballStem(word);
    stems.push(stem);
    if (steps.length === 0) {
      frames.push(sf(word, stem, `「${word}」→「${stem}」(規則に当たらずそのまま)`,
        rangeMarks(0, word.length, "matched"), rangeMarks(0, stem.length, "matched")));
      continue;
    }
    steps.forEach((step, idx) => {
      const match = step.match(/^(Step\w+): (.+)→(.+)$/);
      const label = match?.[1] ?? step;
      const before = match?.[2] ?? word;
      const after = match?.[3] ?? stem;
      // 共通接頭辞は列をそろえて残し、変わる接尾辞だけを色で切り分ける。
      let common = 0;
      while (common < Math.min(before.length, after.length) && before[common] === after[common]) common++;
      const last = idx === steps.length - 1;
      frames.push(sf(before, after,
        `「${word}」 ${label}: 接尾辞「${before.slice(common)}」→「${after.slice(common) === "" ? "∅" : after.slice(common)}」で ${before}→${after}${last ? `。語幹は「${stem}」` : ""}`,
        rangeMarks(common, before.length, "mismatch", rangeMarks(0, common, "matched")),
        rangeMarks(common, after.length, "matching", rangeMarks(0, common, "matched"))));
    });
  }
  const demoStem = stems[words.indexOf(demo)];
  frames.push(sf(demo, demoStem,
    `結論: ${words.join(" / ")} → ${stems.join(" / ")}。上段「${demo}」のうち下段「${demoStem}」と列がそろう部分が残り、接尾辞が落ちた。辞書なしの規則だけで活用・派生の違いを吸収するが、結果は必ずしも実在する語ではない`,
    rangeMarks(demoStem.length, demo.length, "mismatch", rangeMarks(0, demoStem.length, "matched")),
    rangeMarks(0, demoStem.length, "matched")));
  return frames;
}

// ===========================================================================
// Lancaster ステマー: 規則を繰り返し適用する攻撃的な語幹化(規則表の縮小版)
// ===========================================================================

const LANCASTER_RULES: [string, string][] = [
  ["ational", ""], ["fulness", ""], ["ousness", ""], ["iveness", ""], ["tional", ""],
  ["biliti", ""], ["lessli", ""], ["entli", ""], ["ation", ""], ["ator", ""],
  ["alism", ""], ["aliti", ""], ["ousli", ""], ["iviti", ""], ["enci", ""],
  ["anci", ""], ["abli", ""], ["izer", ""], ["alli", ""], ["logi", ""],
  ["ness", ""], ["ment", ""], ["ance", ""], ["ence", ""], ["able", ""],
  ["ible", ""], ["ally", ""], ["edly", ""], ["ing", ""], ["ies", "i"],
  ["sses", "ss"], ["ous", ""], ["ive", ""], ["ity", ""], ["ed", ""],
  ["ly", ""], ["es", ""], ["s", ""], ["e", ""],
];

function lancasterStem(word: string): { stem: string; steps: string[] } {
  let w = word;
  const steps: string[] = [];
  for (let iter = 0; iter < 10; iter++) {
    let applied = false;
    const sorted = [...LANCASTER_RULES].sort((a, b) => b[0].length - a[0].length);
    for (const [suf, repl] of sorted) {
      if (!w.endsWith(suf)) continue;
      const stemPart = w.slice(0, -suf.length) + repl;
      if (stemPart.length < 3) continue;
      if (suf === "s" && (w.endsWith("ss") || w.endsWith("us"))) continue;
      if (suf === "e" && stemPart.length < 4) continue;
      let next = stemPart;
      if ((suf === "ing" || suf === "ed" || suf === "edly") && next.length >= 2 &&
          next[next.length - 1] === next[next.length - 2] && !"aeiou".includes(next[next.length - 1])) {
        next = next.slice(0, -1);
      }
      steps.push(`-${suf}→${repl === "" ? "∅" : repl}: ${w}→${next}`);
      w = next;
      applied = true;
      break;
    }
    if (!applied) break;
  }
  return { stem: w, steps };
}

function lancasterSteps(): StringMatchFrame[] {
  const words = B11_STEM_WORDS;
  const text = words.join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, "", `初期状態: Snowball と同じ ${words.length} 語を、規則を繰り返し適用する攻撃的な方式で語幹化する。規則表は Paice/Husk の完全版の抜粋ではなく、Porter 系の接尾辞を借りた縮小モデル(${LANCASTER_RULES.length} 規則)なので、出力が Lancaster 完全版と一致する保証はない`),
  ];
  const stems: string[] = [];
  words.forEach((word, i) => {
    const { stem, steps } = lancasterStem(word);
    stems.push(stem);
    const starts: number[] = [];
    let pos = 0;
    for (const x of words) {
      starts.push(pos);
      pos += x.length + 1;
    }
    frames.push(sf(text, stems.join(" "), `「${word}」→「${stem}」(${steps.join("、")})`, rangeMarks(starts[i], starts[i] + word.length, "matched")));
  });
  frames.push(sf(text, stems.join(" "), `結論: ${words.join(" / ")} → ${stems.join(" / ")}。relational→rel のように Snowball より短く切り詰めるため再現率は上がるが、別語同士が衝突しやすい`));
  return frames;
}

// ===========================================================================
// SymSpell: 削除だけを事前生成する高速な綴り訂正
// ===========================================================================

export const B11_SYMSPELL_DICT: [string, number][] = [
  ["spelling", 100],
  ["selling", 80],
  ["spell", 60],
  ["smelling", 50],
  ["spilling", 30],
];
export const B11_SYMSPELL_QUERY = "speling";
export const B11_SYMSPELL_MAX_DIST = 2;

function deletesOf(word: string, depth: number): Set<string> {
  let current = new Set<string>([word]);
  const all = new Set<string>();
  for (let d = 0; d < depth; d++) {
    const next = new Set<string>();
    for (const w of current) {
      for (let i = 0; i < w.length; i++) next.add(w.slice(0, i) + w.slice(i + 1));
    }
    for (const w of next) all.add(w);
    current = next;
  }
  return all;
}

// 転置を1操作と数える制限付きDamerau-Levenshtein距離(OSA)
function damerauLevenshtein(a: string, b: string): number {
  const la = a.length;
  const lb = b.length;
  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[la][lb];
}

function symspellSteps(): StringMatchFrame[] {
  const dict = new Map(B11_SYMSPELL_DICT);
  const query = B11_SYMSPELL_QUERY;
  const maxDist = B11_SYMSPELL_MAX_DIST;
  const index = new Map<string, string[]>();
  for (const word of dict.keys()) {
    for (const del of deletesOf(word, maxDist)) {
      const list = index.get(del) ?? [];
      list.push(word);
      index.set(del, list);
    }
  }
  const queryDeletes = deletesOf(query, maxDist);
  const candidates = new Set<string>();
  if (dict.has(query)) candidates.add(query);
  for (const del of [query, ...queryDeletes]) {
    if (dict.has(del)) candidates.add(del);
    for (const word of index.get(del) ?? []) candidates.add(word);
  }
  const ranked = [...candidates]
    .map((word) => ({ word, dist: damerauLevenshtein(query, word), freq: dict.get(word) ?? 0 }))
    .filter((c) => c.dist <= maxDist)
    .sort((x, y) => x.dist - y.dist || y.freq - x.freq);
  // 両側から削除して至る共通形を最長で選ぶ(削除位置を · で示すための対応付け)。
  const commonDelete = (a: string, b: string): string => {
    const fromA = new Set([a, ...deletesOf(a, maxDist)]);
    const common = [b, ...deletesOf(b, maxDist)].filter((w) => fromA.has(w));
    return common.sort((x, y) => y.length - x.length || x.localeCompare(y))[0] ?? "";
  };
  const gapRow = (word: string, common: string): { row: string; deleted: string[]; marks: Marks } => {
    const cells: string[] = [];
    const deleted: string[] = [];
    const marks: Marks = {};
    let k = 0;
    [...word].forEach((ch, i) => {
      if (k < common.length && ch === common[k]) {
        cells.push(ch);
        marks[i] = "matched";
        k++;
      } else {
        cells.push("·");
        deleted.push(ch);
        marks[i] = "mismatch";
      }
    });
    return { row: cells.join(""), deleted, marks };
  };
  const top = ranked[0];
  const topGap = gapRow(top.word, commonDelete(query, top.word));
  const frames: StringMatchFrame[] = [
    sf(query, topGap.row,
      `初期状態: 辞書 ${dict.size} 語(頻度つき)について、最大 ${maxDist} 文字削除した形を全て索引に登録済み(${index.size} キー)。例えば「${top.word}」から · の位置の文字を消した形がクエリ「${query}」そのものになる。挿入・置換・転置も「両側から削除して共通形に至る」ことで拾えるのが SymSpell の要点`,
      rangeMarks(0, query.length, "matching"), topGap.marks),
    sf(query, [...queryDeletes].sort()[0],
      `クエリ「${query}」の削除形 ${queryDeletes.size} 個(下段はその 1 例)を作り、辞書そのものと削除索引の両方を引く。辞書全語との距離計算はしない`,
      rangeMarks(0, query.length, "matching"), {}),
  ];
  for (const cand of ranked) {
    const common = commonDelete(query, cand.word);
    const fromQuery = gapRow(query, common);
    const fromCand = gapRow(cand.word, common);
    const delText = (deleted: string[]): string => (deleted.length > 0 ? `「${deleted.join("」「")}」を消す` : "何も消さない");
    frames.push(sf(query, cand.word,
      `候補「${cand.word}」: クエリは ${delText(fromQuery.deleted)}、候補は ${delText(fromCand.deleted)} と、どちらも共通削除形「${common}」に至る(赤い文字が削除箇所で、残りの文字が順序どおり対応する)。索引で拾えた候補だけ編集距離で検証すると距離 ${cand.dist}・頻度 ${cand.freq}`,
      fromQuery.marks, fromCand.marks));
  }
  frames.push(sf(query, `${top.word} d=${top.dist}`,
    `候補を距離の小さい順・同距離は頻度の高い順に並べる: ${ranked.map((c) => `${c.word}(d=${c.dist},f=${c.freq})`).join(" > ")}`,
    rangeMarks(0, query.length, "matching"), rangeMarks(0, top.word.length, "matched")));
  frames.push(sf(query, top.word,
    `結論: 最有力の訂正は「${top.word}」(距離 ${top.dist})。削除形の索引化により、検索時はクエリの削除形を引くだけで済む`,
    rangeMarks(0, query.length, "matched"), rangeMarks(0, top.word.length, "matched")));
  return frames;
}

// ===========================================================================
// 最小 DAWG: 同じ接尾辞集合を持つ状態を統合した最小決定性オートマトン
// ===========================================================================

export const B11_DAWG_WORDS = ["cat", "cats", "dog", "dogs"];

type DawgNode = { final: boolean; children: Map<string, number> };

function minimalDawgSteps(): StringMatchFrame[] {
  const words = B11_DAWG_WORDS;
  const nodes: DawgNode[] = [{ final: false, children: new Map() }];
  for (const word of words) {
    let node = 0;
    for (const ch of word) {
      let child = nodes[node].children.get(ch);
      if (child === undefined) {
        child = nodes.length;
        nodes.push({ final: false, children: new Map() });
        nodes[node].children.set(ch, child);
      }
      node = child;
    }
    nodes[node].final = true;
  }
  // ボトムアップに署名で統合する
  const canon = new Array<number>(nodes.length).fill(-1);
  const register = new Map<string, number>();
  const visit = (id: number): number => {
    const node = nodes[id];
    const parts = [...node.children.entries()].sort().map(([ch, child]) => `${ch}>${visit(child)}`);
    const signature = `${node.final ? "F" : "-"}|${parts.join(",")}`;
    const existing = register.get(signature);
    if (existing !== undefined) {
      canon[id] = existing;
      return existing;
    }
    const newId = register.size;
    register.set(signature, newId);
    canon[id] = newId;
    return newId;
  };
  visit(0);
  const stateCount = register.size;
  // 状態を根から BFS で振り直して遷移表を作る
  const transitions: { from: number; ch: string; to: number }[] = [];
  const finals = new Set<number>();
  {
    const idMap = new Map<number, number>([[canon[0], 0]]);
    const queue: number[] = [0]; // トライ頂点 id(代表)
    const representative = new Map<number, number>();
    nodes.forEach((_, id) => {
      if (!representative.has(canon[id])) representative.set(canon[id], id);
    });
    while (queue.length > 0) {
      const trieId = queue.shift() as number;
      const from = idMap.get(canon[trieId]) as number;
      if (nodes[trieId].final) finals.add(from);
      for (const [ch, child] of [...nodes[trieId].children.entries()].sort()) {
        if (!idMap.has(canon[child])) {
          idMap.set(canon[child], idMap.size);
          queue.push(representative.get(canon[child]) as number);
        }
        transitions.push({ from, ch, to: idMap.get(canon[child]) as number });
      }
    }
  }
  const transText = transitions.map((t) => `${t.from}-${t.ch}>${t.to}`).join(" ");
  // トライの 1 語分の鎖: ●─c─●─a─◎(◎ は受理状態)。下段は根を共有するので └ から始める。
  const chain = (word: string, lower: boolean): string => {
    let row = lower ? "└" : "●";
    [...word].forEach((ch, i) => {
      const isFinal = words.includes(word.slice(0, i + 1));
      row += `─${ch}─${isFinal ? "◎" : "●"}`;
    });
    return row;
  };
  const catChain = chain(words[1], false);
  const dogChain = chain(words[3], true);
  // 最小 DAWG の図: 上段は根から最初の遷移をたどる鎖、下段は残りの枝が上段の状態へ合流する(⤴)。
  const diagram = (): { top: string; bottom: string; topMarks: Marks; bottomMarks: Marks } => {
    const outgoing = new Map<number, { ch: string; to: number }[]>();
    for (const t of transitions) outgoing.set(t.from, [...(outgoing.get(t.from) ?? []), t]);
    const topStates: number[] = [0];
    const topLabels: string[] = [];
    for (;;) {
      const next = (outgoing.get(topStates[topStates.length - 1]) ?? [])[0];
      if (!next) break;
      topLabels.push(next.ch);
      topStates.push(next.to);
    }
    const topCells = new Array<string>(topStates.length * 4 - 3).fill("─");
    const topMarks: Marks = {};
    topStates.forEach((state, k) => {
      topCells[k * 4] = String(state);
      if (finals.has(state)) topMarks[k * 4] = "matched";
      if (k < topLabels.length) topCells[k * 4 + 2] = topLabels[k];
    });
    const branch = (outgoing.get(0) ?? [])[1];
    const bottomCells = new Array<string>(topCells.length).fill(" ");
    const bottomMarks: Marks = {};
    bottomCells[0] = "└";
    if (branch) {
      let state = branch.to;
      let label = branch.ch;
      for (let k = 1; ; k++) {
        bottomCells[(k - 1) * 4 + 1] = "─";
        bottomCells[(k - 1) * 4 + 2] = label;
        bottomCells[(k - 1) * 4 + 3] = "─";
        const mergeAt = topStates.indexOf(state);
        if (mergeAt >= 0) {
          bottomCells[mergeAt * 4] = "⤴";
          bottomMarks[mergeAt * 4] = "matching";
          break;
        }
        bottomCells[k * 4] = String(state);
        if (finals.has(state)) bottomMarks[k * 4] = "matched";
        const next = (outgoing.get(state) ?? [])[0];
        if (!next) break;
        label = next.ch;
        state = next.to;
      }
    }
    return { top: topCells.join(""), bottom: bottomCells.join("").trimEnd(), topMarks, bottomMarks };
  };
  const fig = diagram();
  const frames: StringMatchFrame[] = [
    sf(`${words[0]} ${words[1]}`, `${words[2]} ${words[3]}`,
      `初期状態: ${words.length} 語を表す最小 DAWG(決定性非循環有限オートマトン)を作る。まずトライに挿入し、次に「そこから受理できる接尾辞の集合が同じ状態」を統合する(実用の増分構築は辞書順挿入で同じ最小形を直接作る)。上段と下段は接尾辞 s の付き方が同じ組`),
    sf(chain(words[0], false), "",
      `「${words[0]}」をトライに挿入: 根 ● から c・a・t の辺をたどり、末端 ◎ が受理状態`,
      marksAt([2, 6, 10], "matching"), {}),
    sf(catChain, "",
      `「${words[1]}」を挿入: t の先に s の辺と受理状態が 1 つ増えるだけ(共通接頭辞の共有)`,
      marksAt([14], "matching"), {}),
    sf(catChain, chain(words[2], true),
      `「${words[2]}」を挿入: 根から下段へ d・o・g の枝が分かれる。末端 ◎ の形は上段の t の末端とそっくり`,
      {}, marksAt([2, 6, 10], "matching")),
    sf(catChain, dogChain,
      `「${words[3]}」を挿入してトライ完成(${nodes.length} 頂点)。上段と下段で、末端の形が上下にそろっている`,
      {}, marksAt([14], "matching")),
    sf(catChain, dogChain,
      `統合: t と g の末端はどちらも「受理状態で、s で受理状態へ進む」ので同一視でき、s の先の末端同士も統合できる(色の付いた上下の節点が合体する)`,
      marksAt([12, 16], "matching"), marksAt([12, 16], "matching")),
    sf(fig.top, fig.bottom,
      `最小 DAWG ${stateCount} 状態: 下段の枝は g の先で ⤴ の位置、つまり上段の状態 5 へ合流する。状態 5 と 6 が受理状態で、cats も dogs も同じ s の辺を通る`,
      fig.topMarks, fig.bottomMarks),
    sf(fig.top, fig.bottom,
      `結論: 遷移は ${transText}、受理状態 [${[...finals].sort().join(", ")}]。共通接頭辞だけでなく共通接尾辞も共有するので、辞書の格納がトライ(${nodes.length} 頂点)より小さい(${stateCount} 状態)`,
      marksAt([2, 6, 10, 14], "matched", { ...fig.topMarks }),
      marksAt([2, 6, 10], "matched", { ...fig.bottomMarks })),
  ];
  return frames;
}

// ===========================================================================
// Patricia トライ(基数木): 一本道の辺を文字列ラベルに圧縮する
// ===========================================================================

export const B11_PATRICIA_KEYS = ["cat", "car", "card", "care", "dog"];

type PatriciaNode = { final: boolean; children: Map<string, number> };

function patriciaSteps(): StringMatchFrame[] {
  const keys = B11_PATRICIA_KEYS;
  const nodes: PatriciaNode[] = [{ final: false, children: new Map() }];
  const edgeList = (): string => {
    const parts: string[] = [];
    const walk = (id: number, prefix: string): void => {
      for (const [label, child] of [...nodes[id].children.entries()].sort()) {
        parts.push(`${prefix === "" ? "root" : prefix}-${label}${nodes[child].final ? "*" : ""}`);
        walk(child, prefix + label);
      }
    };
    walk(0, "");
    return parts.join(" ");
  };
  // 固定入力に対する 2 行レイアウト: ●=節点、◎=キー終端の節点、*=葉の終端、┬/└=分岐。
  // 上段が ca→r の本線、下段に t・e の枝と根からの dog の枝を置く。
  const stages: { top: string; bottom: string; topMarks: Marks; bottomMarks: Marks; note: string }[] = [
    { top: "●─cat*", bottom: "", topMarks: marksAt([2, 3, 4, 5], "matching"), bottomMarks: {},
      note: "分岐がないので cat 全体が 1 本の辺ラベルになる" },
    { top: "●┬ca─●─r*", bottom: "     └─t*", topMarks: marksAt([2, 3], "matching"), bottomMarks: marksAt([7, 8], "matching"),
      note: "辺 cat* を共通部分 ca で分割し、節点から r* と t* に分かれる" },
    { top: "●┬ca─●─r─◎─d*", bottom: "     └─t*", topMarks: marksAt([11, 12], "matching"), bottomMarks: {},
      note: "r の先に d* が伸び、途中の節点 ◎ が car の終端になる" },
    { top: "●┬ca─●─r─◎─d*", bottom: "     └─t*└─e*", topMarks: {}, bottomMarks: marksAt([11, 12], "matching"),
      note: "car の節点から e* の枝が分かれる(d* と e* が兄弟)" },
    { top: "●┬ca─●─r─◎─d*", bottom: "└dog*└─t*└─e*", topMarks: {}, bottomMarks: marksAt([1, 2, 3, 4], "matching"),
      note: "根から dog* の辺が下段に分かれる(ca の本線とは根でのみ接する)" },
  ];
  const frames: StringMatchFrame[] = [
    sf(`${keys[0]} ${keys[1]} ${keys[2]}`, `${keys[3]} ${keys[4]}`,
      `初期状態: ${keys.length} キーを Patricia トライ(基数木)に挿入する。分岐しない一本道は 1 本の辺に文字列ラベルとしてまとめ、途中で分かれるときだけ辺を分割する(● 節点、◎ キー終端の節点、* 葉の終端)`)];
  keys.forEach((key, idx) => {
    let node = 0;
    let rest = key;
    for (;;) {
      if (rest === "") {
        nodes[node].final = true;
        break;
      }
      let foundLabel: string | null = null;
      let foundChild = -1;
      for (const [label, child] of nodes[node].children.entries()) {
        if (label[0] === rest[0]) {
          foundLabel = label;
          foundChild = child;
          break;
        }
      }
      if (foundLabel === null) {
        const leaf = nodes.length;
        nodes.push({ final: true, children: new Map() });
        nodes[node].children.set(rest, leaf);
        break;
      }
      let common = 0;
      while (common < foundLabel.length && common < rest.length && foundLabel[common] === rest[common]) common++;
      if (common === foundLabel.length) {
        node = foundChild;
        rest = rest.slice(common);
        continue;
      }
      // 辺を共通部分で分割する
      const mid = nodes.length;
      nodes.push({ final: common === rest.length, children: new Map() });
      nodes[node].children.delete(foundLabel);
      nodes[node].children.set(foundLabel.slice(0, common), mid);
      nodes[mid].children.set(foundLabel.slice(common), foundChild);
      if (common < rest.length) {
        const leaf = nodes.length;
        nodes.push({ final: true, children: new Map() });
        nodes[mid].children.set(rest.slice(common), leaf);
      }
      break;
    }
    const stage = stages[idx];
    frames.push(sf(stage.top, stage.bottom,
      `「${key}」を挿入: ${stage.note}。辺は [${edgeList()}]、頂点 ${nodes.length} 個`,
      stage.topMarks, stage.bottomMarks));
  });
  const last = stages[stages.length - 1];
  frames.push(sf(last.top, last.bottom,
    `結論: 辺は [${edgeList()}]、頂点 ${nodes.length} 個で ${keys.length} キーを格納(圧縮しないトライなら 10 頂点)。辺ラベル ca・dog のように一本道がまとまっているため、検索は辺ラベルとの比較で進み、キー長に対して O(キー長)`,
    marksAt([9, 12], "matched"), marksAt([4, 8, 12], "matched")));
  return frames;
}

// ===========================================================================
// 三進探索木: 各頂点で「小さい/等しい/大きい」の 3 方向に分岐する
// ===========================================================================

export const B11_TST_WORDS = ["cat", "car", "card", "dog", "do"];
export const B11_TST_QUERIES = ["card", "care"];

type TstNode = { ch: string; final: boolean; left: number; mid: number; right: number };

function ternarySearchTreeSteps(): StringMatchFrame[] {
  const words = B11_TST_WORDS;
  const nodes: TstNode[] = [];
  const insert = (id: number, word: string, pos: number): number => {
    if (id < 0) {
      id = nodes.length;
      nodes.push({ ch: word[pos], final: false, left: -1, mid: -1, right: -1 });
    }
    const node = nodes[id];
    if (word[pos] < node.ch) node.left = insert(node.left, word, pos);
    else if (word[pos] > node.ch) node.right = insert(node.right, word, pos);
    else if (pos === word.length - 1) node.final = true;
    else node.mid = insert(node.mid, word, pos + 1);
    return id;
  };
  let root = -1;
  // 固定入力に対する 2 行レイアウト: ─ は中央(一致して次の文字へ)、↙ は左(より小さい)、
  // ↘ は右(より大きい)。上段が c─a─t の中央鎖と右枝 d─o─g、下段が t の左枝 r─d。
  const topChain = "c─a─t*  ↘d─o─g*";
  const topChainDo = "c─a─t*  ↘d─o*─g*";
  const bottomChain = "    ↙r─d*";
  const stages: { top: string; bottom: string; topMarks: Marks; bottomMarks: Marks; note: string }[] = [
    { top: "c─a─t*", bottom: "", topMarks: marksAt([0, 2, 4, 5], "matching"), bottomMarks: {},
      note: "c─a─t と中央の辺でつながり、t* が終端" },
    { top: "c─a─t*", bottom: "    ↙r*", topMarks: marksAt([4], "matching"), bottomMarks: marksAt([5, 6], "matching"),
      note: "2 文字目 a まで一致し、3 文字目 r は t より小さいので t の左(↙)に付く" },
    { top: "c─a─t*", bottom: bottomChain, topMarks: {}, bottomMarks: marksAt([7, 8], "matching"),
      note: "r と一致したので中央の辺で d* へ進む" },
    { top: topChain, bottom: bottomChain, topMarks: marksAt([9, 11, 13, 14], "matching"), bottomMarks: {},
      note: "1 文字目 d は根 c より大きいので右(↘)に分かれ、d─o─g と中央鎖を作る" },
    { top: topChainDo, bottom: bottomChain, topMarks: marksAt([12], "matching"), bottomMarks: {},
      note: "d─o とたどって o に終端 * が付く(g* はその先に残る)" },
  ];
  const frames: StringMatchFrame[] = [
    sf(`${words[0]} ${words[1]} ${words[2]}`, `${words[3]} ${words[4]}`,
      `初期状態: ${words.length} 語を三進探索木に入れる。各頂点は 1 文字を持ち、左(↙)=より小さい文字、中央(─)=一致して次の文字へ、右(↘)=より大きい文字、と 3 方向に分岐する(* は語の終端)`)];
  words.forEach((word, idx) => {
    root = insert(root, word, 0);
    const stage = stages[idx];
    frames.push(sf(stage.top, stage.bottom,
      `「${word}」を挿入: ${stage.note}。頂点は ${nodes.length} 個`,
      stage.topMarks, stage.bottomMarks));
  });
  const results: string[] = [];
  for (const query of B11_TST_QUERIES) {
    let id = root;
    let pos = 0;
    const path: string[] = [];
    let found = false;
    while (id >= 0) {
      const node = nodes[id];
      if (query[pos] < node.ch) {
        path.push(`${query[pos]}<${node.ch}→左`);
        id = node.left;
      } else if (query[pos] > node.ch) {
        path.push(`${query[pos]}>${node.ch}→右`);
        id = node.right;
      } else {
        path.push(`${query[pos]}=${node.ch}→中央`);
        if (pos === query.length - 1) {
          found = node.final;
          break;
        }
        pos++;
        id = node.mid;
      }
    }
    results.push(`${query}:${found ? "あり" : "なし"}`);
    // 検索経路 c(上0)→a(上2)→t(上4、左へ)→r(下5)→d(下7)を図の上で塗る。
    const pathTop = marksAt([0, 2], "matched", { [4]: "matching" });
    if (found) {
      frames.push(sf(topChainDo, bottomChain,
        `検索「${query}」: ${path.join("、")} → 終端マークがあり、登録済み。t では r<t なので左枝へ降りるのが要点`,
        pathTop, marksAt([5, 7, 8], "matched")));
    } else {
      frames.push(sf(topChainDo, `${bottomChain}✗e`,
        `検索「${query}」: ${path.join("、")} → d の右に e の枝がなく行き止まりで未登録(✗e)`,
        pathTop, marksAt([5, 7], "matched", { [9]: "mismatch", [10]: "mismatch" })));
    }
  }
  frames.push(sf(topChainDo, bottomChain,
    `結論: 検索結果は ${results.join(" ")}。頂点 ${nodes.length} 個で ${words.length} 語を格納し、トライの配列子ポインタを持たずに済み、二分探索木より文字列の共通接頭辞を活かせる`,
    marksAt([5, 12, 15], "matched"), marksAt([8], "matched")));
  return frames;
}

// ===========================================================================
// 算術符号化: メッセージ全体を [0,1) の小区間に対応付ける
// ===========================================================================

export const B11_ARITH_TEXT = "ABAC";
export const B11_ARITH_PROBS: [string, number][] = [["A", 0.5], ["B", 0.25], ["C", 0.25]];

function arithmeticSteps(): StringMatchFrame[] {
  const text = B11_ARITH_TEXT;
  const probs = new Map(B11_ARITH_PROBS);
  const order = B11_ARITH_PROBS.map(([s]) => s);
  const cum = new Map<string, number>();
  {
    let acc = 0;
    for (const s of order) {
      cum.set(s, acc);
      acc += probs.get(s) ?? 0;
    }
  }
  const frames: StringMatchFrame[] = [
    sf(text, "[0.000000, 1.000000)", `初期状態: 「${text}」を確率 ${B11_ARITH_PROBS.map(([s, p]) => `${s}:${p}`).join(" ")} で算術符号化する。区間 [0,1) を確率比で割り、記号を読むごとにその記号の小区間へ狭めていく`),
  ];
  let low = 0;
  let high = 1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const width = high - low;
    const newLow = low + width * (cum.get(ch) ?? 0);
    const newHigh = newLow + width * (probs.get(ch) ?? 0);
    low = newLow;
    high = newHigh;
    frames.push(sf(text, `[${fmt(low, 6)}, ${fmt(high, 6)})`, `${i + 1} 記号目「${ch}」(確率 ${probs.get(ch)}): 区間を [${fmt(low, 6)}, ${fmt(high, 6)}) へ狭める。幅は ${fmt(high - low, 6)}`, rangeMarks(0, i + 1, "matched")));
  }
  const tag = (low + high) / 2;
  frames.push(sf(text, `tag=${fmt(tag, 8)}`, `結論: 区間 [${fmt(low, 6)}, ${fmt(high, 6)})(幅 ${fmt(high - low, 6)} = 確率の積)の中の任意の数、例えば中央値 ${fmt(tag, 8)} が符号になる。復号は同じ区間分割をたどる。実用実装は整数の範囲符号化で有限精度を扱う`, rangeMarks(0, text.length, "matched")));
  return frames;
}

// ===========================================================================
// Golomb-Rice 符号: 商を単進符号、剰余を固定長で書く
// ===========================================================================

export const B11_GOLOMB_VALUES = [5, 2, 9, 0, 7];
export const B11_GOLOMB_K = 2;

function golombRiceSteps(): StringMatchFrame[] {
  const values = B11_GOLOMB_VALUES;
  const k = B11_GOLOMB_K;
  const text = values.join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, "", `初期状態: 非負整数 ${values.length} 個を Rice 符号(k=${k}、割る数は 2^${k}=${2 ** k})で符号化する。各値 v を商 q=v÷${2 ** k} と剰余 r に分け、q は「1 を q 個 + 0」の単進符号、r は ${k} ビット固定長で書く`),
  ];
  let out = "";
  values.forEach((v, i) => {
    const q = Math.floor(v / 2 ** k);
    const r = v % 2 ** k;
    const code = `${"1".repeat(q)}0${bits(r, k)}`;
    out += code;
    frames.push(sf(text, out, `値 ${v}: q=${q}、r=${r} → 単進「${"1".repeat(q)}0」+ 剰余「${bits(r, k)}」= ${code}(累計 ${out.length} ビット)`, {}, rangeMarks(out.length - code.length, out.length, "matched")));
    void i;
  });
  frames.push(sf(text, out, `結論: 符号は ${out} の ${out.length} ビット。小さい値ほど短く、幾何分布に近いデータ(残差など)で効率がよい。k は分布の広がりに合わせて選ぶ`, rangeMarks(0, text.length, "matched"), rangeMarks(0, out.length, "matched")));
  return frames;
}

// ===========================================================================
// Elias gamma 符号: ビット長の単進符号 + 本体
// ===========================================================================

export const B11_ELIAS_VALUES = [1, 2, 3, 5, 9];

function eliasGammaSteps(): StringMatchFrame[] {
  const values = B11_ELIAS_VALUES;
  const text = values.join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, "", `初期状態: 正整数 ${values.length} 個を Elias gamma 符号で符号化する。値 v の二進表記のビット長を L として、0 を L-1 個並べた後に v の二進表記そのものを書く。パラメータなしで小さい値ほど短い`),
  ];
  let out = "";
  for (const v of values) {
    const bin = v.toString(2);
    const code = `${"0".repeat(bin.length - 1)}${bin}`;
    out += code;
    frames.push(sf(text, out, `値 ${v}: 二進 ${bin}(${bin.length} ビット)→ 0 を ${bin.length - 1} 個 + ${bin} = ${code}(累計 ${out.length} ビット)`, {}, rangeMarks(out.length - code.length, out.length, "matched")));
  }
  frames.push(sf(text, out, `結論: 符号は ${out} の ${out.length} ビット。復号は先頭の 0 の個数からビット長が分かるので、区切りなしに連続して読める(接頭辞符号)`, rangeMarks(0, text.length, "matched"), rangeMarks(0, out.length, "matched")));
  return frames;
}

// ===========================================================================
// 可変長バイト符号化: 7 ビットずつ、継続ビット付きで詰める
// ===========================================================================

export const B11_VBYTE_VALUES = [5, 300, 16384, 127];

function variableByteSteps(): StringMatchFrame[] {
  const values = B11_VBYTE_VALUES;
  const text = values.join(" ");
  const hex = (bs: number[]): string => bs.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
  const frames: StringMatchFrame[] = [
    sf(text, "", `初期状態: 非負整数 ${values.length} 個を可変長バイト符号化する。値を 7 ビットずつのグループに分け、上位グループから書き、最後以外のバイトには継続ビット(最上位ビット 1)を立てる`),
  ];
  const allBytes: number[] = [];
  for (const v of values) {
    const groups: number[] = [];
    let x = v;
    do {
      groups.unshift(x & 0x7f);
      x = Math.floor(x / 128);
    } while (x > 0);
    const bs = groups.map((g, i) => (i < groups.length - 1 ? g | 0x80 : g));
    allBytes.push(...bs);
    frames.push(sf(text, hex(allBytes), `値 ${v}: 7 ビットグループ [${groups.join(", ")}] → バイト列 ${hex(bs)}(${bs.length} バイト、累計 ${allBytes.length} バイト)`, {}, rangeMarks(hex(allBytes).length - hex(bs).length, hex(allBytes).length, "matched")));
  }
  frames.push(sf(text, hex(allBytes), `結論: 合計 ${allBytes.length} バイト [${hex(allBytes)}]。127 以下は 1 バイトで済み、転置索引の文書 ID 差分列など「小さい数が多い列」の圧縮に使われる`, rangeMarks(0, text.length, "matched")));
  return frames;
}

export const ZUKAN4_B11_VISUALIZERS: Record<string, () => StringMatchFrame[]> = {
  "morris-pratt-string-matching": morrisPrattSteps,
  "quick-search-sunday-algorithm": sundaySteps,
  "backward-nondeterministic-dawg-matching": bndmSteps,
  "shift-or-algorithm": shiftOrSteps,
  "myers-bit-vector-algorithm": myersSteps,
  "wu-manber-approximate-matching": wuManberSteps,
  "damerau-levenshtein-distance": damerauSteps,
  "jaro-winkler-similarity": jaroWinklerSteps,
  "sequitur-grammar-compression": sequiturSteps,
  "unigram-language-model-tokenizer": unigramSteps,
  "snowball-stemmer": snowballSteps,
  "lancaster-stemmer": lancasterSteps,
  "symspell-spelling-correction": symspellSteps,
  "minimal-dawg-construction": minimalDawgSteps,
  "patricia-trie": patriciaSteps,
  "ternary-search-tree": ternarySearchTreeSteps,
  "arithmetic-coding": arithmeticSteps,
  "golomb-rice-coding": golombRiceSteps,
  "elias-gamma-coding": eliasGammaSteps,
  "variable-byte-encoding": variableByteSteps,
};
