import type { DPFrame, DPTableMeta } from "./dp-visualizers.ts";
import { makeGrid, range } from "./table-grid.ts";

/**
 * 可視化未対応バッチ dp-1(26件)。DPテーブル型を属性表として再利用する。
 * comparing = いま検討中 / pivot = 採用・更新 / settled = 入力・確定 /
 * swapping = 追い出し・棄却・被覆済み / idle = 未処理。
 * すべて小さい固定入力で実際の計算を行い、乱数は使わない(固定入力のみ)。
 */

const fmt = (v: number, digits = 2): string => {
  const s = v.toFixed(digits);
  return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
};
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const list = (xs: readonly (number | string)[]): string => (xs.length ? xs.join(" ") : "∅");

function combinations<T>(xs: readonly T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (xs.length < k) return [];
  const [head, ...rest] = xs;
  return [...combinations(rest, k - 1).map((c) => [head, ...c]), ...combinations(rest, k)];
}

/** 連立一次方程式をガウス消去で解く(特異なら null)。 */
function solveLinear(matrix: readonly (readonly number[])[], rhs: readonly number[]): number[] | null {
  const n = rhs.length;
  const a = matrix.map((row, i) => [...row, rhs[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[piv][col])) piv = r;
    if (Math.abs(a[piv][col]) < 1e-12) return null;
    [a[col], a[piv]] = [a[piv], a[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = a[r][col] / a[col][col];
      for (let c = col; c <= n; c++) a[r][c] -= f * a[col][c];
    }
  }
  return a.map((row, i) => row[n] / row[i]);
}

type LinConstraint = { a: number[]; b: number };

/**
 * 小さいLP max c·x (A x <= b、任意で等式1本) を頂点列挙で厳密に解く。
 * 分枝カット・相関均衡・切除平面のLP緩和に使う(変数5個以下専用)。
 */
function lpMax(c: readonly number[], cons: readonly LinConstraint[], eq?: LinConstraint): { x: number[]; value: number } {
  const n = c.length;
  const need = eq ? n - 1 : n;
  let best: { x: number[]; value: number } | null = null;
  for (const active of combinations(cons, need)) {
    const rows = [...(eq ? [eq] : []), ...active];
    const x = solveLinear(rows.map((r) => r.a), rows.map((r) => r.b));
    if (!x) continue;
    if (eq && Math.abs(eq.a.reduce((s, v, i) => s + v * x[i], 0) - eq.b) > 1e-7) continue;
    if (!cons.every((r) => r.a.reduce((s, v, i) => s + v * x[i], 0) <= r.b + 1e-7)) continue;
    const value = c.reduce((s, v, i) => s + v * x[i], 0);
    if (!best || value > best.value + 1e-12) best = { x: x.map((v) => (Math.abs(v) < 1e-12 ? 0 : v)), value };
  }
  if (!best) throw new Error("LPに実行可能解がない");
  return best;
}

// ---------------------------------------------------------------------------
// 2Qキャッシュ
// ---------------------------------------------------------------------------
export const TWO_Q_REFS = [1, 2, 3, 1, 4, 5, 1, 2, 6, 1, 2, 7];
export const TWO_Q_CAPACITY = 4;
export const TWO_Q_KIN = 1;
export const TWO_Q_KOUT = 3;

function twoQSteps(): DPFrame[] {
  const g = makeGrid(6, TWO_Q_REFS.length);
  TWO_Q_REFS.forEach((p, i) => g.put(0, i, p, "settled"));
  const frames = [g.snap(`初期状態: 容量${TWO_Q_CAPACITY}、A1in上限Kin=${TWO_Q_KIN}、ゴーストA1out上限Kout=${TWO_Q_KOUT}。新規ページはまず短いFIFOのA1inへ入り、追い出されたIDだけがゴーストに残る。ゴースト再参照で初めて本命LRUのAmへ昇格する`)];
  const a1in: number[] = [];
  const am: number[] = [];
  const a1out: number[] = [];
  let hits = 0;
  TWO_Q_REFS.forEach((p, i) => {
    let result: string;
    let note: string;
    if (am.includes(p)) {
      hits++;
      am.splice(am.indexOf(p), 1);
      am.push(p);
      result = "Amヒット";
      note = `ページ${p}はAmにあるのでMRU末尾へ移動。スキャンで押し出されにくい本命側にいる`;
    } else if (a1in.includes(p)) {
      hits++;
      result = "A1inヒット";
      note = `ページ${p}はA1inにあるが、2Qでは順序を変えない(昇格はゴースト再参照で判定する流儀)`;
    } else if (a1out.includes(p)) {
      a1out.splice(a1out.indexOf(p), 1);
      am.push(p);
      let evicted = "";
      while (a1in.length + am.length > TWO_Q_CAPACITY) {
        const old = am.shift() as number;
        evicted = `。容量超過のためAm最古の${old}を追い出し`;
      }
      result = "ゴースト→Am昇格";
      note = `ページ${p}はゴーストA1outにいた=最近追い出されたのに再参照された。繰り返し使われると分かったのでA1inを経由せずAmへ直接入れる${evicted}`;
    } else {
      a1in.push(p);
      let moved = "";
      while (a1in.length > TWO_Q_KIN) {
        const old = a1in.shift() as number;
        a1out.push(old);
        moved = `。A1inがKin=${TWO_Q_KIN}を超えたので最古の${old}をゴーストA1outへ`;
        while (a1out.length > TWO_Q_KOUT) {
          const dropped = a1out.shift() as number;
          moved += `、ゴースト上限超過で${dropped}の履歴は破棄`;
        }
      }
      result = "ミス→A1in";
      note = `ページ${p}はどこにもない新規ページ。まずA1in末尾へ入れる${moved}`;
    }
    g.put(1, i, result, result.includes("ヒット") ? "pivot" : result.includes("昇格") ? "pivot" : "swapping");
    g.put(2, i, list(a1in));
    g.put(3, i, list(am), "settled");
    g.put(4, i, list(a1out));
    g.put(5, i, hits);
    frames.push(g.snap(`${i + 1}回目の参照${p}: ${result}。${note}。現在 A1in=[${list(a1in)}] Am=[${list(am)}] A1out=[${list(a1out)}]、ヒット累計${hits}/${i + 1}`));
  });
  frames.push(g.snap(`結論: ${TWO_Q_REFS.length}参照でヒット${hits}回、ミス${TWO_Q_REFS.length - hits}回。最終状態 A1in=[${list(a1in)}] Am=[${list(am)}] A1out=[${list(a1out)}]。一度きりのページはA1inとゴーストで処理され、Amの繰り返しページは温存された`));
  return frames;
}

// ---------------------------------------------------------------------------
// AKS素数判定
// ---------------------------------------------------------------------------
export const AKS_N = 7;

function aksSteps(): DPFrame[] {
  const n = AKS_N;
  // 完全べき乗チェック
  const powers: string[] = [];
  for (let b = 2; (1 << b) <= n; b++) {
    const a = Math.round(n ** (1 / b));
    powers.push(`${a}^${b}=${a ** b}`);
  }
  // ord_r(n) > (log2 n)^2 となる最小の r
  const threshold = Math.log2(n) ** 2;
  let r = 2;
  let ord = 0;
  for (; ; r++) {
    if (gcd(n, r) !== 1) continue;
    ord = 1;
    while (Math.pow(n, ord) % r !== 1) ord++;
    if (ord > threshold) break;
  }
  const phi = range(r).filter((i) => i >= 1 && gcd(i, r) === 1).length;
  const aMax = Math.floor(Math.sqrt(phi) * Math.log2(n));
  const cols = aMax + 3;
  const g = makeGrid(4, cols);
  const frames = [g.snap(`初期状態: n=${n}が素数かを確率なしで判定する。核心は多項式合同式 (X+a)^n ≡ X^n+a (mod n, X^r−1) を十分多くのaで確かめること`)];
  g.put(0, 0, powers.join(", "), "settled");
  g.put(1, 0, "完全べき乗でない", "pivot");
  frames.push(g.snap(`手順1 完全べき乗チェック: ${powers.join(", ")} のどれも${n}に一致しない。完全べき乗なら合成数と即断できたが、ここは通過`));
  g.put(0, 1, `r=${r}`, "settled");
  g.put(1, 1, `ord=${ord}`, "pivot");
  g.put(2, 1, fmt(threshold), "comparing");
  frames.push(g.snap(`手順2 rの探索: gcd(${n},${r})=1で、${n}の法${r}での乗法的位数は${ord}。閾値(log2 ${n})^2=${fmt(threshold)}を超える最小のr=${r}を選ぶ`));
  let gcdOk = true;
  for (let a = 2; a <= r; a++) if (gcd(a, n) > 1 && gcd(a, n) < n) gcdOk = false;
  g.put(0, 2, `a=2..${r}`, "settled");
  g.put(1, 2, gcdOk ? "共通因子なし" : "因子発見", "pivot");
  frames.push(g.snap(`手順3 gcdチェック: a=2..${r}のすべてでgcd(a,${n})は1か${n}自身のみ。1より大きく${n}より小さい共通因子はないので、小さい素因数は存在しない`));
  // 多項式 (X+a)^n mod (X^r-1), 係数は mod n。二項係数で直接展開して畳み込む。
  const binom = (nn: number, kk: number): number => {
    let v = 1;
    for (let i = 0; i < kk; i++) v = (v * (nn - i)) / (i + 1);
    return v;
  };
  let allOk = true;
  for (let a = 1; a <= aMax; a++) {
    const coeff = new Array<number>(r).fill(0);
    for (let k = 0; k <= n; k++) {
      // (X+a)^n の X^k 係数 = C(n,k) a^(n-k)、X^r=1で畳む
      coeff[k % r] = (coeff[k % r] + binom(n, k) * a ** (n - k)) % n;
    }
    const rhs = new Array<number>(r).fill(0);
    rhs[n % r] = (rhs[n % r] + 1) % n;
    rhs[0] = (rhs[0] + a) % n;
    const ok = coeff.every((v, i) => ((v % n) + n) % n === rhs[i]);
    if (!ok) allOk = false;
    const c = a + 2;
    g.put(0, c, `a=${a}`, "comparing");
    g.put(1, c, ok ? "合同式成立" : "不成立", ok ? "pivot" : "swapping");
    g.put(2, c, `係数[${coeff.join(",")}]`);
    g.put(3, c, `右辺[${rhs.join(",")}]`);
    frames.push(g.snap(`手順4 a=${a}: (X+${a})^${n} を X^${r}−1 で畳み係数をmod ${n}にすると [${coeff.join(",")}]、右辺 X^${n}+${a} は [${rhs.join(",")}] で${ok ? "一致" : "不一致"}(aは1..⌊√φ(${r})・log2 ${n}⌋=1..${aMax}まで)`));
  }
  frames.push(g.snap(`結論: a=1..${aMax}の全てで多項式合同式が${allOk ? "成立した" : "成立しなかった"}ため、AKSは n=${n} を${allOk ? "素数" : "合成数"}と確定的に判定する。確率的推測は一切使っていない`));
  return frames;
}

// ---------------------------------------------------------------------------
// ARC
// ---------------------------------------------------------------------------
export const ARC_REFS = [1, 2, 3, 4, 1, 5, 1, 2, 6, 1, 2, 3];
export const ARC_CAPACITY = 4;

function arcSteps(): DPFrame[] {
  const c = ARC_CAPACITY;
  const g = makeGrid(7, ARC_REFS.length);
  ARC_REFS.forEach((p, i) => g.put(0, i, p, "settled"));
  const frames = [g.snap(`初期状態: 容量c=${c}。T1=1回だけ参照、T2=複数回参照、B1/B2はそれぞれのゴースト。目標サイズpは0から始め、ゴーストヒットで自動調整する`)];
  const t1: number[] = [];
  const t2: number[] = [];
  const b1: number[] = [];
  const b2: number[] = [];
  let p = 0;
  let hits = 0;
  const replace = (ghostB2Hit: boolean): string => {
    if (t1.length > 0 && (t1.length > p || (ghostB2Hit && t1.length === p))) {
      const old = t1.shift() as number;
      b1.push(old);
      return `T1最古の${old}をB1へ`;
    }
    const old = t2.shift() as number;
    b2.push(old);
    return `T2最古の${old}をB2へ`;
  };
  ARC_REFS.forEach((page, i) => {
    let result: string;
    let note: string;
    if (t1.includes(page) || t2.includes(page)) {
      hits++;
      const from = t1.includes(page) ? t1 : t2;
      from.splice(from.indexOf(page), 1);
      t2.push(page);
      result = "ヒット→T2";
      note = `実データにあったのでT2のMRUへ昇格・移動`;
    } else if (b1.includes(page)) {
      const delta = Math.max(1, Math.round(b2.length / Math.max(1, b1.length)));
      p = Math.min(c, p + delta);
      b1.splice(b1.indexOf(page), 1);
      const ev = t1.length + t2.length >= c ? replace(false) : "空きあり";
      t2.push(page);
      result = "B1ゴーストヒット";
      note = `T1から追い出したページが再参照された=T1を狭めすぎた兆候。pを${delta}増やしてp=${p}とし、${ev}、ページはT2へ復帰`;
    } else if (b2.includes(page)) {
      const delta = Math.max(1, Math.round(b1.length / Math.max(1, b2.length)));
      p = Math.max(0, p - delta);
      b2.splice(b2.indexOf(page), 1);
      const ev = t1.length + t2.length >= c ? replace(true) : "空きあり";
      t2.push(page);
      result = "B2ゴーストヒット";
      note = `T2から追い出したページが再参照された=T2を狭めすぎた兆候。pを${delta}減らしてp=${p}とし、${ev}、ページはT2へ復帰`;
    } else {
      let ev = "空きあり";
      if (t1.length + b1.length >= c) {
        if (t1.length < c) {
          const old = b1.shift() as number;
          ev = `B1最古の${old}の履歴を破棄`;
        } else {
          const old = t1.shift() as number;
          ev = `T1最古の${old}を破棄(ゴーストにも残さない)`;
        }
      } else if (t1.length + t2.length + b1.length + b2.length >= 2 * c) {
        const old = b2.shift() as number;
        ev = `B2最古の${old}の履歴を破棄`;
      }
      if (t1.length + t2.length >= c) ev += `、${replace(false)}`;
      t1.push(page);
      result = "ミス→T1";
      note = `完全な新規ページとしてT1のMRUへ。${ev}`;
    }
    g.put(1, i, result, result.startsWith("ヒット") ? "pivot" : result.includes("ゴースト") ? "comparing" : "swapping");
    g.put(2, i, list(t1));
    g.put(3, i, list(t2), "settled");
    g.put(4, i, list(b1));
    g.put(5, i, list(b2));
    g.put(6, i, p, "pivot");
    frames.push(g.snap(`${i + 1}回目の参照${page}: ${result}。${note}。T1=[${list(t1)}] T2=[${list(t2)}] B1=[${list(b1)}] B2=[${list(b2)}] p=${p}、ヒット累計${hits}/${i + 1}`));
  });
  frames.push(g.snap(`結論: ${ARC_REFS.length}参照でヒット${hits}回。pは最終的に${p}となり、T1=[${list(t1)}] T2=[${list(t2)}]。ゴーストヒットという観測信号だけで配分が自己調整された`));
  return frames;
}

// ---------------------------------------------------------------------------
// B+木 / B木(共通の挿入シミュレーション)
// ---------------------------------------------------------------------------
export const BTREE_INSERTS = [10, 20, 5, 6, 12, 30, 7, 17, 3];
export const BTREE_MAX_KEYS = 3;

type BNode = { keys: number[]; children: BNode[]; leaf: boolean };

function btreeInsert(root: BNode, key: number, maxKeys: number): BNode {
  const insertRec = (node: BNode): { node: BNode; promoted: number | null; right: BNode | null } => {
    if (node.leaf) {
      const keys = [...node.keys, key].sort((a, b) => a - b);
      if (keys.length <= maxKeys) return { node: { keys, children: [], leaf: true }, promoted: null, right: null };
      const mid = Math.floor(keys.length / 2);
      return {
        node: { keys: keys.slice(0, mid), children: [], leaf: true },
        promoted: keys[mid],
        right: { keys: keys.slice(mid + 1), children: [], leaf: true },
      };
    }
    let idx = node.keys.findIndex((k) => key < k);
    if (idx === -1) idx = node.keys.length;
    const res = insertRec(node.children[idx]);
    const children = [...node.children];
    children[idx] = res.node;
    if (res.promoted === null || !res.right) return { node: { keys: node.keys, children, leaf: false }, promoted: null, right: null };
    const keys = [...node.keys.slice(0, idx), res.promoted, ...node.keys.slice(idx)];
    children.splice(idx + 1, 0, res.right);
    if (keys.length <= maxKeys) return { node: { keys, children, leaf: false }, promoted: null, right: null };
    const mid = Math.floor(keys.length / 2);
    return {
      node: { keys: keys.slice(0, mid), children: children.slice(0, mid + 1), leaf: false },
      promoted: keys[mid],
      right: { keys: keys.slice(mid + 1), children: children.slice(mid + 1), leaf: false },
    };
  };
  const res = insertRec(root);
  if (res.promoted === null || !res.right) return res.node;
  return { keys: [res.promoted], children: [res.node, res.right], leaf: false };
}

function btreeLevels(root: BNode): string[] {
  const levels: string[] = [];
  let frontier = [root];
  while (frontier.length) {
    levels.push(frontier.map((n) => `[${n.keys.join(",")}]`).join(" "));
    frontier = frontier.flatMap((n) => n.children);
  }
  return levels;
}

function bTreeSteps(): DPFrame[] {
  const cols = BTREE_INSERTS.length + 2;
  const g = makeGrid(5, cols);
  const frames = [g.snap(`初期状態: 1ノード最大${BTREE_MAX_KEYS}キー。キー列 ${BTREE_INSERTS.join(", ")} を挿入し、あふれたノードは分割して中央キーを親へ押し上げる`)];
  let root: BNode = { keys: [], children: [], leaf: true };
  BTREE_INSERTS.forEach((key, i) => {
    const before = btreeLevels(root).join(" / ");
    root = btreeInsert(root, key, BTREE_MAX_KEYS);
    const levels = btreeLevels(root);
    g.put(0, i, `挿入${key}`, "comparing");
    levels.forEach((lv, d) => g.put(1 + d, i, lv, d === 0 ? "pivot" : "settled"));
    g.put(4, i, `高さ${levels.length}`);
    frames.push(g.snap(`${key}を挿入: ${before} → ${levels.join(" / ")}。ノードが${BTREE_MAX_KEYS}キーを超えたら分割し中央キーが親へ上がるため、全ての葉は同じ深さに揃う`));
  });
  // 探索 12
  const target = 12;
  const path: string[] = [];
  let node: BNode | null = root;
  while (node) {
    path.push(`[${node.keys.join(",")}]`);
    if (node.keys.includes(target)) break;
    if (node.leaf) {
      node = null;
      break;
    }
    let idx = node.keys.findIndex((k) => target < k);
    if (idx === -1) idx = node.keys.length;
    node = node.children[idx];
  }
  const sc = BTREE_INSERTS.length;
  g.put(0, sc, `探索${target}`, "comparing");
  btreeLevels(root).forEach((lv, d) => g.put(1 + d, sc, lv, "settled"));
  g.put(4, sc, path.join("→"), "pivot");
  frames.push(g.snap(`${target}を探索: 根から各ノードのキー範囲で子を選び ${path.join(" → ")} と降りて発見。ノード訪問は${path.length}回だけ(高さ${btreeLevels(root).length})`));
  const all: number[] = [];
  const walk = (n: BNode): void => {
    n.children.forEach((ch, i) => {
      walk(ch);
      if (i < n.keys.length) all.push(n.keys[i]);
    });
    if (n.leaf) all.push(...n.keys);
  };
  walk(root);
  g.put(0, sc + 1, "中順走査", "settled");
  g.put(4, sc + 1, all.join(","), "pivot");
  frames.push(g.snap(`結論: 中順走査で ${all.join(", ")} と昇順に得られ、挿入した${BTREE_INSERTS.length}キー全てが保持されている。高さは${btreeLevels(root).length}で、1ノード複数キーにより木が浅く保たれた`));
  return frames;
}

type BPNode = { keys: number[]; children: BPNode[]; leaf: boolean; next: BPNode | null };

function bPlusSteps(): DPFrame[] {
  const maxKeys = BTREE_MAX_KEYS;
  const inserts = BTREE_INSERTS;
  const cols = inserts.length + 2;
  const g = makeGrid(6, cols);
  const frames = [g.snap(`初期状態: B+木は実データを葉だけに置き、内部ノードは道案内専用。葉同士は連結リストで繋がる。1ノード最大${maxKeys}キーで ${inserts.join(", ")} を挿入する`)];
  let root: BPNode = { keys: [], children: [], leaf: true, next: null };
  // 葉の連結リスト(next)が古いノードを指さないよう、ノードはその場で更新する
  const insertRec = (node: BPNode, key: number): { promoted: number | null; right: BPNode | null } => {
    if (node.leaf) {
      node.keys = [...node.keys, key].sort((a, b) => a - b);
      if (node.keys.length <= maxKeys) return { promoted: null, right: null };
      const mid = Math.ceil(node.keys.length / 2);
      const right: BPNode = { keys: node.keys.slice(mid), children: [], leaf: true, next: node.next };
      node.keys = node.keys.slice(0, mid);
      node.next = right;
      // 分割キー(右葉の最小キー)は葉にも残したまま親へコピーする
      return { promoted: right.keys[0], right };
    }
    let idx = node.keys.findIndex((k) => key < k);
    if (idx === -1) idx = node.keys.length;
    const res = insertRec(node.children[idx], key);
    if (res.promoted === null || !res.right) return { promoted: null, right: null };
    node.keys.splice(idx, 0, res.promoted);
    node.children.splice(idx + 1, 0, res.right);
    if (node.keys.length <= maxKeys) return { promoted: null, right: null };
    const mid = Math.floor(node.keys.length / 2);
    const right: BPNode = { keys: node.keys.slice(mid + 1), children: node.children.slice(mid + 1), leaf: false, next: null };
    const promoted = node.keys[mid];
    node.keys = node.keys.slice(0, mid);
    node.children = node.children.slice(0, mid + 1);
    return { promoted, right };
  };
  const leavesOf = (node: BPNode): BPNode[] => (node.leaf ? [node] : node.children.flatMap(leavesOf));
  const snapshot = (col: number, op: string): string => {
    const leaves = leavesOf(root);
    g.put(0, col, op, "comparing");
    g.put(1, col, root.leaf ? "葉が根" : `[${root.keys.join(",")}]`, "pivot");
    leaves.slice(0, 3).forEach((leaf, i) => g.put(2 + i, col, `[${leaf.keys.join(",")}]`, "settled"));
    g.put(5, col, leaves.map((l) => `[${l.keys.join(",")}]`).join("→"));
    return leaves.map((l) => `[${l.keys.join(",")}]`).join("→");
  };
  inserts.forEach((key, i) => {
    const res = insertRec(root, key);
    if (res.promoted !== null && res.right) {
      root = { keys: [res.promoted], children: [root, res.right], leaf: false, next: null };
    }
    const chain = snapshot(i, `挿入${key}`);
    frames.push(g.snap(`${key}を挿入: 葉の連結は ${chain}。葉があふれると分割し、右葉の最小キーを親へコピー(葉にも残る)して道案内にする`));
  });
  // 範囲検索 6..17: 根から葉へ降り、連結リストを辿る
  const lo = 6;
  const hi = 17;
  let node = root;
  const path: string[] = [];
  while (!node.leaf) {
    path.push(`[${node.keys.join(",")}]`);
    let idx = node.keys.findIndex((k) => lo < k);
    if (idx === -1) idx = node.keys.length;
    node = node.children[idx];
  }
  const found: number[] = [];
  let leaf: BPNode | null = node;
  let leafVisits = 0;
  while (leaf && leaf.keys[0] <= hi) {
    leafVisits++;
    found.push(...leaf.keys.filter((k) => k >= lo && k <= hi));
    leaf = leaf.next;
  }
  const sc = inserts.length;
  snapshot(sc, `範囲${lo}..${hi}`);
  g.put(5, sc, found.join(","), "pivot");
  frames.push(g.snap(`範囲検索${lo}以上${hi}以下: 内部ノード ${path.join(" → ") || "(なし)"} を降りて${lo}を含む葉に着き、あとは葉の連結リストを${leafVisits}葉だけ横に辿って ${found.join(", ")} を得た。内部ノードへ戻る必要がない`));
  const allLeaves = leavesOf(root);
  const allKeys = allLeaves.flatMap((l) => l.keys);
  snapshot(sc + 1, "全葉走査");
  g.put(5, sc + 1, allKeys.join(","), "pivot");
  frames.push(g.snap(`結論: 葉の連結を辿るだけで全${allKeys.length}キーが ${allKeys.join(", ")} と昇順に得られた。点検索は根から降りるだけ、範囲検索は降りた後に横へ辿るだけ、というB+木の利点が確認できた`));
  return frames;
}

// ---------------------------------------------------------------------------
// バンド化アラインメント
// ---------------------------------------------------------------------------
export const BANDED_A = "ACGTACGT";
export const BANDED_B = "ACGTTCGT";
export const BANDED_K = 2;
export const BANDED_MATCH = 2;
export const BANDED_MISMATCH = -1;
export const BANDED_GAP = -2;

function bandedSteps(): DPFrame[] {
  const a = BANDED_A;
  const b = BANDED_B;
  const k = BANDED_K;
  const n = a.length;
  const m = b.length;
  const g = makeGrid(n + 1, m + 1);
  const dp: (number | null)[][] = Array.from({ length: n + 1 }, () => new Array<number | null>(m + 1).fill(null));
  let computed = 0;
  const frames = [g.snap(`初期状態: A=${a} と B=${b} を大域アラインメントする。ただし主対角線から幅k=${k}の帯の外は計算しない(×)。一致+${BANDED_MATCH}、不一致${BANDED_MISMATCH}、ギャップ${BANDED_GAP}`)];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (Math.abs(i - j) > k) {
        g.put(i, j, "×", "swapping");
        continue;
      }
      let v: number;
      if (i === 0 && j === 0) v = 0;
      else if (i === 0) v = (dp[i][j - 1] as number) + BANDED_GAP;
      else if (j === 0) v = (dp[i - 1][j] as number) + BANDED_GAP;
      else {
        const diag = dp[i - 1][j - 1] === null ? -Infinity : (dp[i - 1][j - 1] as number) + (a[i - 1] === b[j - 1] ? BANDED_MATCH : BANDED_MISMATCH);
        const up = dp[i - 1][j] === null ? -Infinity : (dp[i - 1][j] as number) + BANDED_GAP;
        const left = dp[i][j - 1] === null ? -Infinity : (dp[i][j - 1] as number) + BANDED_GAP;
        v = Math.max(diag, up, left);
      }
      dp[i][j] = v;
      computed++;
      g.put(i, j, v, i === n && j === m ? "pivot" : "comparing");
    }
    frames.push(g.snap(`行i=${i}(${i === 0 ? "空" : a[i - 1]})を計算: 帯の中 j=${Math.max(0, i - k)}..${Math.min(m, i + k)} のセルだけを漸化式で埋めた。帯の外は到達不能として×のまま`));
    for (let j = 0; j <= m; j++) if (dp[i][j] !== null && !(i === n && j === m)) g.mark(i, j, "settled");
  }
  const score = dp[n][m] as number;
  frames.push(g.snap(`結論: dp[${n}][${m}]=${score} が最適スコア。計算したセルは${computed}個で、全${(n + 1) * (m + 1)}セルのうち帯の外${(n + 1) * (m + 1) - computed}個を省いた。最適経路が帯内に収まる限り通常のDPと同じ答えになる`));
  return frames;
}

