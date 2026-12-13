import type {
  GraphDataset,
  GraphEdgeState,
  GraphFrame,
  GraphNodeState,
} from "./graph-visualizers.ts";

/**
 * zukan4 b06(graph型、分散・パターン20件)。
 * いずれも固定シナリオの状態機械として、イベント列を実際に再生して
 * 状態遷移を計算し、その遷移をフレーム化する(見た目だけの演出ではない)。
 * distances には各ノードの現在の数値状態(件数・バージョン・残高・時刻等)、
 * edgeLabels には辺の役割を入れる。状態色: idle=未処理 / visited=処理中・注目 /
 * settled=確定・完了、辺は checking=検査・送信中 / tree=採用・確定経路 /
 * relaxed=更新・修復 / rejected=棄却・失敗・遮断。
 */

type NodeSpec = readonly [string, string, number, number];
type EdgeSpec = readonly [string, string, number?];
type Opt = {
  ns?: Record<string, GraphNodeState>;
  es?: Record<string, GraphEdgeState>;
  dist?: Record<string, number | null>;
  labels?: Record<string, string>;
};

function makeDs(nodes: NodeSpec[], edges: EdgeSpec[], directed: boolean): GraphDataset {
  return {
    nodes: nodes.map(([id, label, x, y]) => ({ id, label, x, y })),
    edges: edges.map(([from, to, weight]) => ({ id: `${from}>${to}`, from, to, weight: weight ?? 1 })),
    directed,
  };
}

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

/** 全辺分のラベルを作る(未指定の辺に重み"1"が出ないよう空文字で埋める)。 */
function el(ds: GraphDataset, labels: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const e of ds.edges) out[e.id] = labels[e.id] ?? "";
  return out;
}

/** 横一列のノード配置を作る。 */
function row(ids: string[], labels: Record<string, string>, y: number): NodeSpec[] {
  return ids.map((id, i) => [
    id,
    labels[id] ?? id,
    ids.length === 1 ? 0.5 : 0.08 + (i / (ids.length - 1)) * 0.84,
    y,
  ] as const);
}

// ===========================================================================
// 1. Specification パターン
// ===========================================================================

export const B06_SPEC = {
  maxPrice: 3000,
  category: "book",
  items: [
    { id: "A", price: 1200, stock: 5, category: "book" },
    { id: "B", price: 4500, stock: 3, category: "book" },
    { id: "C", price: 800, stock: 0, category: "book" },
    { id: "D", price: 2000, stock: 2, category: "food" },
    { id: "E", price: 3000, stock: 1, category: "tool" },
    { id: "F", price: 2500, stock: 4, category: "book" },
  ],
} as const;

const SPEC_DS = makeDs(
  [
    ["SPEC", "仕様\nAND合成", 0.5, 0.12],
    ...row(B06_SPEC.items.map((i) => i.id), {}, 0.72),
  ],
  B06_SPEC.items.map((i) => ["SPEC", i.id] as const),
  true,
);

function specificationSteps(): GraphFrame[] {
  const b = new B(SPEC_DS);
  const passed = new Map<string, number>();
  const matched: string[] = [];
  b.add(
    `初期状態(固定シナリオの状態機械): 仕様は「カテゴリ=${B06_SPEC.category} AND 価格≤${B06_SPEC.maxPrice} AND 在庫>0」の3条件のAND合成。商品${B06_SPEC.items.length}件を1件ずつ評価し、数値は満たした条件数(0〜3)を表す`,
    { ns: ns(["SPEC"], "visited") },
  );
  for (const item of B06_SPEC.items) {
    const checks: [string, boolean][] = [
      [`カテゴリ=${B06_SPEC.category}`, item.category === B06_SPEC.category],
      [`価格${item.price}≤${B06_SPEC.maxPrice}`, item.price <= B06_SPEC.maxPrice],
      [`在庫${item.stock}>0`, item.stock > 0],
    ];
    const count = checks.filter(([, ok]) => ok).length;
    passed.set(item.id, count);
    const ok = count === checks.length;
    if (ok) matched.push(item.id);
    b.add(
      `商品${item.id}(${item.category}, ${item.price}円, 在庫${item.stock})を評価: ${checks.map(([t, v]) => `${t}:${v ? "○" : "×"}`).join(" / ")} → ${count}/3条件で${ok ? "仕様に一致" : "不一致"}`,
      {
        ns: ns(matched, "settled", ns(["SPEC", item.id], "visited")),
        es: es([["SPEC", item.id]], ok ? "tree" : "rejected"),
        dist: Object.fromEntries(passed),
      },
    );
  }
  b.add(
    `結論: 一致は ${matched.join("・")} の${matched.length}件。条件をオブジェクトとして合成できるので、同じ仕様を検索・検証・表示フィルタで再利用でき、条件追加は部品の足し算で済む`,
    {
      ns: ns(matched, "settled", ns(["SPEC"], "visited")),
      es: es(matched.map((id) => ["SPEC", id] as const), "tree"),
      dist: Object.fromEntries(passed),
    },
  );
  return b.frames;
}

// ===========================================================================
// 2. Repository パターン
// ===========================================================================

export const B06_REPOSITORY = {
  ops: [
    { kind: "save", id: "u1", price: 100 },
    { kind: "save", id: "u2", price: 250 },
    { kind: "save", id: "u3", price: 400 },
    { kind: "find", minPrice: 200 },
    { kind: "save", id: "u2", price: 500 },
    { kind: "delete", id: "u1" },
    { kind: "find", minPrice: 200 },
  ],
} as const;

const REPOSITORY_DS = makeDs(
  [["APP", "利用側", 0.1, 0.5], ["REPO", "Repository", 0.42, 0.5], ["DB", "保存先", 0.74, 0.28], ["MEM", "メモリ実装", 0.74, 0.74]],
  [["APP", "REPO"], ["REPO", "DB"], ["REPO", "MEM"]],
  true,
);

function repositorySteps(): GraphFrame[] {
  const b = new B(REPOSITORY_DS);
  const store = new Map<string, number>();
  let queries = 0;
  b.add(
    `初期状態(固定シナリオの状態機械): 利用側は Repository の save/find/delete だけを知り、保存先がDBかメモリかを知らない。数値は保存件数、操作は${B06_REPOSITORY.ops.length}件を順に再生する`,
    { ns: ns(["APP", "REPO"], "visited"), dist: { REPO: 0, DB: 0 } },
  );
  for (const op of B06_REPOSITORY.ops) {
    if (op.kind === "save") {
      const existed = store.has(op.id);
      store.set(op.id, op.price);
      b.add(
        `save(${op.id}, ${op.price}): ${existed ? "既存を更新" : "新規追加"}。保存件数は${store.size}件 {${[...store].map(([k, v]) => `${k}:${v}`).join(", ")}}`,
        { ns: ns(["APP", "REPO"], "visited", ns(["DB"], "settled")), es: es([["APP", "REPO"], ["REPO", "DB"]], "tree"), dist: { REPO: store.size, DB: store.size } },
      );
    } else if (op.kind === "delete") {
      store.delete(op.id);
      b.add(
        `delete(${op.id}): 削除して保存件数は${store.size}件。利用側のコードは保存方式に触れていない`,
        { ns: ns(["APP", "REPO"], "visited"), es: es([["APP", "REPO"], ["REPO", "DB"]], "relaxed"), dist: { REPO: store.size, DB: store.size } },
      );
    } else {
      queries++;
      const found = [...store].filter(([, v]) => v >= op.minPrice).map(([k]) => k);
      b.add(
        `find(価格≥${op.minPrice}): ${found.length}件 {${found.join(", ")}} が返る(検索${queries}回目)。条件の翻訳(SQLかメモリ走査か)は Repository の内側の仕事`,
        { ns: ns(["APP", "REPO"], "visited", ns(["DB"], "settled")), es: es([["REPO", "DB"]], "checking"), dist: { REPO: store.size, DB: found.length } },
      );
    }
  }
  b.add(
    `結論: 最終保存件数は${store.size}件 {${[...store].map(([k, v]) => `${k}:${v}`).join(", ")}}。テスト時は保存先をメモリ実装へ差し替えても利用側は無変更で済む`,
    { ns: ns(["APP", "REPO", "DB", "MEM"], "settled"), es: es([["REPO", "MEM"]], "checking"), dist: { REPO: store.size, DB: store.size } },
  );
  return b.frames;
}

// ===========================================================================
// 3. Dependency Injection パターン
// ===========================================================================

export const B06_DI = {
  // name: 依存先と寿命(singleton=1個を共有 / transient=解決のたび新規)
  services: [
    { name: "Logger", deps: [] as string[], lifetime: "singleton" },
    { name: "Repo", deps: ["Logger"], lifetime: "transient" },
    { name: "App", deps: ["Repo", "Logger"], lifetime: "transient" },
  ],
  resolves: 2,
} as const;

// 注入の流れ(左→右): LoggerをRepoとAppへ、RepoをAppへ注入する。
// 上段は要求→コンテナ→生成で、辺ラベルに寿命(singleton/transient)を出す。
const DI_DS = makeDs(
  [["R1", "要求1", 0.07, 0.14], ["R2", "要求2", 0.38, 0.14],
   ["CT", "コンテナ", 0.72, 0.14],
   ["Logger", "Logger", 0.12, 0.82], ["Repo", "Repo", 0.48, 0.6], ["App", "App", 0.85, 0.82]],
  [["R1", "CT"], ["R2", "CT"],
   ["CT", "Logger"], ["CT", "Repo"], ["CT", "App"],
   ["Logger", "Repo"], ["Logger", "App"], ["Repo", "App"]],
  true,
);

