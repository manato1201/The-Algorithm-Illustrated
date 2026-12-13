---
name: Publish-Subscribe(出版-購読)パターン
category: デザインパターン
subcategory: 振る舞い
complexity: 発行は購読者数に比例、滞留は未受信分に比例
summary: ブローカがトピック単位で配送し、発行者と購読者を時間的にも切り離す。
---
## 概要

システム同士を直接つなぐと、相手が停止している間は送信できず、接続先が増えるほど配線が複雑になる。Publish-Subscribe は中継役のブローカを置き、発行者はトピックへ送るだけ、購読者はトピックを購読するだけにする。ブローカが滞留分を保持すれば、購読者がオフラインでも後から受け取れる。生まれた背景は、相手の稼働状況に引きずられない、時間的にも疎結合な連携が欲しいという要求である。

## 仕組み

1. 発行者はメッセージをトピックへ発行し、購読者の存在を知らない
2. ブローカがトピックの購読者全員へ配送する
3. オフラインの購読者分は滞留キューに保持し、再接続時に渡す(永続購読として登録され、保持期間・上限の範囲内である場合。非永続購読ではオフライン中の分は失われる)
4. 配送保証(at-most-once / at-least-once など)と順序の範囲はブローカの設定で決まる

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。購読者3人へ3通を発行し、途中でオフラインだったS3が再接続時に滞留2通を受け取る遷移を示す。

## 特性・トレードオフ

- **時間的疎結合**: 相手が今いなくても発行でき、障害の影響が局所化する
- **運用要素の追加**: ブローカ自体の可用性・滞留の上限・再送による重複への備えが必要になる
- **即時性の低下**: 経由と滞留の分だけ遅延し、同期的な応答には向かない

## よくある誤解

同一プロセス内の Event Bus と混同されやすいが、Pub/Sub はブローカを介したプロセス・システム間の連携で、滞留や再送といった配送保証が論点になる。

## 実装例

オフライン中の購読者へ滞留分を後から渡す例。結果は "S1=3,S2=3,S3=3" になる。

```python
class Broker:
    def __init__(self, subscribers):
        self.online = {s: True for s in subscribers}
        self.received = {s: 0 for s in subscribers}
        self.queued = {s: [] for s in subscribers}

    def publish(self, msg):
        for s in self.received:
            if self.online[s]:
                self.received[s] += 1
            else:
                self.queued[s].append(msg)  # 滞留させる

    def reconnect(self, s):
        self.online[s] = True
        self.received[s] += len(self.queued[s])
        self.queued[s] = []

def demo():
    broker = Broker(["S1", "S2", "S3"])
    broker.publish("m1")
    broker.online["S3"] = False
    broker.publish("m2")
    broker.publish("m3")
    broker.reconnect("S3")
    return ",".join(f"{k}={v}" for k, v in broker.received.items())
```

```typescript
class Broker {
  private online = new Map<string, boolean>();
  received = new Map<string, number>();
  private queued = new Map<string, string[]>();
  constructor(subscribers: string[]) {
    for (const s of subscribers) {
      this.online.set(s, true);
      this.received.set(s, 0);
      this.queued.set(s, []);
    }
  }
  publish(msg: string): void {
    for (const s of this.received.keys()) {
      if (this.online.get(s)) {
        this.received.set(s, (this.received.get(s) ?? 0) + 1);
      } else {
        this.queued.get(s)?.push(msg); // 滞留させる
      }
    }
  }
  setOnline(s: string, value: boolean): void {
    this.online.set(s, value);
    if (value) {
      const backlog = this.queued.get(s) ?? [];
      this.received.set(s, (this.received.get(s) ?? 0) + backlog.length);
      this.queued.set(s, []);
    }
  }
}
function demo(): string {
  const broker = new Broker(["S1", "S2", "S3"]);
  broker.publish("m1");
  broker.setOnline("S3", false);
  broker.publish("m2");
  broker.publish("m3");
  broker.setOnline("S3", true);
  return [...broker.received].map(([k, v]) => `${k}=${v}`).join(",");
}
```