// ---------------------------------------------------------------------------
// バレット還元
// ---------------------------------------------------------------------------
export const BARRETT_M = 97;
export const BARRETT_K = 7;
export const BARRETT_VALUES = [12345, 9999, 16000, 7777, 100];

function barrettSteps(): DPFrame[] {
  const m = BARRETT_M;
  const k = BARRETT_K;
  const mu = Math.floor(4 ** k / m);
  const g = makeGrid(6, BARRETT_VALUES.length);
  BARRETT_VALUES.forEach((a, i) => g.put(0, i, a, "settled"));
  const frames = [g.snap(`初期状態: 法m=${m}(${k}ビット)で剰余を繰り返し取る。事前に μ=⌊4^${k}/${m}⌋=⌊${4 ** k}/${m}⌋=${mu} を1回だけ計算しておく(ここだけ除算を使う)`)];
  BARRETT_VALUES.forEach((a, i) => {
    const qHat = Math.floor((a * mu) / 4 ** k);
    let r = a - qHat * m;
    const r0 = r;
    let corrections = 0;
    while (r >= m) {
      r -= m;
      corrections++;
    }
    while (r < 0) {
      r += m;
      corrections++;
    }
    g.put(1, i, a * mu, "comparing");
    g.put(2, i, qHat, "pivot");
    g.put(3, i, r0);
    g.put(4, i, corrections);
    g.put(5, i, r, "settled");
    frames.push(g.snap(`a=${a}: q̂=⌊(${a}×${mu})/4^${k}⌋=⌊${a * mu}/${4 ** k}⌋=${qHat}(乗算とシフトだけ)。r=${a}−${qHat}×${m}=${r0}、補正を${corrections}回行って剰余${r}。真の商⌊${a}/${m}⌋=${Math.floor(a / m)}との差は${Math.floor(a / m) - qHat}`));
  });
  frames.push(g.snap(`結論: ${BARRETT_VALUES.length}個すべての剰余を除算命令なしで求めた。近似商q̂の誤差は小さく、補正は各回最大でも数回の減算で済む`));
  return frames;
}

