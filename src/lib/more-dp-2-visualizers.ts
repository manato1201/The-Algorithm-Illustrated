import type { DPFrame, DPTableMeta } from "./dp-visualizers.ts";
import { makeGrid, range } from "./table-grid.ts";

/**
 * 可視化未対応バッチ dp-2(26件)。DPテーブル型を属性表として再利用する。
 * comparing = いま検討中 / pivot = 採用・更新 / settled = 入力・確定 / swapping = 捨てた・スピル・枝刈り
 * 全て固定入力・固定シードで実際の計算を1手ずつ行う。
 */
const f2 = (x: number): string => (Object.is(x, -0) ? "0.00" : x.toFixed(2));
const f3 = (x: number): string => (Object.is(x, -0) ? "0.000" : x.toFixed(3));
const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);

// ---------------------------------------------------------------- EEVDF
export const EEVDF_TASKS = [
  { name: "A", weight: 2, slice: 2, vruntime: 0 },
  { name: "B", weight: 1, slice: 1, vruntime: 0.5 },
  { name: "C", weight: 2, slice: 2, vruntime: 1 },
  { name: "D", weight: 4, slice: 2, vruntime: 0 },
];
export const EEVDF_ROUNDS = 8;
function eevdfSteps(): DPFrame[] {
  const tasks = EEVDF_TASKS.map((t) => ({ ...t }));
  const g = makeGrid(1 + tasks.length + 2, EEVDF_ROUNDS);
  const frames = [g.snap("初期状態: 重みw・要求スライスs・仮想実行時間vを持つ4タスク。適格条件は v≦仮想時間V(重み付き平均)、仮想締切は v+s/w。適格な中で締切が最も早いものを選ぶ")];
  let real = 0;
  for (let r = 0; r < EEVDF_ROUNDS; r++) {
    const V = sum(tasks.map((t) => t.weight * t.vruntime)) / sum(tasks.map((t) => t.weight));
    g.put(0, r, f2(V), "comparing");
    const cand = tasks.map((t) => ({ t, deadline: t.vruntime + t.slice / t.weight, eligible: t.vruntime <= V + 1e-9 }));
    cand.forEach((c, i) => g.put(1 + i, r, `v=${f2(c.t.vruntime)} d=${f2(c.deadline)}${c.eligible ? "○" : "×"}`, c.eligible ? "comparing" : "idle"));
    const pick = cand.filter((c) => c.eligible).sort((a, b) => a.deadline - b.deadline)[0];
    const pi = tasks.indexOf(pick.t);
    g.mark(1 + pi, r, "pivot");
    frames.push(g.snap(`第${r + 1}回: V=${f2(V)}。適格○は${cand.filter((c) => c.eligible).map((c) => c.t.name).join(",")}で、その中で仮想締切が最小なのは${pick.t.name}(d=${f2(pick.deadline)}=${f2(pick.t.vruntime)}+${pick.t.slice}/${pick.t.weight})`));
    pick.t.vruntime += pick.t.slice / pick.t.weight;
    real += pick.t.slice;
    g.put(1 + tasks.length, r, pick.t.name, "settled");
    g.put(2 + tasks.length, r, real, "settled");
    g.mark(0, r, "settled");
    cand.forEach((_, i) => { if (i !== pi) g.mark(1 + i, r, cand[i].eligible ? "idle" : "idle"); });
    g.mark(1 + pi, r, "settled");
    frames.push(g.snap(`${pick.t.name}がスライス${pick.t.slice}を実行し、vは${f2(pick.t.vruntime)}へ進んだ(累計実時間${real})。短い要求ほど締切が早く、レイテンシ敏感なタスクが前に出る`));
  }
  frames.push(g.snap(`結論: ${EEVDF_ROUNDS}回の選択が終わり累計実時間は${real}。最終vは${tasks.map((t) => `${t.name}=${f2(t.vruntime)}`).join(", ")}で、適格性で公平さを、仮想締切で応答性を同時に制御できた`));
  return frames;
}

// ---------------------------------------------------------------- Fibonacci heap
export const FIB_KEYS = [7, 3, 9, 1, 5, 8, 2, 6];
type FibNode = { key: number; children: FibNode[]; parent: FibNode | null; marked: boolean };
function fibSteps(): DPFrame[] {
  const cols = 18;
  const g = makeGrid(5, cols);
  let roots: FibNode[] = [];
  let count = 0;
  let col = 0;
  const rootStr = () => roots.length ? roots.map((n) => `${n.key}(次数${n.children.length})`).join(" ") : "(空)";
  const minKey = () => roots.length ? Math.min(...roots.map((n) => n.key)) : null;
  const record = (op: string, desc: string, state: "pivot" | "settled" | "comparing" = "settled") => {
    g.put(0, col, op, state);
    g.put(1, col, rootStr());
    g.put(2, col, minKey() ?? "—", "pivot");
    g.put(3, col, roots.map((n) => n.children.length).join(",") || "—");
    g.put(4, col, count);
    frames.push(g.snap(desc));
    col++;
  };
  const frames: DPFrame[] = [g.snap(`初期状態: 空のフィボナッチヒープへキー[${FIB_KEYS.join(",")}]を挿入する。挿入は根リストへ付け足すだけの遅延型で、整理は最小取り出し時にまとめて行う`)];
  for (const k of FIB_KEYS) {
    roots.push({ key: k, children: [], parent: null, marked: false });
    count++;
    record(`挿入${k}`, `キー${k}を次数0の木として根リストへ追加(O(1))。根は${roots.length}個、最小は${minKey()}`);
  }
  // extract-min 1 with consolidation
  const extractMin = (label: string) => {
    const m = roots.reduce((a, b) => (b.key < a.key ? b : a));
    roots = roots.filter((n) => n !== m);
    m.children.forEach((c) => { c.parent = null; roots.push(c); });
    count--;
    record(label, `最小${m.key}を取り出し、その子${m.children.length}個を根リストへ移した。残り${count}要素を次数ごとに統合する`, "comparing");
    const byDeg = new Map<number, FibNode>();
    for (const n of [...roots]) {
      let cur = n;
      while (byDeg.has(cur.children.length)) {
        const other = byDeg.get(cur.children.length) as FibNode;
        byDeg.delete(cur.children.length);
        const [parent, child] = cur.key < other.key ? [cur, other] : [other, cur];
        child.parent = parent; child.marked = false;
        parent.children.push(child);
        record("統合", `次数${child.children.length}同士の根${cur.key}と${other.key}を連結: 小さい${parent.key}の子に${child.key}を付け、${parent.key}は次数${parent.children.length}になった`, "comparing");
        cur = parent;
      }
      byDeg.set(cur.children.length, cur);
    }
    roots = [...byDeg.values()].sort((a, b) => a.key - b.key);
    record("統合完了", `同じ次数の根が残らなくなった。根は${roots.length}個(${rootStr()})、新しい最小は${minKey()}`);
    return m.key;
  };
  const first = extractMin("最小取出し");
  // decrease-key: find node 9 (wherever it is), cut to root
  const find = (nodes: FibNode[], key: number): FibNode | null => {
    for (const n of nodes) { if (n.key === key) return n; const r = find(n.children, key); if (r) return r; }
    return null;
  };
  const target = find(roots, 9) as FibNode;
  const oldParent = target.parent;
  target.key = 0;
  if (oldParent) {
    oldParent.children = oldParent.children.filter((c) => c !== target);
    target.parent = null; target.marked = false;
    roots.push(target);
    record("decrease-key", `キー9を0へ下げると親${oldParent.key}より小さくなったので切り離して根リストへ移した(cut)。最小は0になった`, "pivot");
  } else {
    record("decrease-key", `根だったキー9を0へ下げた。最小ポインタは0を指す`, "pivot");
  }
  const second = extractMin("最小取出し");
  // fill remaining cols idle is fine; conclusion
  frames.push(g.snap(`結論: 取り出した最小は順に${first}, ${second}で、残り${count}要素の最小は${minKey()}。挿入・decrease-keyは根リスト操作だけで済み、重い統合は取り出し時に償却される`));
  return frames;
}

// ---------------------------------------------------------------- Core
export const CORE_PLAYERS = ["A", "B", "C"];
export const CORE_VALUE: Record<string, number> = { "": 0, A: 1, B: 1, C: 1, AB: 3, AC: 4, BC: 3, ABC: 6 };
export const CORE_ALLOC = [2, 2, 2];
function coreSteps(): DPFrame[] {
  const coalitions = ["A", "B", "C", "AB", "AC", "BC", "ABC"];
  const g = makeGrid(coalitions.length, 4);
  const frames = [g.snap(`初期状態: 3人の提携ゲーム。全体価値v(ABC)=6を配分x=(2,2,2)で分ける。各提携Sについて Σx≧v(S) かを全${coalitions.length}通り調べ、離脱の動機がないか判定する`)];
  let minSlack = Infinity;
  coalitions.forEach((s, r) => {
    const allocSum = [...s].reduce((acc, p) => acc + CORE_ALLOC[CORE_PLAYERS.indexOf(p)], 0);
    const v = CORE_VALUE[s];
    const slack = allocSum - v;
    minSlack = Math.min(minSlack, slack);
    g.put(r, 0, v, "settled");
    g.put(r, 1, allocSum, "comparing");
    g.put(r, 2, slack, slack >= 0 ? "pivot" : "swapping");
    g.put(r, 3, slack >= 0 ? "離脱しない" : "離脱する", slack >= 0 ? "settled" : "swapping");
    frames.push(g.snap(`提携{${[...s].join(",")}}: 配分の合計${allocSum} 対 単独価値v=${v}。余裕は${slack}${slack >= 0 ? "≧0で条件を満たす" : "<0で離脱してしまう"}`));
  });
  frames.push(g.snap(`結論: 全提携で余裕が0以上(最小の余裕${minSlack})、かつ合計${sum(CORE_ALLOC)}=v(ABC)=6なので、配分(2,2,2)はコアに属する。どの部分集団も離脱で得をしない`));
  return frames;
}

// ---------------------------------------------------------------- Glushkov
export const GLUSHKOV_REGEX = "(a|b)*abb";
export const GLUSHKOV_CHARS = ["a", "b", "a", "b", "b"]; // positions 1..5
type Ast = { kind: "char"; pos: number } | { kind: "star"; child: Ast } | { kind: "cat" | "alt"; l: Ast; r: Ast };
function glushkovSteps(): DPFrame[] {
  const ast: Ast = { kind: "cat", l: { kind: "star", child: { kind: "alt", l: { kind: "char", pos: 1 }, r: { kind: "char", pos: 2 } } },
    r: { kind: "cat", l: { kind: "char", pos: 3 }, r: { kind: "cat", l: { kind: "char", pos: 4 }, r: { kind: "char", pos: 5 } } } };
  const nullable = (n: Ast): boolean => n.kind === "char" ? false : n.kind === "star" ? true : n.kind === "alt" ? nullable(n.l) || nullable(n.r) : nullable(n.l) && nullable(n.r);
  const first = (n: Ast): Set<number> => n.kind === "char" ? new Set([n.pos]) : n.kind === "star" ? first(n.child)
    : n.kind === "alt" ? new Set([...first(n.l), ...first(n.r)])
    : new Set([...first(n.l), ...(nullable(n.l) ? [...first(n.r)] : [])]);
  const last = (n: Ast): Set<number> => n.kind === "char" ? new Set([n.pos]) : n.kind === "star" ? last(n.child)
    : n.kind === "alt" ? new Set([...last(n.l), ...last(n.r)])
    : new Set([...last(n.r), ...(nullable(n.r) ? [...last(n.l)] : [])]);
  const follow = new Map<number, Set<number>>(range(6).map((i) => [i, new Set<number>()]));
  const walk = (n: Ast): void => {
    if (n.kind === "cat") { last(n.l).forEach((p) => first(n.r).forEach((q) => follow.get(p)?.add(q))); walk(n.l); walk(n.r); }
    else if (n.kind === "star") { last(n.child).forEach((p) => first(n.child).forEach((q) => follow.get(p)?.add(q))); walk(n.child); }
    else if (n.kind === "alt") { walk(n.l); walk(n.r); }
  };
  walk(ast);
  const F = [...first(ast)].sort((a, b) => a - b);
  const L = [...last(ast)].sort((a, b) => a - b);
  const g = makeGrid(6, 4);
  g.put(0, 0, "開始0", "settled");
  GLUSHKOV_CHARS.forEach((c, i) => g.put(i + 1, 0, c, "settled"));
  const frames = [g.snap(`初期状態: 正規表現 ${GLUSHKOV_REGEX} の文字出現に位置1〜5を振る(1:a 2:b 3:a 4:b 5:b)。Nullable=${nullable(ast) ? "真" : "偽"}、ε遷移なしの位置オートマトンを作る`)];
  F.forEach((p) => g.put(p, 1, "First", "comparing"));
  L.forEach((p) => g.put(p, 2, "Last=受理", "pivot"));
  frames.push(g.snap(`First={${F.join(",")}}、Last={${L.join(",")}}。開始状態0からは First の位置へ、その文字を読んで遷移する`));
  for (let p = 1; p <= 5; p++) {
    const fol = [...(follow.get(p) as Set<number>)].sort((a, b) => a - b);
    g.put(p, 3, fol.length ? fol.map((q) => `${q}(${GLUSHKOV_CHARS[q - 1]})`).join(" ") : "なし", "comparing");
    frames.push(g.snap(`Follow(${p})={${fol.join(",") || "空"}}: 位置${p}(${GLUSHKOV_CHARS[p - 1]})の直後に来うる位置。連接ではLast→First、*ではLast→Firstへ戻る辺が付く`));
  }
  g.put(0, 3, F.map((q) => `${q}(${GLUSHKOV_CHARS[q - 1]})`).join(" "), "settled");
  for (let p = 1; p <= 5; p++) g.mark(p, 3, L.includes(p) ? "settled" : "idle");
  // simulate NFA on "babb"
  const word = "babb";
  let states = new Set([0]);
  const trace: string[] = ["{0}"];
  for (const ch of word) {
    const next = new Set<number>();
    states.forEach((s) => {
      const targets = s === 0 ? F : [...(follow.get(s) as Set<number>)];
      targets.forEach((q) => { if (GLUSHKOV_CHARS[q - 1] === ch) next.add(q); });
    });
    states = next;
    trace.push(`-${ch}→{${[...states].sort((a, b) => a - b).join(",")}}`);
  }
  const accepted = [...states].some((s) => L.includes(s));
  frames.push(g.snap(`遷移が完成した(状態数=位置5+開始1=6)。文字列"${word}"を走らせると ${trace.join(" ")} となり、受理位置${L.join(",")}を${accepted ? "含むので受理" : "含まないので不受理"}`));
  frames.push(g.snap(`結論: ε遷移0本・状態6個の位置オートマトンが得られ、"${word}"は${accepted ? "受理" : "不受理"}。Follow表そのものが遷移表になっている`));
  return frames;
}

