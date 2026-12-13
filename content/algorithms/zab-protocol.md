---
name: ZAB(ZooKeeper Atomic Broadcast)
category: 分散システム
subcategory: 合意形成
complexity: O(ノード数)(メッセージ数)
summary: 単一のプライマリがエポック番号とトランザクションIDを付与した更新を全順序でブロードキャストすることで、Apache ZooKeeperの厳密な順序保証とプライマリ復旧を実現する合意プロトコル。
---

## 概要

Apache ZooKeeperが分散協調サービス(設定管理・リーダー選出・分散ロックなど)の基盤として使う独自の合意プロトコル。Paxosの考え方をベースにしつつ、ZooKeeperが必要とする「全てのクライアントから見て、更新が発行された順序と全く同じ順序で反映される」という強い要求——全順序ブロードキャスト(total order broadcast)——に特化して設計されている。[Raft](/algorithms/raft)と同じく「常に単一のプライマリ(リーダー)がいる」という構造を採るが、ZABは「合意そのもの」よりも「プライマリが提案した一連の更新を、全レプリカに対して正しい順序で欠落なく配信し、プライマリが交代しても順序保証を崩さない」という原子ブロードキャストの実現に焦点を当てている。

## 仕組み

ZABは大きく3つのフェーズで構成される。

1. **発見(Discovery)**: プライマリの障害などでリーダーが不在になると、各サーバーは新しいエポック番号(プライマリの世代を表す通し番号)を提案し合い、過半数の支持を得たサーバーが新しいプライマリになる
2. **同期(Synchronization)**: 新しいプライマリは、自分より新しい(あるいは自分が知らない)未コミットの提案を持つフォロワーがいないか確認し、フォロワー全員のログを自分の最新状態に揃える——過去のプライマリが中途半端にコミットしかけていた提案を、確定させるか破棄するかをここで決着させる
3. **ブロードキャスト(Broadcast)**: 通常運用時、クライアントからの更新要求はすべてプライマリが受け取り、`(エポック番号, トランザクションID)`の組(zxid)を付与した提案としてフォロワーへ送信する
4. 過半数のフォロワーが提案をログに書き込んで確認応答(ACK)を返すと、プライマリはその提案を「コミット」とみなし、全フォロワーへコミット通知を送る。各フォロワーは、通知された順序どおりに(受信した順序ではなく、常にzxidの昇順で)状態機械へ適用する
5. プライマリが交代すると新しいエポック番号が発行され、以降の全ての提案はそのエポック番号を含むzxidで識別される。エポック番号とトランザクションIDの組み合わせにより、異なるプライマリの下で生成された提案同士の前後関係も一意に決定できる

## 特性・トレードオフ

- **計算量**: [Raft](/algorithms/raft)や[Paxos](/algorithms/paxos)と同様、1回のブロードキャストはO(ノード数)のメッセージ交換で完了する
- **Paxos/Raftとの類似点**: 「過半数の合意」を安全性の根拠にする点、単一のプライマリ(リーダー)が更新を提案する点は共通しており、ZABは実質的に「Paxosの考え方を、プライマリバックアップ方式の全順序ブロードキャストという1つの用途に特化させたもの」と位置づけられる
- **Paxos/Raftとの相違点**: PaxosやRaftは「任意の値についての合意」を解く汎用的な問題として設計されているのに対し、ZABは最初から「ZooKeeperが必要とする全順序でのステート変更配信」というただ1つの目的に特化している。この特化によって、プライマリ再選出後に「未決着の提案をどう扱うか」という手続き(同期フェーズ)がプロトコル仕様として明確に定義されており、ZooKeeperのようなミッションクリティカルな協調サービスに求められる厳密な順序保証を実現しやすくなっている
- **使いどころ**: Apache ZooKeeper自身の内部合意プロトコル(設定情報の一貫したレプリケーション、分散ロック・[ブリー・アルゴリズム](/algorithms/bully-algorithm)的なリーダー選出のためのznode管理)。Kafkaも旧バージョンではメタデータ管理をZooKeeperとZABに委ねていた(現行版はKRaftによるRaftベースの実装へ移行済み)