// ---------------------------------------------------------------------------
// Belady最適ページ置換
// ---------------------------------------------------------------------------
export const BELADY_REFS = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2];
export const BELADY_FRAMES = 3;

function beladySteps(): DPFrame[] {
  const refs = BELADY_REFS;
  const cap = BELADY_FRAMES;
  const g = makeGrid(3 + cap, refs.length);
  refs.forEach((p, i) => g.put(0, i, p, "settled"));
  const frames = [g.snap(`初期状態: フレーム${cap}個、参照列 ${refs.join(" ")} の全体が未来まで分かっている前提。フォルト時は「次に参照されるまで最も遠い」ページを追い出す`)];
  const mem: (number | null)[] = new Array<number | null>(cap).fill(null);
  let faults = 0;
  refs.forEach((p, i) => {
    let result: string;
    let note: string;
    if (mem.includes(p)) {
      result = "ヒット";
      note = `ページ${p}は既にメモリにある`;
    } else {
      faults++;
      const empty = mem.indexOf(null);
      if (empty !== -1) {
        mem[empty] = p;
        result = "フォルト(空き)";
        note = `空きフレーム${empty + 1}へ読み込む`;
      } else {
        const distances = mem.map((q) => {
          const next = refs.indexOf(q as number, i + 1);
          return next === -1 ? Infinity : next - i;
        });
        const victim = distances.indexOf(Math.max(...distances));
        note = `各ページの次回参照までの距離は ${mem.map((q, s) => `${q}:${distances[s] === Infinity ? "∞" : distances[s]}`).join(", ")}。最も遠い${mem[victim]}を追い出す`;
        mem[victim] = p;
        result = "フォルト(追い出し)";
      }
    }
    g.put(1, i, result, result === "ヒット" ? "pivot" : "swapping");
    mem.forEach((q, s) => g.put(2 + s, i, q === null ? "∅" : q, q === p ? "comparing" : "settled"));
    g.put(2 + cap, i, faults);
    frames.push(g.snap(`${i + 1}回目の参照${p}: ${result}。${note}。メモリ=[${mem.map((q) => (q === null ? "∅" : q)).join(" ")}]、フォルト累計${faults}`));
  });
  frames.push(g.snap(`結論: フォルト総数は${faults}回で、これはこの参照列・フレーム数${cap}で達成可能な理論的最小値。未来を知る前提のため実システムでは実装できず、実用ポリシーの評価基準として使う`));
  return frames;
}

// ---------------------------------------------------------------------------
// Benders分解(施設配置: 開設y / 輸送x)
// ---------------------------------------------------------------------------
export const BENDERS_COSTS = [
  [2, 5, 9],
  [6, 3, 4],
  [8, 7, 2],
  [4, 9, 5],
];
export const BENDERS_CAPS = [6, 6, 6];
export const BENDERS_DEMANDS = [3, 3, 3, 3];
export const BENDERS_OPEN = [8, 8, 8];

type BendersIter = { y: number[]; lb: number; eta: number; q: number; ub: number; cut: string; gap: number };

function bendersIterations(): BendersIter[] {
  const cuts: { a: number; b: number[] }[] = [];
  const iters: BendersIter[] = [];
  let bestUb = Infinity;
  for (let iter = 0; iter < 12; iter++) {
    // マスター: yを列挙(容量の必要条件 Σy>=2 を満たすもの)。etaはカットの最大値。
    let best: { y: number[]; lb: number; eta: number } | null = null;
    for (let mask = 0; mask < 8; mask++) {
      const y = [0, 1, 2].map((j) => (mask >> j) & 1);
      if (y.reduce((s, v) => s + v, 0) < 2) continue;
      const eta = Math.max(0, ...cuts.map((ct) => ct.a - ct.b.reduce((s, v, j) => s + v * y[j], 0)));
      const lb = BENDERS_OPEN.reduce((s, v, j) => s + v * y[j], 0) + eta;
      if (!best || lb < best.lb) best = { y, lb, eta };
    }
    const { y, lb, eta } = best as { y: number[]; lb: number; eta: number };
    // 部分問題: 輸送LP。双対を顧客ごとに1次元で解き、最適性カットを作る。
    // 双対: max Σ d_i u_i − Σ_j Cap_j y_j Σ_i v_ij, v_ij=max(0,u_i−c_ij)。u_iの候補はc_ij。
    let q = 0;
    const us: number[] = [];
    const vs: number[][] = [];
    for (let i = 0; i < 4; i++) {
      let bestObj = -Infinity;
      let bestU = 0;
      let bestV = [0, 0, 0];
      for (const u of [...BENDERS_COSTS[i], 0]) {
        const v = BENDERS_COSTS[i].map((cij) => Math.max(0, u - cij));
        const obj = BENDERS_DEMANDS[i] * u - v.reduce((s, vij, j) => s + BENDERS_CAPS[j] * y[j] * vij, 0);
        if (obj > bestObj) {
          bestObj = obj;
          bestU = u;
          bestV = v;
        }
      }
      q += bestObj;
      us.push(bestU);
      vs.push(bestV);
    }
    const ub = BENDERS_OPEN.reduce((s, v, j) => s + v * y[j], 0) + q;
    bestUb = Math.min(bestUb, ub);
    const cutA = BENDERS_DEMANDS.reduce((s, d, i) => s + d * us[i], 0);
    const cutB = [0, 1, 2].map((j) => BENDERS_CAPS[j] * vs.reduce((s, v) => s + v[j], 0));
    const cutStr = `η≧${cutA}−${cutB.map((v, j) => `${v}y${j + 1}`).join("−")}`;
    iters.push({ y, lb, eta, q, ub: bestUb, cut: cutStr, gap: bestUb - lb });
    if (bestUb - lb <= 1e-9) break;
    cuts.push({ a: cutA, b: cutB });
  }
  return iters;
}

function bendersSteps(): DPFrame[] {
  const iters = bendersIterations();
  const g = makeGrid(7, iters.length);
  const frames = [g.snap(`初期状態: 拠点3か所の開設y(開設費各${BENDERS_OPEN[0]})をマスター問題、顧客4人の輸送x(需要各3、拠点容量各6)を部分問題に分ける。総需要12・容量6なので少なくとも2拠点開く。輸送費は顧客×拠点で ${BENDERS_COSTS.map((r) => `[${r.join(",")}]`).join(" ")}`)];
  iters.forEach((it, i) => {
    g.put(0, i, `y=(${it.y.join(",")})`, "comparing");
    g.put(1, i, BENDERS_OPEN.reduce((s, v, j) => s + v * it.y[j], 0));
    g.put(2, i, it.eta);
    g.put(3, i, it.lb, "pivot");
    g.put(4, i, it.q);
    g.put(5, i, it.ub, "settled");
    g.put(6, i, it.cut);
    frames.push(g.snap(`反復${i + 1}: マスターは y=(${it.y.join(",")}) を選び下界LB=${it.lb}(開設費+η=${it.eta})。部分問題の最小輸送費Q=${it.q} で上界UB=${it.ub}、ギャップ${it.gap}。${it.gap <= 0 ? "下界と上界が一致した" : `双対から最適性カット ${it.cut} を追加して同じ候補を締め上げる`}`));
  });
  const last = iters[iters.length - 1];
  frames.push(g.snap(`結論: ${iters.length}反復でLB=UB=${last.ub} に収束。最適な開設は y=(${last.y.join(",")})、総コスト${last.ub}。カットを足すたびにマスターの下界が真のコストへ近づいた`));
  return frames;
}

// ---------------------------------------------------------------------------
// BLAST(シード&エクステンド)
// ---------------------------------------------------------------------------
export const BLAST_QUERY = "ACGTACGTAC";
export const BLAST_DB = "TTTACGTACGTACTTTGGG";
export const BLAST_K = 3;
export const BLAST_XDROP = 4;

function blastSteps(): DPFrame[] {
  const q = BLAST_QUERY;
  const db = BLAST_DB;
  const k = BLAST_K;
  const kmers = range(q.length - k + 1).map((i) => q.slice(i, i + k));
  const g = makeGrid(6, kmers.length);
  kmers.forEach((km, i) => g.put(0, i, km, "settled"));
  const frames = [g.snap(`初期状態: クエリ=${q}、データベース=${db}。まず長さk=${k}の完全一致シードを探し、見つかった箇所だけをX-drop=${BLAST_XDROP}で延長する(一致+1、不一致−1)`)];
  let bestScore = -Infinity;
  let bestDesc = "";
  kmers.forEach((km, i) => {
    const hits: number[] = [];
    for (let j = 0; j + k <= db.length; j++) if (db.slice(j, j + k) === km) hits.push(j);
    let seedBest = -Infinity;
    let seedInfo = "ヒットなし";
    for (const j of hits) {
      // シード(i,j)から左右へギャップなし延長、ベストからX-drop以上落ちたら打ち切り
      let score = k;
      let best = k;
      let left = 0;
      let right = 0;
      let cur = k;
      for (let d = 1; i - d >= 0 && j - d >= 0; d++) {
        cur += q[i - d] === db[j - d] ? 1 : -1;
        if (cur > best) {
          best = cur;
          left = d;
        }
        if (best - cur > BLAST_XDROP) break;
      }
      cur = best;
      for (let d = k; i + d < q.length && j + d < db.length; d++) {
        cur += q[i + d] === db[j + d] ? 1 : -1;
        if (cur > best) {
          best = cur;
          right = d - k + 1;
        }
        if (best - cur > BLAST_XDROP) break;
      }
      score = best;
      if (score > seedBest) {
        seedBest = score;
        seedInfo = `db位置${j}、左へ${left}・右へ${right}延長`;
      }
    }
    g.put(1, i, hits.length ? hits.join(",") : "なし", hits.length ? "comparing" : "idle");
    g.put(2, i, hits.length ? k : "—");
    g.put(3, i, seedInfo);
    g.put(4, i, hits.length ? seedBest : "—", seedBest > bestScore ? "pivot" : "idle");
    g.put(5, i, hits.length ? (seedBest >= 6 ? "有意なHSP" : "弱い") : "棄却");
    if (seedBest > bestScore) {
      bestScore = seedBest;
      bestDesc = `シード${km}(${seedInfo})`;
    }
    frames.push(g.snap(`シード${km}(クエリ位置${i}): db内のヒットは${hits.length ? hits.join(",") : "なし"}。${hits.length ? `${seedInfo}してHSPスコア${seedBest}` : "延長対象なし"}`));
  });
  frames.push(g.snap(`結論: 最良のHSPはスコア${bestScore}(${bestDesc})。全セルを比べる厳密DPではなく、シードが見つかった箇所だけを延長したため高速だが、シードのない類似は見逃しうる`));
  return frames;
}

// ---------------------------------------------------------------------------
// 分枝カット法(0-1ナップサック + カバー不等式)
// ---------------------------------------------------------------------------
export const BRANCH_CUT_WEIGHTS = [6, 5, 4, 3, 2];
export const BRANCH_CUT_VALUES = [10, 8, 7, 5, 3];
export const BRANCH_CUT_CAPACITY = 11;

type BCNode = { fixed: (number | null)[]; label: string };
type BCRow = { label: string; fixed: string; sol: string; bound: number; cuts: number; verdict: string; incumbent: number };

