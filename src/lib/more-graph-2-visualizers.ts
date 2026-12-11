import type {
  GraphDataset,
  GraphEdgeState,
  GraphFrame,
  GraphNodeState,
} from "./graph-visualizers.ts";

/**
 * graph-2 バッチ(24件)の可視化。入口レジストリへの登録は統合担当が行う。
 * 全て固定入力・固定シード(乱数不使用)で実際の計算・プロトコル遷移をシミュレートする。
 * distances には各頂点の現在の数値(スコア・バージョン・コスト等)、
 * edgeLabels には辺ごとの数値や役割を入れる。状態色の意味は既存どおり
 * idle=未処理 / visited=処理中・注目 / settled=確定、辺は checking=検査中 /
 * tree=採用・確定した経路 / relaxed=更新 / rejected=棄却・失敗。
 */

// ---------------------------------------------------------------------------
// 共通ヘルパー
// ---------------------------------------------------------------------------

type NodeSpec = readonly [string, string, number, number];
type EdgeSpec = readonly [string, string, number?];

function makeDs(nodes: NodeSpec[], edges: EdgeSpec[], directed: boolean): GraphDataset {
  return {
    nodes: nodes.map(([id, label, x, y]) => ({ id, label, x, y })),
    edges: edges.map(([from, to, weight]) => ({ id: `${from}>${to}`, from, to, weight: weight ?? 1 })),
    directed,
  };
}

function circle(ids: string[], labels?: Record<string, string>): NodeSpec[] {
  return ids.map((id, i) => {
    const a = (i / ids.length) * Math.PI * 2 - Math.PI / 2;
    return [id, labels?.[id] ?? id, 0.5 + 0.4 * Math.cos(a), 0.5 + 0.42 * Math.sin(a)] as const;
  });
}

type Opt = {
  ns?: Record<string, GraphNodeState>;
  es?: Record<string, GraphEdgeState>;
  dist?: Record<string, number | null>;
  labels?: Record<string, string>;
};

class B {
  readonly frames: GraphFrame[] = [];
  private readonly ds: GraphDataset;
  constructor(ds: GraphDataset) {
    this.ds = ds;
  }
  add(description: string, opt: Opt = {}): void {
    const nodeStates: Record<string, GraphNodeState> = {};
    for (const n of this.ds.nodes) nodeStates[n.id] = opt.ns?.[n.id] ?? "idle";
    const edgeStates: Record<string, GraphEdgeState> = {};
    for (const e of this.ds.edges) edgeStates[e.id] = opt.es?.[e.id] ?? "idle";
    this.frames.push({
      nodeStates,
      edgeStates,
      distances: { ...(opt.dist ?? {}) },
      ...(opt.labels ? { edgeLabels: { ...opt.labels } } : {}),
      description,
    });
  }
}

function ns(
  ids: Iterable<string>,
  state: GraphNodeState,
  base: Record<string, GraphNodeState> = {},
): Record<string, GraphNodeState> {
  const out = { ...base };
  for (const id of ids) out[id] = state;
  return out;
}

function es(
  pairs: Iterable<readonly [string, string]>,
  state: GraphEdgeState,
  base: Record<string, GraphEdgeState> = {},
): Record<string, GraphEdgeState> {
  const out = { ...base };
  for (const [a, b] of pairs) out[`${a}>${b}`] = state;
  return out;
}

const f3 = (v: number): string => v.toFixed(3);
const f2 = (v: number): string => v.toFixed(2);

/** 無向グラフの隣接リスト(データセットの辺から作る)。 */
function undirectedAdj(ds: GraphDataset): Map<string, { to: string; w: number }[]> {
  const adj = new Map<string, { to: string; w: number }[]>(ds.nodes.map((n) => [n.id, []]));
  for (const e of ds.edges) {
    adj.get(e.from)!.push({ to: e.to, w: e.weight });
    adj.get(e.to)!.push({ to: e.from, w: e.weight });
  }
  return adj;
}

/** 有向グラフの隣接リスト。 */
function directedAdj(ds: GraphDataset): Map<string, { to: string; w: number }[]> {
  const adj = new Map<string, { to: string; w: number }[]>(ds.nodes.map((n) => [n.id, []]));
  for (const e of ds.edges) adj.get(e.from)!.push({ to: e.to, w: e.weight });
  return adj;
}

// ===========================================================================
// 1. Dynamoスタイル クォーラムレプリケーション (N=5, W=3, R=3)
// ===========================================================================

export const G2_DYNAMO = {
  replicas: ["A", "B", "C", "D", "E"],
  n: 5,
  w: 3,
  r: 3,
  /** 書き込み v2 の ack が返る順(3台で成功宣言、残り2台は遅れて届く)。 */
  writeAcks: ["A", "B", "C"],
  /** 読み込みで応答を集める3台。C だけが v2 を持つ。 */
  readFrom: ["C", "D", "E"],
} as const;

const DYNAMO_DS = makeDs(
  [
    ["CL", "クライアント", 0.5, 0.08],
    ...G2_DYNAMO.replicas.map(
      (id, i) => [id, `レプリカ${id}`, 0.1 + i * 0.2, 0.62] as const,
    ),
  ],
  G2_DYNAMO.replicas.map((id) => ["CL", id] as const),
  true,
);