## 実装例

プライマリ(リーダー)と複数のフォロワーを単一プロセス内のオブジェクトとして表現し、エポック選出・提案のブロードキャスト・過半数ACKによるコミットをそのままシミュレートした実装。

```python
class ZabNode:
    def __init__(self, node_id: int):
        self.id = node_id
        self.epoch = 0
        self.log: list[tuple[int, int, str]] = []  # (epoch, txn_id, command)
        self.committed: list[tuple[int, int, str]] = []
        self.alive = True


class ZabEnsemble:
    def __init__(self, ids: list[int]):
        self.nodes = {i: ZabNode(i) for i in ids}
        self.leader_id: int | None = None
        self._next_txn_id = 0

    def elect_primary(self, candidate_id: int) -> int | None:
        """発見フェーズ: 新しいエポック番号を提案し、過半数の支持を得れば
        プライマリになる。プライマリは新エポックを全フォロワーに反映させる。"""
        candidate = self.nodes[candidate_id]
        new_epoch = candidate.epoch + 1
        votes = 1
        for n in self.nodes.values():
            if n.id == candidate_id or not n.alive:
                continue
            if new_epoch > n.epoch:
                votes += 1

        alive_count = sum(1 for n in self.nodes.values() if n.alive)
        majority = alive_count // 2 + 1
        if votes < majority:
            return None

        self.leader_id = candidate_id
        for n in self.nodes.values():
            if n.alive:
                n.epoch = new_epoch
        return candidate_id

    def broadcast(self, command: str) -> bool:
        """ブロードキャストフェーズ: プライマリがzxid(epoch, txn_id)付きの提案を
        フォロワーに送信し、過半数のACKでコミットする。"""
        leader = self.nodes[self.leader_id]
        self._next_txn_id += 1
        proposal = (leader.epoch, self._next_txn_id, command)
        leader.log.append(proposal)

        acks = 1  # プライマリ自身
        for n in self.nodes.values():
            if n.id == leader.id or not n.alive:
                continue
            n.log.append(proposal)
            acks += 1

        alive_count = sum(1 for n in self.nodes.values() if n.alive)
        majority = alive_count // 2 + 1
        if acks >= majority:
            for n in self.nodes.values():
                if n.alive:
                    n.committed.append(proposal)
            return True
        return False
```

```typescript
type Proposal = [epoch: number, txnId: number, command: string];

class ZabNode {
  epoch = 0;
  log: Proposal[] = [];
  committed: Proposal[] = [];
  alive = true;
  constructor(public id: number) {}
}

class ZabEnsemble {
  nodes: Map<number, ZabNode>;
  leaderId: number | null = null;
  private nextTxnId = 0;

  constructor(ids: number[]) {
    this.nodes = new Map(ids.map((id) => [id, new ZabNode(id)]));
  }

  electPrimary(candidateId: number): number | null {
    const candidate = this.nodes.get(candidateId)!;
    const newEpoch = candidate.epoch + 1;
    let votes = 1;
    for (const n of this.nodes.values()) {
      if (n.id === candidateId || !n.alive) continue;
      if (newEpoch > n.epoch) votes++;
    }

    const aliveCount = [...this.nodes.values()].filter((n) => n.alive).length;
    const majority = Math.floor(aliveCount / 2) + 1;
    if (votes < majority) return null;

    this.leaderId = candidateId;
    for (const n of this.nodes.values()) {
      if (n.alive) n.epoch = newEpoch;
    }
    return candidateId;
  }

  broadcast(command: string): boolean {
    const leader = this.nodes.get(this.leaderId!)!;
    this.nextTxnId++;
    const proposal: Proposal = [leader.epoch, this.nextTxnId, command];
    leader.log.push(proposal);

    let acks = 1;
    for (const n of this.nodes.values()) {
      if (n.id === leader.id || !n.alive) continue;
      n.log.push(proposal);
      acks++;
    }

    const aliveCount = [...this.nodes.values()].filter((n) => n.alive).length;
    const majority = Math.floor(aliveCount / 2) + 1;
    if (acks >= majority) {
      for (const n of this.nodes.values()) {
        if (n.alive) n.committed.push(proposal);
      }
      return true;
    }
    return false;
  }
}
```