function branchCutRows(): BCRow[] {
  const w = BRANCH_CUT_WEIGHTS;
  const v = BRANCH_CUT_VALUES;
  const cap = BRANCH_CUT_CAPACITY;
  const n = w.length;
  const cuts: LinConstraint[] = [];
  const rows: BCRow[] = [];
  let incumbent = 0;
  const solveNode = (fixed: (number | null)[]): { x: number[]; value: number } => {
    const cons: LinConstraint[] = [{ a: [...w], b: cap }, ...cuts];
    for (let i = 0; i < n; i++) {
      const up = new Array<number>(n).fill(0);
      up[i] = 1;
      cons.push({ a: up, b: fixed[i] === 0 ? 0 : 1 });
      const down = new Array<number>(n).fill(0);
      down[i] = -1;
      cons.push({ a: down, b: fixed[i] === 1 ? -1 : 0 });
    }
    return lpMax(v, cons);
  };
  const queue: BCNode[] = [{ fixed: new Array<number | null>(n).fill(null), label: "根" }];
  let guard = 0;
  while (queue.length && guard++ < 30) {
    const node = queue.shift() as BCNode;
    // カットループ: 最小カバー(重さ合計>容量、どれを除いても<=容量)で違反するものを探す
    let sol = solveNode(node.fixed);
    let added = 0;
    for (let round = 0; round < 4; round++) {
      let bestCut: LinConstraint | null = null;
      let bestViol = 1e-9;
      for (let mask = 1; mask < 1 << n; mask++) {
        const idx = range(n).filter((i) => (mask >> i) & 1);
        const weight = idx.reduce((s, i) => s + w[i], 0);
        if (weight <= cap) continue;
        if (!idx.every((i) => weight - w[i] <= cap)) continue; // 最小カバーでない
        const a = range(n).map((i) => (idx.includes(i) ? 1 : 0));
        const viol = idx.reduce((s, i) => s + sol.x[i], 0) - (idx.length - 1);
        if (viol > bestViol && !cuts.some((ct) => ct.a.every((av, i) => av === a[i]))) {
          bestViol = viol;
          bestCut = { a, b: idx.length - 1 };
        }
      }
      if (!bestCut) break;
      cuts.push(bestCut);
      added++;
      sol = solveNode(node.fixed);
    }
    const fixedStr = node.fixed.map((f, i) => (f === null ? "" : `x${i + 1}=${f}`)).filter(Boolean).join(" ") || "なし";
    const solStr = sol.x.map((x) => fmt(x)).join(",");
    const fracIdx = sol.x.findIndex((x) => Math.abs(x - Math.round(x)) > 1e-7);
    let verdict: string;
    if (sol.value <= incumbent + 1e-9) {
      verdict = `上界${fmt(sol.value)}≦最良${incumbent}で枝刈り`;
    } else if (fracIdx === -1) {
      incumbent = Math.max(incumbent, Math.round(sol.value));
      verdict = `整数解!最良=${incumbent}`;
    } else {
      verdict = `x${fracIdx + 1}=${fmt(sol.x[fracIdx])}で分枝${added ? `(カット${added}本追加後)` : ""}`;
      const f0 = [...node.fixed];
      f0[fracIdx] = 0;
      const f1 = [...node.fixed];
      f1[fracIdx] = 1;
      queue.push({ fixed: f1, label: `${node.label}/x${fracIdx + 1}=1` });
      queue.push({ fixed: f0, label: `${node.label}/x${fracIdx + 1}=0` });
    }
    rows.push({ label: node.label, fixed: fixedStr, sol: solStr, bound: sol.value, cuts: cuts.length, verdict, incumbent });
  }
  return rows;
}

function branchCutSteps(): DPFrame[] {
  const rows = branchCutRows();
  const g = makeGrid(6, rows.length);
  const frames = [g.snap(`初期状態: 容量${BRANCH_CUT_CAPACITY}の0-1ナップサック。重さ[${BRANCH_CUT_WEIGHTS.join(",")}] 価値[${BRANCH_CUT_VALUES.join(",")}]。各ノードでLP緩和を解き、まずカバー不等式(カット)で締めてから分枝する`)];
  rows.forEach((row, i) => {
    g.put(0, i, row.label, "comparing");
    g.put(1, i, row.fixed);
    g.put(2, i, row.sol);
    g.put(3, i, fmt(row.bound), "pivot");
    g.put(4, i, row.cuts);
    g.put(5, i, row.incumbent, "settled");
    frames.push(g.snap(`ノード「${row.label}」(固定: ${row.fixed}): LP解x=(${row.sol})、上界${fmt(row.bound)}、累計カット${row.cuts}本。${row.verdict}`));
  });
  const best = rows[rows.length - 1].incumbent;
  frames.push(g.snap(`結論: ${rows.length}ノードの探索で最適価値${best}が確定した。カットでLP上界を締めた分、無駄な分枝が減るのが分枝カットの要点`));
  return frames;
}

// ---------------------------------------------------------------------------
// Brownクラスタリング
// ---------------------------------------------------------------------------
export const BROWN_CORPUS = [
  ["猫", "が", "走る"],
  ["犬", "が", "走る"],
  ["猫", "が", "寝る"],
  ["犬", "が", "寝る"],
  ["鳥", "が", "飛ぶ"],
  ["猫", "は", "寝る"],
  ["犬", "は", "走る"],
  ["鳥", "は", "飛ぶ"],
];
export const BROWN_TARGET_CLASSES = 3;

function brownSteps(): DPFrame[] {
  const vocab = [...new Set(BROWN_CORPUS.flat())];
  const totalPairs = BROWN_CORPUS.reduce((s, sent) => s + sent.length - 1, 0);
  // クラス分割の相互情報量 I(C;C') を品質とする
  const quality = (classes: string[][]): number => {
    const classOf = new Map<string, number>();
    classes.forEach((cls, ci) => cls.forEach((w) => classOf.set(w, ci)));
    const joint = new Map<string, number>();
    const left = new Array<number>(classes.length).fill(0);
    const right = new Array<number>(classes.length).fill(0);
    for (const sent of BROWN_CORPUS) {
      for (let i = 0; i + 1 < sent.length; i++) {
        const a = classOf.get(sent[i]) as number;
        const b = classOf.get(sent[i + 1]) as number;
        joint.set(`${a},${b}`, (joint.get(`${a},${b}`) ?? 0) + 1);
        left[a]++;
        right[b]++;
      }
    }
    let mi = 0;
    for (const [key, count] of joint) {
      const [a, b] = key.split(",").map(Number);
      const p = count / totalPairs;
      mi += p * Math.log2(p / ((left[a] / totalPairs) * (right[b] / totalPairs)));
    }
    return mi;
  };
  let classes = vocab.map((w) => [w]);
  const merges = vocab.length - BROWN_TARGET_CLASSES;
  const g = makeGrid(5, merges);
  const frames = [g.snap(`初期状態: 語彙${vocab.length}語(${vocab.join("、")})を各1クラスから開始。隣接クラスペアの相互情報量(バイグラム尤度の核)を品質とし、統合による損失が最小のペアを貪欲にマージして${BROWN_TARGET_CLASSES}クラスまで減らす`)];
  for (let step = 0; step < merges; step++) {
    const before = quality(classes);
    let bestPair: [number, number] = [0, 1];
    let bestQ = -Infinity;
    for (let i = 0; i < classes.length; i++) {
      for (let j = i + 1; j < classes.length; j++) {
        const merged = classes.filter((_, idx) => idx !== i && idx !== j);
        merged.push([...classes[i], ...classes[j]]);
        const q = quality(merged);
        if (q > bestQ) {
          bestQ = q;
          bestPair = [i, j];
        }
      }
    }
    const [i, j] = bestPair;
    const mergedClass = [...classes[i], ...classes[j]];
    classes = classes.filter((_, idx) => idx !== i && idx !== j);
    classes.push(mergedClass);
    g.put(0, step, `{${mergedClass.join("、")}}`, "pivot");
    g.put(1, step, fmt(before, 3));
    g.put(2, step, fmt(bestQ, 3), "comparing");
    g.put(3, step, fmt(before - bestQ, 3));
    g.put(4, step, classes.length, "settled");
    frames.push(g.snap(`マージ${step + 1}: 全${(classes.length + 1) * classes.length / 2}ペアを試し、損失最小の {${mergedClass.join("、")}} を統合。相互情報量は${fmt(before, 3)}→${fmt(bestQ, 3)}(損失${fmt(before - bestQ, 3)})、残り${classes.length}クラス`));
  }
  frames.push(g.snap(`結論: ${BROWN_TARGET_CLASSES}クラス ${classes.map((c) => `{${c.join("、")}}`).join(" ")} が得られた。助詞「が・は」が同じクラスに集まった一方、この小さいコーパスでは相互情報量の同点が多く、名詞と動詞の境界は完全には分かれていない。実用では大規模コーパスで文脈の統計が効いてくる`));
  return frames;
}

// ---------------------------------------------------------------------------
// Brzozowski導関数
// ---------------------------------------------------------------------------
export const BRZOZOWSKI_INPUT = "ababb";

type Regex = { kind: "empty" | "eps" | "char" | "alt" | "cat" | "star"; ch?: string; parts?: Regex[] };

const EMPTY: Regex = { kind: "empty" };
const EPS: Regex = { kind: "eps" };
const chRe = (ch: string): Regex => ({ kind: "char", ch });
const altRe = (parts: Regex[]): Regex => {
  const flat = parts.flatMap((p) => (p.kind === "alt" ? (p.parts as Regex[]) : [p])).filter((p) => p.kind !== "empty");
  const seen = new Set<string>();
  const uniq = flat.filter((p) => {
    const s = showRe(p);
    if (seen.has(s)) return false;
    seen.add(s);
    return true;
  });
  if (uniq.length === 0) return EMPTY;
  if (uniq.length === 1) return uniq[0];
  return { kind: "alt", parts: uniq };
};
const catRe = (a: Regex, b: Regex): Regex => {
  if (a.kind === "empty" || b.kind === "empty") return EMPTY;
  if (a.kind === "eps") return b;
  if (b.kind === "eps") return a;
  return { kind: "cat", parts: [a, b] };
};
const starRe = (a: Regex): Regex => (a.kind === "empty" || a.kind === "eps" ? EPS : a.kind === "star" ? a : { kind: "star", parts: [a] });
function showRe(r: Regex): string {
  switch (r.kind) {
    case "empty": return "∅";
    case "eps": return "ε";
    case "char": return r.ch as string;
    case "alt": return `(${(r.parts as Regex[]).map(showRe).join("|")})`;
    case "cat": return (r.parts as Regex[]).map((p) => (p.kind === "alt" ? showRe(p) : showRe(p))).join("");
    case "star": {
      const inner = (r.parts as Regex[])[0];
      return `${inner.kind === "char" ? showRe(inner) : `(${showRe(inner)})`}*`;
    }
  }
}
const nullable = (r: Regex): boolean => {
  switch (r.kind) {
    case "eps": case "star": return true;
    case "empty": case "char": return false;
    case "alt": return (r.parts as Regex[]).some(nullable);
    case "cat": return (r.parts as Regex[]).every(nullable);
  }
};
const derivative = (r: Regex, c: string): Regex => {
  switch (r.kind) {
    case "empty": case "eps": return EMPTY;
    case "char": return r.ch === c ? EPS : EMPTY;
    case "alt": return altRe((r.parts as Regex[]).map((p) => derivative(p, c)));
    case "star": return catRe(derivative((r.parts as Regex[])[0], c), r);
    case "cat": {
      const [a, b] = r.parts as Regex[];
      const first = catRe(derivative(a, c), b);
      return nullable(a) ? altRe([first, derivative(b, c)]) : first;
    }
  }
};

function brzozowskiSteps(): DPFrame[] {
  const input = BRZOZOWSKI_INPUT;
  // (a|b)*abb
  let re: Regex = catRe(catRe(starRe(altRe([chRe("a"), chRe("b")])), chRe("a")), catRe(chRe("b"), chRe("b")));
  const cols = input.length + 1;
  const g = makeGrid(3, cols);
  g.put(0, 0, "開始", "settled");
  g.put(1, 0, showRe(re), "comparing");
  g.put(2, 0, nullable(re) ? "ε受理" : "ε不受理");
  const frames = [g.snap(`初期状態: 正規表現 (a|b)*abb に入力「${input}」を照合する。DFAは作らず、1文字読むごとに導関数で正規表現自体を書き換える。現在 ${showRe(re)}、空文字列は${nullable(re) ? "受理" : "不受理"}`)];
  [...input].forEach((c, i) => {
    re = derivative(re, c);
    g.put(0, i + 1, c, "comparing");
    g.put(1, i + 1, showRe(re), re.kind === "empty" ? "swapping" : "pivot");
    g.put(2, i + 1, nullable(re) ? "ε受理" : "ε不受理", nullable(re) ? "settled" : "idle");
    frames.push(g.snap(`文字「${c}」(${i + 1}文字目)で微分: 残りの言語を表す正規表現は ${showRe(re)} になった。空文字列は${nullable(re) ? "受理できる(ここで終われば一致)" : "受理できない"}`));
  });
  frames.push(g.snap(`結論: 全${input.length}文字を読み終えた導関数は ${showRe(re)} で、空文字列を${nullable(re) ? "受理する。したがって「" + input + "」は (a|b)*abb にマッチする" : "受理しないため不一致"}`));
  return frames;
}

// ---------------------------------------------------------------------------
// FM-index (BWA方式の後方探索)
// ---------------------------------------------------------------------------
export const FM_TEXT = "ACGTACGT$";
export const FM_QUERY = "CGT";

function fmSteps(): DPFrame[] {
  const text = FM_TEXT;
  const suffixes = range(text.length).sort((x, y) => (text.slice(x) < text.slice(y) ? -1 : 1));
  const bwt = suffixes.map((s) => text[(s - 1 + text.length) % text.length]).join("");
  const alphabet = [...new Set(text)].sort();
  const cTable = new Map<string, number>();
  for (const ch of alphabet) cTable.set(ch, [...text].filter((t) => t < ch).length);
  const occ = (ch: string, pos: number): number => [...bwt.slice(0, pos)].filter((t) => t === ch).length;
  const query = FM_QUERY;
  const g = makeGrid(5, query.length);
  const frames = [g.snap(`初期状態: 参照=${text}、BWT=${bwt}、接尾辞配列=[${suffixes.join(",")}]。クエリ「${query}」を末尾の文字から後方探索し、候補区間[l,r)を絞り込む`)];
  let l = 0;
  let r = text.length;
  for (let i = query.length - 1; i >= 0; i--) {
    const c = query[i];
    const col = query.length - 1 - i;
    const cVal = cTable.get(c) as number;
    const occL = occ(c, l);
    const occR = occ(c, r);
    l = cVal + occL;
    r = cVal + occR;
    g.put(0, col, c, "comparing");
    g.put(1, col, `[${l},${r})`, "pivot");
    g.put(2, col, r - l, "settled");
    g.put(3, col, cVal);
    g.put(4, col, `${occL},${occR}`);
    frames.push(g.snap(`文字「${c}」を前置: l=C[${c}]+Occ(${c},l)=${cVal}+${occL}=${l}、r=${cVal}+${occR}=${r}。候補区間[${l},${r})、幅${r - l}が「${query.slice(i)}」の出現回数`));
  }
  const positions = suffixes.slice(l, r).sort((x, y) => x - y);
  frames.push(g.snap(`結論: 区間[${l},${r})の幅${r - l}が出現回数で、接尾辞配列から位置 ${positions.join(", ")} が得られた。探索コストはクエリ長${query.length}だけに比例し、参照の長さ${text.length}には依存しない`));
  return frames;
}

// ---------------------------------------------------------------------------
// カタラン数DP
// ---------------------------------------------------------------------------
export const CATALAN_N = 6;