```cpp
#include <map>
#include <string>
#include <vector>

class Broker {
    std::map<std::string, bool> online;
    std::map<std::string, std::vector<std::string>> queued;
public:
    std::map<std::string, int> received;
    explicit Broker(std::vector<std::string> subscribers) {
        for (const auto& s : subscribers) {
            online[s] = true;
            received[s] = 0;
        }
    }
    void publish(const std::string& msg) {
        for (auto& [s, count] : received) {
            if (online[s]) count++;
            else queued[s].push_back(msg);  // 滞留させる
        }
    }
    void setOnline(const std::string& s, bool value) {
        online[s] = value;
        if (value) {
            received[s] += static_cast<int>(queued[s].size());
            queued[s].clear();
        }
    }
};

std::string demo() {
    Broker broker({"S1", "S2", "S3"});
    broker.publish("m1");
    broker.setOnline("S3", false);
    broker.publish("m2");
    broker.publish("m3");
    broker.setOnline("S3", true);
    std::string out;
    for (const auto& [k, v] : broker.received) {
        if (!out.empty()) out += ",";
        out += k + "=" + std::to_string(v);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

struct Broker {
    online: BTreeMap<&'static str, bool>,
    received: BTreeMap<&'static str, i32>,
    queued: BTreeMap<&'static str, Vec<&'static str>>,
}

impl Broker {
    fn publish(&mut self, msg: &'static str) {
        let subs: Vec<_> = self.received.keys().cloned().collect();
        for s in subs {
            if self.online[s] {
                *self.received.get_mut(s).unwrap() += 1;
            } else {
                self.queued.entry(s).or_default().push(msg); // 滞留
            }
        }
    }
    fn set_online(&mut self, s: &'static str, value: bool) {
        self.online.insert(s, value);
        if value {
            let backlog = self.queued.entry(s).or_default().len() as i32;
            *self.received.get_mut(s).unwrap() += backlog;
            self.queued.insert(s, Vec::new());
        }
    }
}

fn demo() -> String {
    let subs = ["S1", "S2", "S3"];
    let mut broker = Broker {
        online: subs.iter().map(|s| (*s, true)).collect(),
        received: subs.iter().map(|s| (*s, 0)).collect(),
        queued: BTreeMap::new(),
    };
    broker.publish("m1");
    broker.set_online("S3", false);
    broker.publish("m2");
    broker.publish("m3");
    broker.set_online("S3", true);
    broker.received.iter()
        .map(|(k, v)| format!("{k}={v}"))
        .collect::<Vec<_>>().join(",")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

class Broker
{
    private readonly Dictionary<string, bool> online = new();
    private readonly Dictionary<string, List<string>> queued = new();
    public Dictionary<string, int> Received { get; } = new();

    public Broker(IEnumerable<string> subscribers)
    {
        foreach (var s in subscribers)
        {
            online[s] = true;
            Received[s] = 0;
            queued[s] = new List<string>();
        }
    }
    public void Publish(string msg)
    {
        foreach (var s in Received.Keys.ToList())
        {
            if (online[s]) Received[s]++;
            else queued[s].Add(msg); // 滞留させる
        }
    }
    public void SetOnline(string s, bool value)
    {
        online[s] = value;
        if (value)
        {
            Received[s] += queued[s].Count;
            queued[s].Clear();
        }
    }
}

static class PubSubDemo
{
    public static string Demo()
    {
        var broker = new Broker(new[] { "S1", "S2", "S3" });
        broker.Publish("m1");
        broker.SetOnline("S3", false);
        broker.Publish("m2");
        broker.Publish("m3");
        broker.SetOnline("S3", true);
        return string.Join(",", broker.Received.Select(kv => $"{kv.Key}={kv.Value}"));
    }
}
```