```cpp
#include <map>
#include <optional>
#include <string>
#include <tuple>
#include <vector>

struct ZabNode {
    int id;
    int epoch = 0;
    std::vector<std::tuple<int, int, std::string>> log;        // (epoch, txn_id, command)
    std::vector<std::tuple<int, int, std::string>> committed;
    bool alive = true;
    explicit ZabNode(int node_id) : id(node_id) {}
};

class ZabEnsemble {
public:
    std::map<int, ZabNode> nodes;
    std::optional<int> leader_id;

    explicit ZabEnsemble(const std::vector<int>& ids) {
        for (int i : ids) nodes.emplace(i, ZabNode(i));
    }

    // 発見フェーズ: 新しいエポック番号を提案し、過半数の支持を得れば
    // プライマリになる。プライマリは新エポックを全フォロワーに反映させる。
    std::optional<int> elect_primary(int candidate_id) {
        int new_epoch = nodes.at(candidate_id).epoch + 1;
        int votes = 1;
        for (const auto& [id, n] : nodes) {
            if (id == candidate_id || !n.alive) continue;
            if (new_epoch > n.epoch) ++votes;
        }
        int majority = alive_count() / 2 + 1;
        if (votes < majority) return std::nullopt;

        leader_id = candidate_id;
        for (auto& [id, n] : nodes) {
            if (n.alive) n.epoch = new_epoch;
        }
        return candidate_id;
    }

    // ブロードキャストフェーズ: プライマリが zxid (epoch, txn_id) 付きの提案を
    // フォロワーに送信し、過半数の ACK でコミットする。
    bool broadcast(const std::string& command) {
        ZabNode& leader = nodes.at(*leader_id);
        ++next_txn_id_;
        auto proposal = std::make_tuple(leader.epoch, next_txn_id_, command);
        leader.log.push_back(proposal);

        int acks = 1;  // プライマリ自身
        for (auto& [id, n] : nodes) {
            if (id == leader.id || !n.alive) continue;
            n.log.push_back(proposal);
            ++acks;
        }
        if (acks >= alive_count() / 2 + 1) {
            for (auto& [id, n] : nodes) {
                if (n.alive) n.committed.push_back(proposal);
            }
            return true;
        }
        return false;
    }

private:
    int next_txn_id_ = 0;

    int alive_count() const {
        int count = 0;
        for (const auto& [id, n] : nodes) {
            if (n.alive) ++count;
        }
        return count;
    }
};
```