// ---------------------------------------------------------------- Gotoh
export const GOTOH_A = "ACGT";
export const GOTOH_B = "AGT";
export const GOTOH_PARAMS = { match: 2, mismatch: -1, open: -3, extend: -1 };
function gotohSteps(): DPFrame[] {
  const A = GOTOH_A, B = GOTOH_B, P = GOTOH_PARAMS;
  const m = A.length, n = B.length, NEG = -999;
  const M: number[][] = [], X: number[][] = [], Y: number[][] = [];
  for (let i = 0; i <= m; i++) { M.push(new Array(n + 1).fill(NEG)); X.push(new Array(n + 1).fill(NEG)); Y.push(new Array(n + 1).fill(NEG)); }
  M[0][0] = 0;
  const g = makeGrid(m + 1, n + 1);
  const cell = (i: number, j: number) => `${M[i][j] <= NEG / 2 ? "-∞" : M[i][j]}/${X[i][j] <= NEG / 2 ? "-∞" : X[i][j]}/${Y[i][j] <= NEG / 2 ? "-∞" : Y[i][j]}`;
  g.put(0, 0, cell(0, 0), "settled");
  const frames = [g.snap(`初期状態: A=${A} と B=${B} の全体アラインメント。一致+${P.match}・不一致${P.mismatch}・ギャップ開始${P.open}・延長${P.extend}。各セルは M(対応)/X(縦ギャップ)/Y(横ギャップ) の3表の値を並べる`)];
  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      if (i === 0 && j === 0) continue;
      if (i > 0 && j > 0) M[i][j] = Math.max(M[i - 1][j - 1], X[i - 1][j - 1], Y[i - 1][j - 1]) + (A[i - 1] === B[j - 1] ? P.match : P.mismatch);
      if (i > 0) X[i][j] = Math.max(M[i - 1][j] + P.open, X[i - 1][j] + P.extend, Y[i - 1][j] + P.open);
      if (j > 0) Y[i][j] = Math.max(M[i][j - 1] + P.open, Y[i][j - 1] + P.extend, X[i][j - 1] + P.open);
      const best = Math.max(M[i][j], X[i][j], Y[i][j]);
      g.put(i, j, cell(i, j), "comparing");
      frames.push(g.snap(`セル(${i},${j})${i > 0 && j > 0 ? ` ${A[i - 1]}対${B[j - 1]}` : ""}: M=${M[i][j] <= NEG / 2 ? "-∞" : M[i][j]}, X=${X[i][j] <= NEG / 2 ? "-∞" : X[i][j]}, Y=${Y[i][j] <= NEG / 2 ? "-∞" : Y[i][j]}。最良は${best}。ギャップ継続時は延長${P.extend}だけ払い、開始${P.open}を二重に払わない`));
      g.mark(i, j, "settled");
    }
  }
  const score = Math.max(M[m][n], X[m][n], Y[m][n]);
  g.mark(m, n, "pivot");
  frames.push(g.snap(`結論: 最終セル(${m},${n})の最大は${score}が最適スコア。3表を持つことでアフィンギャップでも O(mn)=${m * n} セルで済む(任意長ギャップの素朴法は O(m²n+mn²))`));
  return frames;
}

// ---------------------------------------------------------------- GPU instancing
export const GPU_GROUPS = [
  { name: "草", count: 5000, verts: 6, visibleRatio: 0.62 },
  { name: "木", count: 300, verts: 240, visibleRatio: 0.8 },
  { name: "岩", count: 200, verts: 120, visibleRatio: 0.75 },
  { name: "主人公", count: 1, verts: 3000, visibleRatio: 1 },
];
export const GPU_INSTANCE_BYTES = 80; // 行列64 + 色など16
function gpuSteps(): DPFrame[] {
  const g = makeGrid(GPU_GROUPS.length, 6);
  const frames = [g.snap("初期状態: 同じメッシュの大量オブジェクトを描く。素朴には個数ぶんのドローコールが要るが、インスタンシングではメッシュ×マテリアルの組み合わせごとに1回で済む")];
  let naive = 0, instanced = 0, bytes = 0, culledDraws = 0;
  GPU_GROUPS.forEach((gr, r) => {
    const visible = Math.round(gr.count * gr.visibleRatio);
    const bufKB = (visible * GPU_INSTANCE_BYTES) / 1024;
    naive += gr.count; instanced += 1; bytes += visible * GPU_INSTANCE_BYTES; culledDraws += 1;
    g.put(r, 0, gr.count, "settled");
    g.put(r, 1, gr.verts, "settled");
    g.put(r, 2, gr.count, "swapping");
    g.put(r, 3, 1, "pivot");
    g.put(r, 4, visible, "comparing");
    g.put(r, 5, f2(bufKB), "comparing");
    frames.push(g.snap(`${gr.name}: ${gr.count}個×頂点${gr.verts}。素朴ならドローコール${gr.count}回、インスタンシングなら1回。フラスタムカリング後は${visible}個ぶんのインスタンスバッファ(${visible}×${GPU_INSTANCE_BYTES}B=${f2(bufKB)}KB)だけ送る`));
  });
  const totalVerts = sum(GPU_GROUPS.map((gr) => Math.round(gr.count * gr.visibleRatio) * gr.verts));
  frames.push(g.snap(`結論: ドローコールは ${naive}回 → ${instanced}回(カリング後も${culledDraws}回)に減り、インスタンスバッファ合計は${f2(bytes / 1024)}KB。GPUが処理する頂点総数は${totalVerts.toLocaleString("en-US")}で、頂点データ自体は複製されない`));
  return frames;
}

// ---------------------------------------------------------------- HLD
export const HLD_PARENT = [-1, 0, 0, 1, 1, 2, 3, 5];
export const HLD_VALUES = [5, 3, 8, 2, 7, 4, 6, 1];
export const HLD_QUERY: [number, number] = [6, 7];
function hldSteps(): DPFrame[] {
  const n = HLD_PARENT.length;
  const children: number[][] = range(n).map(() => []);
  HLD_PARENT.forEach((p, i) => { if (p >= 0) children[p].push(i); });
  const depth = new Array(n).fill(0);
  const order: number[] = [];
  const stack = [0];
  while (stack.length) { const v = stack.pop() as number; order.push(v); children[v].forEach((c) => { depth[c] = depth[v] + 1; stack.push(c); }); }
  const size = new Array(n).fill(1);
  const heavy = new Array(n).fill(-1);
  [...order].reverse().forEach((v) => {
    let best = 0;
    children[v].forEach((c) => { size[v] += size[c]; if (size[c] > best) { best = size[c]; heavy[v] = c; } });
  });
  const head = new Array(n).fill(0);
  const pos = new Array(n).fill(0);
  let cur = 0;
  const decompose = (v: number, h: number): void => {
    head[v] = h; pos[v] = cur++;
    if (heavy[v] >= 0) decompose(heavy[v], h);
    children[v].filter((c) => c !== heavy[v]).forEach((c) => decompose(c, c));
  };
  decompose(0, 0);
  const g = makeGrid(n, 6);
  range(n).forEach((v) => { g.put(v, 0, HLD_PARENT[v] < 0 ? "根" : HLD_PARENT[v], "settled"); g.put(v, 5, HLD_VALUES[v], "settled"); });
  const frames = [g.snap(`初期状態: ${n}頂点の木(親配列[${HLD_PARENT.join(",")}])、頂点値[${HLD_VALUES.join(",")}]。パス ${HLD_QUERY[0]}-${HLD_QUERY[1]} の値の合計を、鎖への分解で区間クエリに帰着させる`)];
  [...order].reverse().forEach((v) => {
    g.put(v, 1, size[v], "comparing");
    g.put(v, 2, heavy[v] < 0 ? "なし" : heavy[v], heavy[v] < 0 ? "idle" : "pivot");
    frames.push(g.snap(`頂点${v}: 部分木サイズ=${size[v]}、重い子=${heavy[v] < 0 ? "なし(葉)" : heavy[v]}(子のうち部分木が最大)`));
  });
  range(n).forEach((v) => { g.put(v, 3, head[v]); g.put(v, 4, pos[v], "comparing"); });
  const chains = new Map<number, number[]>();
  range(n).forEach((v) => { const a = chains.get(head[v]) ?? []; a.push(v); chains.set(head[v], a); });
  const chainStr = [...chains.values()].map((a) => a.sort((x, y) => pos[x] - pos[y]).join("-")).join(" / ");
  frames.push(g.snap(`重い辺でつないだ鎖は ${chainStr} の${chains.size}本。重い子を先にたどる番号付け pos により、同じ鎖は配列上で連続区間になる`));
  // path query
  const base = new Array(n).fill(0);
  range(n).forEach((v) => { base[pos[v]] = HLD_VALUES[v]; });
  let [u, v] = HLD_QUERY;
  let total = 0;
  const segs: string[] = [];
  while (head[u] !== head[v]) {
    if (depth[head[u]] < depth[head[v]]) [u, v] = [v, u];
    const segSum = sum(base.slice(pos[head[u]], pos[u] + 1));
    total += segSum;
    segs.push(`区間[${pos[head[u]]},${pos[u]}]=${segSum}`);
    frames.push(g.snap(`鎖の先頭が違う: 深い側の鎖 ${head[u]}..${u} を区間[${pos[head[u]]},${pos[u]}]として合計${segSum}を加え、${u}を鎖の先頭の親${HLD_PARENT[head[u]]}へ登らせる(累計${total})`));
    u = HLD_PARENT[head[u]];
  }
  const lo = Math.min(pos[u], pos[v]), hi = Math.max(pos[u], pos[v]);
  const lastSum = sum(base.slice(lo, hi + 1));
  total += lastSum;
  segs.push(`区間[${lo},${hi}]=${lastSum}`);
  frames.push(g.snap(`同じ鎖に入った: 区間[${lo},${hi}]の合計${lastSum}を加えて完了`));
  frames.push(g.snap(`結論: パス ${HLD_QUERY[0]}-${HLD_QUERY[1]} の合計は${total}(${segs.join(" + ")})。軽い辺を登るたび部分木が半分以下になるので、鎖の本数は O(log n) に収まる`));
  return frames;
}