function catalanSteps(): DPFrame[] {
  const n = CATALAN_N;
  const g = makeGrid(n + 1, n + 2);
  const c = new Array<number>(n + 1).fill(0);
  c[0] = 1;
  const frames = [g.snap(`初期状態: C0=1(空の木は1通り)。Cn=Σ(k=0..n−1) Ck×C(n−1−k) を小さいnから埋め、C${n}を求める。行n・列kのセルは項Ck×C(n−1−k)`)];
  for (let nn = 0; nn <= n; nn++) {
    if (nn === 0) {
      g.put(0, n + 1, 1, "settled");
      frames.push(g.snap(`C0=1 を初期値として置く`));
      continue;
    }
    let sum = 0;
    const terms: string[] = [];
    for (let k = 0; k < nn; k++) {
      const term = c[k] * c[nn - 1 - k];
      sum += term;
      terms.push(`${c[k]}×${c[nn - 1 - k]}`);
      g.put(nn, k, term, "comparing");
    }
    c[nn] = sum;
    g.put(nn, n + 1, sum, "pivot");
    frames.push(g.snap(`C${nn} = ${terms.join(" + ")} = ${sum}。根の左にk個・右に${nn - 1}−k個と分ける全ての場合を足し合わせた`));
    for (let k = 0; k < nn; k++) g.mark(nn, k, "settled");
  }
  frames.push(g.snap(`結論: C${n}=${c[n]}。${n}ノードの二分木の形、長さ${2 * n}の正しい括弧列はいずれも${c[n]}通りで、同じ漸化式に帰着する`));
  return frames;
}

// ---------------------------------------------------------------------------
// コレスキー分解
// ---------------------------------------------------------------------------
export const CHOLESKY_A = [
  [4, 2, 2, 0],
  [2, 5, 1, 1],
  [2, 1, 6, 2],
  [0, 1, 2, 5],
];

function choleskySteps(): DPFrame[] {
  const a = CHOLESKY_A;
  const n = a.length;
  const l: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const g = makeGrid(n, n);
  const frames = [g.snap(`初期状態: 対称正定値行列A=${a.map((row) => `[${row.join(",")}]`).join(" ")} を A=LLᵀ(Lは下三角)に分解する。列ごとに左上から埋める`)];
  for (let j = 0; j < n; j++) {
    const diagSq = a[j][j] - l[j].reduce((s, v, kk) => s + (kk < j ? v * v : 0), 0);
    l[j][j] = Math.sqrt(diagSq);
    g.put(j, j, fmt(l[j][j], 3), "pivot");
    const notes = [`L${j + 1}${j + 1}=√(${a[j][j]}−${fmt(a[j][j] - diagSq, 3)})=${fmt(l[j][j], 3)}`];
    for (let i = j + 1; i < n; i++) {
      const sub = range(j).reduce((s, kk) => s + l[i][kk] * l[j][kk], 0);
      l[i][j] = (a[i][j] - sub) / l[j][j];
      g.put(i, j, fmt(l[i][j], 3), "comparing");
      notes.push(`L${i + 1}${j + 1}=(${a[i][j]}−${fmt(sub, 3)})/${fmt(l[j][j], 3)}=${fmt(l[i][j], 3)}`);
    }
    frames.push(g.snap(`列${j + 1}を計算: ${notes.join("、")}。平方根の中身${fmt(diagSq, 3)}が正であることが正定値性の裏付け`));
    for (let i = j; i < n; i++) g.mark(i, j, "settled");
  }
  let maxErr = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const prod = range(n).reduce((s, kk) => s + l[i][kk] * l[j][kk], 0);
      maxErr = Math.max(maxErr, Math.abs(prod - a[i][j]));
    }
  }
  frames.push(g.snap(`結論: L=${l.map((row) => `[${row.map((v) => fmt(v, 3)).join(",")}]`).join(" ")}。LLᵀとAの最大誤差は${maxErr.toExponential(1)}で一致を確認。LU分解の約半分の計算量で済む`));
  return frames;
}

// ---------------------------------------------------------------------------
// 列生成法(切断ストック)
// ---------------------------------------------------------------------------
export const COLUMN_GEN_ROLL = 10;
export const COLUMN_GEN_LENGTHS = [4, 3];
export const COLUMN_GEN_DEMANDS = [5, 7];

type CGIter = { patterns: [number, number][]; value: number; pi: [number, number]; generated: [number, number]; pricingValue: number };

function columnGenIterations(): CGIter[] {
  const [len1, len2] = COLUMN_GEN_LENGTHS;
  const [d1, d2] = COLUMN_GEN_DEMANDS;
  let patterns: [number, number][] = [[1, 0], [0, 1]];
  const iters: CGIter[] = [];
  for (let iter = 0; iter < 10; iter++) {
    // 双対LP: max d·π s.t. 各パターン a·π<=1, π>=0 を頂点列挙
    const cons: LinConstraint[] = [
      ...patterns.map((p) => ({ a: [p[0], p[1]], b: 1 })),
      { a: [-1, 0], b: 0 },
      { a: [0, -1], b: 0 },
    ];
    const dual = lpMax([d1, d2], cons);
    const pi: [number, number] = [dual.x[0], dual.x[1]];
    // 価格付け: ナップサック max π1*a+π2*b s.t. len1*a+len2*b<=ロール長
    let best: [number, number] = [0, 0];
    let bestVal = -Infinity;
    for (let a = 0; a * len1 <= COLUMN_GEN_ROLL; a++) {
      for (let b = 0; a * len1 + b * len2 <= COLUMN_GEN_ROLL; b++) {
        const val = pi[0] * a + pi[1] * b;
        if (val > bestVal) {
          bestVal = val;
          best = [a, b];
        }
      }
    }
    iters.push({ patterns: [...patterns], value: dual.value, pi, generated: best, pricingValue: bestVal });
    if (bestVal <= 1 + 1e-9) break;
    patterns = [...patterns, best];
  }
  return iters;
}

function columnGenSteps(): DPFrame[] {
  const iters = columnGenIterations();
  const g = makeGrid(5, iters.length);
  const frames = [g.snap(`初期状態: 長さ${COLUMN_GEN_ROLL}のロールから長さ${COLUMN_GEN_LENGTHS[0]}を${COLUMN_GEN_DEMANDS[0]}本・長さ${COLUMN_GEN_LENGTHS[1]}を${COLUMN_GEN_DEMANDS[1]}本切り出す。切り方(列)は最初は自明な(1,0)と(0,1)だけの制限マスター問題から始める`)];
  iters.forEach((it, i) => {
    g.put(0, i, it.patterns.map((p) => `(${p[0]},${p[1]})`).join(" "), "comparing");
    g.put(1, i, fmt(it.value, 3), "pivot");
    g.put(2, i, `(${fmt(it.pi[0], 3)},${fmt(it.pi[1], 3)})`);
    g.put(3, i, `(${it.generated[0]},${it.generated[1]})`, it.pricingValue > 1 ? "pivot" : "settled");
    g.put(4, i, fmt(1 - it.pricingValue, 3), it.pricingValue > 1 ? "comparing" : "settled");
    frames.push(g.snap(`反復${i + 1}: 列 ${it.patterns.map((p) => `(${p[0]},${p[1]})`).join(" ")} のLP最適値は${fmt(it.value, 3)}本、双対価格π=(${fmt(it.pi[0], 3)},${fmt(it.pi[1], 3)})。価格付け(ナップサック)の最良パターン(${it.generated[0]},${it.generated[1]})の価値は${fmt(it.pricingValue, 3)}で被約費用${fmt(1 - it.pricingValue, 3)}。${it.pricingValue > 1 ? "負なのでこの列を追加する" : "改善する列はもう存在しない"}`));
  });
  const last = iters[iters.length - 1];
  frames.push(g.snap(`結論: LP最適値は${fmt(last.value, 3)}本で、生成した${last.patterns.length}列だけで全パターンを列挙した場合と同じ最適値に到達した。整数解は切り上げて${Math.ceil(last.value)}本が下界になる`));
  return frames;
}

// ---------------------------------------------------------------------------
// CFS(完全公平スケジューラ)
// ---------------------------------------------------------------------------
export const CFS_TASKS = [
  { name: "A", weight: 1024 },
  { name: "B", weight: 1024 },
  { name: "C", weight: 2048 },
  { name: "D", weight: 512 },
];
export const CFS_TICKS = 12;

function cfsSteps(): DPFrame[] {
  const tasks = CFS_TASKS;
  const g = makeGrid(tasks.length + 1, CFS_TICKS);
  const vruntime = tasks.map(() => 0);
  const ran = tasks.map(() => 0);
  const frames = [g.snap(`初期状態: ${tasks.map((t) => `${t.name}(重み${t.weight})`).join("、")} のvruntimeは全て0。毎tick、最小vruntimeのタスクを1単位実行し、vruntimeへ 1024/重み を加算する`)];
  for (let tick = 0; tick < CFS_TICKS; tick++) {
    let pick = 0;
    for (let i = 1; i < tasks.length; i++) if (vruntime[i] < vruntime[pick]) pick = i;
    const delta = 1024 / tasks[pick].weight;
    vruntime[pick] += delta;
    ran[pick]++;
    tasks.forEach((_t, i) => g.put(i, tick, fmt(vruntime[i]), i === pick ? "pivot" : "idle"));
    g.put(tasks.length, tick, tasks[pick].name, "comparing");
    frames.push(g.snap(`tick${tick + 1}: 最小vruntimeの${tasks[pick].name}を実行。重み${tasks[pick].weight}なのでvruntimeは+${fmt(delta)}されて${fmt(vruntime[pick])}。現在 [${tasks.map((t, i) => `${t.name}:${fmt(vruntime[i])}`).join(", ")}]`));
  }
  frames.push(g.snap(`結論: ${CFS_TICKS}tickの実行回数は ${tasks.map((t, i) => `${t.name}:${ran[i]}回`).join("、")}。重み2倍のCは多く、半分のDは少なく実行され、vruntimeは全員ほぼ均等に進んだ(最大${fmt(Math.max(...vruntime))}・最小${fmt(Math.min(...vruntime))})`));
  return frames;
}

// ---------------------------------------------------------------------------
// 相関均衡(チキンゲーム)
// ---------------------------------------------------------------------------
export const CHICKEN_PAYOFFS: [number, number][][] = [
  [[3, 3], [1, 4]],
  [[4, 1], [0, 0]],
];

function correlatedSteps(): DPFrame[] {
  const pay = CHICKEN_PAYOFFS;
  // 変数 p00,p01,p10,p11。誘因両立性(逸脱しても得しない)を線形制約としてLPで厚生最大化。
  const cons: LinConstraint[] = [];
  // 行プレイヤー: 推奨iから逸脱i'へ
  for (let i = 0; i < 2; i++) {
    const a = [0, 0, 0, 0];
    for (let j = 0; j < 2; j++) a[i * 2 + j] = pay[1 - i][j][0] - pay[i][j][0];
    cons.push({ a, b: 0 });
  }
  // 列プレイヤー: 推奨jから逸脱j'へ
  for (let j = 0; j < 2; j++) {
    const a = [0, 0, 0, 0];
    for (let i = 0; i < 2; i++) a[i * 2 + j] = pay[i][1 - j][1] - pay[i][j][1];
    cons.push({ a, b: 0 });
  }
  for (let i = 0; i < 4; i++) {
    const a = [0, 0, 0, 0];
    a[i] = -1;
    cons.push({ a, b: 0 });
  }
  const welfare = [0, 1, 2, 3].map((idx) => pay[Math.floor(idx / 2)][idx % 2][0] + pay[Math.floor(idx / 2)][idx % 2][1]);
  const sol = lpMax(welfare, cons, { a: [1, 1, 1, 1], b: 1 });
  const labels = ["(譲,譲)", "(譲,強)", "(強,譲)", "(強,強)"];
  const g = makeGrid(4, 4);
  labels.forEach((_label, i) => {
    g.put(1, i, pay[Math.floor(i / 2)][i % 2][0], "settled");
    g.put(2, i, pay[Math.floor(i / 2)][i % 2][1], "settled");
  });
  const frames = [g.snap(`初期状態: チキンゲーム。行動は譲る/強気、利得は (譲,譲)=(3,3) (譲,強)=(1,4) (強,譲)=(4,1) (強,強)=(0,0)。相関装置が分布pから組を選び、各人には自分の行動だけを私的に推奨する`)];
  // 一様分布での逸脱チェック
  const uniform = [0.25, 0.25, 0.25, 0.25];
  uniform.forEach((p, i) => {
    g.put(0, i, fmt(p, 3), "comparing");
    g.put(3, i, fmt(p * welfare[i], 3));
  });
  frames.push(g.snap(`まず一様分布p=(0.25,0.25,0.25,0.25)を試す: 厚生は${fmt(uniform.reduce((s, p, i) => s + p * welfare[i], 0))}。誘因両立性は満たすが、(強,強)の衝突が25%起きる分だけ損をしている`));
  sol.x.forEach((p, i) => {
    g.put(0, i, fmt(p, 3), p > 1e-9 ? "pivot" : "swapping");
    g.put(3, i, fmt(p * welfare[i], 3), "settled");
  });
  frames.push(g.snap(`誘因両立性を線形制約として厚生最大化のLPを解くと p=(${sol.x.map((p) => fmt(p, 3)).join(", ")})、厚生${fmt(sol.value, 3)}。衝突(強,強)の確率を0にできるのが相関の力`));
  // 各誘因制約の確認
  const checks: string[] = [];
  for (let i = 0; i < 2; i++) {
    const stay = [0, 1].reduce((s, j) => s + sol.x[i * 2 + j] * pay[i][j][0], 0);
    const deviate = [0, 1].reduce((s, j) => s + sol.x[i * 2 + j] * pay[1 - i][j][0], 0);
    checks.push(`行が「${i === 0 ? "譲" : "強"}」推奨時: 従う${fmt(stay, 3)}≧逸脱${fmt(deviate, 3)}`);
  }
  for (let j = 0; j < 2; j++) {
    const stay = [0, 1].reduce((s, i) => s + sol.x[i * 2 + j] * pay[i][j][1], 0);
    const deviate = [0, 1].reduce((s, i) => s + sol.x[i * 2 + j] * pay[i][1 - j][1], 0);
    checks.push(`列が「${j === 0 ? "譲" : "強"}」推奨時: 従う${fmt(stay, 3)}≧逸脱${fmt(deviate, 3)}`);
  }
  frames.push(g.snap(`誘因両立性を確認: ${checks.join("、")}。誰も推奨から逸脱して得をしない`));
  frames.push(g.snap(`結論: 相関均衡 p=(${sol.x.map((p) => fmt(p, 3)).join(", ")}) で厚生${fmt(sol.value, 3)}。混合ナッシュ均衡(各人1/2ずつ)の厚生4を上回り、しかもLPで多項式時間に求まる`));
  return frames;
}

