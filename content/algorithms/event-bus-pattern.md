---
name: Event Bus(イベントバス)パターン
category: デザインパターン
subcategory: 振る舞い
complexity: 発行はそのイベントの購読者数と各ハンドラの処理時間に比例
summary: 発行側と購読側をバス経由で疎結合にし、互いを知らずに連携させる。
---
## 概要

「注文が確定したら在庫を減らし、メールを送り、分析へ記録する」のような連携を直接呼び出しで書くと、発行側が全ての反応先を知ることになり、反応の追加のたびに発行側を修正する。Event Bus は中継役を置き、発行側はイベント名とデータを投げるだけ、購読側は関心のあるイベントを登録するだけにする。生まれた背景は、反応先の増減に強い疎結合な連携が欲しいという要求である。

## 仕組み

1. 購読側がイベント種別ごとにハンドラをバスへ登録する
2. 発行側はイベントをバスへ投げ、誰が受け取るかを知らない
3. バスが登録済みハンドラへ配送する(通常は同一プロセス内の同期呼び出し)
4. 購読解除すれば以後の配送は止まる。ハンドラが例外を投げた場合に残りのハンドラへ配送が続くか、配送順序が登録順かは実装次第なので、依存する場合は仕様を確認する

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。order/user イベントと購読解除を含む5操作を再生し、受信回数がH1=3・H2=1・H3=1になる遷移を示す。

## 特性・トレードオフ

- **疎結合**: 反応先の追加・削除が発行側に波及しない
- **追跡の難しさ**: 何が起きるかは購読登録を集めないと分からず、デバッグや順序保証が難しくなる
- **暗黙の依存**: イベント名やデータ形式が事実上の契約になり、変更の影響が見えにくい

## 使うときの注意

重要な業務フローまでバス経由にすると、処理の全体像が追えなくなる。核となる手順は明示的な呼び出し、付随的な反応だけをバスへ、という線引きが有効である。

## 実装例

購読・発行・購読解除を行う例。結果は "H1=3,H2=1,H3=1" になる。

```python
class EventBus:
    def __init__(self):
        self.handlers = {}  # topic -> 購読者名のリスト
        self.received = {}

    def subscribe(self, topic, name):
        self.handlers.setdefault(topic, []).append(name)
        self.received.setdefault(name, 0)

    def unsubscribe(self, topic, name):
        self.handlers[topic].remove(name)

    def publish(self, topic):
        for name in self.handlers.get(topic, []):
            self.received[name] += 1

def demo():
    bus = EventBus()
    bus.subscribe("order", "H1")
    bus.subscribe("order", "H2")
    bus.subscribe("user", "H3")
    bus.publish("order")
    bus.publish("user")
    bus.unsubscribe("order", "H2")
    bus.publish("order")
    bus.publish("order")
    return ",".join(f"{k}={v}" for k, v in bus.received.items())
```

```typescript
class EventBus {
  private handlers = new Map<string, string[]>();
  received = new Map<string, number>();
  subscribe(topic: string, name: string): void {
    const list = this.handlers.get(topic) ?? [];
    list.push(name);
    this.handlers.set(topic, list);
    if (!this.received.has(name)) this.received.set(name, 0);
  }
  unsubscribe(topic: string, name: string): void {
    const list = this.handlers.get(topic) ?? [];
    this.handlers.set(topic, list.filter((n) => n !== name));
  }
  publish(topic: string): void {
    for (const name of this.handlers.get(topic) ?? []) {
      this.received.set(name, (this.received.get(name) ?? 0) + 1);
    }
  }
}
function demo(): string {
  const bus = new EventBus();
  bus.subscribe("order", "H1");
  bus.subscribe("order", "H2");
  bus.subscribe("user", "H3");
  bus.publish("order");
  bus.publish("user");
  bus.unsubscribe("order", "H2");
  bus.publish("order");
  bus.publish("order");
  return [...bus.received].map(([k, v]) => `${k}=${v}`).join(",");
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <vector>

class EventBus {
    std::map<std::string, std::vector<std::string>> handlers;
public:
    std::map<std::string, int> received;
    void subscribe(const std::string& topic, const std::string& name) {
        handlers[topic].push_back(name);
        received.emplace(name, 0);
    }
    void unsubscribe(const std::string& topic, const std::string& name) {
        auto& list = handlers[topic];
        list.erase(std::remove(list.begin(), list.end(), name), list.end());
    }
    void publish(const std::string& topic) {
        for (const auto& name : handlers[topic]) received[name]++;
    }
};

std::string demo() {
    EventBus bus;
    bus.subscribe("order", "H1");
    bus.subscribe("order", "H2");
    bus.subscribe("user", "H3");
    bus.publish("order");
    bus.publish("user");
    bus.unsubscribe("order", "H2");
    bus.publish("order");
    bus.publish("order");
    std::string out;
    for (const auto& [k, v] : bus.received) {
        if (!out.empty()) out += ",";
        out += k + "=" + std::to_string(v);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

struct EventBus {
    handlers: BTreeMap<&'static str, Vec<&'static str>>,
    received: BTreeMap<&'static str, i32>,
}

impl EventBus {
    fn subscribe(&mut self, topic: &'static str, name: &'static str) {
        self.handlers.entry(topic).or_default().push(name);
        self.received.entry(name).or_insert(0);
    }
    fn unsubscribe(&mut self, topic: &str, name: &str) {
        if let Some(list) = self.handlers.get_mut(topic) {
            list.retain(|n| *n != name);
        }
    }
    fn publish(&mut self, topic: &str) {
        if let Some(list) = self.handlers.get(topic).cloned() {
            for name in list {
                *self.received.entry(name).or_insert(0) += 1;
            }
        }
    }
}

fn demo() -> String {
    let mut bus = EventBus { handlers: BTreeMap::new(), received: BTreeMap::new() };
    bus.subscribe("order", "H1");
    bus.subscribe("order", "H2");
    bus.subscribe("user", "H3");
    bus.publish("order");
    bus.publish("user");
    bus.unsubscribe("order", "H2");
    bus.publish("order");
    bus.publish("order");
    bus.received.iter()
        .map(|(k, v)| format!("{k}={v}"))
        .collect::<Vec<_>>().join(",")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

class EventBus
{
    private readonly Dictionary<string, List<string>> handlers = new();
    public Dictionary<string, int> Received { get; } = new();

    public void Subscribe(string topic, string name)
    {
        if (!handlers.TryGetValue(topic, out var list))
            handlers[topic] = list = new List<string>();
        list.Add(name);
        Received.TryAdd(name, 0);
    }
    public void Unsubscribe(string topic, string name) =>
        handlers[topic].Remove(name);
    public void Publish(string topic)
    {
        foreach (var name in handlers.GetValueOrDefault(topic) ?? new List<string>())
            Received[name]++;
    }
}

static class EventBusDemo
{
    public static string Demo()
    {
        var bus = new EventBus();
        bus.Subscribe("order", "H1");
        bus.Subscribe("order", "H2");
        bus.Subscribe("user", "H3");
        bus.Publish("order");
        bus.Publish("user");
        bus.Unsubscribe("order", "H2");
        bus.Publish("order");
        bus.Publish("order");
        return string.Join(",", bus.Received.Select(kv => $"{kv.Key}={kv.Value}"));
    }
}
```