// ---------------------------------------------------------------- HMM gene prediction
export const HMM_SEQ = "TTTGCGCATATGCGCTTT";
export const HMM_STATES = ["遺伝子間", "エクソン", "イントロン"];
export const HMM_INIT = [0.8, 0.15, 0.05];
export const HMM_TRANS = [
  [0.7, 0.25, 0.05],
  [0.05, 0.85, 0.1],
  [0.05, 0.25, 0.7],
];
// emission[state][A,C,G,T]
export const HMM_EMIT = [
  [0.15, 0.1, 0.1, 0.65],
  [0.2, 0.35, 0.35, 0.1],
  [0.4, 0.1, 0.1, 0.4],
];
function hmmSteps(): DPFrame[] {
  const seq = HMM_SEQ, S = 3, L = seq.length;
  const baseIdx = (c: string) => "ACGT".indexOf(c);
  const dp: number[][] = range(S).map(() => new Array(L).fill(-Infinity));
  const back: number[][] = range(S).map(() => new Array(L).fill(-1));
  const g = makeGrid(S, L);
  const frames = [g.snap(`初期状態: 配列 ${seq}(${L}塩基)を、遺伝子間・エクソン・イントロンの3状態HMMで説明する。ビタビ法で対数確率の表を左から埋め、最尤の状態系列=遺伝子構造予測を得る`)];
  for (let t = 0; t < L; t++) {
    for (let s = 0; s < S; s++) {
      if (t === 0) dp[s][t] = Math.log(HMM_INIT[s]) + Math.log(HMM_EMIT[s][baseIdx(seq[t])]);
      else {
        let best = -Infinity, arg = -1;
        for (let p = 0; p < S; p++) {
          const val = dp[p][t - 1] + Math.log(HMM_TRANS[p][s]);
          if (val > best) { best = val; arg = p; }
        }
        dp[s][t] = best + Math.log(HMM_EMIT[s][baseIdx(seq[t])]);
        back[s][t] = arg;
      }
      g.put(s, t, f2(dp[s][t]), "comparing");
    }
    const bestState = dp.map((row) => row[t]).indexOf(Math.max(...dp.map((row) => row[t])));
    frames.push(g.snap(`位置${t + 1}の塩基${seq[t]}: 各状態の最良対数確率は ${HMM_STATES.map((nm, s) => `${nm}=${f2(dp[s][t])}`).join(", ")}。この時点の最有力は${HMM_STATES[bestState]}`));
    range(S).forEach((s) => g.mark(s, t, s === bestState ? "pivot" : "settled"));
  }
  let last = dp.map((row) => row[L - 1]).indexOf(Math.max(...dp.map((row) => row[L - 1])));
  const path = [last];
  for (let t = L - 1; t > 0; t--) { last = back[last][t]; path.unshift(last); }
  const runs: string[] = [];
  let start = 0;
  for (let t = 1; t <= L; t++) {
    if (t === L || path[t] !== path[start]) { runs.push(`${HMM_STATES[path[start]]}[${start + 1}-${t}]`); start = t; }
  }
  frames.push(g.snap(`結論: 最終位置の最大対数確率${f2(Math.max(...dp.map((r) => r[L - 1])))}から逆向きにたどると状態系列は ${path.map((s) => HMM_STATES[s][0]).join("")}、区間に直すと ${runs.join(" / ")}。これが予測された遺伝子構造になる`));
  return frames;
}

// ---------------------------------------------------------------- Hindley-Milner
export const HM_PROGRAM = "let id = λx. x in (id 1, id true)";
type Ty = { kind: "var"; id: number } | { kind: "con"; name: string } | { kind: "fun"; a: Ty; b: Ty } | { kind: "pair"; a: Ty; b: Ty };
function hmSteps(): DPFrame[] {
  let nextVar = 0;
  const fresh = (): Ty => ({ kind: "var", id: nextVar++ });
  const subst = new Map<number, Ty>();
  const events: { expr: string; ty: string; note: string }[] = [];
  const show = (t: Ty): string => {
    if (t.kind === "var") { const r = subst.get(t.id); return r ? show(r) : `α${t.id}`; }
    if (t.kind === "con") return t.name;
    if (t.kind === "fun") return `(${show(t.a)} → ${show(t.b)})`;
    return `(${show(t.a)} × ${show(t.b)})`;
  };
  const occurs = (id: number, t: Ty): boolean => {
    if (t.kind === "var") { const r = subst.get(t.id); return r ? occurs(id, r) : t.id === id; }
    if (t.kind === "con") return false;
    return occurs(id, t.a) || occurs(id, t.b);
  };
  const unify = (a: Ty, b: Ty, why: string): void => {
    if (a.kind === "var" && subst.has(a.id)) return unify(subst.get(a.id) as Ty, b, why);
    if (b.kind === "var" && subst.has(b.id)) return unify(a, subst.get(b.id) as Ty, why);
    if (a.kind === "var" && b.kind === "var" && a.id === b.id) return;
    if (a.kind === "var") {
      if (occurs(a.id, b)) throw new Error("occurs check");
      subst.set(a.id, b);
      events.push({ expr: why, ty: show(b), note: `単一化: α${a.id} := ${show(b)}` });
      return;
    }
    if (b.kind === "var") return unify(b, a, why);
    if (a.kind === "con" && b.kind === "con" && a.name === b.name) { events.push({ expr: why, ty: a.name, note: `基本型 ${a.name} 同士で一致` }); return; }
    if ((a.kind === "fun" && b.kind === "fun") || (a.kind === "pair" && b.kind === "pair")) {
      unify(a.a, b.a, why); unify(a.b, b.b, why); return;
    }
    throw new Error("type error");
  };
  type Scheme = { vars: number[]; ty: Ty };
  const instantiate = (sc: Scheme): Ty => {
    const map = new Map(sc.vars.map((v) => [v, fresh()]));
    const go = (t: Ty): Ty => {
      if (t.kind === "var") { const r = subst.get(t.id); if (r) return go(r); return map.get(t.id) ?? t; }
      if (t.kind === "con") return t;
      return t.kind === "fun" ? { kind: "fun", a: go(t.a), b: go(t.b) } : { kind: "pair", a: go(t.a), b: go(t.b) };
    };
    return go(sc.ty);
  };
  // λx. x
  const alpha = fresh() as { kind: "var"; id: number };
  events.push({ expr: "λx. x の x", ty: show(alpha), note: "引数xに新しい型変数を割り当て環境へ入れる" });
  const idTy: Ty = { kind: "fun", a: alpha, b: alpha };
  events.push({ expr: "λx. x", ty: show(idTy), note: "本体xの型がそのまま戻り値になる" });
  const scheme: Scheme = { vars: [alpha.id], ty: idTy };
  events.push({ expr: "let id = …", ty: `∀α${alpha.id}. ${show(idTy)}`, note: "一般化: 環境で未決定の型変数を∀で束縛し多相にする" });
  const applyId = (argTy: Ty, argName: string): Ty => {
    const inst = instantiate(scheme);
    events.push({ expr: `id ${argName}`, ty: show(inst), note: `具体化: ∀の型変数を新しい型変数に置き換えて使う` });
    const beta = fresh();
    unify(inst, { kind: "fun", a: argTy, b: beta }, `id ${argName} の適用`);
    events.push({ expr: `id ${argName}`, ty: show(beta), note: `適用の結果型は ${show(beta)}` });
    return beta;
  };
  const left = applyId({ kind: "con", name: "Int" }, "1");
  const right = applyId({ kind: "con", name: "Bool" }, "true");
  const result: Ty = { kind: "pair", a: left, b: right };
  events.push({ expr: "(id 1, id true)", ty: show(result), note: "置換を全て適用した主要型が得られた" });
  const g = makeGrid(3, events.length);
  const frames = [g.snap(`初期状態: 型注釈のないプログラム「${HM_PROGRAM}」の型を推論する。単一化と let多相(一般化・具体化)だけで、最も一般的な型が決まる`)];
  events.forEach((e, c) => {
    g.put(0, c, e.expr, "comparing");
    g.put(1, c, e.ty, "pivot");
    g.put(2, c, e.note);
    frames.push(g.snap(`手順${c + 1}: ${e.expr} の型は ${e.ty}。${e.note}`));
    g.mark(0, c, "settled"); g.mark(1, c, "settled");
  });
  frames.push(g.snap(`結論: プログラム全体の主要型は ${show(result)}。同じ id を Int にも Bool にも使えたのは、let で一般化した ∀α. (α → α) を使うたび具体化したからである`));
  return frames;
}

// ---------------------------------------------------------------- Hirschberg
export const HIRSCH_A = "ACGTAC";
export const HIRSCH_B = "AGTAC";
export const HIRSCH_PARAMS = { match: 1, mismatch: -1, gap: -2 };
function hirschSteps(): DPFrame[] {
  const P = HIRSCH_PARAMS;
  const scoreRow = (a: string, b: string): number[] => {
    let prev = range(b.length + 1).map((j) => j * P.gap);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i * P.gap];
      for (let j = 1; j <= b.length; j++) {
        cur.push(Math.max(prev[j - 1] + (a[i - 1] === b[j - 1] ? P.match : P.mismatch), prev[j] + P.gap, cur[j - 1] + P.gap));
      }
      prev = cur;
    }
    return prev;
  };
  type Ev = { a: string; b: string; detail: string; frag: string };
  const events: Ev[] = [];
  const align = (a: string, b: string): [string, string] => {
    if (a.length === 0) { events.push({ a, b, detail: "基底: Aが空なのでBにギャップを並べる", frag: `${"-".repeat(b.length)} / ${b}` }); return ["-".repeat(b.length), b]; }
    if (b.length === 0) { events.push({ a, b, detail: "基底: Bが空なのでAにギャップを並べる", frag: `${a} / ${"-".repeat(a.length)}` }); return [a, "-".repeat(a.length)]; }
    if (a.length === 1) {
      // best: match a[0] to some b[j] or gap it
      let bestJ = -1, bestScore = P.gap + b.length * P.gap;
      for (let j = 0; j < b.length; j++) {
        const s = j * P.gap + (a[0] === b[j] ? P.match : P.mismatch) + (b.length - j - 1) * P.gap;
        if (s > bestScore) { bestScore = s; bestJ = j; }
      }
      const top = bestJ < 0 ? `${a}${"-".repeat(b.length)}` : `${"-".repeat(bestJ)}${a}${"-".repeat(b.length - bestJ - 1)}`;
      const bot = bestJ < 0 ? `${"-"}${b}` : b;
      events.push({ a, b, detail: `基底: Aが1文字。最良スコア${bestScore}の置き方を直接選ぶ`, frag: `${top} / ${bot}` });
      return [top, bot];
    }
    const mid = Math.floor(a.length / 2);
    const fwd = scoreRow(a.slice(0, mid), b);
    const rev = scoreRow([...a.slice(mid)].reverse().join(""), [...b].reverse().join(""));
    const bwd = range(b.length + 1).map((j) => rev[b.length - j]);
    const totals = range(b.length + 1).map((j) => fwd[j] + bwd[j]);
    const split = totals.indexOf(Math.max(...totals));
    events.push({
      a, b,
      detail: `Aを中央${mid}で分割。前向き[${fwd.join(",")}] + 後ろ向き[${bwd.join(",")}] = [${totals.join(",")}]、最大はj=${split}の${totals[split]}`,
      frag: `分割j=${split}`,
    });
    const [a1, b1] = align(a.slice(0, mid), b.slice(0, split));
    const [a2, b2] = align(a.slice(mid), b.slice(split));
    return [a1 + a2, b1 + b2];
  };
  const [top, bot] = align(HIRSCH_A, HIRSCH_B);
  let score = 0;
  for (let i = 0; i < top.length; i++) score += top[i] === "-" || bot[i] === "-" ? P.gap : top[i] === bot[i] ? P.match : P.mismatch;
  const g = makeGrid(3, events.length);
  const frames = [g.snap(`初期状態: A=${HIRSCH_A} と B=${HIRSCH_B} の全体アラインメント(一致+${P.match}・不一致${P.mismatch}・ギャップ${P.gap})。DP表全体を持たず、最後の行だけを前後から計算して分割点を見つけ、再帰する`)];
  events.forEach((e, c) => {
    g.put(0, c, `${e.a || "∅"} 対 ${e.b || "∅"}`, "comparing");
    g.put(1, c, e.detail);
    g.put(2, c, e.frag, "pivot");
    frames.push(g.snap(`再帰${c + 1}: ${e.a || "∅"} 対 ${e.b || "∅"}。${e.detail}`));
    g.mark(0, c, "settled"); g.mark(2, c, "settled");
  });
  frames.push(g.snap(`結論: 断片を連結したアラインメントは ${top} / ${bot} でスコア${score}。保持したのは常に1行分だけで、空間は O(n+m)、時間は O(nm) のままである`));
  return frames;
}