// ---------------------------------------------------------------------------
// クロスエンコーダ再ランキング(小さい固定重みモデルで相互作用を再現)
// ---------------------------------------------------------------------------
export const CROSS_QUERY_TOKENS = ["猫", "走る"];
export const CROSS_DOCS = [
  { id: "D1", tokens: ["猫", "寝る", "家"] },
  { id: "D2", tokens: ["犬", "走る", "公園"] },
  { id: "D3", tokens: ["猫", "走る", "公園"] },
  { id: "D4", tokens: ["鳥", "飛ぶ", "空"] },
  { id: "D5", tokens: ["猫", "走る", "速い"] },
];
export const CROSS_EMBEDDINGS: Record<string, number[]> = {
  "猫": [1, 0.2],
  "犬": [0.8, 0.3],
  "鳥": [0.1, 0.9],
  "走る": [0.2, 1],
  "寝る": [0.1, 0.2],
  "飛ぶ": [0.3, 0.8],
  "家": [0.4, 0],
  "公園": [0.3, 0.5],
  "空": [0, 0.6],
  "速い": [0.5, 0.9],
};
export const CROSS_HEAD_WEIGHT = [0.7, 1.1];

function crossEncoderScore(docTokens: readonly string[]): { lexical: number; maxAttn: number; interaction: number; score: number } {
  const qEmb = CROSS_QUERY_TOKENS.map((t) => CROSS_EMBEDDINGS[t]);
  const dEmb = docTokens.map((t) => CROSS_EMBEDDINGS[t]);
  const lexical = CROSS_QUERY_TOKENS.filter((t) => docTokens.includes(t)).length;
  // クエリ各トークンから文書トークンへのattention(softmax)、相互作用ベクトルを平均
  let maxAttn = 0;
  const pooled = [0, 0];
  for (const q of qEmb) {
    const logits = dEmb.map((d) => (q[0] * d[0] + q[1] * d[1]) / Math.SQRT2);
    const maxLogit = Math.max(...logits);
    const exps = logits.map((v) => Math.exp(v - maxLogit));
    const sum = exps.reduce((s, v) => s + v, 0);
    const weights = exps.map((v) => v / sum);
    maxAttn = Math.max(maxAttn, ...weights);
    dEmb.forEach((d, j) => {
      pooled[0] += (weights[j] * d[0]) / qEmb.length;
      pooled[1] += (weights[j] * d[1]) / qEmb.length;
    });
  }
  const interaction = CROSS_HEAD_WEIGHT[0] * pooled[0] + CROSS_HEAD_WEIGHT[1] * pooled[1];
  const score = interaction + 0.3 * lexical;
  return { lexical, maxAttn, interaction, score };
}

function crossEncoderSteps(): DPFrame[] {
  const docs = CROSS_DOCS;
  const g = makeGrid(5, docs.length);
  docs.forEach((d, i) => g.put(0, i, d.tokens.join(" "), "settled"));
  const frames = [g.snap(`初期状態: クエリ「${CROSS_QUERY_TOKENS.join(" ")}」に対し第一段階検索で候補${docs.length}件が残った。クロスエンコーダはクエリと文書を連結入力し、トークン間attentionで相互作用を直接計算する(ここでは小さい固定埋め込み・固定ヘッドで再現)`)];
  const results = docs.map((d) => crossEncoderScore(d.tokens));
  docs.forEach((d, i) => {
    const r = results[i];
    g.put(1, i, r.lexical, "comparing");
    g.put(2, i, fmt(r.maxAttn, 3));
    g.put(3, i, fmt(r.interaction, 3), "pivot");
    g.put(4, i, fmt(r.score, 3), "settled");
    frames.push(g.snap(`${d.id}「${d.tokens.join(" ")}」を連結入力して順伝播: 語彙一致${r.lexical}語、attention最大重み${fmt(r.maxAttn, 3)}、相互作用スコア${fmt(r.interaction, 3)}、最終スコア${fmt(r.score, 3)}`));
  });
  const order = docs.map((d, i) => ({ id: d.id, score: results[i].score })).sort((x, y) => y.score - x.score);
  frames.push(g.snap(`結論: 再ランキング結果は ${order.map((o) => `${o.id}(${fmt(o.score, 3)})`).join(" > ")}。候補${docs.length}件それぞれに順伝播が必要なため、全文書には使わず絞り込み後の再ランキング専用になる`));
  return frames;
}

// ---------------------------------------------------------------------------
// 切除平面法(Chvátal–Gomoryカット)
// ---------------------------------------------------------------------------
export const CUTTING_OBJECTIVE = [5, 4];
export const CUTTING_CONSTRAINTS: [number, number, number][] = [
  [3, 2, 12],
  [2, 3, 12],
];

function cuttingPlaneSteps(): DPFrame[] {
  const obj = CUTTING_OBJECTIVE;
  const base: LinConstraint[] = [
    ...CUTTING_CONSTRAINTS.map(([a, b, c]) => ({ a: [a, b], b: c })),
    { a: [-1, 0], b: 0 },
    { a: [0, -1], b: 0 },
  ];
  const cuts: LinConstraint[] = [];
  type Row = { x: number; y: number; value: number; cut: string; viol: number; coeffs: [number, number, number] | null };
  const rows: Row[] = [];
  for (let iter = 0; iter < 8; iter++) {
    const sol = lpMax(obj, [...base, ...cuts]);
    const [x, y] = sol.x;
    if (Math.abs(x - Math.round(x)) < 1e-9 && Math.abs(y - Math.round(y)) < 1e-9) {
      rows.push({ x, y, value: sol.value, cut: "整数解に到達", viol: 0, coeffs: null });
      break;
    }
    // CGカット探索: 制約の非負結合(uは1/10刻み)の係数を切り下げた不等式のうち最も違反するもの
    const all = [...CUTTING_CONSTRAINTS.map(([a, b, c]) => ({ a: [a, b], b: c })), ...cuts];
    let best: { cut: LinConstraint; viol: number; u: number[] } | null = null;
    const search = (idx: number, u: number[]): void => {
      if (idx === all.length) {
        if (u.every((v) => v === 0)) return;
        const ca = Math.floor(all.reduce((s, r, i) => s + u[i] * r.a[0], 0) + 1e-9);
        const cb = Math.floor(all.reduce((s, r, i) => s + u[i] * r.a[1], 0) + 1e-9);
        const cc = Math.floor(all.reduce((s, r, i) => s + u[i] * r.b, 0) + 1e-9);
        if (ca === 0 && cb === 0) return;
        const viol = ca * x + cb * y - cc;
        if (!best || viol > best.viol + 1e-9 || (Math.abs(viol - best.viol) <= 1e-9 && Math.abs(ca) + Math.abs(cb) < Math.abs(best.cut.a[0]) + Math.abs(best.cut.a[1]))) {
          best = { cut: { a: [ca, cb], b: cc }, viol, u: [...u] };
        }
        return;
      }
      for (let k = 0; k <= 10; k++) {
        u[idx] = k / 10;
        search(idx + 1, u);
      }
    };
    search(0, new Array<number>(all.length).fill(0));
    const found = best as { cut: LinConstraint; viol: number; u: number[] } | null;
    if (!found || found.viol <= 1e-9) {
      rows.push({ x, y, value: sol.value, cut: "カットなし", viol: 0, coeffs: null });
      break;
    }
    rows.push({
      x,
      y,
      value: sol.value,
      cut: `${found.cut.a[0]}x+${found.cut.a[1]}y≦${found.cut.b}`,
      viol: found.viol,
      coeffs: [found.cut.a[0], found.cut.a[1], found.cut.b],
    });
    cuts.push(found.cut);
  }
  const g = makeGrid(5, rows.length);
  const frames = [g.snap(`初期状態: 整数計画 max ${obj[0]}x+${obj[1]}y s.t. ${CUTTING_CONSTRAINTS.map(([a, b, c]) => `${a}x+${b}y≦${c}`).join(", ")}、x,yは非負整数。まず整数制約を外したLP緩和を解く`)];
  rows.forEach((row, i) => {
    g.put(0, i, fmt(row.x, 3), "comparing");
    g.put(1, i, fmt(row.y, 3), "comparing");
    g.put(2, i, fmt(row.value, 3), "pivot");
    g.put(3, i, row.cut, row.viol > 0 ? "swapping" : "settled");
    g.put(4, i, fmt(row.viol, 3));
    frames.push(g.snap(i === 0
      ? `LP緩和の最適解は (x,y)=(${fmt(row.x)},${fmt(row.y)})、目的値${fmt(row.value)}で分数解。制約の非負結合を切り下げて作るChvátal–Gomoryカット ${row.cut} は、整数解は全て満たすのにこの分数解を${fmt(row.viol)}だけ違反して切り落とす`
      : `カット追加後のLP最適解は (x,y)=(${fmt(row.x)},${fmt(row.y)})、目的値${fmt(row.value)}。${row.viol > 0 ? `さらにカット ${row.cut} を追加` : "整数解に到達した"}`));
    if (i === 0 && row.viol > 0) {
      // カットが整数実行可能点を1つも切り落としていないことを全列挙で確認する
      const [ca, cb, cc] = row.coeffs as [number, number, number];
      let feasible = 0;
      let kept = 0;
      for (let x = 0; x <= 12; x++) {
        for (let y = 0; y <= 12; y++) {
          if (CUTTING_CONSTRAINTS.every(([a, b, c]) => a * x + b * y <= c)) {
            feasible++;
            if (ca * x + cb * y <= cc) kept++;
          }
        }
      }
      frames.push(g.snap(`カット ${row.cut} の妥当性確認: 整数実行可能点${feasible}個のうち${kept}個すべてがカットを満たす。切り落とされたのは分数解だけである`));
    }
  });
  const last = rows[rows.length - 1];
  frames.push(g.snap(`結論: 切除平面を${cuts.length}本追加して整数最適解 (x,y)=(${fmt(last.x)},${fmt(last.y)})、目的値${fmt(last.value)} に到達。分枝せず、LPとカットだけで厳密解へ迫れた`));
  return frames;
}

// ---------------------------------------------------------------------------
// Dancing Links / Algorithm X(厳密被覆)
// ---------------------------------------------------------------------------
export const DLX_ROWS: { name: string; cols: number[] }[] = [
  { name: "A", cols: [1, 4, 7] },
  { name: "B", cols: [1, 4] },
  { name: "C", cols: [4, 5, 7] },
  { name: "D", cols: [3, 5, 6] },
  { name: "E", cols: [2, 3, 6, 7] },
  { name: "F", cols: [2, 7] },
];
export const DLX_COLS = 7;

function dlxSteps(): DPFrame[] {
  const rows = DLX_ROWS;
  const g = makeGrid(rows.length, DLX_COLS);
  const paint = (activeRows: Set<number>, activeCols: Set<number>, chosen: Set<number>, focusCol: number | null): void => {
    rows.forEach((row, i) => {
      for (let j = 1; j <= DLX_COLS; j++) {
        const has = row.cols.includes(j);
        let state: "idle" | "comparing" | "pivot" | "swapping" | "settled" = "idle";
        if (chosen.has(i)) state = has ? "pivot" : "settled";
        else if (!activeRows.has(i) || !activeCols.has(j)) state = "swapping";
        else if (j === focusCol && has) state = "comparing";
        else if (has) state = "settled";
        g.put(i, j - 1, has ? 1 : 0, state);
      }
    });
  };
  paint(new Set(rows.map((_, i) => i)), new Set(range(DLX_COLS).map((i) => i + 1)), new Set(), null);
  const frames = [g.snap(`初期状態: 要素1..${DLX_COLS}を各ちょうど1回覆う行の組を探す。行は ${rows.map((r) => `${r.name}={${r.cols.join(",")}}`).join(" ")}。Algorithm Xは「1の数が最小の列」から攻める`)];
  const chosen: number[] = [];
  let solution: number[] | null = null;
  const search = (activeRows: Set<number>, activeCols: Set<number>): boolean => {
    if (activeCols.size === 0) {
      solution = [...chosen];
      paint(activeRows, activeCols, new Set(chosen), null);
      frames.push(g.snap(`列が残っていない=厳密被覆が完成。選んだ行は ${chosen.map((i) => rows[i].name).join(", ")} で、各要素がちょうど1回ずつ覆われている`));
      return true;
    }
    // 1の数が最小の列を選ぶ
    let focusCol = -1;
    let focusCount = Infinity;
    for (const j of activeCols) {
      const count = [...activeRows].filter((i) => rows[i].cols.includes(j)).length;
      if (count < focusCount) {
        focusCount = count;
        focusCol = j;
      }
    }
    paint(activeRows, activeCols, new Set(chosen), focusCol);
    frames.push(g.snap(`残り列{${[...activeCols].sort((x, y) => x - y).join(",")}}のうち、列${focusCol}の1の数が最小(${focusCount}個)。最も制約の厳しい列から試すと枝が少ない`));
    if (focusCount === 0) {
      frames.push(g.snap(`列${focusCol}を覆える行がない=行き止まり。coverした列と行をuncoverして戻る(リンクの付け替えだけで復元できるのがDancing Links)`));
      return false;
    }
    for (const i of [...activeRows].filter((r) => rows[r].cols.includes(focusCol))) {
      chosen.push(i);
      const coveredCols = new Set(rows[i].cols.filter((j) => activeCols.has(j)));
      const nextCols = new Set([...activeCols].filter((j) => !coveredCols.has(j)));
      const nextRows = new Set([...activeRows].filter((r) => r !== i && !rows[r].cols.some((j) => coveredCols.has(j))));
      paint(nextRows, nextCols, new Set(chosen), null);
      frames.push(g.snap(`行${rows[i].name}={${rows[i].cols.join(",")}}を選ぶ: 列{${[...coveredCols].sort((x, y) => x - y).join(",")}}をcoverし、それらに1を持つ衝突行を取り除く。残り列は{${[...nextCols].sort((x, y) => x - y).join(",") || "なし"}}`));
      if (search(nextRows, nextCols)) return true;
      chosen.pop();
      paint(activeRows, activeCols, new Set(chosen), focusCol);
      frames.push(g.snap(`行${rows[i].name}では解に至らなかった。uncoverで列と行を正確に復元し、列${focusCol}の次の候補行を試す`));
    }
    return false;
  };
  search(new Set(rows.map((_, i) => i)), new Set(range(DLX_COLS).map((i) => i + 1)));
  const sol = solution as number[] | null;
  frames.push(g.snap(`結論: 厳密被覆は ${sol ? sol.map((i) => rows[i].name).join(" + ") : "なし"}。cover/uncoverがO(1)のリンク操作で済むため、数独のような大きな厳密被覆でも高速に探索できる`));
  return frames;
}

