---
name: Outbox(アウトボックス)パターン
category: デザインパターン
subcategory: 構造
complexity: リレーは未送信件数に比例、配送は at-least-once
summary: DB更新とイベント発行を同一トランザクションにし、発行漏れを防ぐ。
---
## 概要

DBを更新してからメッセージを発行する素朴な順序では、発行直前に落ちると「DBは変わったのに通知が無い」状態になり、逆順では「通知したのにDBが変わっていない」状態になる。Outbox パターンは、送るべきイベントを業務データと同じDBトランザクションで outbox テーブルへ書き、別プロセスのリレーがそれを発行する。生まれた背景は、分散システムで二重書き(dual write)の不整合を避けたいという要求である。

## 仕組み

1. 業務データの更新と outbox 行の追加を同一トランザクションで確定する
2. リレーが未送信の outbox 行を読み、ブローカへ発行する
3. 発行後に送信済みを記録する。記録前に落ちると再送されるため、配送は at-least-once になる
4. 消費者は処理済みIDを記録して重複を捨てる(冪等性)。この記録は処理自体と同じトランザクションで確定しないと、処理後・記録前に落ちた場合に重複の効果が残る。また複数リレーや並行処理では配送順序は保証されない

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。注文2件のうち1件で発行直後にクラッシュし、再送の重複を消費者が吸収して処理済み2件になる遷移を示す。

## 特性・トレードオフ

- **発行漏れの防止**: DB更新とイベントの存在が原子的に一致する
- **重複前提**: at-least-once になるため、消費者の冪等性が必須になる
- **遅延と運用**: リレーのポーリング間隔分の遅延と、outbox の掃除が必要になる

## 使うときの注意

送信済み記録と発行の順序をどうしても原子的にできない以上、重複は避けられない。exactly-once を期待せず、冪等な消費者を設計すること。

## 実装例

発行直後のクラッシュと再送を模した例。結果は "processed=2,published=3" になる。

```python
def demo():
    outbox = []       # (注文ID, 送信済みか)
    processed = set() # 消費者の処理済みID
    published = 0

    for order in ["o1", "o2"]:
        outbox.append([order, False])  # 注文と同一Txで書く想定
        attempts = 2 if order == "o1" else 1  # o1は記録前に落ちて再送
        for _ in range(attempts):
            published += 1
            processed.add(order)  # 重複は集合で吸収(冪等)
        outbox[-1][1] = True  # 送信済みを記録
    return f"processed={len(processed)},published={published}"
```

```typescript
function demo(): string {
  const outbox: { order: string; sent: boolean }[] = [];
  const processed = new Set<string>(); // 消費者の処理済みID
  let published = 0;
  for (const order of ["o1", "o2"]) {
    outbox.push({ order, sent: false }); // 注文と同一Txで書く想定
    const attempts = order === "o1" ? 2 : 1; // o1は記録前に落ちて再送
    for (let i = 0; i < attempts; i++) {
      published++;
      processed.add(order); // 重複は集合で吸収(冪等)
    }
    outbox[outbox.length - 1].sent = true; // 送信済みを記録
  }
  return `processed=${processed.size},published=${published}`;
}
```

```cpp
#include <set>
#include <string>
#include <utility>
#include <vector>

std::string demo() {
    std::vector<std::pair<std::string, bool>> outbox;
    std::set<std::string> processed;  // 消費者の処理済みID
    int published = 0;
    for (const std::string& order : {"o1", "o2"}) {
        outbox.emplace_back(order, false);  // 注文と同一Txで書く想定
        int attempts = order == "o1" ? 2 : 1;  // o1は記録前に落ちて再送
        for (int i = 0; i < attempts; i++) {
            published++;
            processed.insert(order);  // 重複は集合で吸収(冪等)
        }
        outbox.back().second = true;  // 送信済みを記録
    }
    return "processed=" + std::to_string(processed.size())
         + ",published=" + std::to_string(published);
}
```

```rust
use std::collections::BTreeSet;

fn demo() -> String {
    let mut outbox: Vec<(&str, bool)> = Vec::new();
    let mut processed = BTreeSet::new(); // 消費者の処理済みID
    let mut published = 0;
    for order in ["o1", "o2"] {
        outbox.push((order, false)); // 注文と同一Txで書く想定
        let attempts = if order == "o1" { 2 } else { 1 }; // 記録前に落ちて再送
        for _ in 0..attempts {
            published += 1;
            processed.insert(order); // 重複は集合で吸収(冪等)
        }
        outbox.last_mut().unwrap().1 = true; // 送信済みを記録
    }
    format!("processed={},published={}", processed.len(), published)
}
```

```csharp
using System.Collections.Generic;

static class OutboxDemo
{
    public static string Demo()
    {
        var outbox = new List<(string Order, bool Sent)>();
        var processed = new HashSet<string>(); // 消費者の処理済みID
        int published = 0;
        foreach (var order in new[] { "o1", "o2" })
        {
            outbox.Add((order, false)); // 注文と同一Txで書く想定
            int attempts = order == "o1" ? 2 : 1; // o1は記録前に落ちて再送
            for (int i = 0; i < attempts; i++)
            {
                published++;
                processed.Add(order); // 重複は集合で吸収(冪等)
            }
            outbox[^1] = (order, true); // 送信済みを記録
        }
        return $"processed={processed.Count},published={published}";
    }
}
```