// ---------------------------------------------------------------- HRRN
export const HRRN_PROCS = [
  { name: "P1", arrival: 0, burst: 6 },
  { name: "P2", arrival: 1, burst: 3 },
  { name: "P3", arrival: 2, burst: 8 },
  { name: "P4", arrival: 3, burst: 2 },
  { name: "P5", arrival: 6, burst: 4 },
];
function hrrnSteps(): DPFrame[] {
  const remaining = HRRN_PROCS.map((p) => ({ ...p }));
  const g = makeGrid(5, HRRN_PROCS.length);
  const frames = [g.snap(`初期状態: ${HRRN_PROCS.map((p) => `${p.name}(到着${p.arrival}・実行${p.burst})`).join(", ")}。CPUが空くたび応答比=(待ち+実行)/実行 が最大のものを選び、完了まで中断しない`)];
  let time = 0, col = 0, waitSum = 0;
  const order: string[] = [];
  while (remaining.length) {
    const avail = remaining.filter((p) => p.arrival <= time);
    if (!avail.length) { time = Math.min(...remaining.map((p) => p.arrival)); continue; }
    const ratios = avail.map((p) => ({ p, ratio: (time - p.arrival + p.burst) / p.burst }));
    const pick = ratios.reduce((a, b) => (b.ratio > a.ratio ? b : a));
    g.put(0, col, time, "comparing");
    g.put(1, col, ratios.map((r) => `${r.p.name}:${f2(r.ratio)}`).join(" "));
    g.put(2, col, pick.p.name, "pivot");
    frames.push(g.snap(`時刻${time}: 応答比は ${ratios.map((r) => `${r.p.name}=(待ち${time - r.p.arrival}+実行${r.p.burst})/${r.p.burst}=${f2(r.ratio)}`).join(", ")}。最大の${pick.p.name}を選ぶ`));
    waitSum += time - pick.p.arrival;
    time += pick.p.burst;
    order.push(pick.p.name);
    g.put(3, col, time, "settled");
    g.put(4, col, f2(waitSum / order.length));
    frames.push(g.snap(`${pick.p.name}を実行し時刻${time}に完了。ここまでの平均待ち時間は${f2(waitSum / order.length)}。待たされた長いジョブも応答比が育って必ず選ばれる`));
    remaining.splice(remaining.indexOf(pick.p), 1);
    col++;
  }
  frames.push(g.snap(`結論: 実行順は ${order.join(" → ")}、平均待ち時間は${f2(waitSum / HRRN_PROCS.length)}、全完了は時刻${time}。短いジョブ優先と飢餓回避を1つの比で両立する`));
  return frames;
}

// ---------------------------------------------------------------- Inverted index
export const INV_DOCS: Record<string, string[]> = {
  D1: ["検索", "アルゴリズム", "索引"],
  D2: ["検索", "エンジン", "ランキング"],
  D3: ["アルゴリズム", "図鑑", "検索"],
  D4: ["図鑑", "索引", "ランキング"],
};
export const INV_QUERY: [string, string] = ["検索", "索引"];
function invertedSteps(): DPFrame[] {
  const terms = [...new Set(Object.values(INV_DOCS).flat())].sort();
  const docIds = Object.keys(INV_DOCS);
  const g = makeGrid(terms.length, docIds.length + 1);
  const frames = [g.snap(`初期状態: ${docIds.length}文書を「文書→語」から「語→文書リスト(posting list)」へ転置する。最後にクエリ「${INV_QUERY[0]} AND ${INV_QUERY[1]}」をリストの交差で求める`)];
  const postings = new Map<string, string[]>(terms.map((t) => [t, []]));
  docIds.forEach((d, dc) => {
    INV_DOCS[d].forEach((t) => {
      const r = terms.indexOf(t);
      g.put(r, dc, "○", "comparing");
      postings.get(t)?.push(d);
      g.put(r, docIds.length, (postings.get(t) as string[]).join(","), "pivot");
    });
    frames.push(g.snap(`文書${d}(${INV_DOCS[d].join(",")})を索引へ追加。各語のposting listの末尾に${d}を付けたので、リストは文書ID昇順に保たれる`));
    terms.forEach((t, r) => { if (INV_DOCS[d].includes(t)) { g.mark(r, dc, "settled"); g.mark(r, docIds.length, "settled"); } });
  });
  const [t1, t2] = INV_QUERY;
  const l1 = postings.get(t1) as string[], l2 = postings.get(t2) as string[];
  let i = 0, j = 0;
  const hits: string[] = [];
  while (i < l1.length && j < l2.length) {
    if (l1[i] === l2[j]) { hits.push(l1[i]); i++; j++; }
    else if (l1[i] < l2[j]) i++;
    else j++;
    frames.push(g.snap(`AND交差: ${t1}=[${l1.join(",")}] と ${t2}=[${l2.join(",")}] を同時に走査中(位置${i},${j})、一致済みは[${hits.join(",") || "なし"}]`));
  }
  const r1 = terms.indexOf(t1), r2 = terms.indexOf(t2);
  hits.forEach((d) => { g.mark(r1, docIds.indexOf(d), "pivot"); g.mark(r2, docIds.indexOf(d), "pivot"); });
  frames.push(g.snap(`結論: 「${t1} AND ${t2}」の結果は[${hits.join(",")}]の${hits.length}件。全文書を読まず、2つのposting list(長さ${l1.length}と${l2.length})の走査だけで答えが得られた`));
  return frames;
}

// ---------------------------------------------------------------- Kadane 2D
export const KADANE2D_MATRIX = [
  [2, -1, -3, 4],
  [0, 6, 3, -2],
  [-4, 1, -1, 5],
  [3, 2, -5, 1],
];
function kadane2dSteps(): DPFrame[] {
  const M = KADANE2D_MATRIX, rows = M.length, cols = M[0].length;
  const g = makeGrid(rows, cols);
  M.forEach((row, r) => row.forEach((v, c) => g.put(r, c, v, "settled")));
  const frames = [g.snap(`初期状態: ${rows}×${cols}行列から和が最大の矩形を探す。上端と下端の行を固定すれば、列ごとの合計に対する1次元Kadane法に帰着する`)];
  let best = { sum: -Infinity, top: 0, bottom: 0, left: 0, right: 0 };
  for (let top = 0; top < rows; top++) {
    const colSum = new Array(cols).fill(0);
    for (let bottom = top; bottom < rows; bottom++) {
      for (let c = 0; c < cols; c++) colSum[c] += M[bottom][c];
      // 1D Kadane with segment tracking
      let cur = colSum[0], curL = 0, segBest = colSum[0], segL = 0, segR = 0;
      for (let c = 1; c < cols; c++) {
        if (cur < 0) { cur = colSum[c]; curL = c; } else cur += colSum[c];
        if (cur > segBest) { segBest = cur; segL = curL; segR = c; }
      }
      const improved = segBest > best.sum;
      if (improved) best = { sum: segBest, top, bottom, left: segL, right: segR };
      M.forEach((row, r) => row.forEach((v, c) => {
        const inBand = r >= top && r <= bottom;
        const inBest = r >= best.top && r <= best.bottom && c >= best.left && c <= best.right;
        g.put(r, c, v, inBest ? "pivot" : inBand ? "comparing" : "settled");
      }));
      frames.push(g.snap(`行${top}〜${bottom}を固定: 列合計は[${colSum.join(",")}]、Kadane法の最良区間は列${segL}〜${segR}で和${segBest}。${improved ? "全体の最良を更新した" : `全体の最良${best.sum}には届かない`}`));
    }
  }
  frames.push(g.snap(`結論: 最大部分行列は行${best.top}〜${best.bottom}・列${best.left}〜${best.right}で和${best.sum}。行の組${(rows * (rows + 1)) / 2}通り×列走査${cols}で済み、矩形総当たりの O(rows²cols²) より速い`));
  return frames;
}

// ---------------------------------------------------------------- Kneser-Ney
export const KN_CORPUS = [
  ["the", "cat", "sat"],
  ["the", "dog", "sat"],
  ["a", "cat", "ran"],
  ["the", "cat", "ran"],
  ["a", "dog", "sat"],
  ["the", "bird", "flew"],
];
export const KN_CONTEXT = "the";
export const KN_DISCOUNT = 0.75;
function knSteps(): DPFrame[] {
  const bigram = new Map<string, number>();
  const contextCount = new Map<string, number>();
  const vocab = new Set<string>();
  KN_CORPUS.forEach((sent) => {
    sent.forEach((w) => vocab.add(w));
    for (let i = 0; i + 1 < sent.length; i++) {
      const key = `${sent[i]} ${sent[i + 1]}`;
      bigram.set(key, (bigram.get(key) ?? 0) + 1);
      contextCount.set(sent[i], (contextCount.get(sent[i]) ?? 0) + 1);
    }
  });
  const distinctBigrams = bigram.size;
  const leftTypes = (w: string) => new Set([...bigram.keys()].filter((k) => k.split(" ")[1] === w).map((k) => k.split(" ")[0])).size;
  const rightTypes = (v: string) => new Set([...bigram.keys()].filter((k) => k.split(" ")[0] === v).map((k) => k.split(" ")[1])).size;
  const v = KN_CONTEXT, d = KN_DISCOUNT;
  const cv = contextCount.get(v) as number;
  const lambda = (d * rightTypes(v)) / cv;
  const words = [...vocab].sort();
  const g = makeGrid(words.length, 5);
  const frames = [g.snap(`初期状態: 文脈「${v}」の次に来る語の確率をKneser-Ney平滑化(割引d=${d})で求める。c(${v})=${cv}、${v}の後ろに現れた異なる語は${rightTypes(v)}種類、λ=${d}×${rightTypes(v)}/${cv}=${f3(lambda)}`)];
  let total = 0;
  const probs: [string, number][] = [];
  words.forEach((w, r) => {
    const c = bigram.get(`${v} ${w}`) ?? 0;
    const term1 = Math.max(c - d, 0) / cv;
    const pCont = leftTypes(w) / distinctBigrams;
    const p = term1 + lambda * pCont;
    total += p;
    probs.push([w, p]);
    g.put(r, 0, c, "settled");
    g.put(r, 1, f3(term1), "comparing");
    g.put(r, 2, `${leftTypes(w)}/${distinctBigrams}`, "comparing");
    g.put(r, 3, f3(lambda * pCont));
    g.put(r, 4, f3(p), "pivot");
    frames.push(g.snap(`語「${w}」: c(${v},${w})=${c}、割引項=max(${c}-${d},0)/${cv}=${f3(term1)}。継続確率P_cont=${leftTypes(w)}/${distinctBigrams}=${f3(pCont)}(前に来た語の種類数で決まる)。P_KN=${f3(p)}`));
    g.mark(r, 4, "settled");
  });
  const top = probs.reduce((a, b) => (b[1] > a[1] ? b : a));
  frames.push(g.snap(`結論: 確率の合計は${f3(total)}で1に一致し、未観測の組み合わせにも継続確率ぶんの確率が配られた。最も確率が高いのは「${v} ${top[0]}」の${f3(top[1])}`));
  return frames;
}

// ---------------------------------------------------------------- Lagrangian relaxation
export const LAGR_ITEMS = [
  { name: "A", value: 6, weight: 5 },
  { name: "B", value: 5, weight: 4 },
  { name: "C", value: 4, weight: 3 },
  { name: "D", value: 3, weight: 2 },
  { name: "E", value: 2, weight: 2 },
];
export const LAGR_CAPACITY = 9;
export const LAGR_ITERS = 10;
function lagrSteps(): DPFrame[] {
  const g = makeGrid(6, LAGR_ITERS);
  const frames = [g.snap(`初期状態: 価値最大化(容量${LAGR_CAPACITY})を min -価値 s.t. 重量-${LAGR_CAPACITY}≦0 と書き、厄介な容量制約を乗数λで目的関数へ移す。緩和問題は品物ごとに「-価値+λ×重量<0 なら入れる」と独立に解ける`)];
  let lambda = 0;
  let bestBound = -Infinity;
  for (let it = 0; it < LAGR_ITERS; it++) {
    const chosen = LAGR_ITEMS.filter((it2) => -it2.value + lambda * it2.weight < 0);
    const weight = sum(chosen.map((c) => c.weight));
    const value = sum(chosen.map((c) => c.value));
    const viol = weight - LAGR_CAPACITY;
    const L = -value + lambda * viol;
    bestBound = Math.max(bestBound, L);
    g.put(0, it, f2(lambda), "comparing");
    g.put(1, it, chosen.map((c) => c.name).join("") || "なし", "pivot");
    g.put(2, it, weight);
    g.put(3, it, viol, viol > 0 ? "swapping" : "settled");
    g.put(4, it, f2(L), "comparing");
    g.put(5, it, f2(bestBound), "settled");
    const step = 0.6 / (1 + it * 0.35);
    frames.push(g.snap(`反復${it + 1}: λ=${f2(lambda)}では{${chosen.map((c) => c.name).join(",") || "なし"}}を選ぶ(重量${weight}、違反g=${viol})。緩和値L(λ)=-${value}+${f2(lambda)}×(${viol})=${f2(L)}は元の最適値の下界。劣勾配更新 λ←max(0, ${f2(lambda)}+${f2(step)}×${viol})`));
    lambda = Math.max(0, lambda + step * viol);
  }
  frames.push(g.snap(`結論: 得られた最良の下界は L=${f2(bestBound)}、つまり価値は最大でも${f2(-bestBound)}以下と保証される。λを調整するだけで、解きにくい制約なしに強い下界が得られた`));
  return frames;
}