// ---------------------------------------------------------------------------
// デッドラインモノトニックスケジューリング
// ---------------------------------------------------------------------------
export const DM_TASKS = [
  { name: "τ1", c: 1, d: 2, t: 10 },
  { name: "τ2", c: 2, d: 5, t: 6 },
  { name: "τ3", c: 2, d: 9, t: 12 },
];

function dmSteps(): DPFrame[] {
  const tasks = [...DM_TASKS].sort((a, b) => a.d - b.d);
  const g = makeGrid(tasks.length, 7);
  const frames = [g.snap(`初期状態: 相対締切Dが短い順に静的優先度を付ける(DM)。周期T順のRMSとは優先度が変わりうる点に注意。タスクは ${DM_TASKS.map((t) => `${t.name}(C=${t.c},D=${t.d},T=${t.t})`).join(" ")}`)];
  tasks.forEach((task, i) => {
    g.put(i, 0, task.c, "settled");
    g.put(i, 1, task.d, "settled");
    g.put(i, 2, task.t, "settled");
    g.put(i, 3, i + 1, "pivot");
    g.put(i, 4, fmt(task.c / task.t, 3));
  });
  const util = tasks.reduce((s, t) => s + t.c / t.t, 0);
  frames.push(g.snap(`締切順に優先度を割り当て: ${tasks.map((t, i) => `${t.name}が優先度${i + 1}(D=${t.d})`).join("、")}。総利用率は${fmt(util, 3)}。応答時間解析 R=C+Σ⌈R/Tj⌉Cj で各タスクの最悪応答時間を求める`));
  let allOk = true;
  tasks.forEach((task, i) => {
    let r = task.c;
    const history = [r];
    for (let iter = 0; iter < 20; iter++) {
      const next = task.c + tasks.slice(0, i).reduce((s, hp) => s + Math.ceil(r / hp.t) * hp.c, 0);
      if (next === r) break;
      r = next;
      history.push(r);
    }
    const ok = r <= task.d;
    if (!ok) allOk = false;
    g.put(i, 5, r, ok ? "pivot" : "swapping");
    g.put(i, 6, ok ? "締切内" : "締切超過", ok ? "settled" : "swapping");
    frames.push(g.snap(`${task.name}の応答時間: Rは ${history.join(" → ")} と反復して${r}に収束。高優先度タスクの割り込みを含めても締切D=${task.d}に${ok ? "間に合う" : "間に合わない"}`));
  });
  frames.push(g.snap(`結論: 全タスクの最悪応答時間が締切以内で${allOk ? "スケジュール可能" : "スケジュール不能"}。D≦TのモデルではDMが静的優先度方式の中で最適であることが知られている`));
  return frames;
}

// ---------------------------------------------------------------------------
// 桁DP
// ---------------------------------------------------------------------------
export const DIGIT_DP_N = 345;
export const DIGIT_DP_SUM = 10;

function digitDpSteps(): DPFrame[] {
  const digits = [...String(DIGIT_DP_N)].map(Number);
  const maxSum = DIGIT_DP_SUM;
  const rows = digits.length + 1;
  const g = makeGrid(rows * 2, maxSum + 1);
  const frames = [g.snap(`初期状態: 0以上${DIGIT_DP_N}以下で桁和が${DIGIT_DP_SUM}になる整数を数える。状態は(位置, tight, 桁和)。tight=上限とここまで完全一致しているか、を分けて持つ`)];
  // dp[tight][sum]
  let dp: number[][] = [new Array<number>(maxSum + 1).fill(0), new Array<number>(maxSum + 1).fill(0)];
  dp[1][0] = 1;
  const paintRow = (pos: number): void => {
    for (let s = 0; s <= maxSum; s++) {
      g.put(pos * 2, s, dp[1][s], dp[1][s] > 0 ? "comparing" : "idle");
      g.put(pos * 2 + 1, s, dp[0][s], dp[0][s] > 0 ? "settled" : "idle");
    }
  };
  paintRow(0);
  frames.push(g.snap(`位置0(未確定): tight=1で桁和0が1通りだけ。ここから上位桁を1つずつ決めていく`));
  digits.forEach((limit, pos) => {
    const next: number[][] = [new Array<number>(maxSum + 1).fill(0), new Array<number>(maxSum + 1).fill(0)];
    for (let s = 0; s <= maxSum; s++) {
      if (dp[1][s] > 0) {
        for (let d = 0; d <= limit; d++) {
          if (s + d > maxSum) continue;
          next[d === limit ? 1 : 0][s + d] += dp[1][s];
        }
      }
      if (dp[0][s] > 0) {
        for (let d = 0; d <= 9; d++) {
          if (s + d > maxSum) continue;
          next[0][s + d] += dp[0][s];
        }
      }
    }
    dp = next;
    paintRow(pos + 1);
    const tightTotal = dp[1].reduce((sum, v) => sum + v, 0);
    const freeTotal = dp[0].reduce((sum, v) => sum + v, 0);
    frames.push(g.snap(`${pos + 1}桁目(上限の桁=${limit})を確定: tight=1からは0..${limit}しか置けず、${limit}ちょうどを置いた経路だけがtightのまま残る。現在 tight側${tightTotal}通り・自由側${freeTotal}通り(桁和${maxSum}以下に限る)`));
  });
  const answer = dp[0][maxSum] + dp[1][maxSum];
  g.mark(rows * 2 - 2, maxSum, "pivot");
  g.mark(rows * 2 - 1, maxSum, "pivot");
  frames.push(g.snap(`結論: 全${digits.length}桁を決め終え、桁和${maxSum}は tight側${dp[1][maxSum]}通り+自由側${dp[0][maxSum]}通り=合計${answer}通り。0..${DIGIT_DP_N}を全て調べずに数え上げられた`));
  return frames;
}

// ---------------------------------------------------------------------------
// DFRモデル(Bose–Einstein + Laplace後効果 + 長さ正規化)
// ---------------------------------------------------------------------------
export const DFR_QUERY = ["猫", "走る"];
export const DFR_DOCS = [
  { id: "D1", length: 10, tf: [3, 1] },
  { id: "D2", length: 20, tf: [3, 3] },
  { id: "D3", length: 8, tf: [1, 2] },
  { id: "D4", length: 12, tf: [0, 1] },
];
export const DFR_COLLECTION_SIZE = 100;
export const DFR_TERM_TOTALS = [80, 50];
export const DFR_AVG_LENGTH = 12.5;
export const DFR_C = 1;

function dfrTermScore(tf: number, docLength: number, termTotal: number): { tfn: number; info: number; after: number; score: number } {
  if (tf === 0) return { tfn: 0, info: 0, after: 0, score: 0 };
  const tfn = tf * Math.log2(1 + (DFR_C * DFR_AVG_LENGTH) / docLength);
  const lambda = termTotal / DFR_COLLECTION_SIZE;
  // Bose–Einstein分布 P(k)=1/(λ+1)·(λ/(λ+1))^k の情報量 −log2 P(tfn)
  const info = Math.log2(lambda + 1) + tfn * Math.log2((lambda + 1) / lambda);
  const after = 1 - 1 / (tfn + 1);
  return { tfn, info, after, score: info * after };
}

function dfrSteps(): DPFrame[] {
  const docs = DFR_DOCS;
  const g = makeGrid(6, docs.length);
  docs.forEach((d, i) => {
    g.put(0, i, d.length, "settled");
    g.put(1, i, d.tf.join(","), "settled");
  });
  const frames = [g.snap(`初期状態: クエリ「${DFR_QUERY.join(" ")}」、コレクション${DFR_COLLECTION_SIZE}文書・平均長${DFR_AVG_LENGTH}。各語の総出現数は ${DFR_QUERY.map((t, i) => `${t}:${DFR_TERM_TOTALS[i]}`).join("、")}。ランダム出現(Bose–Einstein分布)からの乖離を情報量として測る`)];
  const totals = docs.map((d) => d.tf.reduce((s, tf, ti) => s + dfrTermScore(tf, d.length, DFR_TERM_TOTALS[ti]).score, 0));
  docs.forEach((d, i) => {
    const parts = d.tf.map((tf, ti) => dfrTermScore(tf, d.length, DFR_TERM_TOTALS[ti]));
    g.put(2, i, parts.map((p) => fmt(p.tfn, 3)).join(","), "comparing");
    g.put(3, i, parts.map((p) => fmt(p.info, 3)).join(","));
    g.put(4, i, parts.map((p) => fmt(p.after, 3)).join(","));
    g.put(5, i, fmt(totals[i], 3), "pivot");
    frames.push(g.snap(`${d.id}(長さ${d.length}、tf=[${d.tf.join(",")}]): 長さ正規化後tf=[${parts.map((p) => fmt(p.tfn, 3)).join(",")}]、情報量−log2P=[${parts.map((p) => fmt(p.info, 3)).join(",")}]、後効果(1−1/(tfn+1))=[${parts.map((p) => fmt(p.after, 3)).join(",")}]、合計スコア${fmt(totals[i], 3)}`));
  });
  const order = docs.map((d, i) => ({ id: d.id, score: totals[i] })).sort((x, y) => y.score - x.score);
  frames.push(g.snap(`結論: ランキングは ${order.map((o) => `${o.id}(${fmt(o.score, 3)})`).join(" > ")}。同じtfでも短い文書ほど正規化後tfが大きく、ランダム出現では説明しにくい=情報量が大きいと評価される`));
  return frames;
}

// ---------------------------------------------------------------------------
// アーリー法(Earley parser)
// ---------------------------------------------------------------------------
export const EARLEY_TOKENS = ["num", "+", "num"];
export const EARLEY_RULES: { lhs: string; rhs: string[] }[] = [
  { lhs: "S", rhs: ["S", "+", "T"] },
  { lhs: "S", rhs: ["T"] },
  { lhs: "T", rhs: ["num"] },
];

type EarleyItem = { rule: number; dot: number; origin: number };

function earleySteps(): DPFrame[] {
  const tokens = EARLEY_TOKENS;
  const rules = EARLEY_RULES;
  const nonterminals = new Set(rules.map((r) => r.lhs));
  const showItem = (it: EarleyItem): string => {
    const rule = rules[it.rule];
    const rhs = [...rule.rhs.slice(0, it.dot), "・", ...rule.rhs.slice(it.dot)].join(" ");
    return `${rule.lhs}→${rhs} (${it.origin})`;
  };
  const sets: EarleyItem[][] = Array.from({ length: tokens.length + 1 }, () => []);
  const events: { pos: number; text: string }[] = [];
  const addItem = (pos: number, item: EarleyItem, why: string): boolean => {
    if (sets[pos].some((it) => it.rule === item.rule && it.dot === item.dot && it.origin === item.origin)) return false;
    sets[pos].push(item);
    events.push({ pos, text: `${why}: 位置${pos}に ${showItem(item)} を追加` });
    return true;
  };
  // 拡張開始規則の代わりに S の規則を位置0へ予測として入れる
  rules.forEach((rule, ri) => {
    if (rule.lhs === "S") addItem(0, { rule: ri, dot: 0, origin: 0 }, "初期化");
  });
  for (let pos = 0; pos <= tokens.length; pos++) {
    for (let idx = 0; idx < sets[pos].length; idx++) {
      const item = sets[pos][idx];
      const rule = rules[item.rule];
      if (item.dot < rule.rhs.length) {
        const next = rule.rhs[item.dot];
        if (nonterminals.has(next)) {
          rules.forEach((r2, ri) => {
            if (r2.lhs === next) addItem(pos, { rule: ri, dot: 0, origin: pos }, `予測(${showItem(item)})`);
          });
        } else if (pos < tokens.length && tokens[pos] === next) {
          addItem(pos + 1, { rule: item.rule, dot: item.dot + 1, origin: item.origin }, `走査(トークン「${next}」と一致)`);
        }
      } else {
        // 完了: originの集合でこの非終端記号を待っていた項目のドットを進める
        for (const waiting of [...sets[item.origin]]) {
          const wr = rules[waiting.rule];
          if (waiting.dot < wr.rhs.length && wr.rhs[waiting.dot] === rule.lhs) {
            addItem(pos, { rule: waiting.rule, dot: waiting.dot + 1, origin: waiting.origin }, `完了(${showItem(item)}が終わった)`);
          }
        }
      }
    }
  }
  const maxRows = Math.max(...sets.map((s) => s.length));
  const g = makeGrid(maxRows, tokens.length + 1);
  const shown = sets.map(() => 0);
  const frames = [g.snap(`初期状態: 文法 S→S+T | T、T→num に入力「${tokens.join(" ")}」を解析する。各位置の状態集合に「どこまで認識したか」をドット付き項目で持つ`)];
  for (const ev of events) {
    const row = shown[ev.pos]++;
    const item = sets[ev.pos][row];
    g.put(row, ev.pos, showItem(item), item.dot === rules[item.rule].rhs.length ? "pivot" : "comparing");
    frames.push(g.snap(ev.text));
  }
  const accepted = sets[tokens.length].some((it) => rules[it.rule].lhs === "S" && it.dot === rules[it.rule].rhs.length && it.origin === 0);
  frames.push(g.snap(`結論: 最終位置${tokens.length}の状態集合に ${accepted ? "Sの完了項目(起源0)が存在するので入力は文法から導出可能=受理" : "Sの完了項目がなく不受理"}。左再帰を含む文法でも予測・走査・完了の3操作だけで解析できた`));
  return frames;
}

