// zukan4 b06(graph型、分散・パターン20件)の独立検証。
// 入力定数だけを可視化ファイルから共有し、各シナリオの最終状態を
// このファイルで別に書いた参照計算・不変条件で照合する。

import * as G from "../src/lib/zukan4-b06-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function runZukan4B06Checks({ check, section, checkWellFormed }) {
  section("zukan4-b06: 共通構造(20件)");
  const ids = Object.keys(G.ZUKAN4_B06_VISUALIZERS);
  check("zukan4-b06: 担当20件が全て登録されている", ids.length === 20, `ids=${ids.length}`);
  check(
    "zukan4-b06: visualizers と datasets のキー集合が一致",
    same([...ids].sort(), Object.keys(G.ZUKAN4_B06_DATASETS).sort()),
  );
  for (const id of ids) {
    const frames = G.ZUKAN4_B06_VISUALIZERS[id]();
    const dataset = G.ZUKAN4_B06_DATASETS[id];
    checkWellFormed(id, frames);
    check(
      `${id}: フレーム数が5〜120`,
      frames.length >= 5 && frames.length <= 120,
      `frames=${frames.length}`,
    );
    check(
      `${id}: 全フレームが全頂点・全辺の状態を持ち、座標が0〜1、辺idが一意、description非空`,
      frames.every(
        (f) =>
          Object.keys(f.nodeStates).length === dataset.nodes.length &&
          Object.keys(f.edgeStates).length === dataset.edges.length &&
          dataset.nodes.every((n) => n.id in f.nodeStates && n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1) &&
          typeof f.description === "string" &&
          f.description.length > 0,
      ) && new Set(dataset.edges.map((e) => e.id)).size === dataset.edges.length,
    );
    check(`${id}: 2回生成しても同一(決定的)`, same(G.ZUKAN4_B06_VISUALIZERS[id](), frames));
  }

  // 目視改善5件: 全フレームで全辺分のラベルを持ち、重み"1"の汎用表示に戻らない
  for (const id of ["causal-broadcast", "dependency-injection-pattern", "event-sourcing-pattern", "total-order-broadcast", "write-ahead-logging"]) {
    const frames = G.ZUKAN4_B06_VISUALIZERS[id]();
    const dataset = G.ZUKAN4_B06_DATASETS[id];
    check(
      `${id}: 全フレームに全辺分の辺ラベルと非空ラベルがある`,
      frames.every((f) =>
        Object.keys(f.edgeLabels ?? {}).length === dataset.edges.length &&
        Object.values(f.edgeLabels).some((v) => v !== "")),
    );
  }

  const framesOf = (id) => G.ZUKAN4_B06_VISUALIZERS[id]();
  const lastOf = (id) => framesOf(id).at(-1);

  section("zukan4-b06: 個別の独立照合");

  // ---- Specification: 3条件ANDを直接評価 ----
  {
    const matched = G.B06_SPEC.items
      .filter((i) => i.category === G.B06_SPEC.category && i.price <= G.B06_SPEC.maxPrice && i.stock > 0)
      .map((i) => i.id);
    const last = lastOf("specification-pattern");
    check(
      "specification: 一致集合が直接評価と一致し、3条件満たした件だけ settled",
      same(matched, ["A", "F"]) &&
        G.B06_SPEC.items.every(
          (i) => (last.nodeStates[i.id] === "settled") === matched.includes(i.id),
        ),
      `matched=${matched}`,
    );
  }

  // ---- Repository: 操作列を素朴なMapで再生 ----
  {
    const store = new Map();
    for (const op of G.B06_REPOSITORY.ops) {
      if (op.kind === "save") store.set(op.id, op.price);
      else if (op.kind === "delete") store.delete(op.id);
    }
    const last = lastOf("repository-pattern");
    check(
      "repository: 最終保存件数が独立再生と一致",
      last.distances.REPO === store.size && store.get("u2") === 500 && !store.has("u1"),
      `size=${store.size}`,
    );
  }

  // ---- DI: 寿命ルールから生成個数を数える ----
  {
    // App(transient)×2解決: App2、Repo2、Logger(singleton)1
    const last = lastOf("dependency-injection-pattern");
    check(
      "dependency-injection: 生成個数が Logger=1, Repo=2, App=2",
      last.distances.Logger === 1 && last.distances.Repo === 2 && last.distances.App === 2,
      JSON.stringify(last.distances),
    );
  }

  // ---- Event Bus: 購読状態を追って配送数を数える ----
  {
    const subscribed = new Map(G.B06_EVENT_BUS.handlers.map((h) => [h.id, true]));
    const received = new Map(G.B06_EVENT_BUS.handlers.map((h) => [h.id, 0]));
    for (const ev of G.B06_EVENT_BUS.events) {
      if (ev.kind === "unsubscribe") subscribed.set(ev.handler, false);
      else {
        for (const h of G.B06_EVENT_BUS.handlers) {
          if (h.topic === ev.topic && subscribed.get(h.id)) {
            received.set(h.id, received.get(h.id) + 1);
          }
        }
      }
    }
    const last = lastOf("event-bus-pattern");
    check(
      "event-bus: 受信回数が独立集計と一致(H1=3,H2=1,H3=1)",
      [...received].every(([k, v]) => last.distances[k] === v) &&
        received.get("H1") === 3 && received.get("H2") === 1,
      JSON.stringify([...received]),
    );
  }

  // ---- Pub/Sub: 全員が全通受信し滞留ゼロ ----
  {
    const published = G.B06_PUBSUB.timeline.filter((e) => e.kind === "publish").length;
    const last = lastOf("publish-subscribe-pattern");
    check(
      "publish-subscribe: 全購読者が全通受信し滞留ゼロ",
      G.B06_PUBSUB.subscribers.every((s) => last.distances[s] === published) &&
        last.distances.BR === 0,
      `published=${published}`,
    );
  }

  // ---- CQRS: 書き込み合計と読み取り合計が最終一致 ----
  {
    const write = new Map();
    for (const cmd of G.B06_CQRS.commands) write.set(cmd.id, cmd.amount);
    const total = [...write.values()].reduce((s, v) => s + v, 0);
    const last = lastOf("cqrs-pattern");
    check(
      "cqrs: 最終的に書き込み合計=読み取り合計=400、未反映ゼロ",
      last.distances.WDB === total && last.distances.RDB === total && total === 400 &&
        last.distances.PRJ === 0,
      `total=${total}`,
    );
    // 途中で読み取りが遅れるフレームが存在する
    check(
      "cqrs: 投影遅れ(書き込み≠読み取り)のフレームが存在する",
      framesOf("cqrs-pattern").some((f) => f.distances.WDB !== f.distances.RDB),
    );
  }

  // ---- Event Sourcing: イベント合計とスナップショット再生 ----
  {
    const balance = G.B06_EVENT_SOURCING.events.reduce(
      (s, ev) => s + (ev.kind === "deposit" ? ev.amount : -ev.amount), 0);
    const snapshot = G.B06_EVENT_SOURCING.events
      .slice(0, G.B06_EVENT_SOURCING.snapshotAfter)
      .reduce((s, ev) => s + (ev.kind === "deposit" ? ev.amount : -ev.amount), 0);
    const last = lastOf("event-sourcing-pattern");
    check(
      "event-sourcing: 最終残高100、スナップショット残高120",
      last.distances.AGG === balance && balance === 100 &&
        last.distances.SNAP === snapshot && snapshot === 120,
      `balance=${balance} snapshot=${snapshot}`,
    );
  }

  // ---- Outbox: at-least-once + 冪等で処理件数は注文件数 ----
  {
    const last = lastOf("outbox-pattern");
    check(
      "outbox: 未送信ゼロ、処理済み=注文件数、発行は注文件数+重複1",
      last.distances.DB === 0 &&
        last.distances.CON === G.B06_OUTBOX.orders.length &&
        last.distances.BR === G.B06_OUTBOX.orders.length + 1,
      JSON.stringify(last.distances),
    );
  }

  // ---- Circuit Breaker: 状態機械を独立再生 ----
  {
    let state = "closed";
    let failures = 0;
    let rejected = 0;
    let succeeded = 0;
    for (const ev of G.B06_CIRCUIT_BREAKER.timeline) {
      if (ev === "wait") state = "half-open";
      else if (state === "open") rejected++;
      else if (ev === "fail") {
        failures++;
        if (failures >= G.B06_CIRCUIT_BREAKER.failureThreshold) state = "open";
      } else {
        succeeded++;
        failures = 0;
        state = "closed";
      }
    }
    const last = lastOf("circuit-breaker-pattern");
    check(
      "circuit-breaker: 最終 closed、拒否2件、成功2件(独立再生と一致)",
      state === "closed" && last.distances.CB === 0 &&
        last.distances.CL === rejected && rejected === 2 && succeeded === 2,
      `state=${state} rejected=${rejected} succeeded=${succeeded}`,
    );
    check(
      "circuit-breaker: open(状態1)と half-open(状態2)のフレームが存在する",
      framesOf("circuit-breaker-pattern").some((f) => f.distances.CB === 1) &&
        framesOf("circuit-breaker-pattern").some((f) => f.distances.CB === 2),
    );
  }

  // ---- Bulkhead: プールごとの枠計算 ----
  {
    const simulate = (poolId) => {
      const pool = G.B06_BULKHEAD.pools.find((p) => p.id === poolId);
      let running = 0;
      let waiting = 0;
      let rejected = 0;
      for (const req of G.B06_BULKHEAD.requests) {
        if (req !== poolId) continue;
        if (running < pool.capacity) running++;
        else if (waiting < pool.queue) waiting++;
        else rejected++;
      }
      return { running, waiting, rejected };
    };
    const a = simulate("A");
    const bPool = simulate("B");
    const last = lastOf("bulkhead-pattern");
    check(
      "bulkhead: Aは実行2・拒否1、Bは実行2・拒否0(隔離が効く)",
      a.running === 2 && a.rejected === 1 && bPool.running === 2 && bPool.rejected === 0 &&
        last.distances.PA === 2 && last.distances.PB === 2,
      `A=${JSON.stringify(a)} B=${JSON.stringify(bPool)}`,
    );
  }

  // ---- Cache-Aside: ヒット/ミスを独立集計 ----
  {
    const db = new Map(Object.entries(G.B06_CACHE_ASIDE.initialDb));
    const cache = new Map();
    let loads = 0;
    let hits = 0;
    for (const op of G.B06_CACHE_ASIDE.ops) {
      if (op.kind === "write") {
        db.set(op.key, op.value);
        cache.delete(op.key);
      } else if (cache.has(op.key)) hits++;
      else {
        loads++;
        cache.set(op.key, db.get(op.key));
      }
    }
    const last = lastOf("cache-aside-pattern");
    check(
      "cache-aside: DB読み込み3回・ヒット2回・最終k1=150(古い値を返さない)",
      last.distances.DB === loads && loads === 3 &&
        last.distances.APP === hits && hits === 2 && cache.get("k1") === 150,
      `loads=${loads} hits=${hits}`,
    );
  }

  // ---- Sidecar: 試行回数=要求+再試行 ----
  {
    const retries = G.B06_SIDECAR.requests.filter((r) => r.appFailsFirst).length;
    const last = lastOf("sidecar-pattern");
    check(
      "sidecar: 試行=要求+再試行、成功=要求数",
      last.distances.SC === G.B06_SIDECAR.requests.length + retries &&
        last.distances.APP === G.B06_SIDECAR.requests.length,
      `retries=${retries}`,
    );
  }

  // ---- Multi-Paxos: Prepare1回+各スロット過半数受理 ----
  {
    const n = G.B06_MULTI_PAXOS.acceptors.length;
    const majority = Math.floor(n / 2) + 1;
    const last = lastOf("multi-paxos");
    check(
      "multi-paxos: 全受付が全スロット受理、送信数=Prepare全台+スロット×全台",
      G.B06_MULTI_PAXOS.acceptors.every(
        (a) => last.distances[a] === G.B06_MULTI_PAXOS.slots.length,
      ) && last.distances.L === n + G.B06_MULTI_PAXOS.slots.length * n && majority === 2,
      `messages=${last.distances.L}`,
    );
  }

  // ---- HLC: 更新規則を独立実装し、因果順序(送信<受信)を検査 ----
  {
    const clock = new Map([["A", [0, 0]], ["B", [0, 0]], ["C", [0, 0]]]);
    let sent = null;
    const causalPairs = [];
    for (const ev of G.B06_HLC.events) {
      const [l0, c0] = clock.get(ev.node);
      if (ev.kind === "recv") {
        const l = Math.max(l0, sent[0], ev.physical);
        let c;
        if (l === l0 && l === sent[0]) c = Math.max(c0, sent[1]) + 1;
        else if (l === l0) c = c0 + 1;
        else if (l === sent[0]) c = sent[1] + 1;
        else c = 0;
        clock.set(ev.node, [l, c]);
        causalPairs.push([sent, [l, c]]);
      } else {
        const l = Math.max(l0, ev.physical);
        const c = l === l0 ? c0 + 1 : 0;
        clock.set(ev.node, [l, c]);
        if (ev.kind === "send") sent = [l, c];
      }
    }
    const lt = ([l1, c1], [l2, c2]) => l1 < l2 || (l1 === l2 && c1 < c2);
    const last = lastOf("hybrid-logical-clock");
    check(
      "hybrid-logical-clock: 最終時計が独立計算と一致し、送信<受信が全て成立",
      [...clock].every(([node, [l, c]]) => last.distances[node] === l * 100 + c) &&
        causalPairs.every(([s, r]) => lt(s, r)),
      JSON.stringify([...clock]),
    );
  }

  // ---- Causal Broadcast: 配送順が因果順序を満たす ----
  {
    const last = lastOf("causal-broadcast");
    check(
      "causal-broadcast: 配送順 m1→m2→m3、保留ゼロ",
      last.description.includes("[m1, m2, m3]") &&
        last.distances.C === 3 && last.distances.BUF === 0,
      last.description,
    );
    check(
      "causal-broadcast: m2保留のフレームが存在する(即配送していない)",
      framesOf("causal-broadcast").some((f) => f.distances.BUF === 1 && f.distances.C === 0),
    );
  }

  // ---- Total Order: 通番順配送 ----
  {
    const last = lastOf("total-order-broadcast");
    const expected = [...G.B06_TOTAL_ORDER.sequence]
      .sort((a, b) => a.seq - b.seq)
      .map((s) => s.msg);
    check(
      "total-order-broadcast: Bの配送順が通番順 [m1, m2, m3]",
      last.description.includes(`[${expected.join(", ")}]`) && last.distances.B === 3,
      last.description,
    );
  }

  // ---- Anti-Entropy: キーごとの最大版へ収束 ----
  {
    const expected = G.B06_ANTI_ENTROPY.keys.map((_, i) =>
      Math.max(...Object.values(G.B06_ANTI_ENTROPY.initial).map((v) => v[i])),
    );
    const last = lastOf("anti-entropy-replication");
    const digest = expected.reduce((s, v) => s + v, 0);
    check(
      "anti-entropy: 全レプリカがキーごと最大版 [2,3,4] に収束",
      same(expected, [2, 3, 4]) &&
        ["A", "B", "C"].every((n) => last.distances[n] === digest),
      `expected=${expected} digest=${digest}`,
    );
  }

  // ---- Read Repair: 参加台は最大版、非参加のAは元々最大版 ----
  {
    const newest = Math.max(...Object.values(G.B06_READ_REPAIR.initialVersion));
    const last = lastOf("read-repair");
    check(
      "read-repair: 読み参加台が全て最大版v2に修復される",
      G.B06_READ_REPAIR.readFrom.every((r) => last.distances[r] === newest) && newest === 2,
      JSON.stringify(last.distances),
    );
  }

  // ---- Chain Replication: 全ノード最終版で一致 ----
  {
    const finalVersion = Math.max(...G.B06_CHAIN.writes.map((w) => w.version));
    const last = lastOf("chain-replication");
    check(
      "chain-replication: 頭・中間・尾が全て最終版で一致",
      G.B06_CHAIN.chain.every((n) => last.distances[n] === finalVersion),
      JSON.stringify(last.distances),
    );
    // 未確定フレーム(頭だけ新版)が存在する
    check(
      "chain-replication: 伝播途中で版がずれるフレームが存在する",
      framesOf("chain-replication").some((f) => f.distances.HEAD !== f.distances.TAIL),
    );
  }

  // ---- WAL: コミット済みだけ redo ----
  {
    const page = {};
    for (const rec of G.B06_WAL.records) {
      if (rec.commit) page[rec.key] = rec.value;
    }
    const last = lastOf("write-ahead-logging");
    check(
      "write-ahead-logging: 復旧後 x=10, y=20(未コミットのx=99は破棄)",
      page.x === 10 && page.y === 20 &&
        last.description.includes("x=10") && last.description.includes("y=20"),
      JSON.stringify(page),
    );
  }
}

// 直接実行時の簡易ランナー: node scripts/verify-zukan4-b06.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  let passed = 0;
  let failed = 0;
  const check = (name, ok, detail = "") => {
    if (ok) {
      passed++;
    } else {
      failed++;
      console.error(`FAIL: ${name} ${detail}`);
    }
  };
  const section = (name) => console.log(`== ${name}`);
  const checkWellFormed = (name, frames) => {
    check(
      `${name}: 構造が正常`,
      Array.isArray(frames) && frames.length > 0 &&
        typeof frames.at(-1)?.description === "string" &&
        frames.at(-1).description.length > 0,
    );
  };
  runZukan4B06Checks({ check, section, checkWellFormed });
  console.log(`zukan4-b06 verify: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}