// ---------------------------------------------------------------- LambdaMART
export const LM_DOCS = [
  { name: "d1", x: 0.9, rel: 3 },
  { name: "d2", x: 0.2, rel: 0 },
  { name: "d3", x: 0.7, rel: 2 },
  { name: "d4", x: 0.4, rel: 1 },
  { name: "d5", x: 0.8, rel: 3 },
  { name: "d6", x: 0.1, rel: 0 },
];
export const LM_TREES = 4;
export const LM_LR = 0.5;
const ndcgOf = (scores: number[], rels: number[]): number => {
  const order = scores.map((s, i) => [s, rels[i]] as const).sort((a, b) => b[0] - a[0]);
  const dcg = sum(order.map(([, r], i) => (2 ** r - 1) / Math.log2(i + 2)));
  const ideal = [...rels].sort((a, b) => b - a);
  const idcg = sum(ideal.map((r, i) => (2 ** r - 1) / Math.log2(i + 2)));
  return dcg / idcg;
};
function lambdaMartSteps(): DPFrame[] {
  const docs = LM_DOCS;
  const rels = docs.map((d) => d.rel);
  const scores = docs.map(() => 0);
  const g = makeGrid(docs.length, 3 + LM_TREES + 1);
  docs.forEach((d, r) => { g.put(r, 0, d.rel, "settled"); g.put(r, 1, d.x, "settled"); g.put(r, 2, "0.00"); });
  const frames = [g.snap(`初期状態: 1クエリ${docs.length}文書(特徴x・関連度0〜3)。λ勾配=ペアワイズ損失の勾配×|ΔNDCG|を疑似勾配として、深さ2の決定木を1本ずつ足す。初期NDCG=${f3(ndcgOf(scores, rels))}`)];
  for (let t = 0; t < LM_TREES; t++) {
    // lambda gradients
    const lam = docs.map(() => 0);
    const order = scores.map((s, i) => i).sort((a, b) => scores[b] - scores[a]);
    const rank = new Array(docs.length).fill(0);
    order.forEach((docIdx, pos) => { rank[docIdx] = pos; });
    const idcg = sum([...rels].sort((a, b) => b - a).map((r, i) => (2 ** r - 1) / Math.log2(i + 2)));
    let pairCount = 0;
    for (let i = 0; i < docs.length; i++) {
      for (let j = 0; j < docs.length; j++) {
        if (rels[i] <= rels[j]) continue;
        pairCount++;
        const dNdcg = Math.abs(((2 ** rels[i] - 1) - (2 ** rels[j] - 1)) * (1 / Math.log2(rank[i] + 2) - 1 / Math.log2(rank[j] + 2))) / idcg;
        const rho = 1 / (1 + Math.exp(scores[i] - scores[j])); // -dLoss/ds_i の大きさ
        lam[i] += rho * dNdcg;
        lam[j] -= rho * dNdcg;
      }
    }
    // fit a depth-2 regression tree on x to predict lam (best split by SSE at each node)
    type Tree = { leaf: number } | { thr: number; left: Tree; right: Tree };
    const fitTree = (idx: number[], depth: number): Tree => {
      const mean = sum(idx.map((i) => lam[i])) / idx.length;
      if (depth === 0 || idx.length <= 2) return { leaf: mean };
      const xs = [...new Set(idx.map((i) => docs[i].x))].sort((a, b) => a - b);
      let bestThr = -1, bestSSE = Infinity;
      for (let si = 0; si + 1 < xs.length; si++) {
        const thr = (xs[si] + xs[si + 1]) / 2;
        const left = idx.filter((i) => docs[i].x <= thr);
        const right = idx.filter((i) => docs[i].x > thr);
        const mL = sum(left.map((i) => lam[i])) / left.length;
        const mR = sum(right.map((i) => lam[i])) / right.length;
        const sse = sum(left.map((i) => (lam[i] - mL) ** 2)) + sum(right.map((i) => (lam[i] - mR) ** 2));
        if (sse < bestSSE) { bestSSE = sse; bestThr = thr; }
      }
      if (bestThr < 0) return { leaf: mean };
      return { thr: bestThr, left: fitTree(idx.filter((i) => docs[i].x <= bestThr), depth - 1), right: fitTree(idx.filter((i) => docs[i].x > bestThr), depth - 1) };
    };
    const predict = (tree: Tree, x: number): number => "leaf" in tree ? tree.leaf : predict(x <= tree.thr ? tree.left : tree.right, x);
    const tree = fitTree(docs.map((_, i) => i), 2);
    const rootThr = "thr" in tree ? tree.thr : 0;
    docs.forEach((d, i) => { scores[i] += LM_LR * predict(tree, d.x); });
    docs.forEach((d, r) => g.put(r, 3 + t, f2(scores[r]), "comparing"));
    frames.push(g.snap(`木${t + 1}: 関連度差のある${pairCount}ペアからλ勾配[${lam.map(f2).join(",")}]を計算(|ΔNDCG|で重み付け)。根でx≦${f2(rootThr)}と割る深さ2の決定木を学習率${LM_LR}で加え、NDCG=${f3(ndcgOf(scores, rels))}になった`));
    docs.forEach((_, r) => g.mark(r, 3 + t, "settled"));
  }
  const finalOrder = scores.map((s, i) => i).sort((a, b) => scores[b] - scores[a]);
  finalOrder.forEach((docIdx, pos) => g.put(docIdx, 3 + LM_TREES, pos + 1, "pivot"));
  frames.push(g.snap(`結論: ${LM_TREES}本の木の合計スコアで並べると ${finalOrder.map((i) => docs[i].name).join(" > ")}、NDCG=${f3(ndcgOf(scores, rels))}。評価指標への影響度を勾配に入れたことで、リスト全体の順序が直接改善された`));
  return frames;
}

// ---------------------------------------------------------------- Lamport clock
export const LAMPORT_EVENTS: { proc: number; kind: string; msg?: string }[] = [
  { proc: 0, kind: "内部a" },
  { proc: 1, kind: "内部b" },
  { proc: 0, kind: "送信m1", msg: "m1" },
  { proc: 2, kind: "内部c" },
  { proc: 1, kind: "受信m1", msg: "m1" },
  { proc: 1, kind: "送信m2", msg: "m2" },
  { proc: 0, kind: "内部d" },
  { proc: 2, kind: "受信m2", msg: "m2" },
  { proc: 2, kind: "内部e" },
  { proc: 0, kind: "内部f" },
];
function lamportSteps(): DPFrame[] {
  const clocks = [0, 0, 0];
  const sentAt = new Map<string, number>();
  const g = makeGrid(3, LAMPORT_EVENTS.length);
  const frames = [g.snap("初期状態: 3プロセスP0,P1,P2が各自カウンタC=0を持つ。内部・送信でCを+1し送信に添付、受信ではC=max(C,受信値)+1とするだけの論理時計")];
  LAMPORT_EVENTS.forEach((e, c) => {
    let desc: string;
    if (e.kind.startsWith("受信")) {
      const t = sentAt.get(e.msg as string) as number;
      const before = clocks[e.proc];
      clocks[e.proc] = Math.max(clocks[e.proc], t) + 1;
      desc = `P${e.proc}が${e.msg}(タイムスタンプ${t})を受信: C=max(${before},${t})+1=${clocks[e.proc]}。送信(${t})<受信(${clocks[e.proc]})が保証された`;
    } else if (e.kind.startsWith("送信")) {
      clocks[e.proc] += 1;
      sentAt.set(e.msg as string, clocks[e.proc]);
      desc = `P${e.proc}が${e.msg}を送信: Cを+1して${clocks[e.proc]}とし、メッセージに添付する`;
    } else {
      clocks[e.proc] += 1;
      desc = `P${e.proc}の${e.kind}: Cを+1して${clocks[e.proc]}。同一プロセス内では単調増加する`;
    }
    clocks.forEach((v, p) => g.put(p, c, p === e.proc ? v : `(${v})`, p === e.proc ? "pivot" : "idle"));
    frames.push(g.snap(desc));
    g.mark(e.proc, c, "settled");
  });
  frames.push(g.snap(`結論: 最終カウンタはP0=${clocks[0]}, P1=${clocks[1]}, P2=${clocks[2]}。因果関係のあるイベント対では必ずタイムスタンプが増加する(逆は成り立たず、並行イベントとは区別できない)`));
  return frames;
}

// ---------------------------------------------------------------- LSA
export const LSA_TERMS = ["車", "自動車", "道路", "猫", "犬"];
export const LSA_DOCS = ["D1", "D2", "D3", "D4"];
export const LSA_MATRIX = [
  [3, 0, 2, 0],
  [0, 3, 2, 0],
  [2, 2, 0, 0],
  [0, 0, 1, 3],
  [0, 0, 0, 2],
];
function lsaSteps(): DPFrame[] {
  const A = LSA_MATRIX, m = A.length, n = A[0].length;
  // power iteration on A A^T with deflation, k=2
  const matVec = (M: number[][], v: number[]) => M.map((row) => sum(row.map((x, i) => x * v[i])));
  const norm = (v: number[]) => Math.sqrt(sum(v.map((x) => x * x)));
  let residual = A.map((row) => [...row]);
  const comps: { sigma: number; u: number[]; v: number[] }[] = [];
  const iterLog: string[] = [];
  for (let k = 0; k < 2; k++) {
    let u = range(m).map((i) => 1 + i * 0.1);
    u = u.map((x) => x / norm(u));
    for (let it = 0; it < 60; it++) {
      const w = matVec(residual, matVec(residual[0].map((_, j) => residual.map((row) => row[j])), u));
      const nw = norm(w);
      u = w.map((x) => x / nw);
    }
    const Atu = range(n).map((j) => sum(range(m).map((i) => residual[i][j] * u[i])));
    const sigma = norm(Atu);
    const v = Atu.map((x) => x / sigma);
    comps.push({ sigma, u, v });
    iterLog.push(`第${k + 1}成分: べき乗法で特異値σ${k + 1}=${f2(sigma)}、語ベクトルu=[${u.map(f2).join(",")}]`);
    residual = residual.map((row, i) => row.map((x, j) => x - sigma * u[i] * v[j]));
  }
  const frob = (M: number[][]) => Math.sqrt(sum(M.flatMap((row) => row.map((x) => x * x))));
  const approx = A.map((row, i) => row.map((_, j) => sum(comps.map((c) => c.sigma * c.u[i] * c.v[j]))));
  const err = frob(A.map((row, i) => row.map((x, j) => x - approx[i][j])));
  // doc coords in latent space: sigma * v
  const docVec = range(n).map((j) => comps.map((c) => c.sigma * c.v[j]));
  const cos = (a: number[], b: number[]) => sum(a.map((x, i) => x * b[i])) / (norm(a) * norm(b));
  const g = makeGrid(m, n + 2);
  A.forEach((row, r) => row.forEach((v, c) => g.put(r, c, v, "settled")));
  const frames = [g.snap(`初期状態: 語×文書行列(${m}語×${n}文書)。「車」と「自動車」は同義語だがD1とD2では共起しない。SVDで上位2次元の潜在意味空間へ圧縮し、同義語を近づける`)];
  comps.forEach((c, k) => {
    c.u.forEach((val, r) => g.put(r, n + k, f2(val), "comparing"));
    frames.push(g.snap(`${iterLog[k]}。この成分が「${k === 0 ? "乗り物" : "動物"}」らしい意味次元を捉える(σが大きいほど重要)`));
    c.u.forEach((_, r) => g.mark(r, n + k, "settled"));
  });
  frames.push(g.snap(`低ランク近似の誤差はフロベニウスノルムで${f2(err)}(元の大きさ${f2(frob(A))})。文書の潜在座標は ${LSA_DOCS.map((d, j) => `${d}=(${docVec[j].map(f2).join(",")})`).join(", ")}`));
  frames.push(g.snap(`結論: 潜在空間でのコサイン類似度は D1-D2=${f2(cos(docVec[0], docVec[1]))}(車と自動車で語が一致しないのに近い)、D1-D4=${f2(cos(docVec[0], docVec[3]))}。同義語が吸収され、意味で文書を比べられるようになった`));
  return frames;
}