// ---------------------------------------------------------------------------
// レジストリと表のメタ情報
// ---------------------------------------------------------------------------
export const MORE_DP_1_VISUALIZERS: Record<string, () => DPFrame[]> = {
  "2q-cache-replacement": twoQSteps,
  "aks-primality-test": aksSteps,
  "arc-adaptive-replacement-cache": arcSteps,
  "b-plus-tree": bPlusSteps,
  "b-tree": bTreeSteps,
  "banded-alignment": bandedSteps,
  "barrett-reduction": barrettSteps,
  "belady-optimal-page-replacement": beladySteps,
  "benders-decomposition": bendersSteps,
  "blast-algorithm": blastSteps,
  "branch-and-cut": branchCutSteps,
  "brown-clustering": brownSteps,
  "brzozowski-derivatives": brzozowskiSteps,
  "bwa-fm-index-alignment": fmSteps,
  "catalan-number-dp": catalanSteps,
  "cholesky-decomposition": choleskySteps,
  "column-generation": columnGenSteps,
  "completely-fair-scheduler": cfsSteps,
  "correlated-equilibrium": correlatedSteps,
  "cross-encoder-reranking": crossEncoderSteps,
  "cutting-plane-method": cuttingPlaneSteps,
  "dancing-links-algorithm-x": dlxSteps,
  "deadline-monotonic-scheduling": dmSteps,
  "digit-dp": digitDpSteps,
  "divergence-from-randomness": dfrSteps,
  "earley-parser": earleySteps,
};

const chipList = (label: string, values: readonly (number | string)[]): string => `${label}: ${values.join(", ")}`;

export const MORE_DP_1_TABLE_META: Record<string, DPTableMeta> = {
  "2q-cache-replacement": {
    chips: [chipList("参照列", TWO_Q_REFS), `容量${TWO_Q_CAPACITY}、Kin=${TWO_Q_KIN}、Kout=${TWO_Q_KOUT}`, "左が古い・右が新しい"],
    cornerLabel: "項目 \\ 参照",
    rowHeaders: ["参照ページ", "結果", "A1in(FIFO)", "Am(LRU)", "A1out(ゴースト)", "ヒット累計"],
    colHeaders: TWO_Q_REFS.map((_, i) => `${i + 1}回目`),
    compact: true,
  },
  "aks-primality-test": {
    chips: [`n=${AKS_N}`, "多項式合同式 (X+a)^n ≡ X^n+a (mod n, X^r−1)"],
    cornerLabel: "項目 \\ 手順",
    rowHeaders: ["対象", "判定", "左辺の係数", "右辺の係数"],
    colHeaders: ["完全べき乗", "rの探索", "gcd", ...range(8).map((i) => `a=${i + 1}`)],
    compact: true,
  },
  "arc-adaptive-replacement-cache": {
    chips: [chipList("参照列", ARC_REFS), `容量c=${ARC_CAPACITY}、p初期値0`, "左が古い・右が新しい"],
    cornerLabel: "項目 \\ 参照",
    rowHeaders: ["参照ページ", "結果", "T1(1回参照)", "T2(複数回)", "B1(ゴースト)", "B2(ゴースト)", "目標サイズp"],
    colHeaders: ARC_REFS.map((_, i) => `${i + 1}回目`),
    compact: true,
  },
  "b-plus-tree": {
    chips: [chipList("挿入キー", BTREE_INSERTS), `1ノード最大${BTREE_MAX_KEYS}キー`, "実データは葉のみ・葉は連結"],
    cornerLabel: "項目 \\ 操作",
    rowHeaders: ["操作", "根(内部)", "葉1", "葉2", "葉3", "葉の連結/結果"],
    colHeaders: [...BTREE_INSERTS.map((k) => `挿入${k}`), "範囲検索", "全葉走査"],
    compact: true,
  },
  "b-tree": {
    chips: [chipList("挿入キー", BTREE_INSERTS), `1ノード最大${BTREE_MAX_KEYS}キー`],
    cornerLabel: "項目 \\ 操作",
    rowHeaders: ["操作", "深さ0(根)", "深さ1", "深さ2", "高さ/結果"],
    colHeaders: [...BTREE_INSERTS.map((k) => `挿入${k}`), "探索12", "中順走査"],
    compact: true,
  },
  "banded-alignment": {
    chips: [`A=${BANDED_A}`, `B=${BANDED_B}`, `バンド幅k=${BANDED_K}、一致+${BANDED_MATCH}・不一致${BANDED_MISMATCH}・ギャップ${BANDED_GAP}`],
    cornerLabel: "A \\ B",
    rowHeaders: ["−", ...[...BANDED_A]],
    colHeaders: ["−", ...[...BANDED_B]],
    compact: true,
  },
  "barrett-reduction": {
    chips: [`法m=${BARRETT_M}(${BARRETT_K}ビット)`, `μ=⌊4^${BARRETT_K}/m⌋を事前計算`],
    cornerLabel: "項目 \\ 入力",
    rowHeaders: ["a", "a×μ", "近似商q̂", "補正前のr", "補正回数", "剰余r"],
    colHeaders: BARRETT_VALUES.map((a) => `a=${a}`),
    compact: true,
  },
  "belady-optimal-page-replacement": {
    chips: [chipList("参照列", BELADY_REFS), `フレーム${BELADY_FRAMES}個`, "未来の参照列が既知という前提"],
    cornerLabel: "項目 \\ 参照",
    rowHeaders: ["参照ページ", "結果", ...range(BELADY_FRAMES).map((i) => `フレーム${i + 1}`), "フォルト累計"],
    colHeaders: BELADY_REFS.map((_, i) => `${i + 1}回目`),
    compact: true,
  },
  "benders-decomposition": {
    chips: ["拠点3か所(開設費各8・容量各6)", "顧客4人(需要各3)", `輸送費 ${BENDERS_COSTS.map((r) => `[${r.join(",")}]`).join(" ")}`],
    cornerLabel: "項目 \\ 反復",
    rowHeaders: ["開設y", "開設費", "η(輸送費の下界)", "下界LB", "部分問題Q", "上界UB", "追加カット"],
    colHeaders: bendersIterations().map((_, i) => `反復${i + 1}`),
    compact: true,
  },
  "blast-algorithm": {
    chips: [`クエリ=${BLAST_QUERY}`, `DB=${BLAST_DB}`, `シード長k=${BLAST_K}、X-drop=${BLAST_XDROP}、一致+1・不一致−1`],
    cornerLabel: "項目 \\ シード",
    rowHeaders: ["シード(k-mer)", "DB内ヒット位置", "シードスコア", "最良の延長", "HSPスコア", "判定"],
    colHeaders: range(BLAST_QUERY.length - BLAST_K + 1).map((i) => `位置${i}`),
    compact: true,
  },
  "branch-and-cut": {
    chips: [`重さ[${BRANCH_CUT_WEIGHTS.join(",")}]`, `価値[${BRANCH_CUT_VALUES.join(",")}]`, `容量${BRANCH_CUT_CAPACITY}、カバー不等式をカットに使用`],
    cornerLabel: "項目 \\ ノード",
    rowHeaders: ["ノード", "固定した変数", "LP解x", "上界", "累計カット数", "最良の整数解"],
    colHeaders: branchCutRows().map((_, i) => `ノード${i + 1}`),
    compact: true,
  },
  "brown-clustering": {
    chips: [`コーパス${BROWN_CORPUS.length}文`, `目標${BROWN_TARGET_CLASSES}クラス`, "品質=隣接クラスの相互情報量"],
    cornerLabel: "項目 \\ マージ",
    rowHeaders: ["統合したクラス", "統合前の相互情報量", "統合後の相互情報量", "損失", "残りクラス数"],
    colHeaders: range(5).map((i) => `マージ${i + 1}`),
    compact: true,
  },
  "brzozowski-derivatives": {
    chips: ["正規表現 (a|b)*abb", `入力「${BRZOZOWSKI_INPUT}」`],
    cornerLabel: "項目 \\ 文字",
    rowHeaders: ["読んだ文字", "導関数(残りの言語)", "空文字列の受理"],
    colHeaders: ["開始", ...[...BRZOZOWSKI_INPUT]],
    compact: true,
  },
  "bwa-fm-index-alignment": {
    chips: [`参照=${FM_TEXT}`, `クエリ=${FM_QUERY}`, "後方探索(backward search)"],
    cornerLabel: "項目 \\ 文字(後ろから)",
    rowHeaders: ["前置する文字", "候補区間[l,r)", "区間の幅=出現回数", "C[c]", "Occ(c,l), Occ(c,r)"],
    colHeaders: [...FM_QUERY].reverse().map((c) => `文字${c}`),
    compact: true,
  },
  "catalan-number-dp": {
    chips: [`C${CATALAN_N}を求める`, "Cn=Σ Ck×C(n−1−k)、C0=1"],
    cornerLabel: "n \\ k",
    rowHeaders: range(CATALAN_N + 1).map((i) => `C${i}`),
    colHeaders: [...range(CATALAN_N + 1).map((k) => `k=${k}`), "合計Cn"],
    compact: true,
  },
  "cholesky-decomposition": {
    chips: [`A=${CHOLESKY_A.map((row) => `[${row.join(",")}]`).join(" ")}`, "A=LLᵀ、Lは下三角"],
    cornerLabel: "Lの行 \\ 列",
    rowHeaders: range(4).map((i) => `行${i + 1}`),
    colHeaders: range(4).map((i) => `列${i + 1}`),
    compact: true,
  },
  "column-generation": {
    chips: [`ロール長${COLUMN_GEN_ROLL}`, `長さ${COLUMN_GEN_LENGTHS[0]}を${COLUMN_GEN_DEMANDS[0]}本・長さ${COLUMN_GEN_LENGTHS[1]}を${COLUMN_GEN_DEMANDS[1]}本`, "列=(長さ4の本数, 長さ3の本数)"],
    cornerLabel: "項目 \\ 反復",
    rowHeaders: ["制限マスターの列", "LP最適値(本)", "双対価格π", "価格付けの最良列", "被約費用"],
    colHeaders: columnGenIterations().map((_, i) => `反復${i + 1}`),
    compact: true,
  },
  "completely-fair-scheduler": {
    chips: [CFS_TASKS.map((t) => `${t.name}:重み${t.weight}`).join("、"), "vruntime加算=1024/重み"],
    cornerLabel: "タスク \\ tick",
    rowHeaders: [...CFS_TASKS.map((t) => `${t.name}のvruntime`), "実行タスク"],
    colHeaders: range(CFS_TICKS).map((i) => `tick${i + 1}`),
    compact: true,
  },
  "correlated-equilibrium": {
    chips: ["チキンゲーム (譲,譲)=(3,3) (譲,強)=(1,4) (強,譲)=(4,1) (強,強)=(0,0)", "厚生最大の相関均衡をLPで求める"],
    cornerLabel: "項目 \\ 行動の組",
    rowHeaders: ["確率p", "行の利得", "列の利得", "厚生への寄与"],
    colHeaders: ["(譲,譲)", "(譲,強)", "(強,譲)", "(強,強)"],
    compact: true,
  },
  "cross-encoder-reranking": {
    chips: [`クエリ「${CROSS_QUERY_TOKENS.join(" ")}」`, `候補${CROSS_DOCS.length}件を再ランキング`, "小さい固定埋め込み・固定ヘッドで相互作用を再現"],
    cornerLabel: "項目 \\ 文書",
    rowHeaders: ["文書トークン", "語彙一致数", "attention最大重み", "相互作用スコア", "最終スコア"],
    colHeaders: CROSS_DOCS.map((d) => d.id),
    compact: true,
  },
  "cutting-plane-method": {
    chips: [`max ${CUTTING_OBJECTIVE[0]}x+${CUTTING_OBJECTIVE[1]}y`, CUTTING_CONSTRAINTS.map(([a, b, c]) => `${a}x+${b}y≦${c}`).join(", "), "Chvátal–Gomoryカット"],
    cornerLabel: "項目 \\ 反復",
    rowHeaders: ["LP解x", "LP解y", "目的値(上界)", "追加カット", "分数解の違反量"],
    colHeaders: ["LP緩和", "カット後"],
    compact: true,
  },
  "dancing-links-algorithm-x": {
    chips: [DLX_ROWS.map((r) => `${r.name}={${r.cols.join(",")}}`).join(" "), "各要素をちょうど1回覆う"],
    cornerLabel: "行 \\ 要素",
    rowHeaders: DLX_ROWS.map((r) => `行${r.name}`),
    colHeaders: range(DLX_COLS).map((i) => `要素${i + 1}`),
    compact: true,
  },
  "deadline-monotonic-scheduling": {
    chips: [DM_TASKS.map((t) => `${t.name}(C=${t.c},D=${t.d},T=${t.t})`).join(" "), "締切Dの短い順に優先度"],
    cornerLabel: "タスク(優先度順) \\ 項目",
    rowHeaders: [...DM_TASKS].sort((a, b) => a.d - b.d).map((t) => t.name),
    colHeaders: ["実行時間C", "締切D", "周期T", "優先度", "利用率C/T", "最悪応答時間R", "判定"],
    compact: true,
  },
  "digit-dp": {
    chips: [`0..${DIGIT_DP_N}で桁和=${DIGIT_DP_SUM}`, "状態=(位置,tight,桁和)"],
    cornerLabel: "位置とtight \\ 桁和",
    rowHeaders: range(String(DIGIT_DP_N).length + 1).flatMap((pos) => [`位置${pos} tight=1`, `位置${pos} tight=0`]),
    colHeaders: range(DIGIT_DP_SUM + 1).map((s) => `和${s}`),
    compact: true,
  },
  "divergence-from-randomness": {
    chips: [`クエリ「${DFR_QUERY.join(" ")}」`, `コレクション${DFR_COLLECTION_SIZE}文書・平均長${DFR_AVG_LENGTH}`, "Bose–Einstein分布+後効果+長さ正規化"],
    cornerLabel: "項目 \\ 文書",
    rowHeaders: ["文書長", "tf(猫,走る)", "正規化後tf", "情報量−log2P", "後効果", "合計スコア"],
    colHeaders: DFR_DOCS.map((d) => d.id),
    compact: true,
  },
  "earley-parser": {
    chips: ["文法 S→S+T | T、T→num", `入力「${EARLEY_TOKENS.join(" ")}」`, "項目の末尾の数字は起源位置"],
    cornerLabel: "項目 \\ 位置",
    rowHeaders: range(3).map((i) => `項目${i + 1}`),
    colHeaders: range(EARLEY_TOKENS.length + 1).map((i) => `位置${i}`),
    compact: true,
  },
};