function dependencyInjectionSteps(): GraphFrame[] {
  const b = new B(DI_DS);
  const created = new Map<string, number>(B06_DI.services.map((s) => [s.name, 0]));
  const singletons = new Set<string>();
  const byName = new Map<string, (typeof B06_DI.services)[number]>(B06_DI.services.map((s) => [s.name, s]));
  const lifetimeLabels = { "CT>Logger": "singleton", "CT>Repo": "transient", "CT>App": "transient" };
  b.add(
    `初期状態(固定シナリオの状態機械): 下段が注入の流れで、LoggerをRepoとAppへ、RepoをAppへ渡す。Loggerはsingleton(1個を共有)、RepoとAppはtransient(解決のたび新規)。Appを${B06_DI.resolves}回要求し、数値は生成個数`,
    { ns: ns(["CT"], "visited"), dist: Object.fromEntries(created), labels: el(DI_DS, lifetimeLabels) },
  );
  const resolve = (name: string, depth: number, req: string): void => {
    const svc = byName.get(name)!;
    if (svc.lifetime === "singleton" && singletons.has(name)) {
      b.add(
        `${"　".repeat(depth)}${name} は singleton で生成済みのため既存インスタンスを再利用(生成個数は${created.get(name)}のまま)。下段の注入辺はそのまま使える`,
        {
          ns: ns([name], "settled", ns(["CT", req], "visited")),
          es: es([["CT", name]], "relaxed"),
          dist: Object.fromEntries(created),
          labels: el(DI_DS, { ...lifetimeLabels, [`CT>${name}`]: "再利用" }),
        },
      );
      return;
    }
    for (const dep of svc.deps) resolve(dep, depth + 1, req);
    created.set(name, created.get(name)! + 1);
    if (svc.lifetime === "singleton") singletons.add(name);
    b.add(
      `${"　".repeat(depth)}依存が揃ったのでコンテナが ${name} を生成(${created.get(name)}個目、${svc.lifetime})し、依存先をコンストラクタへ注入する。${name} 自身は依存先を new しない`,
      {
        ns: ns([name], "settled", ns(["CT", req], "visited")),
        es: es([["CT", name], ...svc.deps.map((d) => [d, name] as const)], "tree"),
        dist: Object.fromEntries(created),
        labels: el(DI_DS, {
          ...lifetimeLabels,
          [`CT>${name}`]: "生成",
          ...Object.fromEntries(svc.deps.map((d) => [`${d}>${name}`, "注入"])),
        }),
      },
    );
  };
  for (let i = 1; i <= B06_DI.resolves; i++) {
    const req = `R${i}`;
    b.add(`解決${i}回目: 要求${i}がコンテナにAppを要求する。コンテナは依存の葉(Logger)から順に組み立てる`, {
      ns: ns(["CT", req], "visited"),
      es: es([[req, "CT"]], "checking"),
      dist: Object.fromEntries(created),
      labels: el(DI_DS, { ...lifetimeLabels, [`${req}>CT`]: "Appくれ" }),
    });
    resolve("App", 0, req);
  }
  b.add(
    `結論: 生成個数は Logger=${created.get("Logger")}、Repo=${created.get("Repo")}、App=${created.get("App")}。singleton は共有され transient は毎回新規、という寿命の違いが数に表れた。テストでは Logger を偽物に差し替えられる`,
    {
      ns: ns(["CT", "App", "Repo", "Logger", "R1", "R2"], "settled"),
      es: es([["Logger", "Repo"], ["Logger", "App"], ["Repo", "App"]], "tree"),
      dist: Object.fromEntries(created),
      labels: el(DI_DS, { ...lifetimeLabels, "Logger>Repo": "注入", "Logger>App": "注入", "Repo>App": "注入" }),
    },
  );
  return b.frames;
}

// ===========================================================================
// 4. Event Bus パターン
// ===========================================================================

export const B06_EVENT_BUS = {
  handlers: [
    { id: "H1", topic: "order" },
    { id: "H2", topic: "order" },
    { id: "H3", topic: "user" },
  ],
  events: [
    { kind: "publish", topic: "order" },
    { kind: "publish", topic: "user" },
    { kind: "unsubscribe", handler: "H2" },
    { kind: "publish", topic: "order" },
    { kind: "publish", topic: "order" },
  ],
} as const;

const EVENT_BUS_DS = makeDs(
  [["PUB", "発行側", 0.1, 0.5], ["BUS", "EventBus", 0.42, 0.5],
   ...row(["H1", "H2", "H3"], { H1: "H1:order", H2: "H2:order", H3: "H3:user" }, 0.5).map(
     ([id, label], i) => [id, label, 0.82, 0.2 + i * 0.3] as const,
   )],
  [["PUB", "BUS"], ["BUS", "H1"], ["BUS", "H2"], ["BUS", "H3"]],
  true,
);

function eventBusSteps(): GraphFrame[] {
  const b = new B(EVENT_BUS_DS);
  const subscribed = new Map(B06_EVENT_BUS.handlers.map((h) => [h.id, true]));
  const received = new Map(B06_EVENT_BUS.handlers.map((h) => [h.id, 0]));
  b.add(
    `初期状態(固定シナリオの状態機械): H1・H2 が order、H3 が user を購読中。発行側は購読者を知らず、数値は各ハンドラの受信回数を表す`,
    { ns: ns(["BUS"], "visited"), dist: Object.fromEntries(received) },
  );
  for (const ev of B06_EVENT_BUS.events) {
    if (ev.kind === "unsubscribe") {
      subscribed.set(ev.handler, false);
      b.add(`${ev.handler} が購読解除。以後の order イベントは ${ev.handler} に届かない`, {
        ns: ns(["BUS"], "visited"), es: es([["BUS", ev.handler]], "rejected"), dist: Object.fromEntries(received),
      });
      continue;
    }
    const targets = B06_EVENT_BUS.handlers.filter((h) => h.topic === ev.topic && subscribed.get(h.id));
    for (const t of targets) received.set(t.id, received.get(t.id)! + 1);
    b.add(
      `${ev.topic} イベントを発行: 購読中の ${targets.map((t) => t.id).join("・") || "なし"}(${targets.length}件)へ配送。発行側のコードは配送先を列挙していない`,
      {
        ns: ns(targets.map((t) => t.id), "settled", ns(["PUB", "BUS"], "visited")),
        es: es([["PUB", "BUS"], ...targets.map((t) => ["BUS", t.id] as const)], "tree"),
        dist: Object.fromEntries(received),
      },
    );
  }
  const total = [...received.values()].reduce((s, v) => s + v, 0);
  b.add(
    `結論: 受信回数は ${[...received].map(([k, v]) => `${k}=${v}`).join("、")}、合計${total}回。疎結合になる反面、誰が反応するかは購読登録を追わないと分からない`,
    { ns: ns(["PUB", "BUS", "H1", "H2", "H3"], "settled"), dist: Object.fromEntries(received) },
  );
  return b.frames;
}

// ===========================================================================
// 5. Publish-Subscribe パターン
// ===========================================================================

export const B06_PUBSUB = {
  subscribers: ["S1", "S2", "S3"],
  // S3 は2通目・3通目の間オフラインで、再接続時に滞留分を受け取る
  timeline: [
    { kind: "publish", msg: "m1" },
    { kind: "offline", sub: "S3" },
    { kind: "publish", msg: "m2" },
    { kind: "publish", msg: "m3" },
    { kind: "online", sub: "S3" },
  ],
} as const;

const PUBSUB_DS = makeDs(
  [["PUB", "発行者", 0.1, 0.5], ["BR", "ブローカ\ntopic", 0.42, 0.5],
   ["S1", "S1", 0.82, 0.18], ["S2", "S2", 0.82, 0.5], ["S3", "S3", 0.82, 0.82]],
  [["PUB", "BR"], ["BR", "S1"], ["BR", "S2"], ["BR", "S3"]],
  true,
);

function publishSubscribeSteps(): GraphFrame[] {
  const b = new B(PUBSUB_DS);
  const online = new Map(B06_PUBSUB.subscribers.map((s) => [s, true]));
  const received = new Map(B06_PUBSUB.subscribers.map((s) => [s, 0]));
  const queued = new Map(B06_PUBSUB.subscribers.map((s) => [s, [] as string[]]));
  b.add(
    `初期状態(固定シナリオの状態機械): 発行者は topic へ送るだけで、ブローカが購読者${B06_PUBSUB.subscribers.length}人へ配る。数値は受信通数、S3 は途中でオフラインになる`,
    { ns: ns(["BR"], "visited"), dist: { ...Object.fromEntries(received), BR: 0 } },
  );
  for (const ev of B06_PUBSUB.timeline) {
    if (ev.kind === "offline") {
      online.set(ev.sub, false);
      b.add(`${ev.sub} がオフラインに。ブローカは ${ev.sub} 宛てを捨てずに滞留キューへ溜める(永続購読)`, {
        ns: ns(["BR"], "visited"), es: es([["BR", ev.sub]], "rejected"),
        dist: { ...Object.fromEntries(received), BR: queued.get(ev.sub)!.length },
      });
    } else if (ev.kind === "online") {
      online.set(ev.sub, true);
      const backlog = queued.get(ev.sub)!;
      received.set(ev.sub, received.get(ev.sub)! + backlog.length);
      b.add(
        `${ev.sub} が再接続: 滞留していた ${backlog.join("・")}(${backlog.length}通)を受け取り、受信は${received.get(ev.sub)}通に追いつく`,
        {
          ns: ns([ev.sub], "settled", ns(["BR"], "visited")), es: es([["BR", ev.sub]], "relaxed"),
          dist: { ...Object.fromEntries(received), BR: 0 },
        },
      );
      queued.set(ev.sub, []);
    } else {
      const delivered: string[] = [];
      const held: string[] = [];
      for (const s of B06_PUBSUB.subscribers) {
        if (online.get(s)) {
          received.set(s, received.get(s)! + 1);
          delivered.push(s);
        } else {
          queued.get(s)!.push(ev.msg);
          held.push(s);
        }
      }
      const queueTotal = [...queued.values()].reduce((sum, q) => sum + q.length, 0);
      b.add(
        `${ev.msg} を topic へ発行: オンラインの ${delivered.join("・")} へ即時配送${held.length ? `、オフラインの ${held.join("・")} 分は滞留(計${queueTotal}通)` : ""}`,
        {
          ns: ns(delivered, "settled", ns(["PUB", "BR"], "visited")),
          es: es([["PUB", "BR"], ...delivered.map((s) => ["BR", s] as const)], "tree"),
          dist: { ...Object.fromEntries(received), BR: queueTotal },
        },
      );
    }
  }
  b.add(
    `結論: 全員が ${received.get("S1")}通ずつ受信し、オフラインだった S3 も欠落なし。ブローカが時間的な疎結合(相手が今いなくてもよい)を担うのが、同一プロセス内の Event Bus との違い`,
    { ns: ns(["PUB", "BR", ...B06_PUBSUB.subscribers], "settled"), dist: { ...Object.fromEntries(received), BR: 0 } },
  );
  return b.frames;
}

// ===========================================================================
// 6. CQRS パターン
// ===========================================================================

export const B06_CQRS = {
  // コマンドは書き込みモデルへ、イベント経由で読み取りモデルへ投影される(1手遅れ)
  commands: [
    { kind: "create", id: "o1", amount: 100 },
    { kind: "create", id: "o2", amount: 250 },
    { kind: "update", id: "o1", amount: 150 },
  ],
} as const;