// ---------------------------------------------------------------- Levenshtein automaton
export const LEV_QUERY = "cat";
export const LEV_K = 1;
export const LEV_DICT = ["cat", "car", "card", "care", "dog", "cut", "at", "cats", "bat"];
function levAutomatonSteps(): DPFrame[] {
  const q = LEV_QUERY, k = LEV_K;
  type TrieNode = { prefix: string; children: Map<string, TrieNode>; isWord: boolean };
  const root: TrieNode = { prefix: "", children: new Map(), isWord: false };
  LEV_DICT.forEach((w) => {
    let node = root;
    for (const ch of w) {
      if (!node.children.has(ch)) node.children.set(ch, { prefix: node.prefix + ch, children: new Map(), isWord: false });
      node = node.children.get(ch) as TrieNode;
    }
    node.isWord = true;
  });
  type Ev = { prefix: string; row: number[]; isWord: boolean; pruned: boolean };
  const events: Ev[] = [];
  const accepted: string[] = [];
  const walk = (node: TrieNode, row: number[]): void => {
    const pruned = Math.min(...row) > k;
    events.push({ prefix: node.prefix || "(根)", row: [...row], isWord: node.isWord, pruned });
    if (node.isWord && row[q.length] <= k) accepted.push(node.prefix);
    if (pruned) return;
    [...node.children.entries()].sort((a, b) => a[0].localeCompare(b[0])).forEach(([ch, child]) => {
      const next = [row[0] + 1];
      for (let j = 1; j <= q.length; j++) {
        next.push(Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (q[j - 1] === ch ? 0 : 1)));
      }
      walk(child, next);
    });
  };
  walk(root, range(q.length + 1));
  const g = makeGrid(events.length, 4);
  const frames = [g.snap(`初期状態: クエリ「${q}」から編集距離${k}以内の語を、辞書${LEV_DICT.length}語のトライとオートマトン(状態=編集距離DPの1行)を同時に走査して列挙する。行の最小値が${k}を超えた枝は刈る`)];
  events.forEach((e, r) => {
    g.put(r, 0, e.prefix, e.pruned ? "swapping" : "comparing");
    g.put(r, 1, `[${e.row.join(",")}]`);
    g.put(r, 2, Math.min(...e.row), e.pruned ? "swapping" : "pivot");
    g.put(r, 3, e.isWord ? (e.row[q.length] <= k ? `受理(距離${e.row[q.length]})` : `単語だが距離${e.row[q.length]}`) : e.pruned ? "枝刈り" : "継続", e.isWord && e.row[q.length] <= k ? "settled" : "idle");
    frames.push(g.snap(`接頭辞「${e.prefix}」: 状態行は[${e.row.join(",")}]、最小値${Math.min(...e.row)}${e.pruned ? `>${k}なのでこの枝以下は探索しない` : ""}${e.isWord ? `。単語終端で距離は${e.row[q.length]}${e.row[q.length] <= k ? "≦1なので受理" : ">1なので不受理"}` : ""}`));
    if (!e.pruned) g.mark(r, 0, "settled");
  });
  frames.push(g.snap(`結論: 編集距離${k}以内の語は[${accepted.join(", ")}]の${accepted.length}語。共通接頭辞の計算を共有し、見込みのない枝を刈ることで辞書全体を効率よく走査できた`));
  return frames;
}

// ---------------------------------------------------------------- Linear scan register allocation
export const LS_INTERVALS = [
  { name: "a", start: 0, end: 10 },
  { name: "b", start: 1, end: 4 },
  { name: "c", start: 2, end: 12 },
  { name: "d", start: 3, end: 6 },
  { name: "e", start: 5, end: 8 },
  { name: "f", start: 7, end: 9 },
  { name: "g", start: 11, end: 14 },
];
export const LS_REGISTERS = 3;
function linearScanSteps(): DPFrame[] {
  const intervals = [...LS_INTERVALS].sort((a, b) => a.start - b.start);
  const g = makeGrid(4, intervals.length);
  intervals.forEach((iv, c) => { g.put(0, c, iv.start, "settled"); g.put(1, c, iv.end, "settled"); });
  const frames = [g.snap(`初期状態: 生存区間${intervals.map((i) => `${i.name}[${i.start},${i.end}]`).join(", ")} を開始順に走査し、レジスタ${LS_REGISTERS}本へ割り当てる。足りなければ終了が最も遠い区間をスピルする`)];
  type Active = { name: string; end: number; reg: number };
  let active: Active[] = [];
  const free = range(LS_REGISTERS);
  const spilled: string[] = [];
  intervals.forEach((iv, c) => {
    const expired = active.filter((a) => a.end < iv.start);
    expired.forEach((a) => free.push(a.reg));
    active = active.filter((a) => a.end >= iv.start);
    let note = expired.length ? `期限切れ${expired.map((a) => a.name).join(",")}のレジスタを解放。` : "";
    if (free.length) {
      const reg = Math.min(...free);
      free.splice(free.indexOf(reg), 1);
      active.push({ name: iv.name, end: iv.end, reg });
      g.put(2, c, `R${reg}`, "pivot");
      note += `空きがあるので${iv.name}にR${reg}を割り当てた`;
    } else {
      const farthest = [...active].sort((a, b) => b.end - a.end)[0];
      if (farthest.end > iv.end) {
        active = active.filter((a) => a !== farthest);
        active.push({ name: iv.name, end: iv.end, reg: farthest.reg });
        spilled.push(farthest.name);
        const fc = intervals.findIndex((x) => x.name === farthest.name);
        g.put(2, fc, "スピル", "swapping");
        g.put(2, c, `R${farthest.reg}`, "pivot");
        note += `空きなし。終了が最も遠い${farthest.name}(終了${farthest.end})をスピルし、R${farthest.reg}を${iv.name}(終了${iv.end})へ譲った`;
      } else {
        spilled.push(iv.name);
        g.put(2, c, "スピル", "swapping");
        note += `空きなし。${iv.name}自身の終了${iv.end}が最も遠いので、${iv.name}をスピルする`;
      }
    }
    g.put(3, c, active.map((a) => `${a.name}:R${a.reg}`).join(" ") || "なし");
    frames.push(g.snap(`区間${iv.name}[${iv.start},${iv.end}]: ${note}。アクティブは{${active.map((a) => a.name).join(",")}}`));
  });
  frames.push(g.snap(`結論: スピルしたのは[${spilled.join(",") || "なし"}]の${spilled.length}区間で、残りは${LS_REGISTERS}本のレジスタに収まった。開始順に1回走査するだけのほぼ線形時間で割り当てが決まる`));
  return frames;
}

// ---------------------------------------------------------------- Listwise learning to rank
export const LISTWISE_DOCS = [
  { name: "d1", x: [0.9, 0.2], rel: 3 },
  { name: "d2", x: [0.3, 0.8], rel: 1 },
  { name: "d3", x: [0.7, 0.5], rel: 2 },
  { name: "d4", x: [0.1, 0.3], rel: 0 },
  { name: "d5", x: [0.8, 0.9], rel: 3 },
];
export const LISTWISE_EPOCHS = 12;
function listwiseSteps(): DPFrame[] {
  const docs = LISTWISE_DOCS;
  let w = [0, 0];
  const lr = 0.8;
  const softmax = (s: number[]) => { const m = Math.max(...s); const e = s.map((x) => Math.exp(x - m)); const t = sum(e); return e.map((x) => x / t); };
  const pTrue = softmax(docs.map((d) => d.rel));
  const g = makeGrid(docs.length + 1, 7);
  docs.forEach((d, r) => {
    g.put(r, 0, d.rel, "settled");
    g.put(r, 1, d.x[0], "settled");
    g.put(r, 2, d.x[1], "settled");
    g.put(r, 5, f3(pTrue[r]), "settled");
  });
  const frames: DPFrame[] = [];
  let firstLoss = 0, lastLoss = 0;
  for (let epoch = 0; epoch <= LISTWISE_EPOCHS; epoch++) {
    const scores = docs.map((d) => w[0] * d.x[0] + w[1] * d.x[1]);
    const p = softmax(scores);
    const loss = -sum(pTrue.map((pt, i) => pt * Math.log(p[i])));
    if (epoch === 0) firstLoss = loss;
    lastLoss = loss;
    const order = scores.map((s, i) => i).sort((a, b) => scores[b] - scores[a]);
    docs.forEach((d, r) => {
      g.put(r, 3, f2(scores[r]), "comparing");
      g.put(r, 4, f3(p[r]));
      g.put(r, 6, order.indexOf(r) + 1, epoch === LISTWISE_EPOCHS ? "pivot" : "idle");
    });
    g.put(docs.length, 3, f3(loss), "pivot");
    g.put(docs.length, 4, `w=(${f2(w[0])},${f2(w[1])})`);
    frames.push(g.snap(epoch === 0
      ? `初期状態: ${docs.length}文書の特徴と関連度。Top-1確率 P(i)=softmax(スコア) と理想分布 P_true=softmax(関連度) の交差エントロピーを最小化する。初期損失=${f3(loss)}、重みw=(0,0)`
      : `エポック${epoch}: 損失=${f3(loss)}、重みw=(${f2(w[0])},${f2(w[1])})。現在の順序は ${order.map((i) => docs[i].name).join(" > ")}`));
    if (epoch === LISTWISE_EPOCHS) break;
    // gradient: sum_i (p_i - pTrue_i) x_i
    const grad = [0, 1].map((k) => sum(docs.map((d, i) => (p[i] - pTrue[i]) * d.x[k])));
    w = w.map((wk, k) => wk - lr * grad[k]);
  }
  const finalScores = docs.map((d) => w[0] * d.x[0] + w[1] * d.x[1]);
  const finalOrder = finalScores.map((s, i) => i).sort((a, b) => finalScores[b] - finalScores[a]);
  frames.push(g.snap(`結論: 損失は${f3(firstLoss)}→${f3(lastLoss)}へ下がり、最終順序は ${finalOrder.map((i) => docs[i].name).join(" > ")}。ペアではなくリスト全体の順列分布を直接最適化するのがリストワイズ学習である`));
  return frames;
}

// ---------------------------------------------------------------- Loop unrolling
export const UNROLL_N = 13;
export const UNROLL_K = 4;
export const UNROLL_INPUT = range(UNROLL_N).map((i) => i + 1);
function loopUnrollingSteps(): DPFrame[] {
  const n = UNROLL_N, k = UNROLL_K;
  const g = makeGrid(3, n);
  UNROLL_INPUT.forEach((v, c) => g.put(0, c, v, "settled"));
  const frames = [g.snap(`初期状態: for(i=0;i<${n};i++) a[i]=a[i]*2 を展開係数k=${k}でアンローリングする。本体を${k}回分複製し、条件判定とカウンタ更新を1/${k}に減らす。割り切れない分は余り処理で扱う`)];
  let controlOps = 0;
  const mainBlocks = Math.floor(n / k);
  for (let b = 0; b < mainBlocks; b++) {
    controlOps += 2; // compare + i+=k
    for (let t = 0; t < k; t++) {
      const i = b * k + t;
      g.put(1, i, `本体${b + 1}`, "comparing");
      g.put(2, i, UNROLL_INPUT[i] * 2, "pivot");
    }
    frames.push(g.snap(`展開ブロック${b + 1}: i=${b * k} で判定1回・i+=${k} 1回だけ行い、a[${b * k}]〜a[${b * k + k - 1}]の${k}要素をまとめて2倍した(制御命令は累計${controlOps}回)`));
    for (let t = 0; t < k; t++) { g.mark(1, b * k + t, "settled"); g.mark(2, b * k + t, "settled"); }
  }
  const rem = n % k;
  if (rem > 0) {
    controlOps += 2 * rem;
    for (let i = mainBlocks * k; i < n; i++) {
      g.put(1, i, "余り", "comparing");
      g.put(2, i, UNROLL_INPUT[i] * 2, "pivot");
    }
    frames.push(g.snap(`余り処理: ${n}は${k}で割り切れず${rem}要素が残るので、元の形のループで a[${mainBlocks * k}]〜a[${n - 1}] を処理した(制御命令は累計${controlOps}回)`));
  }
  const originalOps = 2 * n;
  frames.push(g.snap(`結論: 全${n}要素が2倍になり、制御命令は元の${originalOps}回(判定+更新×${n})から${controlOps}回へ減った。代償はコードサイズの増加で、展開しすぎると命令キャッシュを圧迫する`));
  return frames;
}

// ---------------------------------------------------------------- Lottery scheduling
export const LOTTERY_TICKETS = [
  { name: "A", tickets: 50 },
  { name: "B", tickets: 30 },
  { name: "C", tickets: 20 },
];
export const LOTTERY_DRAWS = 40;
export const LOTTERY_SEED = 12345;
function lotterySteps(): DPFrame[] {
  const total = sum(LOTTERY_TICKETS.map((t) => t.tickets));
  let state = LOTTERY_SEED;
  const rand = () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
  const counts = LOTTERY_TICKETS.map(() => 0);
  const g = makeGrid(2 + LOTTERY_TICKETS.length, LOTTERY_DRAWS);
  const frames = [g.snap(`初期状態: くじ券は${LOTTERY_TICKETS.map((t) => `${t.name}=${t.tickets}枚`).join(", ")}(合計${total}枚)。毎回1〜${total}の当選券を1枚引き(固定シード${LOTTERY_SEED})、保持者に1クオンタム与える。期待配分は券の比率どおりになる`)];
  for (let d = 0; d < LOTTERY_DRAWS; d++) {
    const w = 1 + Math.floor(rand() * total);
    let acc = 0, winner = 0;
    for (let i = 0; i < LOTTERY_TICKETS.length; i++) {
      acc += LOTTERY_TICKETS[i].tickets;
      if (w <= acc) { winner = i; break; }
    }
    counts[winner]++;
    g.put(0, d, w, "comparing");
    g.put(1, d, LOTTERY_TICKETS[winner].name, "pivot");
    counts.forEach((c, i) => g.put(2 + i, d, c, i === winner ? "pivot" : "idle"));
    frames.push(g.snap(`抽選${d + 1}: 当選券は${w}番。券の区間はA=1-50, B=51-80, C=81-100なので${LOTTERY_TICKETS[winner].name}が当選(累計 A=${counts[0]}, B=${counts[1]}, C=${counts[2]})`));
  }
  frames.push(g.snap(`結論: ${LOTTERY_DRAWS}回の配分は${LOTTERY_TICKETS.map((t, i) => `${t.name}=${counts[i]}回(${Math.round((counts[i] / LOTTERY_DRAWS) * 100)}%, 期待${t.tickets}%)`).join(", ")}。短期ではばらつくが、回数が増えるほど券の比率へ収束する`));
  return frames;
}