function dynamoSteps(): GraphFrame[] {
  const { replicas, n, w, r, writeAcks, readFrom } = G2_DYNAMO;
  const b = new B(DYNAMO_DS);
  const version = new Map<string, number>(replicas.map((id) => [id, 1]));
  const dist = (): Record<string, number | null> =>
    Object.fromEntries(replicas.map((id) => [id, version.get(id)!]));
  const overlapMin = w + r - n;
  b.add(
    `初期状態: レプリカ${n}台すべてが値 v1。設定は W=${w}(書き込み成功に必要な ack 数)、R=${r}(読み込みで集める応答数)。W+R=${w + r} > N=${n} なので、書き込み集合と読み込み集合は必ず${overlapMin}台以上重なる`,
    { dist: dist() },
  );
  // 書き込み
  b.add(`書き込み開始: クライアントが v2 を${n}台全てへ送る(送信は全台、成功宣言は ack ${w}台でよい)`, {
    ns: ns(["CL"], "visited"),
    es: es(replicas.map((id) => ["CL", id] as const), "checking"),
    dist: dist(),
  });
  const acked: string[] = [];
  for (const id of writeAcks) {
    version.set(id, 2);
    acked.push(id);
    b.add(
      `レプリカ${id} が v2 を保存して ack(${acked.length}/${w}台)。${acked.length >= w ? `ack が W=${w} に達したので書き込み成功と宣言する。残り${n - acked.length}台への伝播は待たない` : `まだ W=${w} に届かないので待つ`}`,
      {
        ns: ns(acked, "settled", ns(["CL"], "visited")),
        es: es(acked.map((x) => ["CL", x] as const), "tree"),
        dist: dist(),
      },
    );
  }
  const stale = replicas.filter((id) => version.get(id) === 1);
  b.add(
    `この時点で ${stale.join("・")} はまだ v1 のまま(結果整合性)。それでも次の読み込みが v2 を見逃さないことを確かめる`,
    { ns: ns(acked, "settled", ns(stale, "visited")), dist: dist() },
  );
  // 読み込み
  const seen: string[] = [];
  for (const id of readFrom) {
    seen.push(id);
    b.add(
      `読み込み: レプリカ${id} から v${version.get(id)} が返る(${seen.length}/${r}台)。集まったバージョンは [${seen.map((x) => version.get(x)).join(", ")}]`,
      {
        ns: ns(seen, "visited", ns(["CL"], "visited")),
        es: es(seen.map((x) => ["CL", x] as const), "checking"),
        dist: dist(),
      },
    );
  }
  const newest = Math.max(...readFrom.map((id) => version.get(id)!));
  const intersection = writeAcks.filter((id) => (readFrom as readonly string[]).includes(id));
  b.add(
    `R=${r}台の応答から最大バージョン v${newest} を採用。書き込み集合 {${writeAcks.join(",")}} と読み込み集合 {${readFrom.join(",")}} の重なりは {${intersection.join(",")}} の${intersection.length}台で、保証された下限${overlapMin}台以上。だから古い値だけを読むことは起きない`,
    {
      ns: ns(intersection, "settled", ns(readFrom, "visited")),
      es: es(readFrom.map((x) => ["CL", x] as const), "tree"),
      dist: dist(),
    },
  );
  // read repair
  const repaired = readFrom.filter((id) => version.get(id)! < newest);
  for (const id of repaired) version.set(id, newest);
  b.add(
    `リードリペア: 古かった ${repaired.join("・")} へ v${newest} を書き戻す。読み込みのついでに遅れたレプリカが追いつく`,
    {
      ns: ns(replicas, "settled"),
      es: es(repaired.map((x) => ["CL", x] as const), "relaxed"),
      dist: dist(),
    },
  );
  b.add(
    `結論: W+R=${w + r}>N=${n} のおかげで、書き込みは${w}台・読み込みは${r}台だけ待てば最新版 v${newest} を必ず含む。障害耐性は書き込み・読み込みとも${n - w}台まで。W=1,R=1 にすれば速い代わりに重なり保証は消える、という調整がこの方式の要点`,
    { ns: ns([...replicas, "CL"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 2. 固有ベクトル中心性(べき乗法)
// ===========================================================================

export const G2_EIGENVECTOR_EDGES: EdgeSpec[] = [
  ["A", "B"], ["A", "C"], ["B", "C"], ["B", "D"], ["C", "D"],
  ["C", "E"], ["D", "E"], ["D", "F"], ["E", "F"],
];
const EIGENVECTOR_DS = makeDs(circle(["A", "B", "C", "D", "E", "F"]), G2_EIGENVECTOR_EDGES, false);

function eigenvectorSteps(): GraphFrame[] {
  const ids = EIGENVECTOR_DS.nodes.map((n) => n.id);
  const adj = undirectedAdj(EIGENVECTOR_DS);
  const b = new B(EIGENVECTOR_DS);
  let x = new Map<string, number>(ids.map((id) => [id, 1 / Math.sqrt(ids.length)]));
  const dist = (): Record<string, number | null> =>
    Object.fromEntries(ids.map((id) => [id, Number(f3(x.get(id)!))]));
  const scoreText = (): string => ids.map((id) => `${id}=${f3(x.get(id)!)}`).join(" ");
  b.add(
    `初期状態: 全${ids.length}頂点に等しいスコア ${f3(1 / Math.sqrt(ids.length))}(L2ノルム1)。「重要さ = 隣接頂点の重要さの合計に比例」を反復する(べき乗法)`,
    { dist: dist() },
  );
  let lambda = 0;
  for (let iter = 1; iter <= 40; iter++) {
    const y = new Map<string, number>();
    for (const id of ids) {
      y.set(id, adj.get(id)!.reduce((s, e) => s + x.get(e.to)!, 0));
    }
    lambda = Math.sqrt(ids.reduce((s, id) => s + y.get(id)! ** 2, 0));
    const next = new Map(ids.map((id) => [id, y.get(id)! / lambda]));
    const delta = Math.max(...ids.map((id) => Math.abs(next.get(id)! - x.get(id)!)));
    x = next;
    const top = ids.reduce((m, id) => (x.get(id)! > x.get(m)! ? id : m), ids[0]);
    b.add(
      `反復${iter}: 各頂点のスコアを隣接頂点の合計に置き換え、ノルム ${f3(lambda)} で割って正規化。${scoreText()}。最大は ${top}=${f3(x.get(top)!)}、前回からの最大変化 ${delta.toExponential(1)}`,
      {
        ns: ns([top], "visited"),
        es: es(
          G2_EIGENVECTOR_EDGES.filter(([a, c]) => a === top || c === top).map(
            ([a, c]) => [a, c] as const,
          ),
          "checking",
        ),
        dist: dist(),
      },
    );
    if (delta < 1e-4) break;
  }
  const ranking = [...ids].sort((p, q) => x.get(q)! - x.get(p)!);
  b.add(
    `収束。主固有値 λ≈${f3(lambda)}、中心性ランキングは ${ranking.map((id) => `${id}(${f3(x.get(id)!)})`).join(" > ")}。次数${adj.get("C")!.length}のCとDが上位で、次数だけでなく「重要な頂点とつながっているか」が効いている`,
    { ns: ns(ids, "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 3. アイゼンバーグ・マクガイア(N者相互排他)
// ===========================================================================

export const G2_EISENBERG = {
  processes: ["P0", "P1", "P2", "P3"],
  /** 入室を試みる順序。P1 が入っている間に P3 が試みて待たされる。 */
  schedule: ["P1", "P3", "exit:P1", "P3", "exit:P3"],
} as const;

const EISENBERG_DS = makeDs(
  [
    ...circle([...G2_EISENBERG.processes]),
    ["TURN", "turn", 0.5, 0.5],
  ],
  [
    ["P0", "P1"], ["P1", "P2"], ["P2", "P3"], ["P3", "P0"],
    ...G2_EISENBERG.processes.map((id) => ["TURN", id] as const),
  ],
  true,
);

function eisenbergSteps(): GraphFrame[] {
  const procs: string[] = [...G2_EISENBERG.processes];
  const n = procs.length;
  const idx = (id: string): number => procs.indexOf(id);
  // flag: 0=idle, 1=want-in, 2=in-cs
  const flag = new Array<number>(n).fill(0);
  let turn = 0;
  const b = new B(EISENBERG_DS);
  const flagName = ["idle", "want-in", "in-cs"];
  const dist = (): Record<string, number | null> => ({
    ...Object.fromEntries(procs.map((id, i) => [id, flag[i]])),
    TURN: turn,
  });
  const stateOf = (): Record<string, GraphNodeState> => {
    const out: Record<string, GraphNodeState> = { TURN: "visited" };
    procs.forEach((id, i) => {
      out[id] = flag[i] === 2 ? "settled" : flag[i] === 1 ? "visited" : "idle";
    });
    return out;
  };
  const flagText = (): string => procs.map((id, i) => `${id}:${flagName[flag[i]]}`).join(" ");
  b.add(
    `初期状態: ${n}プロセス全て idle、turn=P0。各プロセスの flag(idle/want-in/in-cs の3値)と共有変数 turn だけで相互排他を実現する。数値は flag のコード(0/1/2)、turn の数値は優先プロセス番号`,
    { ns: stateOf(), dist: dist() },
  );

  const attempt = (id: string): boolean => {
    const i = idx(id);
    flag[i] = 1;
    b.add(`${id} が入室希望を宣言: flag[${id}]=want-in。turn=P${turn} から巡回スキャンを始める`, {
      ns: stateOf(),
      dist: dist(),
    });
    // 手順2: turn から自分まで巡回し、idle でない他者がいたら待つ
    let j = turn;
    while (j !== i) {
      if (flag[j] !== 0) {
        b.add(
          `スキャン: P${j} は ${flagName[flag[j]]}(idleでない)。${id} は入室を諦めて待つ(flag は want-in のまま)。${flagText()}`,
          {
            ns: stateOf(),
            es: es([[procs[j], procs[(j + 1) % n]]], "rejected"),
            dist: dist(),
          },
        );
        return false;
      }
      b.add(`スキャン: P${j} は idle。次へ進む`, {
        ns: stateOf(),
        es: es([[procs[j], procs[(j + 1) % n]]], "checking"),
        dist: dist(),
      });
      j = (j + 1) % n;
    }
    // 手順3: in-cs を宣言し、他に in-cs がいないか確認
    flag[i] = 2;
    const othersInCs = procs.filter((_p, k) => k !== i && flag[k] === 2);
    b.add(
      `${id} は turn から自分まで全員 idle だったので flag[${id}]=in-cs と宣言。他に in-cs のプロセスは${othersInCs.length}人。turn=P${turn} の指す P${turn} は ${flagName[flag[turn]]} なので優先権の競合もない`,
      { ns: stateOf(), dist: dist() },
    );
    turn = i;
    b.add(`turn=${id} として臨界区間に入る(在室者は ${id} の1人だけ)。${flagText()}`, {
      ns: stateOf(),
      es: es([["TURN", id]], "tree"),
      dist: dist(),
    });
    return true;
  };

  const exit = (id: string): void => {
    const i = idx(id);
    // 手順5: turn の次から巡回し、idle でない最初のプロセスへ turn を渡す
    let j = (turn + 1) % n;
    const scanned: string[] = [];
    while (j !== i && flag[j] === 0) {
      scanned.push(procs[j]);
      j = (j + 1) % n;
    }
    turn = j;
    flag[i] = 0;
    b.add(
      `${id} が退室。turn の次からスキャン(${scanned.length > 0 ? `${scanned.join("・")} は idle、` : ""}最初に見つけた希望者は ${procs[j]})して turn=${procs[j]} とし、flag[${id}]=idle に戻す。待っていたプロセスへ優先権が渡る`,
      { ns: stateOf(), es: es([["TURN", procs[j]]], "tree"), dist: dist() },
    );
  };

  for (const action of G2_EISENBERG.schedule) {
    if (action.startsWith("exit:")) exit(action.slice(5));
    else attempt(action);
  }
  b.add(
    `結論: 入室順は P1 → P3 で、どの瞬間も in-cs は最大1人(相互排他)。待たされた P3 は退室時のスキャンで turn を受け取り、飢餓なく入室できた。1回の出入りで見る flag は最大${n}個=O(n)`,
    { ns: ns(procs, "settled", { TURN: "visited" }), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 4. EPaxos(リーダーレス合意)
// ===========================================================================

export const G2_EPAXOS = {
  replicas: ["A", "B", "C", "D", "E"],
  /** 競合するコマンド X(k=1) と Y(k=1) を同時提案、Z(k=2) は競合なし。 */
  commands: [
    { id: "X", leader: "A", key: "k1" },
    { id: "Y", leader: "C", key: "k1" },
    { id: "Z", leader: "E", key: "k2" },
  ],
  /** PreAccept 応答が報告する依存集合(競合相手を知っているレプリカだけが報告する)。 */
  preAcceptDeps: {
    X: { A: [] as string[], B: [] as string[], C: ["Y"], D: [] as string[] },
    Y: { C: [] as string[], D: ["X"], E: [] as string[], A: [] as string[] },
    Z: { E: [] as string[], A: [] as string[], B: [] as string[], C: [] as string[] },
  } as Record<string, Record<string, string[]>>,
} as const;

const EPAXOS_DS = makeDs(
  [
    ["A", "A", 0.12, 0.18], ["B", "B", 0.38, 0.08], ["C", "C", 0.64, 0.08],
    ["D", "D", 0.88, 0.18], ["E", "E", 0.5, 0.3],
    ["X", "X:k1=1", 0.2, 0.72], ["Y", "Y:k1=2", 0.5, 0.85], ["Z", "Z:k2=9", 0.82, 0.72],
  ],
  [
    ["A", "X"], ["C", "Y"], ["E", "Z"],
    ["X", "Y"], ["Y", "X"],
  ],
  true,
);

function epaxosSteps(): GraphFrame[] {
  const { replicas, commands, preAcceptDeps } = G2_EPAXOS;
  const n = replicas.length;
  const f = Math.floor((n - 1) / 2);
  const fastQuorum = Math.floor(n / 2) + Math.ceil((f + 1) / 2);
  const b = new B(EPAXOS_DS);
  const committed = new Set<string>();
  const deps = new Map<string, string[]>();
  const roundTrips = new Map<string, number>();
  b.add(
    `初期状態: レプリカ${n}台(許容故障 f=${f})に固定リーダーは無い。高速クォーラムは ⌊${n}/2⌋+⌈(${f}+1)/2⌉=${fastQuorum}台。競合する X(k1=1) と Y(k1=2) が同時提案され、Z(k2=9) は競合なし`,
    { ns: ns(replicas, "visited") },
  );
  for (const cmd of commands) {
    const replies = preAcceptDeps[cmd.id];
    const voters = Object.keys(replies);
    b.add(
      `${cmd.id} のコマンドリーダー ${cmd.leader} が PreAccept を ${voters.join("・")}(${voters.length}台=高速クォーラム)へ送る。合意するのは値そのものではなく「依存関係」`,
      {
        ns: ns([cmd.leader, cmd.id], "visited"),
        es: es([[cmd.leader, cmd.id]], "checking"),
      },
    );
    const sets = voters.map((v) => [...replies[v]].sort().join(","));
    const unanimous = sets.every((s) => s === sets[0]);
    const union = [...new Set(voters.flatMap((v) => replies[v]))].sort();
    deps.set(cmd.id, union);
    if (unanimous) {
      roundTrips.set(cmd.id, 1);
      committed.add(cmd.id);
      b.add(
        `${cmd.id} の応答は全て依存 {${sets[0] || "なし"}} で一致 → 競合なしと確定し、1ラウンドトリップでコミット(高速パス)`,
        {
          ns: ns([cmd.id], "settled", ns(voters, "visited")),
          es: es([[cmd.leader, cmd.id]], "tree"),
          dist: { [cmd.id]: 1 },
        },
      );
    } else {
      b.add(
        `${cmd.id} の応答が食い違う(${voters.map((v) => `${v}:{${replies[v].join(",") || "なし"}}`).join(" ")})。競合相手 ${union.join(",")} が並行提案されている証拠なので、依存 {${union.join(",")}} を Accept ラウンドで過半数に確定させる`,
        {
          ns: ns([cmd.id], "visited", ns(voters, "visited")),
          es: es(union.map((d) => [cmd.id, d] as const), "checking"),
        },
      );
      roundTrips.set(cmd.id, 2);
      committed.add(cmd.id);
      b.add(
        `${cmd.id} は依存 {${union.join(",")}} でコミット(低速パス、合計2ラウンドトリップ)。リーダー固定型と同程度の往復で済む`,
        {
          ns: ns([cmd.id], "settled", ns(voters, "visited")),
          es: es(union.map((d) => [cmd.id, d] as const), "tree"),
          dist: { [cmd.id]: 2 },
        },
      );
    }
  }
  // 実行: 依存グラフの強連結成分 {X,Y} は決定的順序、Z は独立
  b.add(
    `実行段階: 依存グラフは X→Y と Y→X の閉路(強連結成分 {X,Y})と、独立な Z。閉路内は決定的な順序(提案順 X→Y)で、Z は並行実行してよい`,
    {
      ns: ns(["X", "Y"], "visited", ns(["Z"], "settled")),
      es: es([["X", "Y"], ["Y", "X"]], "checking"),
    },
  );
  const order = ["X", "Y", "Z"];
  const k1 = 2; // Y が後勝ち
  b.add(
    `結論: 実行順 ${order.join(" → ")} で k1=${k1}(Y が後)、k2=9。往復数は X=${roundTrips.get("X")}、Y=${roundTrips.get("Y")}、Z=${roundTrips.get("Z")}。競合しないコマンドは最寄りレプリカから1往復で確定するのが EPaxos の狙い`,
    {
      ns: ns([...replicas, "X", "Y", "Z"], "settled"),
      es: es([["X", "Y"], ["Y", "X"], ["A", "X"], ["C", "Y"], ["E", "Z"]], "tree"),
      dist: { X: roundTrips.get("X")!, Y: roundTrips.get("Y")!, Z: roundTrips.get("Z")! },
    },
  );
  return b.frames;
}

// ===========================================================================
// 5. 疫学的ブロードキャスト木(Plumtree)
// ===========================================================================

export const G2_PLUMTREE = {
  nodes: ["A", "B", "C", "D", "E", "F", "G"],
  /** eager リンク(スパニングツリー)。 */
  eager: [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["F", "G"]] as [string, string][],
  /** lazy リンク(ダイジェストだけ交換する予備経路)。 */
  lazy: [["D", "E"], ["E", "F"], ["C", "G"], ["B", "F"]] as [string, string][],
  /** 2通目で切断する eager リンク。 */
  broken: ["B", "E"] as [string, string],
} as const;

const PLUMTREE_DS = makeDs(
  [
    ["A", "A", 0.5, 0.08], ["B", "B", 0.25, 0.38], ["C", "C", 0.75, 0.38],
    ["D", "D", 0.1, 0.72], ["E", "E", 0.4, 0.72], ["F", "F", 0.75, 0.72],
    ["G", "G", 0.92, 0.45],
  ],
  [...G2_PLUMTREE.eager, ...G2_PLUMTREE.lazy],
  false,
);

function plumtreeSteps(): GraphFrame[] {
  const { nodes, eager, lazy, broken } = G2_PLUMTREE;
  const b = new B(PLUMTREE_DS);
  const linkLabels = (promoted: string[] = []): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const [a, c] of eager) out[`${a}>${c}`] = "eager";
    for (const [a, c] of lazy) out[`${a}>${c}`] = promoted.includes(`${a}>${c}`) ? "eager昇格" : "lazy";
    return out;
  };
  // BFS で eager 木の配送順を計算する
  const treeAdj = new Map<string, string[]>(nodes.map((id) => [id, []]));
  for (const [a, c] of eager) {
    treeAdj.get(a)!.push(c);
    treeAdj.get(c)!.push(a);
  }
  const bfsOrder = (skipEdge?: readonly [string, string]): { node: string; from: string; hop: number }[] => {
    const seen = new Set(["A"]);
    const queue: { node: string; from: string; hop: number }[] = [{ node: "A", from: "A", hop: 0 }];
    const out: typeof queue = [];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      out.push(cur);
      for (const nb of treeAdj.get(cur.node)!) {
        if (skipEdge && ((cur.node === skipEdge[0] && nb === skipEdge[1]) || (cur.node === skipEdge[1] && nb === skipEdge[0]))) continue;
        if (!seen.has(nb)) {
          seen.add(nb);
          queue.push({ node: nb, from: cur.node, hop: cur.hop + 1 });
        }
      }
    }
    return out;
  };

  b.add(
    `初期状態: ${nodes.length}ノード。実線の eager リンク${eager.length}本がスパニングツリーを作り、lazy リンク${lazy.length}本はメッセージID(ダイジェスト)だけを交換する予備経路`,
    { labels: linkLabels() },
  );
  // 1通目: 木に沿って配送
  const order1 = bfsOrder();
  const received = new Set<string>();
  const usedEdges: [string, string][] = [];
  const hopOf = new Map<string, number>();
  for (const step of order1) {
    received.add(step.node);
    hopOf.set(step.node, step.hop);
    if (step.from !== step.node) {
      const e = eager.find(
        ([a, c]) => (a === step.from && c === step.node) || (a === step.node && c === step.from),
      )!;
      usedEdges.push(e);
    }
    b.add(
      step.hop === 0
        ? `1通目 m1: A が発行。eager リンクの隣接 B・C へ本文を即時転送する`
        : `1通目 m1: ${step.from} → ${step.node} へ本文を転送(${step.hop}ホップ目、受信済み${received.size}/${nodes.length}ノード)`,
      {
        ns: ns(received, "settled"),
        es: es(usedEdges, "tree"),
        dist: Object.fromEntries(nodes.map((id) => [id, hopOf.get(id) ?? null])),
        labels: linkLabels(),
      },
    );
  }
  b.add(
    `m1 は本文転送${usedEdges.length}回(= ノード数-1)で全${nodes.length}ノードに到達。重複配送ゼロが木配送の効率。lazy リンクではダイジェストだけが流れている`,
    {
      ns: ns(nodes, "settled"),
      es: es(usedEdges, "tree"),
      dist: Object.fromEntries(nodes.map((id) => [id, hopOf.get(id)!])),
      labels: linkLabels(),
    },
  );
  // 2通目: B-E 切断 → lazy 経由で修復
  const order2 = bfsOrder(broken);
  const reached2 = new Set(order2.map((s) => s.node));
  const missing = nodes.filter((id) => !reached2.has(id));
  b.add(
    `2通目 m2 の前に eager リンク ${broken[0]}-${broken[1]} が切断。木だけでは ${missing.join("・")} に届かない(${reached2.size}/${nodes.length}ノードまで)`,
    {
      ns: ns(reached2, "visited", ns(missing, "idle")),
      es: es([[broken[0], broken[1]]], "rejected", es(usedEdges.filter(([a, c]) => !(a === broken[0] && c === broken[1])), "tree")),
      labels: linkLabels(),
    },
  );
  b.add(
    `F が lazy リンク F-E へ m2 のダイジェスト(IDだけ)を送る。E は「知らないIDだ」と気づき、本文を要求する`,
    {
      ns: ns(reached2, "visited"),
      es: es([["E", "F"]], "checking"),
      labels: linkLabels(),
    },
  );
  b.add(
    `一定時間 eager 経由で届かなかったため、E は lazy リンク E-F を eager へ昇格させ、F から本文を受け取る。木が自己修復した`,
    {
      ns: ns(nodes, "settled"),
      es: es([["E", "F"]], "tree", es([[broken[0], broken[1]]], "rejected")),
      dist: Object.fromEntries(nodes.map((id) => [id, id === "E" ? 3 : hopOf.get(id)!])),
      labels: linkLabels(["E>F"]),
    },
  );
  b.add(
    `結論: 平常時は転送${nodes.length - 1}回の木配送、障害時はダイジェスト検知+lazy昇格で ${missing.join("・")} へも到達(全${nodes.length}ノード受信)。効率と頑健性の両取りが Plumtree の設計`,
    {
      ns: ns(nodes, "settled"),
      es: es([["E", "F"]], "tree", es(usedEdges.filter(([a, c]) => !(a === broken[0] && c === broken[1])), "tree")),
      labels: linkLabels(["E>F"]),
    },
  );
  return b.frames;
}

// ===========================================================================
// 6. エポックベースメモリ回収(EBR)
// ===========================================================================

export const G2_EBR = {
  threads: ["T0", "T1", "T2"],
  /** イベント列: pin=参加宣言, exit=離脱, retire=退避リストへ, advance=前進試行 */
  events: [
    "pin:T0", "pin:T1", "retire:A", "exit:T1", "advance",
    "pin:T1", "retire:B", "advance", "exit:T0", "advance",
    "pin:T2", "retire:C", "exit:T1", "pin:T1", "advance",
  ],
} as const;

const EBR_DS = makeDs(
  [
    ["EP", "グローバル\nepoch", 0.5, 0.1],
    ["T0", "T0", 0.15, 0.42], ["T1", "T1", 0.5, 0.42], ["T2", "T2", 0.85, 0.42],
    ["A", "退避A", 0.15, 0.82], ["B", "退避B", 0.5, 0.82], ["C", "退避C", 0.85, 0.82],
  ],
  [["EP", "T0"], ["EP", "T1"], ["EP", "T2"], ["T0", "A"], ["T1", "B"], ["T2", "C"]],
  true,
);

function epochSteps(): GraphFrame[] {
  const threads = [...G2_EBR.threads];
  const b = new B(EBR_DS);
  let generation = 0; // 通算エポック(表示は mod 3)
  const pinned = new Map<string, number | null>(threads.map((t) => [t, null]));
  const retired = new Map<string, number>(); // ノード -> 退避時の generation
  const freed = new Set<string>();
  const dist = (): Record<string, number | null> => ({
    EP: generation % 3,
    ...Object.fromEntries(threads.map((t) => [t, pinned.get(t) === null ? null : pinned.get(t)! % 3])),
    ...Object.fromEntries(["A", "B", "C"].map((id) => [id, retired.has(id) ? retired.get(id)! % 3 : null])),
  });
  const states = (): Record<string, GraphNodeState> => {
    const out: Record<string, GraphNodeState> = { EP: "visited" };
    for (const t of threads) out[t] = pinned.get(t) === null ? "idle" : "visited";
    for (const id of ["A", "B", "C"]) out[id] = freed.has(id) ? "settled" : retired.has(id) ? "visited" : "idle";
    return out;
  };
  b.add(
    `初期状態: グローバルエポック=0(0→1→2→0…と巡回)。スレッドはアクセス前に参加エポックを宣言し、削除ノードは退避リストへ。数値は各スレッドの参加エポック/退避エポック`,
    { ns: states(), dist: dist() },
  );
  for (const ev of G2_EBR.events) {
    const [kind, arg] = ev.split(":");
    if (kind === "pin") {
      pinned.set(arg, generation);
      b.add(`${arg} がエポック${generation % 3}で参加宣言(クリティカルセクション開始)。この間の削除ノードは ${arg} が見ている可能性がある`, {
        ns: states(), es: es([["EP", arg]], "checking"), dist: dist(),
      });
    } else if (kind === "exit") {
      const was = pinned.get(arg);
      pinned.set(arg, null);
      b.add(`${arg} が離脱(参加エポック${was === null || was === undefined ? "-" : was % 3}の宣言を解除)。もう古い状態は参照しない`, {
        ns: states(), dist: dist(),
      });
    } else if (kind === "retire") {
      retired.set(arg, generation);
      b.add(`ノード${arg} を削除し、エポック${generation % 3}の退避リストへ。即解放はせず、2世代進むまで保持する`, {
        ns: states(), dist: dist(),
      });
    } else {
      // advance: 全アクティブスレッドが現在エポックに参加していれば前進できる
      const blockers = threads.filter((t) => pinned.get(t) !== null && pinned.get(t) !== generation);
      if (blockers.length > 0) {
        b.add(
          `エポック前進を試みるが、${blockers.map((t) => `${t}(参加${pinned.get(t)! % 3})`).join("・")} が現在エポック${generation % 3}に追いついていないので前進できない。退避ノードも解放できない`,
          { ns: states(), es: es(blockers.map((t) => ["EP", t] as const), "rejected"), dist: dist() },
        );
      } else {
        generation++;
        const newlyFreed = [...retired.entries()]
          .filter(([id, g]) => !freed.has(id) && g <= generation - 2)
          .map(([id]) => id);
        for (const id of newlyFreed) freed.add(id);
        b.add(
          `全スレッドが追いついたのでエポックを${generation % 3}へ前進。${newlyFreed.length > 0 ? `2世代以上前の退避ノード ${newlyFreed.join("・")} は誰からも参照され得ないので一括解放` : "まだ2世代前の退避リストは無いので解放なし"}`,
          { ns: states(), dist: dist() },
        );
      }
    }
  }
  b.add(
    `結論: 解放済みは ${[...freed].sort().join("・")}、退避C(エポック${retired.get("C")! % 3})はあと1世代進むまで保持。ポインタ単位でなく「最古の参加エポック」という時間の下限だけで安全を保証するのが EBR`,
    { ns: states(), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 7. Facade パターン(動画変換の窓口)
// ===========================================================================

export const G2_FACADE = {
  input: { width: 1920, height: 1080, seconds: 60, fps: 30 },
  target: { width: 1280, height: 720, bitrateMbps: 5 },
  audio: { sampleRate: 48000, channels: 2, bits: 16 },
  muxOverheadRate: 0.005,
} as const;

const FACADE_DS = makeDs(
  [
    ["CL", "クライアント", 0.12, 0.5],
    ["FA", "Facade\nconvert()", 0.42, 0.5],
    ["CO", "コーデック選択", 0.78, 0.12],
    ["AU", "音声抽出", 0.78, 0.38],
    ["BR", "ビットレート計算", 0.78, 0.64],
    ["MU", "多重化(mux)", 0.78, 0.9],
  ],
  [["CL", "FA"], ["FA", "CO"], ["FA", "AU"], ["FA", "BR"], ["FA", "MU"], ["CL", "CO"]],
  true,
);

function facadeSteps(): GraphFrame[] {
  const { input, target, audio, muxOverheadRate } = G2_FACADE;
  const b = new B(FACADE_DS);
  const framesTotal = input.seconds * input.fps;
  const pixelRatio = (target.width * target.height) / (input.width * input.height);
  const audioBytes = audio.sampleRate * audio.channels * (audio.bits / 8) * input.seconds;
  const videoBytes = (target.bitrateMbps * 1e6 * input.seconds) / 8;
  const totalBytes = (videoBytes + audioBytes) * (1 + muxOverheadRate);
  const mb = (v: number): string => `${f2(v / 1e6)}MB`;
  b.add(
    `初期状態: 入力は ${input.width}×${input.height}・${input.seconds}秒・${input.fps}fps の動画。変換にはコーデック選択・音声抽出・ビットレート計算・多重化の4サブシステムが要るが、クライアントは Facade の convert() 1回だけ呼ぶ`,
    { ns: ns(["CL"], "visited") },
  );
  b.add(
    `クライアント → Facade.convert(file, "720p")。呼び出しは1回。内部の手順・順序・引数は Facade が引き受ける`,
    { ns: ns(["CL", "FA"], "visited"), es: es([["CL", "FA"]], "tree"), dist: { FA: 1 } },
  );
  const steps: { id: string; text: string; value: number }[] = [
    {
      id: "CO",
      text: `Facade → コーデック選択: ${input.width}×${input.height} から ${target.width}×${target.height} へ縮小(画素数は ${(pixelRatio * 100).toFixed(1)}%)、総フレーム数 ${input.seconds}秒×${input.fps}fps=${framesTotal}枚を処理する設定を決める`,
      value: framesTotal,
    },
    {
      id: "AU",
      text: `Facade → 音声抽出: ${audio.sampleRate}Hz×${audio.channels}ch×${audio.bits}bit×${input.seconds}秒 = ${mb(audioBytes)} の音声データを取り出す`,
      value: Math.round(audioBytes / 1e6 * 100) / 100,
    },
    {
      id: "BR",
      text: `Facade → ビットレート計算: 720p の目標 ${target.bitrateMbps}Mbps × ${input.seconds}秒 ÷ 8 = ${mb(videoBytes)} が映像サイズの見込み`,
      value: Math.round(videoBytes / 1e6 * 100) / 100,
    },
    {
      id: "MU",
      text: `Facade → 多重化: 映像 ${mb(videoBytes)} + 音声 ${mb(audioBytes)} にコンテナ overhead ${(muxOverheadRate * 100).toFixed(1)}% を加え、最終ファイルは約 ${mb(totalBytes)}`,
      value: Math.round(totalBytes / 1e6 * 100) / 100,
    },
  ];
  const done: string[] = [];
  const dist: Record<string, number | null> = { FA: 1 };
  for (const s of steps) {
    done.push(s.id);
    dist[s.id] = s.value;
    b.add(s.text, {
      ns: ns(done, "settled", ns(["FA"], "visited")),
      es: es(done.map((id) => ["FA", id] as const), "tree"),
      dist: { ...dist },
    });
  }
  b.add(
    `Facade が完成ファイル(${mb(totalBytes)})をクライアントへ返す。クライアントの呼び出しは1回、Facade 内部の呼び出しは${steps.length}回。高度な用途向けにサブシステムへの直接アクセス(破線)も残せるのが Facade の作法`,
    {
      ns: ns(["CL", "FA", ...done], "settled"),
      es: es([["CL", "FA"]], "tree", es([["CL", "CO"]], "checking")),
      dist: { ...dist },
    },
  );
  return b.frames;
}

// ===========================================================================
// 8. Factory Method パターン
// ===========================================================================

export const G2_FACTORY = {
  /** 実行環境の要求列。サブクラスが具体クラスを決める。 */
  requests: ["Windows", "Mac", "Windows"],
  label: "OK",
} as const;

const FACTORY_DS = makeDs(
  [
    ["CL", "クライアント", 0.1, 0.5],
    ["DI", "Dialog\n(抽象Creator)", 0.38, 0.5],
    ["WD", "WindowsDialog", 0.66, 0.22],
    ["MD", "MacDialog", 0.66, 0.78],
    ["WB", "WindowsButton", 0.92, 0.22],
    ["MB", "MacButton", 0.92, 0.78],
  ],
  [["CL", "DI"], ["DI", "WD"], ["DI", "MD"], ["WD", "WB"], ["MD", "MB"], ["DI", "WB"], ["DI", "MB"]],
  true,
);

function factorySteps(): GraphFrame[] {
  const { requests, label } = G2_FACTORY;
  const b = new B(FACTORY_DS);
  const created = new Map<string, number>([["WB", 0], ["MB", 0]]);
  b.add(
    `初期状態: Dialog.render() は抽象メソッド createButton() を呼ぶだけ。具体的に何を作るかはサブクラス(WindowsDialog / MacDialog)が決める。要求列は [${requests.join(", ")}]、ボタンラベルは "${label}"`,
    { ns: ns(["CL", "DI"], "visited") },
  );
  for (const [i, platform] of requests.entries()) {
    const dialog = platform === "Windows" ? "WD" : "MD";
    const button = platform === "Windows" ? "WB" : "MB";
    b.add(
      `要求${i + 1}: 環境は ${platform}。クライアントは ${platform}Dialog を選び、共通の render() を呼ぶ(クライアントのコードに具体ボタン名は無い)`,
      { ns: ns(["CL", "DI", dialog], "visited"), es: es([["CL", "DI"], ["DI", dialog]], "checking") },
    );
    created.set(button, created.get(button)! + 1);
    const width = label.length * 8 + (platform === "Windows" ? 24 : 28);
    b.add(
      `${platform}Dialog.createButton() が ${platform}Button を生成(累計 ${created.get(button)}個目)。render() は抽象型 Button として受け取り、幅 ${width}px(ラベル${label.length}文字×8px+余白)で描画する`,
      {
        ns: ns([dialog, button], "settled", ns(["DI"], "visited")),
        es: es([[dialog, button], ["DI", button]], "tree"),
        dist: { WB: created.get("WB")!, MB: created.get("MB")! },
      },
    );
  }
  b.add(
    `結論: 生成内訳は WindowsButton ${created.get("WB")}個・MacButton ${created.get("MB")}個。新しい OS を足すときは Dialog のサブクラスを1つ追加するだけで、render() とクライアントは無変更。「何を作るか」と「どう使うか」の分離が Factory Method`,
    {
      ns: ns(["CL", "DI", "WD", "MD", "WB", "MB"], "settled"),
      dist: { WB: created.get("WB")!, MB: created.get("MB")! },
    },
  );
  return b.frames;
}

// ===========================================================================
// 9. Felsenstein 最尤系統樹(JC69 + 枝刈り)
// ===========================================================================

export const G2_FELSENSTEIN = {
  /** 4種×2サイトのアラインメント。 */
  sequences: { A: "AA", B: "AC", C: "CC", D: "CA" } as Record<string, string>,
  branchLength: 0.1,
  /** 比較する2トポロジー(葉の組)。 */
  topologies: [
    [["A", "B"], ["C", "D"]],
    [["A", "C"], ["B", "D"]],
  ] as [string, string][][],
} as const;

const FELSENSTEIN_DS = makeDs(
  [
    ["R", "根R", 0.5, 0.08],
    ["X", "祖先X", 0.25, 0.42], ["Y", "祖先Y", 0.75, 0.42],
    ["A", "A:AA", 0.08, 0.85], ["B", "B:AC", 0.38, 0.85],
    ["C", "C:CC", 0.62, 0.85], ["D", "D:CA", 0.92, 0.85],
  ],
  [["R", "X"], ["R", "Y"], ["X", "A"], ["X", "B"], ["Y", "C"], ["Y", "D"]],
  true,
);

function felsensteinSteps(): GraphFrame[] {
  const { sequences, branchLength: t, topologies } = G2_FELSENSTEIN;
  const bases = ["A", "C", "G", "T"];
  // JC69: 同じ塩基のまま p、別の塩基へ q
  const pSame = 0.25 + 0.75 * Math.exp((-4 * t) / 3);
  const pDiff = 0.25 - 0.25 * Math.exp((-4 * t) / 3);
  const trans = (from: string, to: string): number => (from === to ? pSame : pDiff);
  const sites = sequences.A.length;

  // 部分尤度: 葉は観測塩基に1、内部は子の部分尤度を遷移確率で重み付けして積
  const partial = (node: string, site: number, topo: [string, string][]): Map<string, number> => {
    if (node in sequences) {
      return new Map(bases.map((base) => [base, sequences[node][site] === base ? 1 : 0]));
    }
    const children = node === "R" ? ["X", "Y"] : node === "X" ? topo[0] : topo[1];
    const out = new Map<string, number>();
    for (const base of bases) {
      let prod = 1;
      for (const child of children) {
        const childPartial = partial(child, site, topo);
        prod *= bases.reduce((s, cb) => s + trans(base, cb) * childPartial.get(cb)!, 0);
      }
      out.set(base, prod);
    }
    return out;
  };
  const logLikelihood = (topo: [string, string][]): number => {
    let ll = 0;
    for (let site = 0; site < sites; site++) {
      const root = partial("R", site, topo);
      const siteL = bases.reduce((s, base) => s + 0.25 * root.get(base)!, 0);
      ll += Math.log(siteL);
    }
    return ll;
  };

  const b = new B(FELSENSTEIN_DS);
  const topoName = (topo: [string, string][]): string =>
    `((${topo[0].join(",")}),(${topo[1].join(",")}))`;
  b.add(
    `初期状態: 4種×${sites}サイト(A=AA, B=AC, C=CC, D=CA)、全枝長 t=${t}。JC69モデルでは塩基が変わらない確率 p=${f3(pSame)}、別の塩基になる確率 q=${f3(pDiff)}(p+3q=1)。まず木 ${topoName(topologies[0])} の尤度を枝刈りで計算する`,
    { ns: ns(["A", "B", "C", "D"], "visited") },
  );
  const topo = topologies[0];
  for (let site = 0; site < sites; site++) {
    for (const node of ["X", "Y", "R"]) {
      const pl = partial(node, site, topo);
      const children = node === "R" ? ["X", "Y"] : node === "X" ? topo[0] : topo[1];
      b.add(
        `サイト${site + 1}: ${node} の部分尤度を計算(子 ${children.join("・")} の部分尤度を遷移確率で重み付けして積)。L(${node}=A)=${pl.get("A")!.toExponential(2)}、L(${node}=C)=${pl.get("C")!.toExponential(2)}、L(${node}=G)=L(${node}=T)=${pl.get("G")!.toExponential(2)}`,
        {
          ns: ns([node], "visited", ns(["A", "B", "C", "D"], "settled")),
          es: es(children.map((c) => [node, c] as const), "checking"),
          dist: { [node]: Number(pl.get("A")!.toFixed(4)) },
        },
      );
    }
    const root = partial("R", site, topo);
    const siteL = bases.reduce((s, base) => s + 0.25 * root.get(base)!, 0);
    b.add(
      `サイト${site + 1} の尤度 = 根の部分尤度に平衡頻度 1/4 を掛けて合計 = ${siteL.toExponential(3)}(対数 ${f3(Math.log(siteL))})`,
      { ns: ns(["R"], "settled"), dist: { R: Number(Math.log(siteL).toFixed(4)) } },
    );
  }
  const ll0 = logLikelihood(topologies[0]);
  const ll1 = logLikelihood(topologies[1]);
  b.add(
    `木 ${topoName(topologies[0])} の対数尤度は ${sites}サイト合計で ${f3(ll0)}。次に別トポロジー ${topoName(topologies[1])} でも同じ枝刈りを回すと ${f3(ll1)}`,
    { ns: ns(["R", "X", "Y"], "visited"), dist: { R: Number(ll0.toFixed(4)) } },
  );
  const best = ll0 >= ll1 ? topologies[0] : topologies[1];
  b.add(
    `結論: 対数尤度は ${topoName(topologies[0])}=${f3(ll0)} 対 ${topoName(topologies[1])}=${f3(ll1)} で、差 ${f3(Math.abs(ll0 - ll1))} だけ ${topoName(best)} が高い。最尤法はこの「観測配列が得られる確率」を最大にする木と枝長を選ぶ。枝刈りにより1サイトの計算は木のサイズに比例するだけで済む`,
    {
      ns: ns(["R", "X", "Y", "A", "B", "C", "D"], "settled"),
      es: es([["R", "X"], ["R", "Y"], ["X", "A"], ["X", "B"], ["Y", "C"], ["Y", "D"]], "tree"),
      dist: { R: Number(Math.max(ll0, ll1).toFixed(4)) },
    },
  );
  return b.frames;
}

// ===========================================================================
// 10. Field D*(補間コストによる連続経路)
// ===========================================================================

export const G2_FIELD_DSTAR = {
  cols: 4,
  rows: 3,
  start: "v0_2",
  goal: "v3_0",
  /** セル通過コスト(行=上から、列=左から)。中央に高コスト帯。 */
  cellCost: [
    [1, 1, 4, 1],
    [1, 4, 4, 1],
    [1, 1, 1, 1],
  ],
  /** センサー検知で上がるコスト: セル(列2,行2)が 1→6 に変化。 */
  changedCell: { col: 2, row: 2, cost: 6 },
} as const;

function fieldDStarDs(): GraphDataset {
  const { cols, rows } = G2_FIELD_DSTAR;
  const nodes: NodeSpec[] = [];
  const edges: EdgeSpec[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const id = `v${x}_${y}`;
      const label = id === G2_FIELD_DSTAR.start ? "S" : id === G2_FIELD_DSTAR.goal ? "G" : `(${x},${y})`;
      nodes.push([id, label, 0.1 + (x / (cols - 1)) * 0.8, 0.12 + (y / (rows - 1)) * 0.76]);
      if (x + 1 < cols) edges.push([id, `v${x + 1}_${y}`]);
      if (y + 1 < rows) edges.push([id, `v${x}_${y + 1}`]);
      if (x + 1 < cols && y + 1 < rows) edges.push([id, `v${x + 1}_${y + 1}`]);
    }
  }
  return makeDs(nodes, edges, false);
}
const FIELD_DSTAR_DS = fieldDStarDs();

function fieldDStarSteps(): GraphFrame[] {
  const { cols, rows, start, goal, changedCell } = G2_FIELD_DSTAR;
  const cost: number[][] = G2_FIELD_DSTAR.cellCost.map((row) => [...row]);
  const pos = (id: string): [number, number] => {
    const [x, y] = id.slice(1).split("_").map(Number);
    return [x, y];
  };
  const ids = FIELD_DSTAR_DS.nodes.map((n) => n.id);
  // 頂点の周囲セルコストの平均をその頂点の通過コストとする
  const vertexCost = (id: string): number => {
    const [x, y] = pos(id);
    const cells: number[] = [];
    for (const cy of [y - 1, y]) {
      for (const cx of [x - 1, x]) {
        if (cx >= 0 && cy >= 0 && cx < cols - 1 + 1 && cy < rows - 1 + 1 && cost[cy]?.[cx] !== undefined) {
          if (cx < cost[0].length && cy < cost.length) cells.push(cost[cy][cx]);
        }
      }
    }
    return cells.reduce((s, c) => s + c, 0) / cells.length;
  };
  const neighbors = (id: string): string[] => {
    const [x, y] = pos(id);
    const out: string[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) out.push(`v${nx}_${ny}`);
      }
    }
    return out;
  };
  /**
   * Field D* の要: 隣接する2頂点 u,v を結ぶ辺上の任意の点 s∈[0,1] を経由できる。
   * コスト = s*g(u)+(1-s)*g(v) + 頂点nから点sまでの距離×通過コスト を s で最小化する。
   */
  const interpolated = (
    n: string,
    u: string,
    v: string,
    g: Map<string, number>,
  ): { cost: number; s: number } => {
    const [nx, ny] = pos(n);
    const [ux, uy] = pos(u);
    const [vx, vy] = pos(v);
    const c = vertexCost(n);
    const evalAt = (s: number): number => {
      const px = s * ux + (1 - s) * vx;
      const py = s * uy + (1 - s) * vy;
      return s * g.get(u)! + (1 - s) * g.get(v)! + Math.hypot(px - nx, py - ny) * c;
    };
    // 凸関数なので黄金分割探索で最小化
    let lo = 0;
    let hi = 1;
    const gr = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 40; i++) {
      const m1 = hi - gr * (hi - lo);
      const m2 = lo + gr * (hi - lo);
      if (evalAt(m1) < evalAt(m2)) hi = m2;
      else lo = m1;
    }
    const s = (lo + hi) / 2;
    return { cost: evalAt(s), s };
  };
  // ゴールから逆向きに g を伝播させる価値反復(D* Lite の枠組み)
  const computeG = (): Map<string, number> => {
    const g = new Map<string, number>(ids.map((id) => [id, id === goal ? 0 : Infinity]));
    for (let sweep = 0; sweep < 60; sweep++) {
      let changed = false;
      for (const id of ids) {
        if (id === goal) continue;
        const nbs = neighbors(id).filter((nb) => Number.isFinite(g.get(nb)!));
        let best = Infinity;
        for (const u of nbs) {
          // 単一頂点経由(s=1 相当)も候補
          const [x, y] = pos(id);
          const [ux, uy] = pos(u);
          best = Math.min(best, g.get(u)! + Math.hypot(ux - x, uy - y) * vertexCost(id));
          for (const v of nbs) {
            if (v <= u) continue;
            const [vx, vy] = pos(v);
            if (Math.abs(ux - vx) + Math.abs(uy - vy) !== 1) continue; // 辺で結ばれた組だけ
            best = Math.min(best, interpolated(id, u, v, g).cost);
          }
        }
        if (best < g.get(id)! - 1e-9) {
          g.set(id, best);
          changed = true;
        }
      }
      if (!changed) break;
    }
    return g;
  };
  const distOf = (g: Map<string, number>): Record<string, number | null> =>
    Object.fromEntries(ids.map((id) => [id, Number(g.get(id)!.toFixed(2))]));

  const b = new B(FIELD_DSTAR_DS);
  b.add(
    `初期状態: ${cols}×${rows} の格子頂点、S=${start} から G=${goal} へ。中央セルは通過コスト4の悪路。Field D* はゴールから逆向きに g(ゴールまでのコスト)を伝播させ、辺上の任意の点を通る補間コストで滑らかな経路を作る`,
    { ns: ns([start, goal], "visited") },
  );
  let g = computeG();
  // 補間の効き目を1例だけ具体的に見せる: S の最適な経由辺
  const sNbs = neighbors(start).filter((nb) => Number.isFinite(g.get(nb)!));
  let bestPair: [string, string] | null = null;
  let bestInterp = Infinity;
  let bestS = 0;
  for (const u of sNbs) {
    for (const v of sNbs) {
      if (v <= u) continue;
      const [ux, uy] = pos(u);
      const [vx, vy] = pos(v);
      if (Math.abs(ux - vx) + Math.abs(uy - vy) !== 1) continue;
      const r = interpolated(start, u, v, g);
      if (r.cost < bestInterp) {
        bestInterp = r.cost;
        bestPair = [u, v];
        bestS = r.s;
      }
    }
  }
  b.add(
    `g の伝播が収束。S の g=${f2(g.get(start)!)}。S からは辺 ${bestPair![0]}-${bestPair![1]} 上の s=${f2(bestS)} の点(頂点そのものではない中間の点)を経由するのが最適で、補間コスト ${f2(bestInterp)}。8方向移動に縛られないのが Field D* の肝`,
    {
      ns: ns([start], "visited", ns([goal], "settled")),
      es: es([[bestPair![0], bestPair![1]]], "checking"),
      dist: distOf(g),
    },
  );
  // 経路抽出: g の勾配を下る
  const extractPath = (gg: Map<string, number>): string[] => {
    const path: string[] = [start];
    let cur: string = start;
    for (let guard = 0; guard < 20 && cur !== goal; guard++) {
      const next = neighbors(cur).reduce((m, nb) => (gg.get(nb)! < gg.get(m)! ? nb : m), neighbors(cur)[0]);
      path.push(next);
      cur = next;
    }
    return path;
  };
  const path1 = extractPath(g);
  const pathEdges = (path: string[]): [string, string][] => {
    const out: [string, string][] = [];
    for (let i = 0; i + 1 < path.length; i++) {
      const a = path[i];
      const c = path[i + 1];
      const exists = FIELD_DSTAR_DS.edges.some(
        (e) => (e.from === a && e.to === c) || (e.from === c && e.to === a),
      );
      if (exists) {
        const e = FIELD_DSTAR_DS.edges.find(
          (x) => (x.from === a && x.to === c) || (x.from === c && x.to === a),
        )!;
        out.push([e.from, e.to]);
      }
    }
    return out;
  };
  b.add(
    `経路は g の小さい方へたどって ${path1.join(" → ")}、総コスト ${f2(g.get(start)!)}。実際の走行では辺上の補間点を結ぶ折れ線になるので、格子のジグザグにならない`,
    { ns: ns(path1, "settled"), es: es(pathEdges(path1), "tree"), dist: distOf(g) },
  );
  // コスト変化と再計画
  const before = g.get(start)!;
  cost[changedCell.row][changedCell.col] = changedCell.cost;
  g = computeG();
  const path2 = extractPath(g);
  b.add(
    `センサーがセル(列${changedCell.col},行${changedCell.row})のコスト上昇 1→${changedCell.cost} を検知。影響範囲だけ g を再計算すると S の g は ${f2(before)} → ${f2(g.get(start)!)} に変わり、経路は ${path2.join(" → ")} へ組み替わる(全体の再探索はしない)`,
    { ns: ns(path2, "settled"), es: es(pathEdges(path2), "tree"), dist: distOf(g) },
  );
  b.add(
    `結論: 再計画後の総コスト ${f2(g.get(start)!)}、経路 ${path2.join(" → ")}。補間コストで連続的な経路を出しつつ、変化時は局所更新で済むのが Field D* の設計`,
    { ns: ns(ids, "settled"), es: es(pathEdges(path2), "tree"), dist: distOf(g) },
  );
  return b.frames;
}

// ===========================================================================
// 11. Fitch アルゴリズム(最節約スコア)
// ===========================================================================

export const G2_FITCH = {
  /** 葉の状態(2サイト)。木は ((A,B)X,(C,D)Y)R。 */
  leaves: { A: "AA", B: "AT", C: "TA", D: "TT" } as Record<string, string>,
} as const;

const FITCH_DS = makeDs(
  [
    ["R", "根R", 0.5, 0.08],
    ["X", "X", 0.25, 0.42], ["Y", "Y", 0.75, 0.42],
    ["A", "A:AA", 0.08, 0.85], ["B", "B:AT", 0.38, 0.85],
    ["C", "C:TA", 0.62, 0.85], ["D", "D:TT", 0.92, 0.85],
  ],
  [["R", "X"], ["R", "Y"], ["X", "A"], ["X", "B"], ["Y", "C"], ["Y", "D"]],
  true,
);

function fitchSteps(): GraphFrame[] {
  const { leaves } = G2_FITCH;
  const children: Record<string, string[]> = { R: ["X", "Y"], X: ["A", "B"], Y: ["C", "D"] };
  const sites = leaves.A.length;
  const b = new B(FITCH_DS);
  b.add(
    `初期状態: 木 ((A,B)X,(C,D)Y)R、葉の状態は A=AA, B=AT, C=TA, D=TT(${sites}サイト)。葉から根へ「子の状態集合の共通部分、無ければ和集合+コスト1」を伝播させる`,
    { ns: ns(["A", "B", "C", "D"], "visited") },
  );
  let totalScore = 0;
  const assigned: Record<string, string>[] = [];
  for (let site = 0; site < sites; site++) {
    const sets = new Map<string, Set<string>>();
    for (const leaf of ["A", "B", "C", "D"]) sets.set(leaf, new Set([leaves[leaf][site]]));
    let siteScore = 0;
    for (const node of ["X", "Y", "R"]) {
      const [l, r] = children[node];
      const inter = [...sets.get(l)!].filter((s) => sets.get(r)!.has(s));
      if (inter.length > 0) {
        sets.set(node, new Set(inter));
        b.add(
          `サイト${site + 1}: ${node} の子 ${l}={${[...sets.get(l)!].join(",")}} と ${r}={${[...sets.get(r)!].join(",")}} の共通部分 {${inter.join(",")}} があるので ${node}={${inter.join(",")}}、コスト加算なし(累計${totalScore + siteScore})`,
          {
            ns: ns([node], "visited", ns(["A", "B", "C", "D"], "settled")),
            es: es([[node, l], [node, r]], "checking"),
            dist: { [node]: totalScore + siteScore },
          },
        );
      } else {
        sets.set(node, new Set([...sets.get(l)!, ...sets.get(r)!]));
        siteScore++;
        b.add(
          `サイト${site + 1}: ${node} の子 ${l}={${[...sets.get(l)!].join(",")}} と ${r}={${[...sets.get(r)!].join(",")}} に共通部分が無いので ${node}={${[...sets.get(node)!].join(",")}}(和集合)、どちらかの枝で変化が1回避けられないのでスコア+1(累計${totalScore + siteScore})`,
          {
            ns: ns([node], "visited", ns(["A", "B", "C", "D"], "settled")),
            es: es([[node, l], [node, r]], "relaxed"),
            dist: { [node]: totalScore + siteScore },
          },
        );
      }
    }
    totalScore += siteScore;
    // トップダウンで具体的な祖先状態を選ぶ(親と一致するものを優先)
    const choice: Record<string, string> = {};
    const pick = (node: string, parentState: string | null): void => {
      const set = sets.get(node)!;
      choice[node] = parentState !== null && set.has(parentState) ? parentState : [...set].sort()[0];
      for (const c of children[node] ?? []) pick(c, choice[node]);
    };
    pick("R", null);
    assigned.push(choice);
    b.add(
      `サイト${site + 1} の節約スコアは ${siteScore}。根から下向きに具体化すると R=${choice.R}, X=${choice.X}, Y=${choice.Y}(親と同じ状態を選べる枝では変化なし)`,
      { ns: ns(["R", "X", "Y"], "settled"), dist: { R: totalScore } },
    );
  }
  b.add(
    `結論: 最節約スコアは合計 ${totalScore}(${sites}サイト)。祖先状態の復元例は R=${assigned.map((c) => c.R).join("")}, X=${assigned.map((c) => c.X).join("")}, Y=${assigned.map((c) => c.Y).join("")}。1回のボトムアップ走査で最小変化回数が厳密に求まるのが Fitch の定理`,
    {
      ns: ns(["R", "X", "Y", "A", "B", "C", "D"], "settled"),
      es: es([["R", "X"], ["R", "Y"], ["X", "A"], ["X", "B"], ["Y", "C"], ["Y", "D"]], "tree"),
      dist: { R: totalScore },
    },
  );
  return b.frames;
}

// ===========================================================================
// 12. Flyweight パターン
// ===========================================================================

export const G2_FLYWEIGHT = {
  text: "ABRACADABRA",
  /** 内在的状態(書体データ等)1個のバイト数、外在的状態(座標)1個のバイト数。 */
  intrinsicBytes: 64,
  extrinsicBytes: 8,
} as const;

const FLYWEIGHT_DS = makeDs(
  [
    ["CL", "クライアント", 0.1, 0.5],
    ["FA", "Flyweight\nFactory", 0.38, 0.5],
    ...[...new Set(G2_FLYWEIGHT.text)].sort().map(
      (ch, i, arr) => [`G${ch}`, `字形'${ch}'`, 0.75, 0.12 + (i / Math.max(1, arr.length - 1)) * 0.76] as const,
    ),
  ],
  [
    ["CL", "FA"],
    ...[...new Set(G2_FLYWEIGHT.text)].sort().map((ch) => ["FA", `G${ch}`] as const),
  ],
  true,
);

function flyweightSteps(): GraphFrame[] {
  const { text, intrinsicBytes, extrinsicBytes } = G2_FLYWEIGHT;
  const b = new B(FLYWEIGHT_DS);
  const cache = new Map<string, number>(); // 文字 -> 生成順
  let hits = 0;
  b.add(
    `初期状態: 文字列 "${text}"(${text.length}文字)を描画する。書体データ(内在的状態、${intrinsicBytes}B)は文字種ごとに共有し、座標(外在的状態、${extrinsicBytes}B)だけを個別に持つ`,
    { ns: ns(["CL", "FA"], "visited") },
  );
  [...text].forEach((ch, i) => {
    const hit = cache.has(ch);
    if (hit) hits++;
    else cache.set(ch, cache.size + 1);
    b.add(
      `${i + 1}文字目 '${ch}'(座標 x=${i * 10}px を引数で渡す): Factory のキャッシュに${hit ? `既にあるので共有インスタンスを再利用(ヒット${hits}回目)` : `無いので新規生成して登録(キャッシュ${cache.size}種)`}`,
      {
        ns: ns([`G${ch}`], hit ? "visited" : "settled", ns([...cache.keys()].map((c) => `G${c}`), "settled")),
        es: es([["FA", `G${ch}`]], hit ? "checking" : "tree"),
        dist: { FA: cache.size },
      },
    );
  });
  const naive = text.length * (intrinsicBytes + extrinsicBytes);
  const shared = cache.size * intrinsicBytes + text.length * extrinsicBytes;
  b.add(
    `結論: ${text.length}文字に対して字形オブジェクトは${cache.size}個だけ(再利用${hits}回)。メモリは素朴な実装 ${naive}B に対し共有方式 ${shared}B で、${Math.round((1 - shared / naive) * 100)}%削減。文字数が増えるほど差が開く`,
    {
      ns: ns(["CL", "FA", ...[...cache.keys()].map((c) => `G${c}`)], "settled"),
      dist: { FA: cache.size },
    },
  );
  return b.frames;
}

// ===========================================================================
// 13. フォーク・ジョインモデル(配列和の並列化)
// ===========================================================================

export const G2_FORK_JOIN = {
  array: [3, 1, 4, 1, 5, 9, 2, 6],
  /** このサイズ以下は逐次計算(基底ケース)。 */
  threshold: 2,
  processors: 2,
} as const;

const FORK_JOIN_DS = makeDs(
  [
    ["R", "sum[0..8)", 0.5, 0.08],
    ["L", "sum[0..4)", 0.25, 0.4], ["RR", "sum[4..8)", 0.75, 0.4],
    ["L1", "sum[0..2)", 0.1, 0.78], ["L2", "sum[2..4)", 0.38, 0.78],
    ["R1", "sum[4..6)", 0.62, 0.78], ["R2", "sum[6..8)", 0.9, 0.78],
  ],
  [["R", "L"], ["R", "RR"], ["L", "L1"], ["L", "L2"], ["RR", "R1"], ["RR", "R2"]],
  true,
);

function forkJoinSteps(): GraphFrame[] {
  const { array, threshold, processors } = G2_FORK_JOIN;
  const b = new B(FORK_JOIN_DS);
  // タスク木を実際に構築する(区間 -> ノードid)
  const nodeId = (lo: number, hi: number): string =>
    lo === 0 && hi === 8 ? "R" : lo === 0 && hi === 4 ? "L" : lo === 4 && hi === 8 ? "RR"
    : lo === 0 ? "L1" : lo === 2 ? "L2" : lo === 4 ? "R1" : "R2";
  type Task = { lo: number; hi: number; children: Task[]; sum: number };
  const build = (lo: number, hi: number): Task => {
    if (hi - lo <= threshold) {
      return { lo, hi, children: [], sum: array.slice(lo, hi).reduce((s, v) => s + v, 0) };
    }
    const mid = (lo + hi) / 2;
    const children = [build(lo, mid), build(mid, hi)];
    return { lo, hi, children, sum: children.reduce((s, c) => s + c.sum, 0) };
  };
  const root = build(0, array.length);
  const leaves: Task[] = [];
  const collect = (t: Task): void => {
    if (t.children.length === 0) leaves.push(t);
    else t.children.forEach(collect);
  };
  collect(root);
  // 仕事量 T1: 葉の逐次コスト(要素数)+ 各ジョインのコスト1。スパン T∞: 根から葉の最長路
  const work = (t: Task): number =>
    t.children.length === 0 ? t.hi - t.lo : 1 + t.children.reduce((s, c) => s + work(c), 0);
  const span = (t: Task): number =>
    t.children.length === 0 ? t.hi - t.lo : 1 + Math.max(...t.children.map(span));
  const t1 = work(root);
  const tInf = span(root);

  b.add(
    `初期状態: 配列 [${array.join(", ")}] の和を求める。区間サイズが${threshold}以下なら逐次計算、それより大きければ fork して2つの部分タスクに分ける`,
    { ns: ns(["R"], "visited") },
  );
  const forked: string[] = ["R"];
  const forkEdges: [string, string][] = [];
  const forkWalk = (t: Task): void => {
    if (t.children.length === 0) return;
    for (const c of t.children) {
      forked.push(nodeId(c.lo, c.hi));
      forkEdges.push([nodeId(t.lo, t.hi), nodeId(c.lo, c.hi)]);
    }
    b.add(
      `fork: sum[${t.lo}..${t.hi}) を sum[${t.children[0].lo}..${t.children[0].hi}) と sum[${t.children[1].lo}..${t.children[1].hi}) に分割。2つは独立なので別プロセッサで並行実行できる`,
      { ns: ns(forked, "visited"), es: es(forkEdges, "checking") },
    );
    t.children.forEach(forkWalk);
  };
  forkWalk(root);
  const dist: Record<string, number | null> = {};
  const doneLeaves: string[] = [];
  // p=2 プロセッサで葉を2つずつ並行実行する想定
  for (let i = 0; i < leaves.length; i += processors) {
    const batch = leaves.slice(i, i + processors);
    for (const leaf of batch) {
      doneLeaves.push(nodeId(leaf.lo, leaf.hi));
      dist[nodeId(leaf.lo, leaf.hi)] = leaf.sum;
    }
    b.add(
      `基底ケースを${processors}プロセッサで並行実行: ${batch.map((l) => `sum[${l.lo}..${l.hi})=${array.slice(l.lo, l.hi).join("+")}=${l.sum}`).join("、")}`,
      { ns: ns(doneLeaves, "settled", ns(forked, "visited")), dist: { ...dist } },
    );
  }
  const joinWalk = (t: Task): void => {
    if (t.children.length === 0) return;
    t.children.forEach(joinWalk);
    dist[nodeId(t.lo, t.hi)] = t.sum;
    b.add(
      `join: sum[${t.lo}..${t.hi}) = ${t.children.map((c) => c.sum).join(" + ")} = ${t.sum}。子タスクの完了を待ち合わせて結果を統合する`,
      {
        ns: ns([nodeId(t.lo, t.hi)], "settled", ns(doneLeaves, "settled")),
        es: es(t.children.map((c) => [nodeId(t.lo, t.hi), nodeId(c.lo, c.hi)] as const), "tree"),
        dist: { ...dist },
      },
    );
  };
  joinWalk(root);
  b.add(
    `結論: 合計 ${root.sum}。総仕事量 T1=${t1}、クリティカルパス T∞=${tInf} なので、プロセッサをいくら増やしても ${tInf} 未満にはならず、${processors}台では理論下限 max(T1/${processors}, T∞)=${Math.max(t1 / processors, tInf)} 程度が目安(ワークスティーリングでこの下限近くまで寄せられる)`,
    { ns: ns(["R", "L", "RR", "L1", "L2", "R1", "R2"], "settled"), dist: { ...dist } },
  );
  return b.frames;
}

// ===========================================================================
// 14. フリンジサーチ
// ===========================================================================

export const G2_FRINGE = {
  start: "S",
  goal: "G",
  heuristic: { S: 6, A: 5, B: 4, C: 3, D: 2, E: 4, G: 0 } as Record<string, number>,
} as const;

const FRINGE_EDGES: EdgeSpec[] = [
  ["S", "A", 2], ["S", "B", 3], ["A", "C", 2], ["A", "E", 5],
  ["B", "C", 1], ["B", "D", 4], ["C", "D", 2], ["C", "G", 6],
  ["D", "G", 2], ["E", "G", 3],
];
const FRINGE_DS = makeDs(
  [
    ["S", "S", 0.08, 0.5], ["A", "A", 0.32, 0.18], ["B", "B", 0.32, 0.82],
    ["C", "C", 0.56, 0.5], ["E", "E", 0.56, 0.1], ["D", "D", 0.78, 0.78],
    ["G", "G", 0.94, 0.5],
  ],
  FRINGE_EDGES,
  true,
);

function fringeSteps(): GraphFrame[] {
  const { start, goal, heuristic: h } = G2_FRINGE;
  const adj = directedAdj(FRINGE_DS);
  const b = new B(FRINGE_DS);
  type Entry = { node: string; g: number; parent: string | null };
  const fringe: Entry[] = [{ node: start, g: 0, parent: null }];
  const bestG = new Map<string, number>([[start, 0]]);
  const parentOf = new Map<string, string | null>([[start, null]]);
  let flimit = h[start];
  const dist = (): Record<string, number | null> =>
    Object.fromEntries(FRINGE_DS.nodes.map((n) => [n.id, bestG.get(n.id) ?? null]));
  const fringeText = (): string =>
    fringe.map((e) => `${e.node}(f=${e.g + h[e.node]})`).join(" → ") || "(空)";
  b.add(
    `初期状態: 優先度付きキューの代わりに単純なリスト fringe=[${fringeText()}] を使う。しきい値 flimit=h(S)=${flimit}。数値は各頂点の既知の g`,
    { ns: ns([start], "visited"), dist: dist() },
  );
  let found: Entry | null = null;
  let guard = 0;
  while (!found && fringe.length > 0 && guard++ < 20) {
    let fmin = Infinity;
    let i = 0;
    while (i < fringe.length) {
      const entry = fringe[i];
      const f = entry.g + h[entry.node];
      if (f > flimit) {
        fmin = Math.min(fmin, f);
        b.add(
          `走査: ${entry.node} は f=g+h=${entry.g}+${h[entry.node]}=${f} > flimit=${flimit} なので今回はスキップ(リストに残す)。次のしきい値候補 fmin=${fmin}`,
          {
            ns: ns(fringe.map((e) => e.node), "visited"),
            dist: dist(),
          },
        );
        i++;
        continue;
      }
      if (entry.node === goal) {
        found = entry;
        break;
      }
      // 展開: 子を直後に挿入し、自分を除く
      fringe.splice(i, 1);
      const children: Entry[] = [];
      for (const e of adj.get(entry.node)!) {
        const ng = entry.g + e.w;
        if (ng < (bestG.get(e.to) ?? Infinity)) {
          bestG.set(e.to, ng);
          parentOf.set(e.to, entry.node);
          children.push({ node: e.to, g: ng, parent: entry.node });
        }
      }
      fringe.splice(i, 0, ...children);
      b.add(
        `走査: ${entry.node} は f=${f} ≤ flimit=${flimit} なので展開。子 ${children.map((c) => `${c.node}(g=${c.g},f=${c.g + h[c.node]})`).join("・") || "なし"} を直後に挿入。fringe=[${fringeText()}]`,
        {
          ns: ns([entry.node], "settled", ns(fringe.map((e) => e.node), "visited")),
          es: es(children.map((c) => [entry.node, c.node] as const), "checking"),
          dist: dist(),
        },
      );
      // 挿入した子から走査を続ける(i はそのまま)
    }
    if (!found && fringe.length > 0) {
      if (!Number.isFinite(fmin)) break;
      b.add(
        `fringe を1周した。スキップした中の最小 f=${fmin} を新しい flimit として再走査する(ヒープ操作なしで A* と同じ順序に近づく)`,
        { ns: ns(fringe.map((e) => e.node), "visited"), dist: dist() },
      );
      flimit = fmin;
    }
  }
  const path: string[] = [];
  let cur: string | null = goal;
  while (cur !== null) {
    path.unshift(cur);
    cur = parentOf.get(cur) ?? null;
  }
  b.add(
    `結論: ゴール G に g=${found!.g} で到達。経路は ${path.join(" → ")}(コスト ${found!.g})。flimit を段階的に広げるだけで、優先度付きキューなしに最適経路が得られた`,
    {
      ns: ns(path, "settled"),
      es: es(path.slice(0, -1).map((node, i) => [node, path[i + 1]] as const), "tree"),
      dist: dist(),
    },
  );
  return b.frames;
}

// ===========================================================================
// 15. 頂点被覆の2近似(貪欲法)
// ===========================================================================

export const G2_VERTEX_COVER_EDGES: EdgeSpec[] = [
  ["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "F"], ["F", "A"],
];
const VERTEX_COVER_DS = makeDs(circle(["A", "B", "C", "D", "E", "F"]), G2_VERTEX_COVER_EDGES, false);

function vertexCoverSteps(): GraphFrame[] {
  const edges = G2_VERTEX_COVER_EDGES.map(([a, c]) => [a, c] as const);
  const b = new B(VERTEX_COVER_DS);
  const cover = new Set<string>();
  const matching: (readonly [string, string])[] = [];
  const coveredEdges = (): (readonly [string, string])[] =>
    edges.filter(([a, c]) => cover.has(a) || cover.has(c));
  b.add(
    `初期状態: 6頂点・${edges.length}辺のサイクル。未被覆の辺を1本選び両端点を被覆に加える、を繰り返すだけの貪欲法で、最適解の2倍以内が保証される`,
    {},
  );
  for (const [a, c] of edges) {
    if (cover.has(a) || cover.has(c)) continue;
    matching.push([a, c]);
    cover.add(a);
    cover.add(c);
    b.add(
      `未被覆の辺 ${a}-${c} を選び、両端点 ${a}・${c} を被覆へ追加(被覆サイズ ${cover.size})。この辺に接続する辺は全て被覆済みになる(被覆済み ${coveredEdges().length}/${edges.length}辺)`,
      {
        ns: ns(cover, "settled"),
        es: es(matching, "tree", es(coveredEdges(), "checking")),
        dist: Object.fromEntries([...cover].map((id) => [id, 1])),
      },
    );
  }
  b.add(
    `未被覆の辺が無くなった。選んだ辺 ${matching.map(([a, c]) => `${a}-${c}`).join("、")} は互いに頂点を共有しないマッチング(${matching.length}辺)なので、どんな被覆も各辺に1頂点以上必要で最適解は ${matching.length} 以上`,
    { ns: ns(cover, "settled"), es: es(matching, "tree") },
  );
  b.add(
    `結論: 被覆 {${[...cover].sort().join(",")}} サイズ ${cover.size}。最適解は ${matching.length}(例: {B,D,F})で、この例ではちょうど2倍=近似比の上限に一致する。マッチングの下限論法により、どんなグラフでも2倍以内が保証される`,
    { ns: ns(cover, "settled"), es: es(edges, "tree"), dist: { A: cover.size } },
  );
  return b.frames;
}

// ===========================================================================
// 16. ハザードポインタ
// ===========================================================================

export const G2_HAZARD = {
  threads: ["T0", "T1", "T2"],
  nodes: ["A", "B", "C", "D"],
} as const;

const HAZARD_DS = makeDs(
  [
    ["T0", "T0", 0.12, 0.18], ["T1", "T1", 0.5, 0.1], ["T2", "T2", 0.88, 0.18],
    ["A", "ノードA", 0.12, 0.72], ["B", "ノードB", 0.38, 0.85],
    ["C", "ノードC", 0.64, 0.85], ["D", "ノードD", 0.9, 0.72],
  ],
  [["T0", "A"], ["T1", "B"], ["T1", "D"], ["T2", "A"], ["T2", "B"], ["T2", "C"]],
  true,
);

function hazardSteps(): GraphFrame[] {
  const b = new B(HAZARD_DS);
  const hazard = new Map<string, string | null>([["T0", null], ["T1", null], ["T2", null]]);
  let retireList: string[] = [];
  const freed = new Set<string>();
  const states = (): Record<string, GraphNodeState> => {
    const out: Record<string, GraphNodeState> = {};
    for (const t of G2_HAZARD.threads) out[t] = hazard.get(t) ? "visited" : "idle";
    for (const n of G2_HAZARD.nodes) {
      out[n] = freed.has(n) ? "settled" : retireList.includes(n) ? "visited" : "idle";
    }
    return out;
  };
  const hazardEdges = (): [string, string][] =>
    [...hazard.entries()].filter(([, v]) => v !== null).map(([t, v]) => [t, v!] as [string, string]);
  b.add(
    `初期状態: スレッド3本と共有ノード A〜D。各スレッドはアクセス中のノードをハザードポインタとして公開し、削除側はそれと照合してから解放する`,
    { ns: states() },
  );
  const declare = (thread: string, node: string | null): void => {
    hazard.set(thread, node);
    b.add(
      node
        ? `${thread} がノード${node} へのアクセス前にハザードポインタを公開(${thread}→${node})。「勝手に解放するな」という宣言`
        : `${thread} がアクセスを終え、ハザードポインタをクリア`,
      { ns: states(), es: es(hazardEdges(), "checking") },
    );
  };
  const scan = (label: string): void => {
    const protectedSet = new Set([...hazard.values()].filter((v) => v !== null));
    const canFree = retireList.filter((n) => !protectedSet.has(n));
    const keep = retireList.filter((n) => protectedSet.has(n));
    for (const n of canFree) freed.add(n);
    retireList = keep;
    b.add(
      `${label}: 全スレッドのハザードポインタ {${[...protectedSet].join(",") || "なし"}} と照合。${canFree.length > 0 ? `${canFree.join("・")} は誰も指していないので解放` : "解放できるノードなし"}${keep.length > 0 ? `、${keep.join("・")} は指されているので先送り` : ""}(退避リスト残り${retireList.length}個)`,
      { ns: states(), es: es(hazardEdges(), "checking") },
    );
  };
  declare("T0", "A");
  declare("T1", "B");
  retireList = ["A", "B", "C"];
  b.add(
    `T2 が A・B・C をデータ構造から外し、退避リスト [A, B, C] へ。即解放すると T0・T1 が解放済みメモリを読む危険がある`,
    { ns: states(), es: es([["T2", "A"], ["T2", "B"], ["T2", "C"]], "checking") },
  );
  scan("回収スキャン1回目");
  declare("T0", null);
  declare("T1", "D");
  scan("回収スキャン2回目");
  b.add(
    `結論: 解放済みは ${[...freed].sort().join("・")} の${freed.size}個、D は T1 が使用中なので対象外。解放判定はスレッド数ぶんの照合 O(スレッド数)で、ロックなしに use-after-free を防げる`,
    { ns: states(), es: es(hazardEdges(), "tree") },
  );
  return b.frames;
}

// ===========================================================================
// 17. 階層的クラスタリング(凝集型・群平均法)
// ===========================================================================

export const G2_HIERARCHICAL = {
  points: {
    P1: [0, 0], P2: [0, 1], P3: [3, 3], P4: [3, 4], P5: [8, 0], P6: [9, 1],
  } as Record<string, [number, number]>,
} as const;

const HIERARCHICAL_DS = makeDs(
  [
    ["P1", "P1(0,0)", 0.06, 0.88], ["P2", "P2(0,1)", 0.16, 0.88],
    ["P3", "P3(3,3)", 0.38, 0.88], ["P4", "P4(3,4)", 0.5, 0.88],
    ["P5", "P5(8,0)", 0.78, 0.88], ["P6", "P6(9,1)", 0.94, 0.88],
    ["M1", "M1", 0.11, 0.6], ["M2", "M2", 0.44, 0.6], ["M3", "M3", 0.86, 0.6],
    ["M4", "M4", 0.28, 0.32], ["M5", "M5", 0.55, 0.08],
  ],
  [
    ["P1", "M1"], ["P2", "M1"], ["P3", "M2"], ["P4", "M2"], ["P5", "M3"], ["P6", "M3"],
    ["M1", "M4"], ["M2", "M4"], ["M4", "M5"], ["M3", "M5"],
  ],
  true,
);

function hierarchicalSteps(): GraphFrame[] {
  const { points } = G2_HIERARCHICAL;
  const ids = Object.keys(points);
  const distPt = (a: string, c: string): number =>
    Math.hypot(points[a][0] - points[c][0], points[a][1] - points[c][1]);
  // 群平均法: クラスタ間距離 = 全ペア距離の平均
  const clusterDist = (a: string[], c: string[]): number =>
    a.reduce((s, x) => s + c.reduce((t, y) => t + distPt(x, y), 0), 0) / (a.length * c.length);
  type Cluster = { members: string[]; node: string };
  let clusters: Cluster[] = ids.map((id) => ({ members: [id], node: id }));
  const b = new B(HIERARCHICAL_DS);
  const mergeHeight = new Map<string, number>();
  const usedEdges: [string, string][] = [];
  b.add(
    `初期状態: 6点をそれぞれ1つのクラスタとする。群平均法(クラスタ間距離=全ペアの平均距離)で最も近い2つを繰り返し併合し、デンドログラムを作る`,
    { ns: ns(ids, "visited") },
  );
  let mergeCount = 0;
  while (clusters.length > 1) {
    let bestI = 0;
    let bestJ = 1;
    let bestD = Infinity;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const d = clusterDist(clusters[i].members, clusters[j].members);
        if (d < bestD) {
          bestD = d;
          bestI = i;
          bestJ = j;
        }
      }
    }
    mergeCount++;
    const node = `M${mergeCount}`;
    const a = clusters[bestI];
    const c = clusters[bestJ];
    mergeHeight.set(node, bestD);
    usedEdges.push([a.node, node], [c.node, node]);
    const merged: Cluster = { members: [...a.members, ...c.members], node };
    clusters = clusters.filter((_, i) => i !== bestI && i !== bestJ);
    clusters.push(merged);
    b.add(
      `併合${mergeCount}: 最も近い {${a.members.join(",")}} と {${c.members.join(",")}} を距離 ${f2(bestD)} で併合 → ${node}={${merged.members.join(",")}}。残りクラスタは${clusters.length}個`,
      {
        ns: ns([node], "settled", ns(merged.members, "visited")),
        es: es(usedEdges, "tree"),
        dist: Object.fromEntries([...mergeHeight.entries()].map(([k, v]) => [k, Number(v.toFixed(2))])),
      },
    );
  }
  const heights = [...mergeHeight.entries()].map(([k, v]) => `${k}=${f2(v)}`).join("、");
  b.add(
    `結論: 併合高さは ${heights}。高さ2.0で切れば {P1,P2}・{P3,P4}・{P5,P6} の3クラスタ、高さ5で切れば {P1,P2,P3,P4}・{P5,P6} の2クラスタ。k を事前に決めず、粒度を後から選べるのが階層的クラスタリング`,
    {
      ns: ns(HIERARCHICAL_DS.nodes.map((n) => n.id), "settled"),
      es: es(usedEdges, "tree"),
      dist: Object.fromEntries([...mergeHeight.entries()].map(([k, v]) => [k, Number(v.toFixed(2))])),
    },
  );
  return b.frames;
}

// ===========================================================================
// 18. HPA*(階層的経路探索)
// ===========================================================================

export const G2_HPA = {
  start: "S",
  goal: "G",
  /**
   * 抽象グラフの辺。intra=クラスタ内(局所A*で事前計算したコスト)、
   * inter=クラスタ間の出入り口同士(コスト1)。
   */
  abstractEdges: [
    ["S", "E1", 3, "intra"], ["S", "E2", 6, "intra"],
    ["E1", "E3", 1, "inter"], ["E2", "E4", 1, "inter"],
    ["E3", "E5", 4, "intra"], ["E3", "E6", 7, "intra"],
    ["E4", "E5", 8, "intra"], ["E4", "E6", 3, "intra"],
    ["E5", "G", 2, "intra"], ["E6", "G", 5, "intra"],
  ] as [string, string, number, string][],
  heuristic: { S: 8, E1: 6, E2: 7, E3: 5, E4: 6, E5: 2, E6: 4, G: 0 } as Record<string, number>,
} as const;

const HPA_DS = makeDs(
  [
    ["S", "S", 0.06, 0.5],
    ["E1", "E1", 0.3, 0.2], ["E2", "E2", 0.3, 0.8],
    ["E3", "E3", 0.52, 0.2], ["E4", "E4", 0.52, 0.8],
    ["E5", "E5", 0.76, 0.2], ["E6", "E6", 0.76, 0.8],
    ["G", "G", 0.95, 0.5],
  ],
  G2_HPA.abstractEdges.map(([a, c, w]) => [a, c, w] as const),
  false,
);

function hpaSteps(): GraphFrame[] {
  const { start, goal, abstractEdges, heuristic: h } = G2_HPA;
  const adj = undirectedAdj(HPA_DS);
  const b = new B(HPA_DS);
  const intra = abstractEdges.filter((e) => e[3] === "intra");
  const inter = abstractEdges.filter((e) => e[3] === "inter");
  b.add(
    `初期状態: マップを3クラスタに分割し、境界の出入り口 E1〜E6 を代表点とする。クラスタ内辺${intra.length}本のコストは局所A*で事前計算済み、クラスタ間辺${inter.length}本はコスト1で接続`,
    {
      ns: ns([start, goal], "visited"),
      labels: Object.fromEntries(abstractEdges.map(([a, c, w, kind]) => [`${a}>${c}`, `${kind === "intra" ? "内" : "間"}:${w}`])),
    },
  );
  // 抽象グラフ上で A*
  const gScore = new Map<string, number>([[start, 0]]);
  const parent = new Map<string, string | null>([[start, null]]);
  const open = new Set<string>([start]);
  const closed = new Set<string>();
  const dist = (): Record<string, number | null> =>
    Object.fromEntries(HPA_DS.nodes.map((n) => [n.id, gScore.get(n.id) ?? null]));
  while (open.size > 0) {
    const cur = [...open].reduce((m, id) =>
      gScore.get(id)! + h[id] < gScore.get(m)! + h[m] ? id : m,
    );
    open.delete(cur);
    closed.add(cur);
    if (cur === goal) {
      b.add(`抽象A*: G を取り出した(g=${gScore.get(cur)}、f=${gScore.get(cur)! + h[cur]})。抽象経路が確定`, {
        ns: ns(closed, "settled", ns(open, "visited")),
        dist: dist(),
      });
      break;
    }
    const relaxed: string[] = [];
    for (const e of adj.get(cur)!) {
      const ng = gScore.get(cur)! + e.w;
      if (ng < (gScore.get(e.to) ?? Infinity)) {
        gScore.set(e.to, ng);
        parent.set(e.to, cur);
        open.add(e.to);
        relaxed.push(`${e.to}(g=${ng},f=${ng + h[e.to]})`);
      }
    }
    b.add(
      `抽象A*: ${cur}(g=${gScore.get(cur)}、f=${gScore.get(cur)! + h[cur]})を展開し、${relaxed.join("・") || "更新なし"} を候補へ。探索対象は出入り口だけなので、グリッド全体を舐めるより桁違いに少ない`,
      {
        ns: ns(closed, "settled", ns(open, "visited")),
        es: es(adj.get(cur)!.map((e) => {
          const edge = HPA_DS.edges.find(
            (x) => (x.from === cur && x.to === e.to) || (x.from === e.to && x.to === cur),
          )!;
          return [edge.from, edge.to] as const;
        }), "checking"),
        dist: dist(),
      },
    );
  }
  const path: string[] = [];
  let cur: string | null = goal;
  while (cur !== null) {
    path.unshift(cur);
    cur = parent.get(cur) ?? null;
  }
  const pathEdges: [string, string][] = path.slice(0, -1).map((node, i) => {
    const edge = HPA_DS.edges.find(
      (x) => (x.from === node && x.to === path[i + 1]) || (x.from === path[i + 1] && x.to === node),
    )!;
    return [edge.from, edge.to];
  });
  b.add(
    `抽象経路 ${path.join(" → ")}、総コスト ${gScore.get(goal)}。次に各クラスタ内区間だけを詳細グリッドのA*で肉付けする(遅延詳細化)`,
    { ns: ns(path, "visited"), es: es(pathEdges, "checking"), dist: dist() },
  );
  b.add(
    `結論: 詳細化した実経路の総コストも ${gScore.get(goal)}(抽象コストと一致)。前処理はマップが変わらない限り1回だけで、探索は出入り口${6}個の抽象グラフ上で済むのが HPA* の速さの源泉。代償として抽象化による近似誤差があり得る`,
    { ns: ns(path, "settled"), es: es(pathEdges, "tree"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 19. HTN プランニング
// ===========================================================================

export const G2_HTN = {
  /** 世界状態。直接攻撃メソッドは敵戦力<=5 が条件で、今は満たさない。 */
  world: { enemyStrength: 8, ammo: 5, hasCover: true },
  methods: [
    { task: "AttackBase", name: "直接攻撃", condition: "enemyStrength<=5", subtasks: ["MoveDirect", "Assault"] },
    { task: "AttackBase", name: "側面攻撃", condition: "hasCover", subtasks: ["Scout", "FlankAttack"] },
    { task: "FlankAttack", name: "側面機動", condition: "ammo>=2", subtasks: ["MoveToFlank", "Suppress", "Assault"] },
  ],
} as const;

const HTN_DS = makeDs(
  [
    ["AB", "AttackBase\n(複合)", 0.5, 0.08],
    ["SC", "Scout\n(原始)", 0.2, 0.42], ["FA", "FlankAttack\n(複合)", 0.72, 0.42],
    ["MF", "MoveToFlank", 0.45, 0.85], ["SU", "Suppress", 0.7, 0.85], ["AS", "Assault", 0.93, 0.85],
    ["MD", "MoveDirect", 0.08, 0.85],
  ],
  [["AB", "SC"], ["AB", "FA"], ["AB", "MD"], ["FA", "MF"], ["FA", "SU"], ["FA", "AS"]],
  true,
);

function htnSteps(): GraphFrame[] {
  const world = { ...G2_HTN.world };
  const b = new B(HTN_DS);
  const conditionOk = (cond: string): boolean =>
    cond === "enemyStrength<=5" ? world.enemyStrength <= 5
    : cond === "hasCover" ? world.hasCover
    : cond === "ammo>=2" ? world.ammo >= 2
    : false;
  b.add(
    `初期状態: 最上位タスク AttackBase(複合タスク)を分解する。世界状態は 敵戦力=${world.enemyStrength}、弾薬=${world.ammo}、遮蔽物=${world.hasCover ? "あり" : "なし"}。ゴール状態から逆算するのではなく、作者が書いたメソッド(分解規則)を適用していく`,
    { ns: ns(["AB"], "visited"), dist: { AB: world.enemyStrength } },
  );
  // メソッド選択(条件評価を実際に計算する)
  let plan: string[] = [];
  for (const method of G2_HTN.methods.filter((m) => m.task === "AttackBase")) {
    const ok = conditionOk(method.condition);
    b.add(
      `メソッド「${method.name}」の適用条件 ${method.condition} を評価: ${ok ? "成立" : `不成立(敵戦力=${world.enemyStrength})`}。${ok ? `AttackBase を [${method.subtasks.join(", ")}] に分解する` : "このメソッドは使えないので次のメソッドを試す(バックトラック)"}`,
      {
        ns: ns(["AB"], "visited", ns(ok ? ["SC", "FA"] : ["MD"], ok ? "visited" : "idle")),
        es: es(ok ? [["AB", "SC"], ["AB", "FA"]] : [["AB", "MD"]], ok ? "checking" : "rejected"),
        dist: { AB: world.enemyStrength },
      },
    );
    if (ok) {
      plan = [...method.subtasks];
      break;
    }
  }
  // FlankAttack をさらに分解
  const flank = G2_HTN.methods.find((m) => m.task === "FlankAttack")!;
  const flankOk = conditionOk(flank.condition);
  plan = plan.flatMap((t) => (t === "FlankAttack" ? [...flank.subtasks] : [t]));
  b.add(
    `FlankAttack も複合タスクなので分解する。メソッド「${flank.name}」の条件 ${flank.condition}(弾薬=${world.ammo})は${flankOk ? "成立" : "不成立"}。計画は原始タスクだけの列 [${plan.join(", ")}] になった`,
    {
      ns: ns(["SC", "MF", "SU", "AS"], "visited", ns(["AB", "FA"], "settled")),
      es: es([["FA", "MF"], ["FA", "SU"], ["FA", "AS"]], "checking"),
    },
  );
  // 原始タスクを逐次実行し、世界状態を更新する
  const nodeOf: Record<string, string> = { Scout: "SC", MoveToFlank: "MF", Suppress: "SU", Assault: "AS" };
  const effects: Record<string, () => string> = {
    Scout: () => `敵位置を確認(敵戦力=${world.enemyStrength} と判明)。前提条件なし`,
    MoveToFlank: () => `遮蔽物伝いに側面へ移動。前提条件「遮蔽物あり」を満たす`,
    Suppress: () => {
      world.ammo -= 2;
      world.enemyStrength -= 3;
      return `制圧射撃で弾薬 ${world.ammo + 2}→${world.ammo}、敵戦力 ${world.enemyStrength + 3}→${world.enemyStrength} に低下`;
    },
    Assault: () => {
      const ok = world.enemyStrength <= 5;
      return `突撃。前提条件「敵戦力<=5」は敵戦力=${world.enemyStrength} で${ok ? "成立し、拠点を制圧" : "不成立"}`;
    },
  };
  const done: string[] = [];
  for (const task of plan) {
    const text = effects[task]();
    done.push(nodeOf[task]);
    b.add(`原始タスク ${task} を実行: ${text}。残りタスク ${plan.length - done.length} 個`, {
      ns: ns(done, "settled"),
      dist: { AB: world.enemyStrength, SU: world.ammo },
    });
  }
  b.add(
    `結論: 実行計画 [${plan.join(" → ")}] で拠点制圧(最終状態 敵戦力=${world.enemyStrength}、弾薬=${world.ammo})。探索空間をメソッドで絞るため、設計者の意図どおりの「それらしい」行動が高速に得られるのが HTN`,
    { ns: ns(["AB", "SC", "FA", "MF", "SU", "AS"], "settled"), dist: { AB: world.enemyStrength } },
  );
  return b.frames;
}

// ===========================================================================
// 20. IDA*(反復深化A*)
// ===========================================================================

export const G2_IDA = {
  start: "S",
  goal: "G",
  heuristic: { S: 6, A: 4, B: 4, C: 3, D: 2, E: 2, G: 0 } as Record<string, number>,
} as const;

const IDA_EDGES: EdgeSpec[] = [
  ["S", "A", 2], ["S", "B", 4], ["A", "C", 2], ["A", "D", 5],
  ["B", "C", 1], ["B", "E", 3], ["C", "E", 2], ["C", "G", 7],
  ["D", "G", 2], ["E", "G", 4],
];
const IDA_DS = makeDs(
  [
    ["S", "S", 0.08, 0.5], ["A", "A", 0.32, 0.18], ["B", "B", 0.32, 0.82],
    ["C", "C", 0.56, 0.5], ["D", "D", 0.78, 0.15], ["E", "E", 0.78, 0.82],
    ["G", "G", 0.95, 0.5],
  ],
  IDA_EDGES,
  true,
);

function idaSteps(): GraphFrame[] {
  const { start, goal, heuristic: h } = G2_IDA;
  const adj = directedAdj(IDA_DS);
  const b = new B(IDA_DS);
  let threshold = h[start];
  b.add(
    `初期状態: 優先度付きキューを持たず、f=g+h の上限しきい値だけを段階的に広げて DFS を繰り返す。最初のしきい値は h(S)=${threshold}。メモリは探索の深さぶんだけ`,
    { ns: ns([start], "visited"), dist: { [start]: 0 } },
  );
  let solution: { path: string[]; cost: number } | null = null;
  let expansions = 0;
  for (let round = 1; round <= 10 && !solution; round++) {
    let nextThreshold = Infinity;
    const dfs = (node: string, g: number, path: string[]): void => {
      if (solution) return;
      const f = g + h[node];
      if (f > threshold) {
        nextThreshold = Math.min(nextThreshold, f);
        b.add(
          `[しきい値${threshold}] ${node}: f=g+h=${g}+${h[node]}=${f} > ${threshold} なので打ち切り。次のしきい値候補は ${nextThreshold}`,
          { ns: ns(path, "visited", ns([node], "idle")), dist: { [node]: g } },
        );
        return;
      }
      if (node === goal) {
        solution = { path: [...path], cost: g };
        b.add(`[しきい値${threshold}] ゴール G に到達(g=${g}、f=${f})。経路 ${path.join(" → ")}`, {
          ns: ns(path, "settled"),
          dist: { [goal]: g },
        });
        return;
      }
      expansions++;
      b.add(
        `[しきい値${threshold}] ${node} を展開(f=${f} ≤ ${threshold}、経路 ${path.join(" → ")})。子は ${adj.get(node)!.map((e) => `${e.to}(g=${g + e.w})`).join("・")}`,
        { ns: ns(path, "visited"), dist: { [node]: g } },
      );
      for (const e of adj.get(node)!) {
        if (path.includes(e.to)) continue;
        dfs(e.to, g + e.w, [...path, e.to]);
        if (solution) return;
      }
    };
    dfs(start, 0, [start]);
    if (!solution) {
      b.add(
        `しきい値${threshold} の DFS が終了し、ゴール未達。打ち切られた中で最小の f=${nextThreshold} を新しいしきい値にして最初からやり直す(再展開の代償でメモリを節約する)`,
        { ns: ns([start], "visited") },
      );
      threshold = nextThreshold;
    }
  }
  const sol = solution!;
  b.add(
    `結論: 最適経路 ${sol.path.join(" → ")}、コスト ${sol.cost}。展開回数は合計${expansions}回(再展開込み)だが、保持したのは深さ${sol.path.length}の経路だけ。A* と同じ最適性を O(深さ) メモリで得るのが IDA*`,
    {
      ns: ns(sol.path, "settled"),
      es: es(sol.path.slice(0, -1).map((node, i) => [node, sol.path[i + 1]] as const), "tree"),
      dist: { [goal]: sol.cost },
    },
  );
  return b.frames;
}

// ===========================================================================
// 21. Interpreter パターン(式の解釈)
// ===========================================================================

export const G2_INTERPRETER = {
  expression: "x + 4 * 2",
  contexts: [3, 10],
} as const;

const INTERPRETER_DS = makeDs(
  [
    ["ADD", "Add(+)", 0.5, 0.1],
    ["VAR", "Var(x)", 0.22, 0.55], ["MUL", "Mul(×)", 0.78, 0.55],
    ["N4", "Num(4)", 0.62, 0.9], ["N2", "Num(2)", 0.92, 0.9],
  ],
  [["ADD", "VAR"], ["ADD", "MUL"], ["MUL", "N4"], ["MUL", "N2"]],
  true,
);

function interpreterSteps(): GraphFrame[] {
  const { expression, contexts } = G2_INTERPRETER;
  const b = new B(INTERPRETER_DS);
  // 実際にトークナイズ+再帰下降パースして構文木を作る
  const tokens = expression.match(/\d+|[a-z]+|[+*()]/g)!;
  type Ast = { kind: string; value?: number; name?: string; left?: Ast; right?: Ast; nodeId: string };
  let pos = 0;
  const parseFactor = (): Ast => {
    const tok = tokens[pos++];
    if (/^\d+$/.test(tok)) return { kind: "Num", value: Number(tok), nodeId: `N${tok}` };
    return { kind: "Var", name: tok, nodeId: "VAR" };
  };
  const parseTerm = (): Ast => {
    let left = parseFactor();
    while (tokens[pos] === "*") {
      pos++;
      const right = parseFactor();
      left = { kind: "Mul", left, right, nodeId: "MUL" };
    }
    return left;
  };
  const parseExpr = (): Ast => {
    let left = parseTerm();
    while (tokens[pos] === "+") {
      pos++;
      const right = parseTerm();
      left = { kind: "Add", left, right, nodeId: "ADD" };
    }
    return left;
  };
  b.add(
    `初期状態: ミニ言語の式 "${expression}" を解釈する。文法規則ごとにクラスを用意し(Add/Mul=非終端、Num/Var=終端)、構文木をたどって評価する`,
    {},
  );
  b.add(
    `字句解析: トークン列 [${tokens.join(", ")}](${tokens.length}個)。次に再帰下降パーサが優先順位(* が + より強い)に従って木を組み立てる`,
    { ns: ns(["ADD"], "visited") },
  );
  const ast = parseExpr();
  b.add(
    `構文木が完成: Add(Var(x), Mul(Num(4), Num(2)))。* が + の子になっているので、4*2 が先に計算される構造になっている`,
    {
      ns: ns(["ADD", "VAR", "MUL", "N4", "N2"], "visited"),
      es: es([["ADD", "VAR"], ["ADD", "MUL"], ["MUL", "N4"], ["MUL", "N2"]], "checking"),
    },
  );
  const evaluate = (node: Ast, x: number, dist: Record<string, number | null>): number => {
    let result: number;
    if (node.kind === "Num") result = node.value!;
    else if (node.kind === "Var") result = x;
    else {
      const l = evaluate(node.left!, x, dist);
      const r = evaluate(node.right!, x, dist);
      result = node.kind === "Add" ? l + r : l * r;
      dist[node.nodeId] = result;
      b.add(
        `${node.kind}.interpret(): 左=${l}、右=${r} なので ${l} ${node.kind === "Add" ? "+" : "×"} ${r} = ${result}。複合式は子の interpret() を再帰的に呼ぶだけ`,
        {
          ns: ns([node.nodeId], "settled", ns(["VAR", "N4", "N2"], "visited")),
          es: es([[node.nodeId, node.left!.nodeId], [node.nodeId, node.right!.nodeId]], "tree"),
          dist: { ...dist },
        },
      );
      return result;
    }
    dist[node.nodeId] = result;
    b.add(
      `${node.kind === "Num" ? `Num(${node.value})` : `Var(x)`}.interpret(): ${node.kind === "Var" ? `文脈から x=${x} を引いて` : "終端記号なのでそのまま"} ${result} を返す`,
      { ns: ns([node.nodeId], "settled"), dist: { ...dist } },
    );
    return result;
  };
  const results: number[] = [];
  for (const x of contexts) {
    const dist: Record<string, number | null> = {};
    const value = evaluate(ast, x, dist);
    results.push(value);
    b.add(
      `x=${x} の文脈で "${expression}" = ${value}。木は使い回し、文脈(変数の値)だけ替えて再評価できる`,
      { ns: ns(["ADD", "VAR", "MUL", "N4", "N2"], "settled"), dist },
    );
  }
  b.add(
    `結論: x=${contexts[0]} で ${results[0]}、x=${contexts[1]} で ${results[1]}。文法規則=クラス階層という対応により、新しい演算子はクラスを1つ足すだけで拡張できる(ただし文法が大きいとクラスが爆発するので、適用範囲は小さいDSL向き)`,
    { ns: ns(["ADD", "VAR", "MUL", "N4", "N2"], "settled"), dist: { ADD: results[results.length - 1] } },
  );
  return b.frames;
}

// ===========================================================================
// 22. ジャンプポイント探索(JPS)
// ===========================================================================

export const G2_JPS = {
  width: 7,
  height: 5,
  start: [0, 2] as [number, number],
  goal: [6, 2] as [number, number],
  obstacles: [[3, 0], [3, 1], [3, 2], [3, 3]] as [number, number][],
} as const;

function jpsDs(): GraphDataset {
  const { width, height, start, goal, obstacles } = G2_JPS;
  const blocked = new Set(obstacles.map(([x, y]) => `${x},${y}`));
  const nodes: NodeSpec[] = [];
  const edges: EdgeSpec[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const id = `c${x}_${y}`;
      const label = x === start[0] && y === start[1] ? "S"
        : x === goal[0] && y === goal[1] ? "G"
        : blocked.has(`${x},${y}`) ? "#" : "·";
      nodes.push([id, label, 0.07 + (x / (width - 1)) * 0.86, 0.1 + (y / (height - 1)) * 0.8]);
      if (x + 1 < width) edges.push([id, `c${x + 1}_${y}`]);
      if (y + 1 < height) edges.push([id, `c${x}_${y + 1}`]);
      if (x + 1 < width && y + 1 < height) edges.push([id, `c${x + 1}_${y + 1}`]);
      if (x > 0 && y + 1 < height) edges.push([id, `c${x - 1}_${y + 1}`]);
    }
  }
  return makeDs(nodes, edges, false);
}
const JPS_DS = jpsDs();

function jpsSteps(): GraphFrame[] {
  const { width, height, start, goal, obstacles } = G2_JPS;
  const blocked = new Set(obstacles.map(([x, y]) => `${x},${y}`));
  const passable = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < width && y < height && !blocked.has(`${x},${y}`);
  const idOf = (x: number, y: number): string => `c${x}_${y}`;
  const heuristic = (x: number, y: number): number => {
    const dx = Math.abs(x - goal[0]);
    const dy = Math.abs(y - goal[1]);
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  };
  /**
   * ジャンプ: 方向 (dx,dy) へ直進し、ゴール/強制近傍のある地点でだけ止まる。
   * 通過したセルは trace に記録する(可視化用)。
   */
  const jump = (
    x: number,
    y: number,
    dx: number,
    dy: number,
    trace: string[],
  ): [number, number] | null => {
    const nx = x + dx;
    const ny = y + dy;
    if (!passable(nx, ny)) return null;
    trace.push(idOf(nx, ny));
    if (nx === goal[0] && ny === goal[1]) return [nx, ny];
    if (dx !== 0 && dy !== 0) {
      // 斜め: 強制近傍、または直進成分の先にジャンプポイントがあれば止まる
      if (
        (passable(nx - dx, ny + dy) && !passable(nx - dx, ny)) ||
        (passable(nx + dx, ny - dy) && !passable(nx, ny - dy))
      ) {
        return [nx, ny];
      }
      const traceH: string[] = [];
      const traceV: string[] = [];
      const hitH = jump(nx, ny, dx, 0, traceH);
      const hitV = jump(nx, ny, 0, dy, traceV);
      trace.push(...traceH, ...traceV);
      if (hitH || hitV) return [nx, ny];
    } else if (dx !== 0) {
      if (
        (passable(nx + dx, ny + 1) && !passable(nx, ny + 1)) ||
        (passable(nx + dx, ny - 1) && !passable(nx, ny - 1))
      ) {
        return [nx, ny];
      }
    } else {
      if (
        (passable(nx + 1, ny + dy) && !passable(nx + 1, ny)) ||
        (passable(nx - 1, ny + dy) && !passable(nx - 1, ny))
      ) {
        return [nx, ny];
      }
    }
    return jump(nx, ny, dx, dy, trace);
  };

  const b = new B(JPS_DS);
  b.add(
    `初期状態: ${width}×${height} グリッド、S(${start[0]},${start[1]}) から G(${goal[0]},${goal[1]}) へ。壁は x=3 の列(y=0〜3)で、下端 y=4 だけ隙間がある。開けた場所の対称な経路を飛ばし、壁の角などのジャンプポイントだけを A* の対象にする`,
    { ns: ns([idOf(start[0], start[1]), idOf(goal[0], goal[1])], "visited") },
  );
  type Jp = { x: number; y: number; g: number; parent: string | null };
  const key = (x: number, y: number): string => `${x},${y}`;
  const best = new Map<string, Jp>([[key(start[0], start[1]), { x: start[0], y: start[1], g: 0, parent: null }]]);
  const open = new Set<string>([key(start[0], start[1])]);
  const closed = new Set<string>();
  let expansions = 0;
  let scannedTotal = 0;
  const dist = (): Record<string, number | null> =>
    Object.fromEntries([...best.values()].map((jp) => [idOf(jp.x, jp.y), Number(jp.g.toFixed(2))]));
  while (open.size > 0) {
    const curKey = [...open].reduce((m, k) => {
      const a = best.get(k)!;
      const c = best.get(m)!;
      return a.g + heuristic(a.x, a.y) < c.g + heuristic(c.x, c.y) ? k : m;
    });
    open.delete(curKey);
    closed.add(curKey);
    const cur = best.get(curKey)!;
    if (cur.x === goal[0] && cur.y === goal[1]) break;
    expansions++;
    const trace: string[] = [];
    const successors: string[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const hit = jump(cur.x, cur.y, dx, dy, trace);
        if (!hit) continue;
        const stepCost = Math.hypot(hit[0] - cur.x, hit[1] - cur.y);
        const ng = cur.g + stepCost;
        const k = key(hit[0], hit[1]);
        if (ng < (best.get(k)?.g ?? Infinity)) {
          best.set(k, { x: hit[0], y: hit[1], g: ng, parent: curKey });
          open.add(k);
          successors.push(`(${hit[0]},${hit[1]}) g=${f2(ng)}`);
        }
      }
    }
    scannedTotal += trace.length;
    b.add(
      `ジャンプポイント (${cur.x},${cur.y})(g=${f2(cur.g)})を展開: 8方向へ直進スキャンして ${trace.length} セルを確認し、後継ジャンプポイント ${successors.join("・") || "なし"} を得た。途中のセルはキューに入れない`,
      {
        ns: ns([...closed].map((k) => idOf(...(k.split(",").map(Number) as [number, number]))), "settled",
          ns(trace, "visited")),
        dist: dist(),
      },
    );
  }
  // 経路復元(ジャンプポイント間を補間)
  const jpPath: [number, number][] = [];
  let curKey: string | null = key(goal[0], goal[1]);
  while (curKey !== null) {
    const jp: Jp = best.get(curKey)!;
    jpPath.unshift([jp.x, jp.y]);
    curKey = jp.parent;
  }
  const cells: string[] = [];
  for (let i = 0; i + 1 < jpPath.length; i++) {
    const [ax, ay] = jpPath[i];
    const [bx, by] = jpPath[i + 1];
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let s = 0; s < steps; s++) {
      cells.push(idOf(ax + Math.sign(bx - ax) * s, ay + Math.sign(by - ay) * s));
    }
  }
  cells.push(idOf(goal[0], goal[1]));
  const totalCost = best.get(key(goal[0], goal[1]))!.g;
  const pathEdges: [string, string][] = [];
  for (let i = 0; i + 1 < cells.length; i++) {
    const edge = JPS_DS.edges.find(
      (e) => (e.from === cells[i] && e.to === cells[i + 1]) || (e.from === cells[i + 1] && e.to === cells[i]),
    );
    if (edge) pathEdges.push([edge.from, edge.to]);
  }
  b.add(
    `結論: ジャンプポイント列 ${jpPath.map(([x, y]) => `(${x},${y})`).join(" → ")}、経路コスト ${f2(totalCost)}(壁の下を回る)。A* の展開は${expansions}回だけで済み、スキャンしたセルは延べ${scannedTotal}個。均一コストグリッドでは A* と同じ最適経路を保証しながら展開数を大幅に減らせる`,
    { ns: ns(cells, "settled"), es: es(pathEdges, "tree"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 23. Katz 中心性
// ===========================================================================

export const G2_KATZ = {
  alpha: 0.1,
  beta: 1,
  edges: [
    ["A", "B"], ["A", "C"], ["B", "C"], ["C", "D"],
    ["D", "C"], ["D", "E"], ["E", "F"], ["F", "D"],
  ] as [string, string][],
} as const;

const KATZ_DS = makeDs(circle(["A", "B", "C", "D", "E", "F"]), G2_KATZ.edges, true);

function katzSteps(): GraphFrame[] {
  const { alpha, beta, edges } = G2_KATZ;
  const ids = KATZ_DS.nodes.map((n) => n.id);
  const incoming = new Map<string, string[]>(ids.map((id) => [id, []]));
  for (const [a, c] of edges) incoming.get(c)!.push(a);
  const b = new B(KATZ_DS);
  let x = new Map<string, number>(ids.map((id) => [id, beta]));
  const dist = (): Record<string, number | null> =>
    Object.fromEntries(ids.map((id) => [id, Number(x.get(id)!.toFixed(3))]));
  const scoreText = (): string => ids.map((id) => `${id}=${f3(x.get(id)!)}`).join(" ");
  b.add(
    `初期状態: 全頂点に基本スコア β=${beta}。x = α·A^T·x + β·1(α=${alpha})を反復する。長さ k の経路の寄与は α^k と減衰するので、近い経路ほど強く効く`,
    { dist: dist() },
  );
  for (let iter = 1; iter <= 30; iter++) {
    const next = new Map<string, number>();
    for (const id of ids) {
      next.set(id, beta + alpha * incoming.get(id)!.reduce((s, src) => s + x.get(src)!, 0));
    }
    const delta = Math.max(...ids.map((id) => Math.abs(next.get(id)! - x.get(id)!)));
    x = next;
    const top = ids.reduce((m, id) => (x.get(id)! > x.get(m)! ? id : m), ids[0]);
    b.add(
      `反復${iter}: ${scoreText()}。最大は ${top}=${f3(x.get(top)!)}(${top} へ入る辺は ${incoming.get(top)!.join("・")} から)、最大変化 ${delta.toExponential(1)}`,
      {
        ns: ns([top], "visited"),
        es: es(incoming.get(top)!.map((src) => [src, top] as const), "checking"),
        dist: dist(),
      },
    );
    if (delta < 1e-4) break;
  }
  const ranking = [...ids].sort((p, q) => x.get(q)! - x.get(p)!);
  b.add(
    `結論: 収束した Katz 中心性は ${ranking.map((id) => `${id}(${f3(x.get(id)!)})`).join(" > ")}。入次数0の A は β=${beta} のままで、経路が集まる C・D が上位。α は最大固有値の逆数より小さく取ることが収束条件`,
    { ns: ns(ids, "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 24. Lamport 高速相互排他(Fast Mutex)
// ===========================================================================

export const G2_LAMPORT_FAST = {
  processes: ["P0", "P1", "P2"],
} as const;

const LAMPORT_FAST_DS = makeDs(
  [
    ["P0", "P0", 0.15, 0.75], ["P1", "P1", 0.5, 0.88], ["P2", "P2", 0.85, 0.75],
    ["X", "共有変数 x", 0.32, 0.18], ["Y", "共有変数 y", 0.68, 0.18],
  ],
  [["P0", "X"], ["P0", "Y"], ["P1", "X"], ["P1", "Y"], ["P2", "X"], ["P2", "Y"]],
  true,
);

function lamportFastSteps(): GraphFrame[] {
  const procs = [...G2_LAMPORT_FAST.processes];
  const b = new B(LAMPORT_FAST_DS);
  let x = -1; // 最後に名乗りを上げたプロセス
  let y = -1; // 臨界区間にいる/入ろうとしているプロセス
  const inCs = new Set<string>();
  const waiting = new Set<string>();
  let accesses = 0;
  const dist = (): Record<string, number | null> => ({
    X: x,
    Y: y,
    ...Object.fromEntries(procs.map((p) => [p, inCs.has(p) ? 2 : waiting.has(p) ? 1 : 0])),
  });
  const states = (): Record<string, GraphNodeState> => {
    const out: Record<string, GraphNodeState> = { X: "visited", Y: "visited" };
    for (const p of procs) out[p] = inCs.has(p) ? "settled" : waiting.has(p) ? "visited" : "idle";
    return out;
  };
  b.add(
    `初期状態: 共有変数 x=-1(最後に名乗った者)、y=-1(在室者)。競合が無ければ定数回のアクセスで入室できるよう設計されている。数値は x/y の値と各プロセスの状態(0=idle,1=待機,2=在室)`,
    { ns: states(), dist: dist() },
  );
  // --- 高速パス: P0 単独 ---
  const fastStart = accesses;
  x = 0;
  accesses++;
  b.add(`P0 が入室希望: x=0 と名乗る(アクセス${accesses}回目)`, {
    ns: states(), es: es([["P0", "X"]], "checking"), dist: dist(),
  });
  accesses++;
  b.add(`P0 が y を確認: y=-1(誰もいない)。競合の気配なし(アクセス${accesses}回目)`, {
    ns: states(), es: es([["P0", "Y"]], "checking"), dist: dist(),
  });
  y = 0;
  accesses++;
  b.add(`P0 が y=0 と書き、x=0 のまま(誰も上書きしていない)ことを確認して高速に入室(アクセス${accesses}回目)`, {
    ns: states(), es: es([["P0", "Y"]], "tree"), dist: dist(),
  });
  inCs.add("P0");
  b.add(
    `P0 が臨界区間に入った。入室までのアクセスは${accesses - fastStart}回=O(1)で、他プロセスの状態を一切スキャンしていない`,
    { ns: states(), dist: dist() },
  );
  inCs.delete("P0");
  y = -1;
  accesses++;
  b.add(`P0 が退室し y=-1 に戻す。高速パス完了`, { ns: states(), dist: dist() });
  // --- 競合: P1 と P2 が同時 ---
  x = 1;
  accesses++;
  b.add(`今度は P1 と P2 が同時に希望。まず P1 が x=1 と名乗る`, {
    ns: states(), es: es([["P1", "X"]], "checking"), dist: dist(),
  });
  x = 2;
  accesses++;
  b.add(`直後に P2 が x=2 と上書き。x は最後に名乗った者だけを覚えている`, {
    ns: states(), es: es([["P2", "X"]], "checking"), dist: dist(),
  });
  y = 1;
  accesses++;
  b.add(`P1 が y=-1 を見て y=1 と書く。しかし x=2≠1 なので「競合が起きた」と検知し、高速パスを諦める`, {
    ns: states(), es: es([["P1", "Y"]], "rejected"), dist: dist(),
  });
  waiting.add("P1");
  waiting.add("P2");
  b.add(
    `P2 も y=1≠-1 を見て待機へ。両者とも低速な回復パスに入り、名乗り順に整理券 P1=1番・P2=2番を割り当てて順序を決める(記事の簡略化した回復手順)`,
    { ns: states(), dist: dist() },
  );
  // 回復パス: 整理券順に入室
  for (const [ticket, proc] of [[1, "P1"], [2, "P2"]] as const) {
    waiting.delete(proc);
    y = procs.indexOf(proc);
    inCs.add(proc);
    accesses++;
    b.add(
      `回復パス: 整理券${ticket}番の ${proc} が y=${y} として入室(在室者は ${proc} の1人だけ)。${ticket === 1 ? "P2 は待機を続ける" : "競合していた全員が順番に入れた"}`,
      { ns: states(), es: es([[proc, "Y"]], "tree"), dist: dist() },
    );
    inCs.delete(proc);
    y = -1;
    accesses++;
    b.add(`${proc} が退室し y=-1 に戻す`, { ns: states(), dist: dist() });
  }
  b.add(
    `結論: 入室順は P0(高速パス、${3}アクセス)→ P1 → P2(競合時は回復パス)。通常時の O(1) と競合時の正しさを両立させるのが Fast Mutex の設計思想で、futex 等の「競合なし高速パス」の原型になっている`,
    { ns: ns(procs, "settled", { X: "visited", Y: "visited" }), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================

export const MORE_GRAPH_2_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "dynamo-style-quorum-replication": dynamoSteps,
  "eigenvector-centrality": eigenvectorSteps,
  "eisenberg-mcguire-algorithm": eisenbergSteps,
  epaxos: epaxosSteps,
  "epidemic-broadcast-trees": plumtreeSteps,
  "epoch-based-reclamation": epochSteps,
  "facade-pattern": facadeSteps,
  "factory-method-pattern": factorySteps,
  "felsenstein-maximum-likelihood-phylogeny": felsensteinSteps,
  "field-d-star": fieldDStarSteps,
  "fitch-algorithm": fitchSteps,
  "flyweight-pattern": flyweightSteps,
  "fork-join-model": forkJoinSteps,
  "fringe-search": fringeSteps,
  "greedy-approximation-vertex-cover": vertexCoverSteps,
  "hazard-pointers": hazardSteps,
  "hierarchical-clustering": hierarchicalSteps,
  "hpa-star": hpaSteps,
  "htn-planning": htnSteps,
  "ida-star": idaSteps,
  "interpreter-pattern": interpreterSteps,
  "jump-point-search": jpsSteps,
  "katz-centrality": katzSteps,
  "lamport-fast-mutex": lamportFastSteps,
};

export const MORE_GRAPH_2_DATASETS: Record<string, GraphDataset> = {
  "dynamo-style-quorum-replication": DYNAMO_DS,
  "eigenvector-centrality": EIGENVECTOR_DS,
  "eisenberg-mcguire-algorithm": EISENBERG_DS,
  epaxos: EPAXOS_DS,
  "epidemic-broadcast-trees": PLUMTREE_DS,
  "epoch-based-reclamation": EBR_DS,
  "facade-pattern": FACADE_DS,
  "factory-method-pattern": FACTORY_DS,
  "felsenstein-maximum-likelihood-phylogeny": FELSENSTEIN_DS,
  "field-d-star": FIELD_DSTAR_DS,
  "fitch-algorithm": FITCH_DS,
  "flyweight-pattern": FLYWEIGHT_DS,
  "fork-join-model": FORK_JOIN_DS,
  "fringe-search": FRINGE_DS,
  "greedy-approximation-vertex-cover": VERTEX_COVER_DS,
  "hazard-pointers": HAZARD_DS,
  "hierarchical-clustering": HIERARCHICAL_DS,
  "hpa-star": HPA_DS,
  "htn-planning": HTN_DS,
  "ida-star": IDA_DS,
  "interpreter-pattern": INTERPRETER_DS,
  "jump-point-search": JPS_DS,
  "katz-centrality": KATZ_DS,
  "lamport-fast-mutex": LAMPORT_FAST_DS,
};