const CQRS_DS = makeDs(
  [["CL", "利用側", 0.08, 0.5], ["CMD", "コマンド側", 0.34, 0.24], ["WDB", "書き込みDB", 0.62, 0.24],
   ["PRJ", "投影", 0.62, 0.62], ["RDB", "読み取りDB", 0.88, 0.62], ["QRY", "クエリ側", 0.34, 0.82]],
  [["CL", "CMD"], ["CMD", "WDB"], ["WDB", "PRJ"], ["PRJ", "RDB"], ["CL", "QRY"], ["QRY", "RDB"]],
  true,
);

function cqrsSteps(): GraphFrame[] {
  const b = new B(CQRS_DS);
  const write = new Map<string, number>();
  const read = new Map<string, number>();
  const pending: { id: string; amount: number }[] = [];
  const total = (m: Map<string, number>): number => [...m.values()].reduce((s, v) => s + v, 0);
  const dist = (): Record<string, number> => ({ WDB: total(write), RDB: total(read), PRJ: pending.length });
  b.add(
    `初期状態(固定シナリオの状態機械): 書き込みモデルと読み取りモデルを分け、投影がイベントを読み取りDBへ反映する。数値は各DBの合計金額、投影の数値は未反映イベント数`,
    { ns: ns(["CL"], "visited"), dist: dist() },
  );
  for (const cmd of B06_CQRS.commands) {
    write.set(cmd.id, cmd.amount);
    pending.push({ id: cmd.id, amount: cmd.amount });
    b.add(
      `コマンド ${cmd.kind}(${cmd.id}, ${cmd.amount})を書き込み側で受理: 書き込み合計=${total(write)}。読み取り側はまだ合計=${total(read)} のままで、未反映イベントが${pending.length}件ある`,
      { ns: ns(["CL", "CMD"], "visited", ns(["WDB"], "settled")), es: es([["CL", "CMD"], ["CMD", "WDB"]], "tree"), dist: dist() },
    );
    b.add(
      `この時点でクエリすると読み取り合計=${total(read)} が返る(書き込み直後の値 ${total(write)} とは${total(write) - total(read)}ずれる)。これが結果整合性の遅れ`,
      { ns: ns(["CL", "QRY"], "visited"), es: es([["CL", "QRY"], ["QRY", "RDB"]], "checking"), dist: dist() },
    );
    const ev = pending.shift()!;
    read.set(ev.id, ev.amount);
    b.add(
      `投影がイベント(${ev.id}=${ev.amount})を読み取りDBへ反映: 読み取り合計=${total(read)} になり書き込み側に追いついた`,
      { ns: ns(["PRJ"], "visited", ns(["RDB"], "settled")), es: es([["WDB", "PRJ"], ["PRJ", "RDB"]], "relaxed"), dist: dist() },
    );
  }
  b.add(
    `結論: 最終的に書き込み合計=${total(write)}、読み取り合計=${total(read)} で一致。読み書きを分ける代償は「直後の読みが古いことがある」点で、利点は読み取り側を用途別に最適化できること`,
    { ns: ns(["CL", "CMD", "WDB", "PRJ", "RDB", "QRY"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 7. Event Sourcing パターン
// ===========================================================================

export const B06_EVENT_SOURCING = {
  events: [
    { kind: "deposit", amount: 100 },
    { kind: "withdraw", amount: 30 },
    { kind: "deposit", amount: 50 },
    { kind: "withdraw", amount: 20 },
  ],
  snapshotAfter: 3,
} as const;

// 上段=イベント列(左→右の順序が履歴そのもの)、下段=口座→ストア→
// スナップショット→再構築。再生はスナップショット+残りイベントだけ。
const EVENT_SOURCING_DS = makeDs(
  [["E1", "入金+100", 0.1, 0.14], ["E2", "出金-30", 0.37, 0.14],
   ["E3", "入金+50", 0.63, 0.14], ["E4", "出金-20", 0.9, 0.14],
   ["AGG", "口座", 0.1, 0.84], ["ES", "ストア", 0.37, 0.84],
   ["SNAP", "スナップ", 0.63, 0.84], ["RB", "再構築", 0.9, 0.84]],
  [["E1", "E2"], ["E2", "E3"], ["E3", "E4"],
   ["AGG", "ES"], ["ES", "E1"], ["E3", "SNAP"],
   ["SNAP", "RB"], ["E4", "RB"]],
  true,
);

function eventSourcingSteps(): GraphFrame[] {
  const b = new B(EVENT_SOURCING_DS);
  let balance = 0;
  let snapshotBalance = 0;
  const stored: string[] = [];
  const balances: number[] = [];
  const chainLabels = (): Record<string, string> =>
    Object.fromEntries(balances.slice(0, -1).map((bal, i) => [`E${i + 1}>E${i + 2}`, `残高${bal}`]));
  b.add(
    `初期状態(固定シナリオの状態機械): 残高そのものではなく「起きたこと」を上段の順序で追記専用に保存する。数値は口座の残高とストアの件数`,
    { ns: ns(["AGG", "ES"], "visited"), dist: { AGG: 0, ES: 0 }, labels: el(EVENT_SOURCING_DS, { "AGG>ES": "追記" }) },
  );
  B06_EVENT_SOURCING.events.forEach((ev, i) => {
    balance += ev.kind === "deposit" ? ev.amount : -ev.amount;
    balances.push(balance);
    stored.push(`E${i + 1}`);
    b.add(
      `イベントE${i + 1} ${ev.kind === "deposit" ? "入金" : "出金"}${ev.amount} をストアへ追記し、残高は${balance}。過去のイベントは書き換えず、上段の列がそのまま履歴になる`,
      {
        ns: ns(stored, "settled", ns(["AGG", "ES"], "visited")),
        es: es([["AGG", "ES"], ["ES", "E1"], ...stored.slice(0, -1).map((e, j) => [e, `E${j + 2}`] as const)], "tree"),
        dist: { AGG: balance, ES: stored.length },
        labels: el(EVENT_SOURCING_DS, { ...chainLabels(), "AGG>ES": "追記", "ES>E1": "保存" }),
      },
    );
    if (i + 1 === B06_EVENT_SOURCING.snapshotAfter) {
      snapshotBalance = balance;
      b.add(
        `E${i + 1} の時点でスナップショット(残高${snapshotBalance})を保存。再構築時にE1から全件再生しなくて済む`,
        {
          ns: ns(["SNAP", ...stored], "settled", ns(["ES"], "visited")),
          es: es([["E3", "SNAP"]], "relaxed"),
          dist: { AGG: balance, ES: stored.length, SNAP: snapshotBalance },
          labels: el(EVENT_SOURCING_DS, { ...chainLabels(), "AGG>ES": "追記", "ES>E1": "保存", "E3>SNAP": `残高${snapshotBalance}保存` }),
        },
      );
    }
  });
  // 再構築: スナップショット以降だけ再生
  let rebuilt = snapshotBalance;
  const tail = B06_EVENT_SOURCING.events.slice(B06_EVENT_SOURCING.snapshotAfter);
  for (const ev of tail) rebuilt += ev.kind === "deposit" ? ev.amount : -ev.amount;
  const fullReplay = B06_EVENT_SOURCING.events.reduce(
    (s, ev) => s + (ev.kind === "deposit" ? ev.amount : -ev.amount), 0);
  b.add(
    `再構築: スナップショット残高${snapshotBalance} に残り${tail.length}件(E4 出金20)だけを再生して ${rebuilt}。全${B06_EVENT_SOURCING.events.length}件再生した ${fullReplay} と一致する`,
    {
      ns: ns(["AGG", "ES", "SNAP", "RB", ...stored], "settled"),
      es: es([["SNAP", "RB"], ["E4", "RB"]], "tree"),
      dist: { AGG: rebuilt, ES: stored.length, SNAP: snapshotBalance, RB: rebuilt },
      labels: el(EVENT_SOURCING_DS, { ...chainLabels(), "AGG>ES": "追記", "ES>E1": "保存", "E3>SNAP": `残高${snapshotBalance}保存`, "SNAP>RB": `${snapshotBalance}から`, "E4>RB": "再生-20" }),
    },
  );
  b.add(
    `結論: 最終残高は${balance}。履歴がそのまま監査証跡になり、イベントを保持している範囲では任意時点の状態も再生で復元できる代わりに、イベント設計の変更には移行の工夫が要る`,
    {
      ns: ns(["AGG", "ES", "SNAP", "RB", ...stored], "settled"),
      es: es([["E1", "E2"], ["E2", "E3"], ["E3", "E4"], ["SNAP", "RB"], ["E4", "RB"]], "tree"),
      dist: { AGG: balance, ES: stored.length, SNAP: snapshotBalance, RB: rebuilt },
      labels: el(EVENT_SOURCING_DS, { ...chainLabels(), "AGG>ES": "追記", "ES>E1": "保存", "E3>SNAP": `残高${snapshotBalance}保存`, "SNAP>RB": `${snapshotBalance}から`, "E4>RB": "再生-20" }),
    },
  );
  return b.frames;
}

// ===========================================================================
// 8. Outbox パターン
// ===========================================================================

export const B06_OUTBOX = {
  orders: ["o1", "o2"],
  // o1 の送信直後に「送信済み記録の前」でクラッシュし、再送で重複が起きる
  crashAfterPublishOf: "o1",
} as const;

const OUTBOX_DS = makeDs(
  [["SVC", "注文サービス", 0.12, 0.5], ["DB", "DB\n注文+outbox", 0.42, 0.5], ["RLY", "リレー", 0.68, 0.24],
   ["BR", "ブローカ", 0.88, 0.5], ["CON", "消費者", 0.68, 0.8]],
  [["SVC", "DB"], ["DB", "RLY"], ["RLY", "BR"], ["BR", "CON"], ["RLY", "DB"]],
  true,
);

function outboxSteps(): GraphFrame[] {
  const b = new B(OUTBOX_DS);
  const outbox = new Map<string, boolean>(); // id -> 送信済みか
  const processed = new Set<string>();
  let published = 0;
  let duplicates = 0;
  const dist = (): Record<string, number> => ({
    DB: [...outbox.values()].filter((sent) => !sent).length,
    BR: published,
    CON: processed.size,
  });
  b.add(
    `初期状態(固定シナリオの状態機械): 注文と「送るべきイベント」を同じDBトランザクションで書く。数値は未送信outbox件数・発行回数・消費者の処理済み件数`,
    { ns: ns(["SVC", "DB"], "visited"), dist: dist() },
  );
  for (const order of B06_OUTBOX.orders) {
    outbox.set(order, false);
    b.add(
      `注文${order} と outbox 行を同一トランザクションで確定(未送信${dist().DB}件)。DB更新とイベント発行の「どちらかだけ成功」が起きない`,
      { ns: ns(["SVC"], "visited", ns(["DB"], "settled")), es: es([["SVC", "DB"]], "tree"), dist: dist() },
    );
    // リレー送信(クラッシュする注文は2回送る)
    const attempts = order === B06_OUTBOX.crashAfterPublishOf ? 2 : 1;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      published++;
      const isDup = processed.has(order);
      if (isDup) duplicates++;
      else processed.add(order);
      if (attempt < attempts) {
        b.add(
          `リレーが ${order} を発行し消費者は処理したが、送信済み記録の前にクラッシュ。outbox は未送信のまま残る(発行${published}回)`,
          { ns: ns(["RLY", "BR"], "visited", ns(["CON"], "settled")), es: es([["DB", "RLY"], ["RLY", "BR"], ["BR", "CON"]], "checking"), dist: dist() },
        );
      } else {
        outbox.set(order, true);
        b.add(
          isDup
            ? `再起動後のリレーが ${order} を再送(発行${published}回目)。消費者は処理済みIDを見て重複を捨て、処理件数は${processed.size}件のまま。送信済みを記録して完了`
            : `リレーが ${order} を発行し、消費者が処理して送信済みを記録(発行${published}回、未送信${dist().DB}件)`,
          {
            ns: ns(["RLY"], "visited", ns(["BR", "CON"], "settled")),
            es: es([["RLY", "BR"], ["BR", "CON"]], isDup ? "rejected" : "tree", es([["RLY", "DB"]], "relaxed")),
            dist: dist(),
          },
        );
      }
    }
  }
  b.add(
    `結論: 注文${B06_OUTBOX.orders.length}件は全て処理され(処理済み${processed.size}件)、発行は${published}回で重複${duplicates}回を消費者の冪等性で吸収した。配送は at-least-once になるのが前提`,
    { ns: ns(["SVC", "DB", "RLY", "BR", "CON"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 9. Circuit Breaker パターン
// ===========================================================================

export const B06_CIRCUIT_BREAKER = {
  failureThreshold: 3,
  // fail/success は依存先の応答、wait はクールダウン経過
  timeline: ["fail", "fail", "fail", "call", "call", "wait", "success", "success"],
} as const;

const CIRCUIT_BREAKER_DS = makeDs(
  [["CL", "呼び出し側", 0.12, 0.5], ["CB", "ブレーカー", 0.46, 0.5], ["SVC", "依存先", 0.82, 0.5]],
  [["CL", "CB"], ["CB", "SVC"]],
  true,
);

function circuitBreakerSteps(): GraphFrame[] {
  const b = new B(CIRCUIT_BREAKER_DS);
  type State = "closed" | "open" | "half-open";
  let state: State = "closed";
  let failures = 0;
  let rejected = 0;
  let succeeded = 0;
  const stateCode = (): number => (state === "closed" ? 0 : state === "open" ? 1 : 2);
  const dist = (): Record<string, number> => ({ CB: stateCode(), SVC: failures, CL: rejected });
  b.add(
    `初期状態(固定シナリオの状態機械): 状態は closed(数値0)/open(1)/half-open(2)、連続失敗が${B06_CIRCUIT_BREAKER.failureThreshold}回で遮断する。依存先の数値は連続失敗数、呼び出し側は即時拒否数`,
    { ns: ns(["CL", "CB"], "visited"), dist: dist() },
  );
  for (const ev of B06_CIRCUIT_BREAKER.timeline) {
    if (ev === "wait") {
      state = "half-open";
      b.add(`クールダウン経過: open → half-open。次の1件だけ試行(プローブ)を許す`, {
        ns: ns(["CB"], "visited"), es: es([["CB", "SVC"]], "checking"), dist: dist(),
      });
      continue;
    }
    if (state === "open") {
      rejected++;
      b.add(
        `open 中の呼び出しは依存先へ送らず即時拒否(累計${rejected}件)。障害中の依存先をさらに叩かず、呼び出し側も待たされない`,
        { ns: ns(["CL", "CB"], "visited"), es: es([["CL", "CB"]], "rejected"), dist: dist() },
      );
      continue;
    }
    if (ev === "fail") {
      failures++;
      const opens = failures >= B06_CIRCUIT_BREAKER.failureThreshold;
      if (opens) state = "open";
      b.add(
        `依存先が失敗(連続${failures}回)。${opens ? `しきい値${B06_CIRCUIT_BREAKER.failureThreshold}に達したので closed → open へ遮断` : "まだしきい値未満で closed のまま"}`,
        { ns: ns(["CB"], "visited", ns(["SVC"], opens ? "idle" : "visited")), es: es([["CB", "SVC"]], "rejected"), dist: dist() },
      );
    } else {
      succeeded++;
      const wasHalf = state === "half-open";
      failures = 0;
      state = "closed";
      b.add(
        wasHalf
          ? `プローブが成功: half-open → closed へ復帰し、連続失敗数は0に戻る(成功累計${succeeded}件)`
          : `通常呼び出しが成功(累計${succeeded}件)。closed のまま運用継続`,
        { ns: ns(["CB"], "visited", ns(["SVC"], "settled")), es: es([["CL", "CB"], ["CB", "SVC"]], "tree"), dist: dist() },
      );
    }
  }
  b.add(
    `結論: 最終状態は ${state}、即時拒否${rejected}件、成功${succeeded}件。失敗の連鎖を遮断して回復の機会を作るのが目的で、しきい値とクールダウンの調整が要になる`,
    { ns: ns(["CL", "CB", "SVC"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 10. Bulkhead パターン
// ===========================================================================

export const B06_BULKHEAD = {
  pools: [
    { id: "A", capacity: 2, queue: 1 },
    { id: "B", capacity: 2, queue: 1 },
  ],
  requests: ["A", "A", "A", "A", "B", "B"],
} as const;

const BULKHEAD_DS = makeDs(
  [["GW", "入口", 0.1, 0.5], ["PA", "プールA\n容量2+待機1", 0.45, 0.24], ["PB", "プールB\n容量2+待機1", 0.45, 0.76],
   ["SA", "依存先A", 0.84, 0.24], ["SB", "依存先B", 0.84, 0.76]],
  [["GW", "PA"], ["GW", "PB"], ["PA", "SA"], ["PB", "SB"]],
  true,
);

function bulkheadSteps(): GraphFrame[] {
  const b = new B(BULKHEAD_DS);
  const running = new Map(B06_BULKHEAD.pools.map((p) => [p.id, 0]));
  const waiting = new Map(B06_BULKHEAD.pools.map((p) => [p.id, 0]));
  const rejected = new Map(B06_BULKHEAD.pools.map((p) => [p.id, 0]));
  const dist = (): Record<string, number> => ({
    PA: running.get("A")!, PB: running.get("B")!, SA: waiting.get("A")!, SB: waiting.get("B")!,
  });
  b.add(
    `初期状態(固定シナリオの状態機械): 依存先ごとに実行枠を分け、各プールは同時実行2+待機1まで。数値はプール側が実行中、依存先側が待機数を表す。要求列は [${B06_BULKHEAD.requests.join(", ")}]`,
    { ns: ns(["GW"], "visited"), dist: dist() },
  );
  B06_BULKHEAD.requests.forEach((poolId, i) => {
    const pool = B06_BULKHEAD.pools.find((p) => p.id === poolId)!;
    let outcome: string;
    let edgeState: GraphEdgeState = "tree";
    if (running.get(poolId)! < pool.capacity) {
      running.set(poolId, running.get(poolId)! + 1);
      outcome = `実行開始(実行中${running.get(poolId)}/${pool.capacity})`;
    } else if (waiting.get(poolId)! < pool.queue) {
      waiting.set(poolId, waiting.get(poolId)! + 1);
      outcome = `待機キューへ(待機${waiting.get(poolId)}/${pool.queue})`;
      edgeState = "checking";
    } else {
      rejected.set(poolId, rejected.get(poolId)! + 1);
      outcome = `枠も待機も満杯のため即時拒否(累計${rejected.get(poolId)}件)`;
      edgeState = "rejected";
    }
    b.add(
      `要求${i + 1}(プール${poolId}): ${outcome}。${poolId === "B" ? "プールAが飽和していてもBの枠は無傷" : ""}`,
      {
        ns: ns(["GW", `P${poolId}`], "visited"),
        es: es([[`GW`, `P${poolId}`], [`P${poolId}`, `S${poolId}`]], edgeState),
        dist: dist(),
      },
    );
  });
  // Aの1件完了で待機が繰り上がる
  running.set("A", running.get("A")! - 1);
  if (waiting.get("A")! > 0) {
    waiting.set("A", waiting.get("A")! - 1);
    running.set("A", running.get("A")! + 1);
  }
  b.add(
    `プールAの実行が1件完了し、待機していた1件が繰り上がって実行中${running.get("A")}・待機${waiting.get("A")}に。拒否はA側の${rejected.get("A")}件だけで、B側は全て実行できた`,
    { ns: ns(["PA", "PB"], "visited", ns(["SA", "SB"], "settled")), es: es([["PA", "SA"], ["PB", "SB"]], "relaxed"), dist: dist() },
  );
  b.add(
    `結論: 実行中 A=${running.get("A")}・B=${running.get("B")}、拒否 A=${rejected.get("A")}・B=${rejected.get("B")}。船の隔壁のように、1つの依存先の遅延が全体のスレッドを食い尽くすのを防ぐ`,
    { ns: ns(["GW", "PA", "PB", "SA", "SB"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 11. Cache-Aside パターン
// ===========================================================================

export const B06_CACHE_ASIDE = {
  initialDb: { k1: 100, k2: 200 } as Record<string, number>,
  ops: [
    { kind: "read", key: "k1" },
    { kind: "read", key: "k1" },
    { kind: "read", key: "k2" },
    { kind: "write", key: "k1", value: 150 },
    { kind: "read", key: "k1" },
    { kind: "read", key: "k1" },
  ],
} as const;

const CACHE_ASIDE_DS = makeDs(
  [["APP", "アプリ", 0.12, 0.5], ["CACHE", "キャッシュ", 0.48, 0.26], ["DB", "DB", 0.48, 0.78]],
  [["APP", "CACHE"], ["APP", "DB"], ["DB", "CACHE"]],
  true,
);

function cacheAsideSteps(): GraphFrame[] {
  const b = new B(CACHE_ASIDE_DS);
  const db = new Map(Object.entries(B06_CACHE_ASIDE.initialDb));
  const cache = new Map<string, number>();
  let dbLoads = 0;
  let hits = 0;
  const dist = (): Record<string, number> => ({ CACHE: cache.size, DB: dbLoads, APP: hits });
  b.add(
    `初期状態(固定シナリオの状態機械): DBに k1=${db.get("k1")}、k2=${db.get("k2")}、キャッシュは空。数値はキャッシュ件数・DB読み込み回数・ヒット回数。読みは「キャッシュ→無ければDB→キャッシュへ格納」`,
    { ns: ns(["APP"], "visited"), dist: dist() },
  );
  for (const op of B06_CACHE_ASIDE.ops) {
    if (op.kind === "write") {
      db.set(op.key, op.value);
      const had = cache.delete(op.key);
      b.add(
        `書き込み ${op.key}=${op.value}: DBを更新し、キャッシュの古い ${op.key} を${had ? "無効化" : "（元々無し）"}。次回読みで最新値を取り直す`,
        { ns: ns(["APP"], "visited", ns(["DB"], "settled")), es: es([["APP", "DB"]], "relaxed", es([["APP", "CACHE"]], "rejected")), dist: dist() },
      );
      continue;
    }
    if (cache.has(op.key)) {
      hits++;
      b.add(
        `読み ${op.key}: キャッシュヒットで値${cache.get(op.key)} を返す(DB読み込みは${dbLoads}回のまま、ヒット${hits}回目)`,
        { ns: ns(["APP"], "visited", ns(["CACHE"], "settled")), es: es([["APP", "CACHE"]], "tree"), dist: dist() },
      );
    } else {
      dbLoads++;
      const value = db.get(op.key)!;
      cache.set(op.key, value);
      b.add(
        `読み ${op.key}: キャッシュミス → DBから値${value} を読み(DB読み込み${dbLoads}回目)、キャッシュへ格納して返す`,
        { ns: ns(["APP"], "visited", ns(["DB", "CACHE"], "settled")), es: es([["APP", "DB"], ["DB", "CACHE"]], "checking"), dist: dist() },
      );
    }
  }
  b.add(
    `結論: DB読み込み${dbLoads}回・ヒット${hits}回、キャッシュには${cache.size}件 {${[...cache].map(([k, v]) => `${k}:${v}`).join(", ")}}。古い値を避ける鍵は書き込み時の無効化で、無効化失敗や書き戻し競合への備えと同時ミスの集中(スタンピード)対策は別途要る`,
    { ns: ns(["APP", "CACHE", "DB"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 12. Sidecar パターン
// ===========================================================================

export const B06_SIDECAR = {
  // appFailsFirst: 1回目の試行でアプリが失敗し、サイドカーが再試行する
  requests: [
    { id: "r1", appFailsFirst: true },
    { id: "r2", appFailsFirst: false },
    { id: "r3", appFailsFirst: false },
  ],
} as const;

const SIDECAR_DS = makeDs(
  [["CL", "呼び出し側", 0.08, 0.5], ["SC", "サイドカー", 0.4, 0.5], ["APP", "アプリ本体", 0.72, 0.32],
   ["MET", "メトリクス", 0.72, 0.78]],
  [["CL", "SC"], ["SC", "APP"], ["SC", "MET"]],
  true,
);

function sidecarSteps(): GraphFrame[] {
  const b = new B(SIDECAR_DS);
  let attempts = 0;
  let succeeded = 0;
  let metrics = 0;
  const dist = (): Record<string, number> => ({ SC: attempts, APP: succeeded, MET: metrics });
  b.add(
    `初期状態(固定シナリオの状態機械): アプリの隣にサイドカーを置き、認証付与・再試行・メトリクスを肩代わりさせる。数値は試行回数・成功件数・記録したメトリクス数`,
    { ns: ns(["CL", "SC"], "visited"), dist: dist() },
  );
  for (const req of B06_SIDECAR.requests) {
    attempts++;
    metrics++;
    b.add(
      `${req.id}: サイドカーが認証情報を付け、メトリクスを記録してアプリへ転送(試行${attempts}回目)。アプリ本体は横断的関心事を知らない`,
      { ns: ns(["CL", "SC"], "visited"), es: es([["CL", "SC"], ["SC", "APP"], ["SC", "MET"]], "checking"), dist: dist() },
    );
    if (req.appFailsFirst) {
      attempts++;
      metrics++;
      b.add(
        `${req.id}: アプリが一時的に失敗。サイドカーが再試行し(試行${attempts}回目)、今度は成功。呼び出し側からは1回の要求に見える`,
        { ns: ns(["SC"], "visited", ns(["APP"], "settled")), es: es([["SC", "APP"]], "relaxed"), dist: dist() },
      );
    }
    succeeded++;
    b.add(
      `${req.id} 完了(成功${succeeded}/${B06_SIDECAR.requests.length}件)。サイドカーは言語を問わず同じ部品を使い回せる`,
      { ns: ns(["SC"], "visited", ns(["APP", "MET"], "settled")), es: es([["SC", "APP"]], "tree"), dist: dist() },
    );
  }
  b.add(
    `結論: 要求${B06_SIDECAR.requests.length}件に対し試行${attempts}回・成功${succeeded}件・メトリクス${metrics}件。代償はプロセスが増える運用コストと、経由によるわずかな遅延`,
    { ns: ns(["CL", "SC", "APP", "MET"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 13. Multi-Paxos
// ===========================================================================

export const B06_MULTI_PAXOS = {
  acceptors: ["A", "B", "C"],
  slots: [
    { slot: 1, value: "X" },
    { slot: 2, value: "Y" },
    { slot: 3, value: "Z" },
  ],
  leaderBallot: 1,
} as const;

const MULTI_PAXOS_DS = makeDs(
  [["L", "リーダー", 0.5, 0.12], ...row(["A", "B", "C"], { A: "受付A", B: "受付B", C: "受付C" }, 0.68)],
  [["L", "A"], ["L", "B"], ["L", "C"]],
  true,
);

function multiPaxosSteps(): GraphFrame[] {
  const b = new B(MULTI_PAXOS_DS);
  const n = B06_MULTI_PAXOS.acceptors.length;
  const majority = Math.floor(n / 2) + 1;
  const promised = new Map(B06_MULTI_PAXOS.acceptors.map((a) => [a, 0]));
  const accepted = new Map<string, Map<number, string>>(
    B06_MULTI_PAXOS.acceptors.map((a) => [a, new Map()]),
  );
  let messages = 0;
  const dist = (): Record<string, number> => ({
    L: messages,
    ...Object.fromEntries(B06_MULTI_PAXOS.acceptors.map((a) => [a, accepted.get(a)!.size])),
  });
  b.add(
    `初期状態(固定シナリオの状態機械): 受付${n}台、過半数は${majority}台。リーダーは最初に1回だけ Prepare して、以降のスロットは Accept だけで決める。数値はリーダーの送信数と各受付の受理スロット数`,
    { ns: ns(["L"], "visited"), dist: dist() },
  );
  // Prepare フェーズ(1回だけ)
  let promises = 0;
  for (const a of B06_MULTI_PAXOS.acceptors) {
    messages++;
    if (B06_MULTI_PAXOS.leaderBallot > promised.get(a)!) {
      promised.set(a, B06_MULTI_PAXOS.leaderBallot);
      promises++;
    }
    b.add(
      `Prepare(ballot=${B06_MULTI_PAXOS.leaderBallot})を ${a} へ: ${a} は「これより小さい ballot は受けない」と約束(約束${promises}/${n}台)`,
      { ns: ns(["L"], "visited", ns([a], "settled")), es: es([["L", a]], "checking"), dist: dist() },
    );
  }
  b.add(
    `過半数${majority}台以上の約束が揃い、リーダーが確立。以後のスロットでは Prepare を省略できるのが Multi-Paxos の要点`,
    { ns: ns(["L", ...B06_MULTI_PAXOS.acceptors], "settled"), dist: dist() },
  );
  for (const { slot, value } of B06_MULTI_PAXOS.slots) {
    let acks = 0;
    for (const a of B06_MULTI_PAXOS.acceptors) {
      messages++;
      if (B06_MULTI_PAXOS.leaderBallot >= promised.get(a)!) {
        accepted.get(a)!.set(slot, value);
        acks++;
      }
      if (acks === majority) {
        b.add(
          `スロット${slot} に値${value} を Accept 提案: ${a} までの受理で過半数${majority}台に達し、スロット${slot}=${value} が確定(Prepare なしの1往復)`,
          { ns: ns(["L"], "visited", ns(B06_MULTI_PAXOS.acceptors.slice(0, acks), "settled")), es: es(B06_MULTI_PAXOS.acceptors.slice(0, acks).map((x) => ["L", x] as const), "tree"), dist: dist() },
        );
      }
    }
  }
  const rounds = 1 + B06_MULTI_PAXOS.slots.length;
  const basicRounds = B06_MULTI_PAXOS.slots.length * 2;
  b.add(
    `結論: スロットは ${B06_MULTI_PAXOS.slots.map((s) => `${s.slot}:${s.value}`).join("、")} と確定。リーダー送信は計${messages}通(全受付へ送る分を含む)で、往復数は Prepare 1回+Accept ${B06_MULTI_PAXOS.slots.length}回=${rounds}往復。毎回 Prepare する素朴な Paxos の${basicRounds}往復より少ない。リーダーが落ちたら新リーダーが大きい ballot で Prepare し直す`,
    { ns: ns(["L", ...B06_MULTI_PAXOS.acceptors], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 14. Hybrid Logical Clock
// ===========================================================================

export const B06_HLC = {
  // physical: その時点の物理時計、kind: local=局所イベント / send / recv(直前の送信を受ける)
  events: [
    { node: "A", kind: "local", physical: 10 },
    { node: "A", kind: "send", physical: 11 },
    { node: "B", kind: "recv", physical: 5 },
    { node: "B", kind: "local", physical: 6 },
    { node: "B", kind: "send", physical: 20 },
    { node: "C", kind: "recv", physical: 15 },
    { node: "C", kind: "local", physical: 15 },
  ],
} as const;

const HLC_DS = makeDs(
  [["A", "A", 0.16, 0.6], ["B", "B", 0.5, 0.24], ["C", "C", 0.84, 0.6]],
  [["A", "B"], ["B", "C"]],
  true,
);

function hybridLogicalClockSteps(): GraphFrame[] {
  const b = new B(HLC_DS);
  // HLC: (l, c) l=物理時刻に近い成分、c=論理カウンタ
  const clock = new Map<string, { l: number; c: number }>([
    ["A", { l: 0, c: 0 }], ["B", { l: 0, c: 0 }], ["C", { l: 0, c: 0 }],
  ]);
  let lastSent: { l: number; c: number } | null = null;
  let lastSender = "";
  const fmt = (node: string): string => `(${clock.get(node)!.l},${clock.get(node)!.c})`;
  const dist = (): Record<string, number> =>
    Object.fromEntries([...clock].map(([k, v]) => [k, v.l * 100 + v.c]));
  b.add(
    `初期状態(固定シナリオの状態機械): 各ノードの時計は (l,c) の組で、数値は l×100+c で表示。物理時計がずれていても因果順序を保ち、ずれが有界なら l は物理時刻の近くに保たれる`,
    { ns: ns(["A", "B", "C"], "visited"), dist: dist() },
  );
  for (const ev of B06_HLC.events) {
    const cur = clock.get(ev.node)!;
    if (ev.kind === "recv" && lastSent) {
      const l = Math.max(cur.l, lastSent.l, ev.physical);
      let c: number;
      if (l === cur.l && l === lastSent.l) c = Math.max(cur.c, lastSent.c) + 1;
      else if (l === cur.l) c = cur.c + 1;
      else if (l === lastSent.l) c = lastSent.c + 1;
      else c = 0;
      clock.set(ev.node, { l, c });
      b.add(
        `${ev.node} が ${lastSender} の送信(${lastSent.l},${lastSent.c})を受信(物理時計は${ev.physical}と遅れている): l=max(自${cur.l}, 送信${lastSent.l}, 物理${ev.physical})=${l}、c=${c} → ${fmt(ev.node)}。送信より必ず後になる`,
        { ns: ns([ev.node], "settled", ns([lastSender], "visited")), es: es([[lastSender, ev.node]], "tree"), dist: dist() },
      );
    } else {
      const l = Math.max(cur.l, ev.physical);
      const c = l === cur.l ? cur.c + 1 : 0;
      clock.set(ev.node, { l, c });
      if (ev.kind === "send") {
        lastSent = { l, c };
        lastSender = ev.node;
      }
      b.add(
        `${ev.node} の${ev.kind === "send" ? "送信" : "局所イベント"}(物理時計${ev.physical}): l=max(自${cur.l}, 物理${ev.physical})=${l}、${l === cur.l ? `物理が進んでいないので c を+1して${c}` : "物理が進んだので c=0"} → ${fmt(ev.node)}`,
        { ns: ns([ev.node], "visited"), dist: dist() },
      );
    }
  }
  b.add(
    `結論: 最終時計は A=${fmt("A")}、B=${fmt("B")}、C=${fmt("C")}。物理時計が遅れた B の受信でも因果が逆転せず、この例では l は物理時刻のずれの範囲に収まる`,
    { ns: ns(["A", "B", "C"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 15. Causal Broadcast
// ===========================================================================

export const B06_CAUSAL = {
  nodes: ["A", "B", "C"],
  // C への到着順: m2(B発、m1に依存)が m1(A発)より先に届く
  arrivalsAtC: [
    { msg: "m2", from: "B", clock: [1, 1, 0] },
    { msg: "m1", from: "A", clock: [1, 0, 0] },
    { msg: "m3", from: "A", clock: [2, 0, 0] },
  ],
} as const;

// 左=送信者、中=メッセージ(因果順に上からm1,m2,m3。辺ラベルは到着順と
// ベクタクロック)、右=保留バッファ→Cの配送。m1→m2の辺が因果依存。
const CAUSAL_DS = makeDs(
  [["A", "A送信", 0.07, 0.14], ["B", "B送信", 0.07, 0.86],
   ["m1", "m1", 0.38, 0.14], ["m2", "m2", 0.38, 0.5], ["m3", "m3", 0.38, 0.86],
   ["BUF", "保留", 0.68, 0.5], ["C", "C配送", 0.93, 0.5]],
  [["A", "m1"], ["B", "m2"], ["A", "m3"], ["m1", "m2"],
   ["m1", "BUF"], ["m2", "BUF"], ["m3", "BUF"], ["BUF", "C"]],
  true,
);

function causalBroadcastSteps(): GraphFrame[] {
  const b = new B(CAUSAL_DS);
  const deliveredClock = [0, 0, 0]; // C が配送済みのベクタクロック
  const buffer: { msg: string; from: string; clock: readonly number[] }[] = [];
  const delivered: string[] = [];
  const senderIndex = (from: string): number => B06_CAUSAL.nodes.indexOf(from as "A" | "B" | "C");
  const deliverable = (m: { from: string; clock: readonly number[] }): boolean => {
    const s = senderIndex(m.from);
    // 送信者の通番が次に期待する値で、他ノード分は配送済み以下
    return m.clock.every((v, i) => (i === s ? v === deliveredClock[i] + 1 : v <= deliveredClock[i]));
  };
  const dist = (): Record<string, number> => ({ C: delivered.length, BUF: buffer.length });
  const clockOf = (msg: string): string => {
    const m = B06_CAUSAL.arrivalsAtC.find((a) => a.msg === msg)!;
    return `[${m.clock.join(",")}]`;
  };
  const baseLabels = {
    "A>m1": "A発", "B>m2": "B発", "A>m3": "A発",
    "m1>m2": "m1を見て送信",
    "m1>BUF": `到着2番${clockOf("m1")}`,
    "m2>BUF": `到着1番${clockOf("m2")}`,
    "m3>BUF": `到着3番${clockOf("m3")}`,
  };
  const msgStates = (focus?: string): Record<string, GraphNodeState> =>
    ns(delivered, "settled", ns(buffer.map((m) => m.msg), "visited",
      ns(["A", "B", ...(focus ? [focus] : [])], "visited")));
  b.add(
    `初期状態(固定シナリオの状態機械): 中段は因果順(m1→m2→m3)だが、Cへの到着順は辺ラベルの通り m2,m1,m3 と乱れる。m2はm1を見たBが送ったので、m1より先に配送してはいけない。Cの配送済みクロックは[0,0,0]`,
    { ns: ns(["A", "B", "C"], "visited"), dist: dist(), labels: el(CAUSAL_DS, baseLabels) },
  );
  const tryDeliver = (): void => {
    let progressed = true;
    while (progressed) {
      progressed = false;
      const idx = buffer.findIndex(deliverable);
      if (idx >= 0) {
        const [m] = buffer.splice(idx, 1);
        deliveredClock[senderIndex(m.from)]++;
        delivered.push(m.msg);
        progressed = true;
        b.add(
          `${m.msg}(クロック${clockOf(m.msg)})は依存が揃ったので保留からCへ配送。配送順は [${delivered.join(", ")}]、Cのクロックは [${deliveredClock.join(",")}]、保留は${buffer.length}件`,
          {
            ns: ns(["C"], "settled", msgStates()),
            es: es([["BUF", "C"], [`${m.msg}`, "BUF"]], "relaxed"),
            dist: dist(),
            labels: el(CAUSAL_DS, { ...baseLabels, "BUF>C": `配送${delivered.join("→")}` }),
          },
        );
      }
    }
  };
  for (const arrival of B06_CAUSAL.arrivalsAtC) {
    buffer.push(arrival);
    if (deliverable(arrival)) {
      b.add(
        `${arrival.msg}(${arrival.from}発、クロック[${arrival.clock.join(",")}])がCに到着し保留判定へ(判定中の保留は${buffer.length}件)。依存は揃っているので次に配送できる`,
        {
          ns: msgStates("C"),
          es: es([[arrival.msg, "BUF"]], "checking"),
          dist: dist(),
          labels: el(CAUSAL_DS, baseLabels),
        },
      );
    } else {
      b.add(
        `${arrival.msg}(${arrival.from}発、クロック[${arrival.clock.join(",")}])が先に到着したが、依存するm1が未配送(Cは[${deliveredClock.join(",")}])のため保留バッファへ。即配送すると因果が逆転する`,
        {
          ns: ns(["BUF"], "visited", msgStates("C")),
          es: es([[arrival.msg, "BUF"]], "rejected", es([["m1", "m2"]], "checking")),
          dist: dist(),
          labels: el(CAUSAL_DS, { ...baseLabels, [`${arrival.msg}>BUF`]: "保留!" }),
        },
      );
    }
    tryDeliver();
  }
  b.add(
    `結論: C の配送順は [${delivered.join(", ")}] で因果順序を守り、保留は${buffer.length}件。並行なメッセージ同士の順序はノードごとに違ってよいのが全順序との違い`,
    {
      ns: ns(["A", "B", "C", ...delivered], "settled"),
      es: es([["BUF", "C"], ["m1", "m2"]], "tree"),
      dist: dist(),
      labels: el(CAUSAL_DS, { ...baseLabels, "BUF>C": `配送${delivered.join("→")}` }),
    },
  );
  return b.frames;
}

// ===========================================================================
// 16. Total Order Broadcast
// ===========================================================================

export const B06_TOTAL_ORDER = {
  nodes: ["A", "B", "C"],
  // シーケンサが割り当てる全順序
  sequence: [
    { seq: 1, msg: "m1" },
    { seq: 2, msg: "m2" },
    { seq: 3, msg: "m3" },
  ],
  // ノードBへの到着順(順序が乱れて届く)
  arrivalsAtB: [2, 3, 1],
} as const;

// 左=シーケンサ(通番付与)、中=通番付きメッセージ、右=A/B/C。
// Bへの到着順は辺ラベルの通り乱れるが、配送は通番順に揃える。
const TOTAL_ORDER_DS = makeDs(
  [["SEQ", "通番付与", 0.08, 0.5],
   ["m1", "#1 m1", 0.4, 0.14], ["m2", "#2 m2", 0.4, 0.5], ["m3", "#3 m3", 0.4, 0.86],
   ["A", "A", 0.72, 0.14], ["B", "B", 0.72, 0.5], ["C", "C", 0.72, 0.86],
   ["OUT", "B配送順", 0.94, 0.5]],
  [["SEQ", "m1"], ["SEQ", "m2"], ["SEQ", "m3"],
   ["m1", "B"], ["m2", "B"], ["m3", "B"],
   ["SEQ", "A"], ["SEQ", "C"], ["B", "OUT"]],
  true,
);

function totalOrderBroadcastSteps(): GraphFrame[] {
  const b = new B(TOTAL_ORDER_DS);
  const msgOf = new Map<number, string>(B06_TOTAL_ORDER.sequence.map((s) => [s.seq, s.msg]));
  const arrivalRank = new Map(B06_TOTAL_ORDER.arrivalsAtB.map((seq, i) => [seq, i + 1]));
  const baseLabels = {
    "SEQ>m1": "通番1", "SEQ>m2": "通番2", "SEQ>m3": "通番3",
    "m1>B": `到着${arrivalRank.get(1)}番`, "m2>B": `到着${arrivalRank.get(2)}番`, "m3>B": `到着${arrivalRank.get(3)}番`,
    "SEQ>A": "同じ順序", "SEQ>C": "同じ順序",
  };
  b.add(
    `初期状態(固定シナリオの状態機械): シーケンサが通番を割り当て、全ノードが同じ順序で配送する。Bへの到着順は [${B06_TOTAL_ORDER.arrivalsAtB.map((s) => msgOf.get(s)).join(", ")}] と乱れている(中段の辺ラベル)`,
    { ns: ns(["SEQ"], "visited"), dist: { SEQ: 0, B: 0 }, labels: el(TOTAL_ORDER_DS, baseLabels) },
  );
  for (const { seq, msg } of B06_TOTAL_ORDER.sequence) {
    b.add(
      `シーケンサが ${msg} に通番${seq} を割り当てて全ノードへ配信。全員の配送順は通番順で一致する約束になる`,
      {
        ns: ns([msg], "settled", ns(["SEQ"], "visited")),
        es: es([["SEQ", msg]], "checking"),
        dist: { SEQ: seq, B: 0 },
        labels: el(TOTAL_ORDER_DS, baseLabels),
      },
    );
  }
  let nextExpected: number = 1;
  const buffer = new Set<number>();
  const delivered: string[] = [];
  for (const seq of B06_TOTAL_ORDER.arrivalsAtB) {
    buffer.add(seq);
    if (seq !== nextExpected) {
      b.add(
        `Bに通番${seq}(${msgOf.get(seq)})が到着したが、次に配送すべきは通番${nextExpected}。順序を守るため保留する(保留${buffer.size}件、右端の配送順はまだ空)`,
        {
          ns: ns(["B", msgOf.get(seq)!], "visited"),
          es: es([[msgOf.get(seq)!, "B"]], "rejected"),
          dist: { SEQ: B06_TOTAL_ORDER.sequence.length, B: delivered.length },
          labels: el(TOTAL_ORDER_DS, { ...baseLabels, [`${msgOf.get(seq)}>B`]: "保留!" }),
        },
      );
      continue;
    }
    while (buffer.has(nextExpected)) {
      buffer.delete(nextExpected);
      delivered.push(msgOf.get(nextExpected)!);
      b.add(
        `${nextExpected === seq ? `Bに通番${seq}が到着し、保留分と合わせて` : "保留していた"}通番${nextExpected}(${msgOf.get(nextExpected)})を配送。配送済みは [${delivered.join(", ")}]`,
        {
          ns: ns(["B", "OUT"], "settled", ns(["SEQ"], "visited")),
          es: es([[msgOf.get(nextExpected)!, "B"], ["B", "OUT"]], "tree"),
          dist: { SEQ: B06_TOTAL_ORDER.sequence.length, B: delivered.length },
          labels: el(TOTAL_ORDER_DS, { ...baseLabels, "B>OUT": delivered.join("→") }),
        },
      );
      nextExpected++;
    }
  }
  b.add(
    `結論: B の配送順は [${delivered.join(", ")}] で、A・C も同じ順序になる。状態機械複製の土台だが、シーケンサが単一障害点・ボトルネックになり得る`,
    {
      ns: ns(["SEQ", "A", "B", "C", "OUT", "m1", "m2", "m3"], "settled"),
      es: es([["B", "OUT"], ["SEQ", "A"], ["SEQ", "C"]], "tree"),
      dist: { SEQ: B06_TOTAL_ORDER.sequence.length, B: delivered.length },
      labels: el(TOTAL_ORDER_DS, { ...baseLabels, "B>OUT": delivered.join("→") }),
    },
  );
  return b.frames;
}

// ===========================================================================
// 17. Anti-Entropy Replication
// ===========================================================================

export const B06_ANTI_ENTROPY = {
  keys: ["k1", "k2", "k3"],
  // 各レプリカのキーごとのバージョン(大きいほど新しい)
  initial: {
    A: [2, 1, 1],
    B: [1, 3, 1],
    C: [1, 1, 4],
  } as Record<string, number[]>,
  // 同期ペアの順序
  pairs: [["A", "B"], ["B", "C"], ["A", "C"]] as [string, string][],
} as const;

const ANTI_ENTROPY_DS = makeDs(
  [["A", "A", 0.18, 0.68], ["B", "B", 0.5, 0.2], ["C", "C", 0.82, 0.68]],
  [["A", "B"], ["B", "C"], ["A", "C"]],
  false,
);

function antiEntropySteps(): GraphFrame[] {
  const b = new B(ANTI_ENTROPY_DS);
  const versions = new Map(
    Object.entries(B06_ANTI_ENTROPY.initial).map(([k, v]) => [k, [...v]]),
  );
  const fmt = (node: string): string =>
    B06_ANTI_ENTROPY.keys.map((k, i) => `${k}:v${versions.get(node)![i]}`).join(" ");
  const digest = (node: string): number => versions.get(node)!.reduce((s, v) => s + v, 0);
  const dist = (): Record<string, number> =>
    Object.fromEntries([...versions.keys()].map((n) => [n, digest(n)]));
  b.add(
    `初期状態(固定シナリオの状態機械): 各レプリカが別々のキーを更新済み(A: ${fmt("A")} / B: ${fmt("B")} / C: ${fmt("C")})。数値はバージョン合計(ダイジェスト代わり)。ペアごとに差分だけ交換する`,
    { ns: ns(["A", "B", "C"], "visited"), dist: dist() },
  );
  let transferred = 0;
  for (const [x, y] of B06_ANTI_ENTROPY.pairs) {
    const vx = versions.get(x)!;
    const vy = versions.get(y)!;
    const diffs: string[] = [];
    B06_ANTI_ENTROPY.keys.forEach((key, i) => {
      if (vx[i] !== vy[i]) {
        const newer = Math.max(vx[i], vy[i]);
        diffs.push(`${key} は v${newer} 側からコピー`);
        vx[i] = newer;
        vy[i] = newer;
        transferred++;
      }
    });
    b.add(
      `${x} と ${y} がダイジェストを比べ、差のある ${diffs.length}件(${diffs.join("、") || "なし"})だけを転送して両者を揃える。${x}: ${fmt(x)} / ${y}: ${fmt(y)}`,
      { ns: ns([x, y], "settled"), es: es([[x, y]], diffs.length ? "relaxed" : "tree"), dist: dist() },
    );
  }
  const converged = ["A", "B", "C"].every(
    (n) => JSON.stringify(versions.get(n)) === JSON.stringify(versions.get("A")),
  );
  b.add(
    `結論: 全レプリカが ${fmt("A")} に収束(${converged ? "一致" : "不一致"})、転送は合計${transferred}件。障害や分断でずれた複製を、定期的な差分交換でじわじわ直すのが狙い`,
    { ns: ns(["A", "B", "C"], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 18. Read Repair
// ===========================================================================

export const B06_READ_REPAIR = {
  replicas: ["A", "B", "C", "D"],
  initialVersion: { A: 2, B: 2, C: 1, D: 1 } as Record<string, number>,
  readFrom: ["B", "C", "D"],
} as const;

const READ_REPAIR_DS = makeDs(
  [["CL", "クライアント", 0.5, 0.1], ...row(["A", "B", "C", "D"], {}, 0.68)],
  [["CL", "A"], ["CL", "B"], ["CL", "C"], ["CL", "D"]],
  true,
);

function readRepairSteps(): GraphFrame[] {
  const b = new B(READ_REPAIR_DS);
  const version = new Map(Object.entries(B06_READ_REPAIR.initialVersion));
  const dist = (): Record<string, number> => Object.fromEntries(version);
  b.add(
    `初期状態(固定シナリオの状態機械): レプリカの版は ${B06_READ_REPAIR.replicas.map((r) => `${r}=v${version.get(r)}`).join("、")}。読み込みは ${B06_READ_REPAIR.readFrom.join("・")} の${B06_READ_REPAIR.readFrom.length}台から集める`,
    { ns: ns(["CL"], "visited"), dist: dist() },
  );
  const seen: string[] = [];
  for (const r of B06_READ_REPAIR.readFrom) {
    seen.push(r);
    b.add(
      `${r} から v${version.get(r)} が返る(集まった版は [${seen.map((x) => version.get(x)).join(", ")}])`,
      { ns: ns(seen, "visited", ns(["CL"], "visited")), es: es(seen.map((x) => ["CL", x] as const), "checking"), dist: dist() },
    );
  }
  const newest = Math.max(...B06_READ_REPAIR.readFrom.map((r) => version.get(r)!));
  const stale = B06_READ_REPAIR.readFrom.filter((r) => version.get(r)! < newest);
  b.add(
    `最大版 v${newest} を採用してクライアントへ返す。同時に、古かった ${stale.join("・")}(${stale.length}台)が判明した`,
    { ns: ns(["CL"], "visited", ns(stale, "visited")), es: es(B06_READ_REPAIR.readFrom.map((x) => ["CL", x] as const), "tree"), dist: dist() },
  );
  for (const r of stale) {
    version.set(r, newest);
    b.add(
      `リードリペア: ${r} へ v${newest} を書き戻す。読みのついでに遅れた複製が追いつく`,
      { ns: ns([r], "settled", ns(["CL"], "visited")), es: es([["CL", r]], "relaxed"), dist: dist() },
    );
  }
  const remainingStale = B06_READ_REPAIR.replicas.filter((r) => version.get(r)! < newest);
  const nonParticipants = B06_READ_REPAIR.replicas.filter(
    (r) => !(B06_READ_REPAIR.readFrom as readonly string[]).includes(r),
  );
  b.add(
    `結論: 読みに参加した台は全て v${newest} になった。参加しなかった ${nonParticipants.join("・")} はこの読みでは直らない${remainingStale.length > 0 ? `(${remainingStale.join("・")} は古いまま)` : `(この例では最初から v${newest} だった)`}。古いままの台は次に読まれるか anti-entropy で直る。よく読まれるデータほど早く直るのが特徴`,
    { ns: ns(["CL", ...B06_READ_REPAIR.readFrom], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 19. Chain Replication
// ===========================================================================

export const B06_CHAIN = {
  chain: ["HEAD", "MID", "TAIL"],
  writes: [
    { version: 1, value: 100 },
    { version: 2, value: 150 },
  ],
} as const;

const CHAIN_DS = makeDs(
  [["CL", "クライアント", 0.08, 0.5], ["HEAD", "頭", 0.34, 0.5], ["MID", "中間", 0.6, 0.5], ["TAIL", "尾", 0.86, 0.5]],
  [["CL", "HEAD"], ["HEAD", "MID"], ["MID", "TAIL"], ["TAIL", "CL"]],
  true,
);

function chainReplicationSteps(): GraphFrame[] {
  const b = new B(CHAIN_DS);
  const version = new Map(B06_CHAIN.chain.map((n) => [n, 0]));
  const dist = (): Record<string, number> => Object.fromEntries(version);
  b.add(
    `初期状態(固定シナリオの状態機械): 書き込みは頭→中間→尾と流れ、尾まで届いて初めて確定する。読みは尾から。数値は各ノードの版`,
    { ns: ns(["CL"], "visited"), dist: dist() },
  );
  for (const write of B06_CHAIN.writes) {
    for (const node of B06_CHAIN.chain) {
      version.set(node, write.version);
      const isTail = node === "TAIL";
      b.add(
        isTail
          ? `書き込み v${write.version}(値${write.value})が尾に到達: 全ノードが v${write.version} になり、ここで初めてクライアントへ完了を返す`
          : `書き込み v${write.version}(値${write.value})が ${node === "HEAD" ? "頭" : "中間"} に到達し次へ転送。まだ尾は v${version.get("TAIL")} なので未確定`,
        {
          ns: ns(B06_CHAIN.chain.filter((n) => version.get(n) === write.version), isTail ? "settled" : "visited", ns(["CL"], "visited")),
          es: es(node === "HEAD" ? [["CL", "HEAD"]] : node === "MID" ? [["HEAD", "MID"]] : [["MID", "TAIL"]], isTail ? "tree" : "checking"),
          dist: dist(),
        },
      );
    }
    b.add(
      `読み込みは尾から v${version.get("TAIL")} を返す。確定済みの最新版だけが見える(障害検出と構成変更が正しく行われる前提で強い整合性になる)`,
      { ns: ns(["TAIL"], "settled", ns(["CL"], "visited")), es: es([["TAIL", "CL"]], "tree"), dist: dist() },
    );
  }
  b.add(
    `結論: 全ノードが v${version.get("TAIL")} で一致。書き込み遅延はチェーン長に比例する代わりに、読みは尾1台で済み、障害時は構成変更で尾/頭を切り替えて継続する`,
    { ns: ns(["CL", ...B06_CHAIN.chain], "settled"), dist: dist() },
  );
  return b.frames;
}

// ===========================================================================
// 20. Write-Ahead Logging
// ===========================================================================

export const B06_WAL = {
  // tx: トランザクション、apply済みか、commit記録があるか
  records: [
    { lsn: 1, tx: "T1", key: "x", value: 10, commit: true },
    { lsn: 2, tx: "T2", key: "y", value: 20, commit: true },
    { lsn: 3, tx: "T3", key: "x", value: 99, commit: false },
  ],
  appliedBeforeCrash: [1] as readonly number[],
} as const;

// 上段=LSN順のレコード列(確定/未確定)、下段=Tx→WAL→ページの順序と復旧。
// 「先にWAL、後でページ」という順序そのものを辺ラベルで示す。
const WAL_DS = makeDs(
  [["L1", "LSN1確定", 0.14, 0.14], ["L2", "LSN2確定", 0.42, 0.14],
   ["L3", "LSN3未確定", 0.7, 0.14], ["CRASH", "障害", 0.93, 0.14],
   ["TX", "Tx", 0.1, 0.84], ["WAL", "WAL", 0.38, 0.84],
   ["PAGE", "ページ", 0.66, 0.84], ["REC", "復旧", 0.93, 0.84]],
  [["L1", "L2"], ["L2", "L3"], ["L3", "CRASH"],
   ["TX", "WAL"], ["WAL", "L1"], ["WAL", "L2"], ["WAL", "L3"],
   ["WAL", "PAGE"], ["WAL", "REC"], ["REC", "PAGE"], ["L3", "REC"]],
  true,
);

function writeAheadLoggingSteps(): GraphFrame[] {
  const b = new B(WAL_DS);
  const page = new Map<string, number>();
  const logged: number[] = [];
  const applied = new Set<number>();
  const pageText = (): string =>
    page.size ? [...page].map(([k, v]) => `${k}=${v}`).join(", ") : "空";
  const dist = (): Record<string, number> => ({ WAL: logged.length, PAGE: applied.size });
  const baseLabels = {
    "L1>L2": "LSN順", "L2>L3": "LSN順",
    "TX>WAL": "①先に書く", "WAL>PAGE": "②後で反映",
    "WAL>L1": "x=10", "WAL>L2": "y=20", "WAL>L3": "x=99",
    "WAL>REC": "読む", "REC>PAGE": "redo", "L3>REC": "未確定?", "L3>CRASH": "障害",
  };
  b.add(
    `初期状態(固定シナリオの状態機械): データページを変更する前に、変更内容をWALへ追記して永続化する(下段の①→②の順序)。上段はLSN順のレコード、数値はWAL件数とページ反映件数`,
    { ns: ns(["TX", "WAL"], "visited"), dist: dist(), labels: el(WAL_DS, baseLabels) },
  );
  for (const rec of B06_WAL.records) {
    logged.push(rec.lsn);
    b.add(
      `LSN${rec.lsn}: ${rec.tx} の「${rec.key}=${rec.value}」${rec.commit ? "とコミット記録" : "(コミット記録なし)"}をWALへ追記。ページはまだ ${pageText()}`,
      {
        ns: ns([`L${rec.lsn}`], "settled", ns(["TX"], "visited")),
        es: es([["TX", "WAL"], ["WAL", `L${rec.lsn}`]], "tree"),
        dist: dist(),
        labels: el(WAL_DS, baseLabels),
      },
    );
    if (B06_WAL.appliedBeforeCrash.includes(rec.lsn)) {
      page.set(rec.key, rec.value);
      applied.add(rec.lsn);
      b.add(
        `LSN${rec.lsn} をデータページへ反映(${pageText()})。反映はWALの後でよいのが write-ahead の順序`,
        {
          ns: ns(["PAGE", `L${rec.lsn}`], "settled", ns(["WAL"], "visited")),
          es: es([["WAL", "PAGE"]], "relaxed"),
          dist: dist(),
          labels: el(WAL_DS, { ...baseLabels, "WAL>PAGE": `②${rec.key}=${rec.value}反映` }),
        },
      );
    }
  }
  b.add(
    `ここでクラッシュ。ページには LSN${[...applied].join("・")} だけが反映済みで、LSN2・LSN3 は未反映。WALには${logged.length}件が残っているので、そこから復旧できる`,
    {
      ns: ns(["CRASH", "WAL"], "visited"),
      es: es([["L3", "CRASH"], ["WAL", "PAGE"]], "rejected"),
      dist: dist(),
      labels: el(WAL_DS, { ...baseLabels, "L3>CRASH": "クラッシュ" }),
    },
  );
  let redone = 0;
  let discarded = 0;
  for (const rec of B06_WAL.records) {
    if (applied.has(rec.lsn)) continue;
    if (rec.commit) {
      page.set(rec.key, rec.value);
      applied.add(rec.lsn);
      redone++;
      b.add(
        `復旧: LSN${rec.lsn}(${rec.tx})はコミット済みなので redo して ${rec.key}=${rec.value} を反映(${pageText()})`,
        {
          ns: ns(["PAGE", `L${rec.lsn}`], "settled", ns(["REC"], "visited")),
          es: es([["WAL", "REC"], ["REC", "PAGE"]], "relaxed"),
          dist: dist(),
          labels: el(WAL_DS, { ...baseLabels, "WAL>REC": "読む", "REC>PAGE": `redo ${rec.key}=${rec.value}` }),
        },
      );
    } else {
      discarded++;
      b.add(
        `復旧: LSN${rec.lsn}(${rec.tx})はコミット記録が無いので破棄。${rec.key}=${rec.value} は反映されず ${pageText()} のまま`,
        {
          ns: ns([`L${rec.lsn}`, "REC"], "visited"),
          es: es([["L3", "REC"]], "rejected"),
          dist: dist(),
          labels: el(WAL_DS, { ...baseLabels, "L3>REC": "破棄" }),
        },
      );
    }
  }
  b.add(
    `結論: 復旧後のページは ${pageText()}、redo ${redone}件・破棄${discarded}件。チェックポイントで反映済み分を確定すれば WAL の古い部分は捨てられる`,
    {
      ns: ns(["TX", "WAL", "PAGE", "REC", "L1", "L2"], "settled"),
      es: es([["TX", "WAL"], ["WAL", "PAGE"], ["REC", "PAGE"]], "tree"),
      dist: dist(),
      labels: el(WAL_DS, baseLabels),
    },
  );
  return b.frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================

export const ZUKAN4_B06_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "specification-pattern": specificationSteps,
  "repository-pattern": repositorySteps,
  "dependency-injection-pattern": dependencyInjectionSteps,
  "event-bus-pattern": eventBusSteps,
  "publish-subscribe-pattern": publishSubscribeSteps,
  "cqrs-pattern": cqrsSteps,
  "event-sourcing-pattern": eventSourcingSteps,
  "outbox-pattern": outboxSteps,
  "circuit-breaker-pattern": circuitBreakerSteps,
  "bulkhead-pattern": bulkheadSteps,
  "cache-aside-pattern": cacheAsideSteps,
  "sidecar-pattern": sidecarSteps,
  "multi-paxos": multiPaxosSteps,
  "hybrid-logical-clock": hybridLogicalClockSteps,
  "causal-broadcast": causalBroadcastSteps,
  "total-order-broadcast": totalOrderBroadcastSteps,
  "anti-entropy-replication": antiEntropySteps,
  "read-repair": readRepairSteps,
  "chain-replication": chainReplicationSteps,
  "write-ahead-logging": writeAheadLoggingSteps,
};

export const ZUKAN4_B06_DATASETS: Record<string, GraphDataset> = {
  "specification-pattern": SPEC_DS,
  "repository-pattern": REPOSITORY_DS,
  "dependency-injection-pattern": DI_DS,
  "event-bus-pattern": EVENT_BUS_DS,
  "publish-subscribe-pattern": PUBSUB_DS,
  "cqrs-pattern": CQRS_DS,
  "event-sourcing-pattern": EVENT_SOURCING_DS,
  "outbox-pattern": OUTBOX_DS,
  "circuit-breaker-pattern": CIRCUIT_BREAKER_DS,
  "bulkhead-pattern": BULKHEAD_DS,
  "cache-aside-pattern": CACHE_ASIDE_DS,
  "sidecar-pattern": SIDECAR_DS,
  "multi-paxos": MULTI_PAXOS_DS,
  "hybrid-logical-clock": HLC_DS,
  "causal-broadcast": CAUSAL_DS,
  "total-order-broadcast": TOTAL_ORDER_DS,
  "anti-entropy-replication": ANTI_ENTROPY_DS,
  "read-repair": READ_REPAIR_DS,
  "chain-replication": CHAIN_DS,
  "write-ahead-logging": WAL_DS,
};