// ---------------------------------------------------------------- LR(0)
export const LR0_GRAMMAR = "S → ( S ) | x";
export const LR0_INPUT = ["(", "(", "x", ")", ")"];
function lr0Steps(): DPFrame[] {
  // Items for S'→S, S→(S), S→x ; closure/goto computed generically
  type Rule = { lhs: string; rhs: string[] };
  const rules: Rule[] = [
    { lhs: "S'", rhs: ["S"] },
    { lhs: "S", rhs: ["(", "S", ")"] },
    { lhs: "S", rhs: ["x"] },
  ];
  type Item = { rule: number; dot: number };
  const key = (items: Item[]) => items.map((i) => `${i.rule}.${i.dot}`).sort().join(" ");
  const closure = (items: Item[]): Item[] => {
    const out = [...items];
    const seen = new Set(out.map((i) => `${i.rule}.${i.dot}`));
    for (let idx = 0; idx < out.length; idx++) {
      const it = out[idx];
      const sym = rules[it.rule].rhs[it.dot];
      if (sym && !["(", ")", "x"].includes(sym)) {
        rules.forEach((r, ri) => {
          if (r.lhs === sym && !seen.has(`${ri}.0`)) { seen.add(`${ri}.0`); out.push({ rule: ri, dot: 0 }); }
        });
      }
    }
    return out;
  };
  const gotoState = (items: Item[], sym: string): Item[] =>
    closure(items.filter((i) => rules[i.rule].rhs[i.dot] === sym).map((i) => ({ rule: i.rule, dot: i.dot + 1 })));
  const states: Item[][] = [closure([{ rule: 0, dot: 0 }])];
  const trans: Map<string, number>[] = [new Map()];
  const symbols = ["(", "x", ")", "S"];
  for (let s = 0; s < states.length; s++) {
    symbols.forEach((sym) => {
      const next = gotoState(states[s], sym);
      if (!next.length) return;
      const existing = states.findIndex((st) => key(st) === key(next));
      if (existing >= 0) trans[s].set(sym, existing);
      else { states.push(next); trans.push(new Map()); trans[s].set(sym, states.length - 1); }
    });
  }
  const itemStr = (it: Item) => {
    const r = rules[it.rule];
    const parts = [...r.rhs];
    parts.splice(it.dot, 0, "・");
    return `${r.lhs}→${parts.join("")}`;
  };
  const g = makeGrid(states.length, 5);
  const frames = [g.snap(`初期状態: 文法 ${LR0_GRAMMAR} のLR(0)アイテム集合を構築し、入力「${LR0_INPUT.join(" ")}」をシフト・還元で解析する。先読みなしで動作が決まるのがLR(0)の条件`)];
  states.forEach((items, s) => {
    g.put(s, 0, items.map(itemStr).join(" / "), "comparing");
    symbols.forEach((sym, ci) => g.put(s, 1 + ci, trans[s].has(sym) ? `→I${trans[s].get(sym)}` : "—", trans[s].has(sym) ? "pivot" : "idle"));
    const completed = items.filter((i) => i.dot === rules[i.rule].rhs.length);
    frames.push(g.snap(`状態I${s}: {${items.map(itemStr).join(", ")}}。${completed.length ? `完了アイテム${completed.map(itemStr).join(",")}があるので還元する` : "完了アイテムはなく、次の記号でシフトする"}。シフトと還元が競合しないことを確認`));
    g.mark(s, 0, "settled");
  });
  // parse
  const stack: number[] = [0];
  const symStack: string[] = [];
  let pos = 0;
  const action = (state: number, look: string): string => {
    const items = states[state];
    const completed = items.find((i) => i.dot === rules[i.rule].rhs.length);
    if (completed && completed.rule === 0) return "受理";
    if (completed) return `還元 ${rules[completed.rule].lhs}→${rules[completed.rule].rhs.join("")}`;
    if (trans[state].has(look)) return `シフト ${look}`;
    return "エラー";
  };
  for (let guard = 0; guard < 30; guard++) {
    const state = stack[stack.length - 1];
    const look = pos < LR0_INPUT.length ? LR0_INPUT[pos] : "$";
    const act = action(state, look);
    g.mark(state, 0, "pivot");
    frames.push(g.snap(`解析: スタック=[${symStack.join(" ") || "空"}] 状態I${state}、次の入力は「${look}」。動作は${act}`));
    g.mark(state, 0, "settled");
    if (act === "受理") break;
    if (act.startsWith("シフト")) {
      symStack.push(look);
      stack.push(trans[state].get(look) as number);
      pos++;
    } else if (act.startsWith("還元")) {
      const items = states[state];
      const completed = items.find((i) => i.dot === rules[i.rule].rhs.length) as Item;
      const r = rules[completed.rule];
      for (let i = 0; i < r.rhs.length; i++) { symStack.pop(); stack.pop(); }
      symStack.push(r.lhs);
      stack.push(trans[stack[stack.length - 1]].get(r.lhs) as number);
    } else break;
  }
  frames.push(g.snap(`結論: 入力「${LR0_INPUT.join(" ")}」は受理された。状態数は${states.length}個で、どの状態でもシフト・還元の競合がなく、先読みなしで決定的に解析できた`));
  return frames;
}

// ---------------------------------------------------------------- LR(1)
export const LR1_GRAMMAR = "S → A a | B b, A → c, B → c";
export const LR1_INPUT = ["c", "b"];
function lr1Steps(): DPFrame[] {
  // Canonical LR(1) items [rule, dot, lookahead]; rules with terminals a,b,c and nonterminals S,A,B
  type Rule = { lhs: string; rhs: string[] };
  const rules: Rule[] = [
    { lhs: "S'", rhs: ["S"] },
    { lhs: "S", rhs: ["A", "a"] },
    { lhs: "S", rhs: ["B", "b"] },
    { lhs: "A", rhs: ["c"] },
    { lhs: "B", rhs: ["c"] },
  ];
  const terminals = new Set(["a", "b", "c", "$"]);
  type Item = { rule: number; dot: number; la: string };
  const firstOf = (seq: string[]): Set<string> => {
    // no epsilon productions in this grammar
    if (!seq.length) return new Set();
    const head = seq[0];
    if (terminals.has(head)) return new Set([head]);
    const out = new Set<string>();
    rules.filter((r) => r.lhs === head).forEach((r) => firstOf(r.rhs).forEach((t) => out.add(t)));
    return out;
  };
  const key = (items: Item[]) => items.map((i) => `${i.rule}.${i.dot},${i.la}`).sort().join(" ");
  const closure = (items: Item[]): Item[] => {
    const out = [...items];
    const seen = new Set(out.map((i) => `${i.rule}.${i.dot},${i.la}`));
    for (let idx = 0; idx < out.length; idx++) {
      const it = out[idx];
      const r = rules[it.rule];
      const sym = r.rhs[it.dot];
      if (sym && !terminals.has(sym)) {
        const las = firstOf([...r.rhs.slice(it.dot + 1), it.la]);
        rules.forEach((rr, ri) => {
          if (rr.lhs !== sym) return;
          las.forEach((la) => {
            const k2 = `${ri}.0,${la}`;
            if (!seen.has(k2)) { seen.add(k2); out.push({ rule: ri, dot: 0, la }); }
          });
        });
      }
    }
    return out;
  };
  const gotoState = (items: Item[], sym: string): Item[] =>
    closure(items.filter((i) => rules[i.rule].rhs[i.dot] === sym).map((i) => ({ ...i, dot: i.dot + 1 })));
  const states: Item[][] = [closure([{ rule: 0, dot: 0, la: "$" }])];
  const trans: Map<string, number>[] = [new Map()];
  const symbols = ["c", "a", "b", "A", "B", "S"];
  for (let s = 0; s < states.length; s++) {
    symbols.forEach((sym) => {
      const next = gotoState(states[s], sym);
      if (!next.length) return;
      const existing = states.findIndex((st) => key(st) === key(next));
      if (existing >= 0) trans[s].set(sym, existing);
      else { states.push(next); trans.push(new Map()); trans[s].set(sym, states.length - 1); }
    });
  }
  const itemStr = (it: Item) => {
    const r = rules[it.rule];
    const parts = [...r.rhs];
    parts.splice(it.dot, 0, "・");
    return `[${r.lhs}→${parts.join("")}, ${it.la}]`;
  };
  const g = makeGrid(states.length, 4);
  const frames = [g.snap(`初期状態: 文法 ${LR1_GRAMMAR}。cを読んだ後は A→c と B→c の両方が完了しLR(0)では還元・還元競合になる。LR(1)はアイテムに先読み記号を持たせて区別する`)];
  states.forEach((items, s) => {
    g.put(s, 0, items.map(itemStr).join(" / "), "comparing");
    const completed = items.filter((i) => i.dot === rules[i.rule].rhs.length);
    g.put(s, 1, completed.length ? completed.map((i) => `先読み${i.la}で${rules[i.rule].lhs}へ還元`).join(" / ") : "—", completed.length ? "pivot" : "idle");
    g.put(s, 2, [...trans[s].entries()].map(([sym, t]) => `${sym}→I${t}`).join(" ") || "—");
    g.put(s, 3, completed.length > 1 ? "先読みで区別" : completed.length === 1 ? "還元のみ" : "シフトのみ", "settled");
    frames.push(g.snap(`状態I${s}: {${items.map(itemStr).join(", ")}}。${completed.length > 1 ? `完了アイテムが${completed.length}個あるが先読みが${completed.map((i) => i.la).join("と")}で異なるため競合しない` : "動作は一意に決まる"}`));
    g.mark(s, 0, "settled");
  });
  // parse c b
  const stack: number[] = [0];
  const symStack: string[] = [];
  let pos = 0;
  for (let guard = 0; guard < 20; guard++) {
    const state = stack[stack.length - 1];
    const look = pos < LR1_INPUT.length ? LR1_INPUT[pos] : "$";
    const completed = states[state].find((i) => i.dot === rules[i.rule].rhs.length && i.la === look);
    g.mark(state, 0, "pivot");
    if (completed && completed.rule === 0) {
      frames.push(g.snap(`解析: スタック=[${symStack.join(" ")}]、先読み「${look}」で受理`));
      break;
    }
    if (completed) {
      const r = rules[completed.rule];
      frames.push(g.snap(`解析: スタック=[${symStack.join(" ")}] 状態I${state}、先読み「${look}」に合う完了アイテム${itemStr(completed)}で ${r.lhs}→${r.rhs.join("")} と還元する(先読みが違えば別の還元になる)`));
      for (let i = 0; i < r.rhs.length; i++) { symStack.pop(); stack.pop(); }
      symStack.push(r.lhs);
      stack.push(trans[stack[stack.length - 1]].get(r.lhs) as number);
    } else if (trans[state].has(look)) {
      frames.push(g.snap(`解析: スタック=[${symStack.join(" ") || "空"}] 状態I${state}、次の入力「${look}」をシフトしてI${trans[state].get(look)}へ`));
      symStack.push(look);
      stack.push(trans[state].get(look) as number);
      pos++;
    } else {
      frames.push(g.snap(`解析: 状態I${state}で先読み「${look}」に対する動作がなくエラー`));
      break;
    }
    g.mark(state, 0, "settled");
  }
  frames.push(g.snap(`結論: 入力「${LR1_INPUT.join(" ")}」は受理された。状態数${states.length}個で、還元・還元競合は先読み記号(aならA、bならB)によって解消された`));
  return frames;
}