```rust
use std::collections::BTreeMap;

// (epoch, txn_id, command)
type Proposal = (i32, i32, String);

struct ZabNode {
    id: i32,
    epoch: i32,
    log: Vec<Proposal>,
    committed: Vec<Proposal>,
    alive: bool,
}

struct ZabEnsemble {
    nodes: BTreeMap<i32, ZabNode>,
    leader_id: Option<i32>,
    next_txn_id: i32,
}

impl ZabEnsemble {
    fn new(ids: &[i32]) -> Self {
        let nodes = ids
            .iter()
            .map(|&i| {
                (
                    i,
                    ZabNode {
                        id: i,
                        epoch: 0,
                        log: Vec::new(),
                        committed: Vec::new(),
                        alive: true,
                    },
                )
            })
            .collect();
        ZabEnsemble {
            nodes,
            leader_id: None,
            next_txn_id: 0,
        }
    }

    fn alive_count(&self) -> usize {
        self.nodes.values().filter(|n| n.alive).count()
    }

    // 発見フェーズ: 新しいエポック番号を提案し、過半数の支持を得れば
    // プライマリになる。プライマリは新エポックを全フォロワーに反映させる。
    fn elect_primary(&mut self, candidate_id: i32) -> Option<i32> {
        let new_epoch = self.nodes[&candidate_id].epoch + 1;
        let mut votes = 1;
        for n in self.nodes.values() {
            if n.id == candidate_id || !n.alive {
                continue;
            }
            if new_epoch > n.epoch {
                votes += 1;
            }
        }
        let majority = self.alive_count() / 2 + 1;
        if votes < majority {
            return None;
        }
        self.leader_id = Some(candidate_id);
        for n in self.nodes.values_mut() {
            if n.alive {
                n.epoch = new_epoch;
            }
        }
        Some(candidate_id)
    }

    // ブロードキャストフェーズ: プライマリが zxid (epoch, txn_id) 付きの提案を
    // フォロワーに送信し、過半数の ACK でコミットする。
    fn broadcast(&mut self, command: &str) -> bool {
        let leader_id = self.leader_id.unwrap();
        self.next_txn_id += 1;
        let epoch = self.nodes[&leader_id].epoch;
        let proposal: Proposal = (epoch, self.next_txn_id, command.to_string());
        self.nodes.get_mut(&leader_id).unwrap().log.push(proposal.clone());

        let mut acks = 1; // プライマリ自身
        for n in self.nodes.values_mut() {
            if n.id == leader_id || !n.alive {
                continue;
            }
            n.log.push(proposal.clone());
            acks += 1;
        }
        if acks >= self.alive_count() / 2 + 1 {
            for n in self.nodes.values_mut() {
                if n.alive {
                    n.committed.push(proposal.clone());
                }
            }
            return true;
        }
        false
    }
}
```

```csharp
using System.Collections.Generic;

class ZabNode
{
    public int Id { get; }
    public int Epoch = 0;
    public List<(int Epoch, int TxnId, string Command)> Log = new();
    public List<(int Epoch, int TxnId, string Command)> Committed = new();
    public bool Alive = true;

    public ZabNode(int nodeId) => Id = nodeId;
}

class ZabEnsemble
{
    public Dictionary<int, ZabNode> Nodes { get; } = new();
    public int? LeaderId { get; private set; }
    private int _nextTxnId = 0;

    public ZabEnsemble(List<int> ids)
    {
        foreach (int i in ids) Nodes[i] = new ZabNode(i);
    }

    private int AliveCount()
    {
        int count = 0;
        foreach (var n in Nodes.Values) if (n.Alive) count++;
        return count;
    }

    // 発見フェーズ: 新しいエポック番号を提案し、過半数の支持を得れば
    // プライマリになる。プライマリは新エポックを全フォロワーに反映させる。
    public int? ElectPrimary(int candidateId)
    {
        int newEpoch = Nodes[candidateId].Epoch + 1;
        int votes = 1;
        foreach (var n in Nodes.Values)
        {
            if (n.Id == candidateId || !n.Alive) continue;
            if (newEpoch > n.Epoch) votes++;
        }
        int majority = AliveCount() / 2 + 1;
        if (votes < majority) return null;

        LeaderId = candidateId;
        foreach (var n in Nodes.Values)
        {
            if (n.Alive) n.Epoch = newEpoch;
        }
        return candidateId;
    }

    // ブロードキャストフェーズ: プライマリが zxid (epoch, txn_id) 付きの提案を
    // フォロワーに送信し、過半数の ACK でコミットする。
    public bool Broadcast(string command)
    {
        var leader = Nodes[LeaderId!.Value];
        _nextTxnId++;
        var proposal = (leader.Epoch, _nextTxnId, command);
        leader.Log.Add(proposal);

        int acks = 1; // プライマリ自身
        foreach (var n in Nodes.Values)
        {
            if (n.Id == leader.Id || !n.Alive) continue;
            n.Log.Add(proposal);
            acks++;
        }
        if (acks >= AliveCount() / 2 + 1)
        {
            foreach (var n in Nodes.Values)
            {
                if (n.Alive) n.Committed.Add(proposal);
            }
            return true;
        }
        return false;
    }
}
```