// ---------------------------------------------------------------- McNaughton
export const MCN_TASKS = [
  { name: "A", p: 7 },
  { name: "B", p: 5 },
  { name: "C", p: 4 },
  { name: "D", p: 3 },
  { name: "E", p: 2 },
];
export const MCN_MACHINES = 3;
function mcnaughtonSteps(): DPFrame[] {
  const total = sum(MCN_TASKS.map((t) => t.p));
  const T = Math.max(Math.max(...MCN_TASKS.map((t) => t.p)), total / MCN_MACHINES);
  const g = makeGrid(MCN_MACHINES, Math.ceil(T));
  const frames = [g.snap(`初期状態: 処理時間[${MCN_TASKS.map((t) => t.p).join(",")}]の${MCN_TASKS.length}作業を${MCN_MACHINES}台の機械へ割り当てる(中断可)。下限は max(最長作業${Math.max(...MCN_TASKS.map((t) => t.p))}, 合計${total}/${MCN_MACHINES}=${f2(total / MCN_MACHINES)})=${f2(T)}で、これを達成する敷き詰めを作る`)];
  let machine = 0;
  let time = 0;
  MCN_TASKS.forEach((task) => {
    let remaining = task.p;
    const segments: string[] = [];
    while (remaining > 0) {
      const room = T - time;
      const take = Math.min(room, remaining);
      for (let u = Math.floor(time); u < Math.ceil(time + take); u++) {
        if (u < Math.ceil(T)) g.put(machine, u, task.name, "comparing");
      }
      segments.push(`機械${machine + 1}の時刻${f2(time)}〜${f2(time + take)}`);
      remaining -= take;
      time += take;
      if (remaining > 0) { machine++; time = 0; }
    }
    frames.push(g.snap(`作業${task.name}(処理時間${task.p})を ${segments.join(" と ")} に敷いた${segments.length > 1 ? "。テープの右端に達したので中断して次の機械の左端から再開した(プリエンプション)" : ""}`));
  });
  // settle all filled cells
  for (let r2 = 0; r2 < MCN_MACHINES; r2++) for (let c = 0; c < Math.ceil(T); c++) g.mark(r2, c, "settled");
  frames.push(g.snap(`結論: メイクスパンは${f2(T)}で理論下限に一致し、これ以上短くできない最適スケジュールが得られた。中断は最大で機械台数-1=${MCN_MACHINES - 1}回までで済む`));
  return frames;
}

// ---------------------------------------------------------------- registry & meta
export const MORE_DP_2_VISUALIZERS: Record<string, () => DPFrame[]> = {
  "eevdf-scheduling": eevdfSteps,
  "fibonacci-heap": fibSteps,
  "game-theory-core": coreSteps,
  "glushkov-construction": glushkovSteps,
  "gotoh-affine-gap-alignment": gotohSteps,
  "gpu-instancing-batching": gpuSteps,
  "heavy-light-decomposition": hldSteps,
  "hidden-markov-model-gene-prediction": hmmSteps,
  "hindley-milner-type-inference": hmSteps,
  "hirschberg-algorithm": hirschSteps,
  "hrrn-scheduling": hrrnSteps,
  "inverted-index": invertedSteps,
  "kadane-2d-maximum-submatrix": kadane2dSteps,
  "kneser-ney-smoothing": knSteps,
  "lagrangian-relaxation": lagrSteps,
  "lambdamart": lambdaMartSteps,
  "lamport-logical-clock": lamportSteps,
  "latent-semantic-analysis": lsaSteps,
  "levenshtein-automaton": levAutomatonSteps,
  "linear-scan-register-allocation": linearScanSteps,
  "listwise-learning-to-rank": listwiseSteps,
  "loop-unrolling": loopUnrollingSteps,
  "lottery-scheduling": lotterySteps,
  "lr0-parsing": lr0Steps,
  "lr1-parsing": lr1Steps,
  "mcnaughton-algorithm": mcnaughtonSteps,
};

const meta = (chips: string[], cornerLabel: string, rowHeaders: string[], colHeaders: string[], compact = false): DPTableMeta =>
  compact ? { chips, cornerLabel, rowHeaders, colHeaders, compact: true } : { chips, cornerLabel, rowHeaders, colHeaders };

export const MORE_DP_2_TABLE_META: Record<string, DPTableMeta> = {
  "eevdf-scheduling": meta(
    [EEVDF_TASKS.map((t) => `${t.name}: 重み${t.weight}・スライス${t.slice}`).join(", "), "適格=v≦V、締切=v+s/w"],
    "項目 \\ 回",
    ["仮想時間V", ...EEVDF_TASKS.map((t) => `${t.name} v/締切/適格`), "選択", "累計実時間"],
    range(EEVDF_ROUNDS).map((i) => `第${i + 1}回`),
  ),
  "fibonacci-heap": meta(
    [`挿入キー: [${FIB_KEYS.join(",")}]`, "挿入→最小取出し→decrease-key(9→0)→最小取出し"],
    "項目 \\ 手順",
    ["操作", "根リスト", "最小", "根の次数", "要素数"],
    range(18).map((i) => `${i + 1}`),
    true,
  ),
  "game-theory-core": meta(
    [`配分x=(${CORE_ALLOC.join(",")})`, "全体価値v(ABC)=6"],
    "提携 \\ 項目",
    ["A", "B", "C", "AB", "AC", "BC", "ABC"].map((s) => `{${[...s].join(",")}}`),
    ["v(S)", "Σx", "余裕", "判定"],
  ),
  "glushkov-construction": meta(
    [`正規表現: ${GLUSHKOV_REGEX}`, "位置1:a 2:b 3:a 4:b 5:b"],
    "状態 \\ 項目",
    ["開始0", ...GLUSHKOV_CHARS.map((c, i) => `位置${i + 1}`)],
    ["文字", "First", "Last", "Follow(遷移先)"],
  ),
  "gotoh-affine-gap-alignment": meta(
    [`A=${GOTOH_A}`, `B=${GOTOH_B}`, `一致+${GOTOH_PARAMS.match} 不一致${GOTOH_PARAMS.mismatch} 開始${GOTOH_PARAMS.open} 延長${GOTOH_PARAMS.extend}`],
    "A \\ B",
    ["-", ...GOTOH_A].map((c, i) => (i === 0 ? "0" : `${i}:${c}`)),
    ["-", ...GOTOH_B].map((c, i) => (i === 0 ? "0" : `${i}:${c}`)),
    true,
  ),
  "gpu-instancing-batching": meta(
    ["同一メッシュ・同一マテリアルが前提", `インスタンスデータ${GPU_INSTANCE_BYTES}B/個`],
    "グループ \\ 項目",
    GPU_GROUPS.map((gr) => gr.name),
    ["個数", "頂点数", "素朴な描画回数", "インスタンシング", "カリング後個数", "バッファKB"],
  ),
  "heavy-light-decomposition": meta(
    [`親配列: [${HLD_PARENT.join(",")}]`, `値: [${HLD_VALUES.join(",")}]`, `クエリ: パス${HLD_QUERY[0]}-${HLD_QUERY[1]}の合計`],
    "頂点 \\ 項目",
    range(HLD_PARENT.length).map((i) => `頂点${i}`),
    ["親", "部分木サイズ", "重い子", "鎖の先頭head", "位置pos", "値"],
  ),
  "hidden-markov-model-gene-prediction": meta(
    [`配列: ${HMM_SEQ}`, "状態: 遺伝子間/エクソン/イントロン", "対数確率でビタビ法"],
    "状態 \\ 位置",
    HMM_STATES,
    [...HMM_SEQ].map((c, i) => `${i + 1}:${c}`),
    true,
  ),
  "hindley-milner-type-inference": meta(
    [`プログラム: ${HM_PROGRAM}`],
    "項目 \\ 手順",
    ["式", "型", "説明"],
    range(12).map((i) => `${i + 1}`),
  ),
  "hirschberg-algorithm": meta(
    [`A=${HIRSCH_A}`, `B=${HIRSCH_B}`, `一致+${HIRSCH_PARAMS.match} 不一致${HIRSCH_PARAMS.mismatch} ギャップ${HIRSCH_PARAMS.gap}`],
    "項目 \\ 再帰",
    ["部分問題", "分割の計算", "結果"],
    range(11).map((i) => `${i + 1}`),
  ),
  "hrrn-scheduling": meta(
    [HRRN_PROCS.map((p) => `${p.name}(到着${p.arrival}・実行${p.burst})`).join(", "), "応答比=(待ち+実行)/実行"],
    "項目 \\ 判定",
    ["時刻", "応答比", "選択", "完了時刻", "平均待ち"],
    range(HRRN_PROCS.length).map((i) => `第${i + 1}回`),
  ),
  "inverted-index": meta(
    [`クエリ: ${INV_QUERY[0]} AND ${INV_QUERY[1]}`],
    "語 \\ 文書",
    [...new Set(Object.values(INV_DOCS).flat())].sort(),
    [...Object.keys(INV_DOCS), "posting list"],
  ),
  "kadane-2d-maximum-submatrix": meta(
    [`${KADANE2D_MATRIX.length}×${KADANE2D_MATRIX[0].length}行列`, "行範囲を固定して1次元Kadane"],
    "行 \\ 列",
    range(KADANE2D_MATRIX.length).map((i) => `行${i}`),
    range(KADANE2D_MATRIX[0].length).map((i) => `列${i}`),
  ),
  "kneser-ney-smoothing": meta(
    [`文脈: ${KN_CONTEXT}`, `割引d=${KN_DISCOUNT}`, `コーパス${KN_CORPUS.length}文`],
    "語w \\ 項目",
    [...new Set(KN_CORPUS.flat())].sort(),
    ["c(v,w)", "割引項", "継続カウント比", "λ·P_cont", "P_KN(w|v)"],
  ),
  "lagrangian-relaxation": meta(
    [LAGR_ITEMS.map((i) => `${i.name}(価値${i.value}・重量${i.weight})`).join(", "), `容量${LAGR_CAPACITY}`],
    "項目 \\ 反復",
    ["λ", "選択集合", "重量", "違反g", "L(λ)", "最良の下界"],
    range(LAGR_ITERS).map((i) => `${i + 1}`),
    true,
  ),
  "lambdamart": meta(
    ["1クエリ6文書・特徴x・関連度0〜3", `深さ2の木${LM_TREES}本・学習率${LM_LR}`],
    "文書 \\ 項目",
    LM_DOCS.map((d) => d.name),
    ["関連度", "特徴x", "初期スコア", ...range(LM_TREES).map((i) => `木${i + 1}後`), "最終順位"],
  ),
  "lamport-logical-clock": meta(
    ["3プロセス・メッセージm1,m2", "受信: C=max(C,t)+1"],
    "プロセス \\ イベント",
    ["P0", "P1", "P2"],
    LAMPORT_EVENTS.map((e) => e.kind),
    true,
  ),
  "latent-semantic-analysis": meta(
    [`${LSA_TERMS.length}語×${LSA_DOCS.length}文書`, "上位2次元へ低ランク近似"],
    "語 \\ 文書/成分",
    LSA_TERMS,
    [...LSA_DOCS, "潜在1(u)", "潜在2(u)"],
  ),
  "levenshtein-automaton": meta(
    [`クエリ: ${LEV_QUERY}`, `許容編集距離k=${LEV_K}`, `辞書${LEV_DICT.length}語`],
    "接頭辞 \\ 項目",
    range(17).map((i) => `${i + 1}`),
    ["接頭辞", "状態行", "最小値", "判定"],
  ),
  "linear-scan-register-allocation": meta(
    [`レジスタ${LS_REGISTERS}本`, "開始順に走査・終了最遠をスピル"],
    "項目 \\ 区間(開始順)",
    ["開始", "終了", "割り当て", "アクティブ"],
    [...LS_INTERVALS].sort((a, b) => a.start - b.start).map((i) => i.name),
  ),
  "listwise-learning-to-rank": meta(
    [`${LISTWISE_DOCS.length}文書・特徴2次元`, "ListNet Top-1交差エントロピー"],
    "文書 \\ 項目",
    [...LISTWISE_DOCS.map((d) => d.name), "損失/重み"],
    ["関連度", "x1", "x2", "スコア", "P(i)", "P_true(i)", "順位"],
  ),
  "loop-unrolling": meta(
    [`反復${UNROLL_N}回`, `展開係数k=${UNROLL_K}`, "a[i]=a[i]*2"],
    "項目 \\ i",
    ["元の値", "処理ブロック", "結果"],
    range(UNROLL_N).map((i) => `${i}`),
    true,
  ),
  "lottery-scheduling": meta(
    [LOTTERY_TICKETS.map((t) => `${t.name}=${t.tickets}枚`).join(", "), `抽選${LOTTERY_DRAWS}回・固定シード${LOTTERY_SEED}`],
    "項目 \\ 抽選",
    ["当選券", "当選者", ...LOTTERY_TICKETS.map((t) => `${t.name}累計`)],
    range(LOTTERY_DRAWS).map((i) => `${i + 1}`),
    true,
  ),
  "lr0-parsing": meta(
    [`文法: ${LR0_GRAMMAR}`, `入力: ${LR0_INPUT.join(" ")}`],
    "状態 \\ 項目",
    range(6).map((i) => `I${i}`),
    ["アイテム集合", "( で遷移", "x で遷移", ") で遷移", "S で遷移"],
  ),
  "lr1-parsing": meta(
    [`文法: ${LR1_GRAMMAR}`, `入力: ${LR1_INPUT.join(" ")}`],
    "状態 \\ 項目",
    range(7).map((i) => `I${i}`),
    ["アイテム集合", "還元(先読み付き)", "遷移", "競合の有無"],
  ),
  "mcnaughton-algorithm": meta(
    [MCN_TASKS.map((t) => `${t.name}=${t.p}`).join(", "), `機械${MCN_MACHINES}台・中断可`],
    "機械 \\ 時刻",
    range(MCN_MACHINES).map((i) => `機械${i + 1}`),
    range(7).map((i) => `${i}-${i + 1}`),
  ),
};
