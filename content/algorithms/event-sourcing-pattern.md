---
name: Event Sourcing(イベントソーシング)
category: デザインパターン
subcategory: 構造
complexity: 再構築はイベント数に比例(スナップショットで短縮可)
summary: 現在の状態ではなく起きたイベントを保存し、再生して状態を復元する。
---
## 概要

現在の残高だけを保存すると、「なぜこの値になったか」の履歴が失われ、過去時点の状態や監査証跡を後から作れない。Event Sourcing は状態の変更をイベントとして追記専用で保存し、現在の状態はイベント列の再生で導く。生まれた背景は、履歴そのものが業務上の価値を持つ領域で、変更の経緯を失いたくないという要求である。

## 仕組み

1. 状態変更を「入金した」「出金した」のようなイベントとして追記する(過去は書き換えない)
2. 現在の状態はイベントを順に適用して再構築する
3. イベントが増えたらスナップショットを保存し、以降の分だけ再生して短縮する
4. 読み取り用の形が要る場合は、イベントから投影して別モデルを作る

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。入出金4イベントを適用し、3件目のスナップショット(残高120)から再構築して最終残高100になる遷移を示す。

## 特性・トレードオフ

- **履歴と監査**: 経緯がそのまま残り、イベントを保持している範囲では任意時点の状態を再生できる(個人情報の削除要求や保存期間との両立、同時更新時の競合検出は別途設計が要る)
- **設計変更の難しさ**: イベントの形式変更には、旧イベントの読み替えや移行の工夫が要る
- **単純な照会の手間**: 現在値の検索には投影など別途の仕組みが要ることが多い

## よくある誤解

イベントログを取ること自体は Event Sourcing ではない。状態の正本がイベント列であり、現在値はそこから導かれる点が本質である。

## 実装例

入出金イベントを再生して残高を求める例。結果は 100 になる。

```python
# イベント列が正本。残高は再生で導く
events = [("deposit", 100), ("withdraw", 30),
          ("deposit", 50), ("withdraw", 20)]

def apply(balance, event):
    kind, amount = event
    return balance + amount if kind == "deposit" else balance - amount

def demo():
    snapshot = 0
    for event in events[:3]:  # 3件目までのスナップショット
        snapshot = apply(snapshot, event)
    balance = snapshot
    for event in events[3:]:  # 残りだけ再生する
        balance = apply(balance, event)
    return balance
```

```typescript
type Event = { kind: "deposit" | "withdraw"; amount: number };
// イベント列が正本。残高は再生で導く
const events: Event[] = [
  { kind: "deposit", amount: 100 },
  { kind: "withdraw", amount: 30 },
  { kind: "deposit", amount: 50 },
  { kind: "withdraw", amount: 20 },
];
function apply(balance: number, event: Event): number {
  return event.kind === "deposit" ? balance + event.amount : balance - event.amount;
}
function demo(): number {
  let snapshot = 0;
  for (const event of events.slice(0, 3)) snapshot = apply(snapshot, event);
  let balance = snapshot;
  for (const event of events.slice(3)) balance = apply(balance, event); // 残りだけ再生
  return balance;
}
```

```cpp
#include <string>
#include <utility>
#include <vector>

// イベント列が正本。残高は再生で導く(applyはstd::applyと衝突するため改名)
int applyEvent(int balance, const std::pair<std::string, int>& event) {
    return event.first == "deposit" ? balance + event.second
                                     : balance - event.second;
}

int demo() {
    std::vector<std::pair<std::string, int>> events = {
        {"deposit", 100}, {"withdraw", 30},
        {"deposit", 50}, {"withdraw", 20}};
    int snapshot = 0;
    for (int i = 0; i < 3; i++) snapshot = applyEvent(snapshot, events[i]);
    int balance = snapshot;
    for (size_t i = 3; i < events.size(); i++)  // 残りだけ再生
        balance = applyEvent(balance, events[i]);
    return balance;
}
```

```rust
// イベント列が正本。残高は再生で導く
fn apply(balance: i32, event: (&str, i32)) -> i32 {
    if event.0 == "deposit" { balance + event.1 } else { balance - event.1 }
}

fn demo() -> i32 {
    let events = [("deposit", 100), ("withdraw", 30),
                  ("deposit", 50), ("withdraw", 20)];
    let mut snapshot = 0;
    for event in &events[..3] {
        snapshot = apply(snapshot, *event);
    }
    let mut balance = snapshot;
    for event in &events[3..] { // 残りだけ再生する
        balance = apply(balance, *event);
    }
    balance
}
```

```csharp
using System.Collections.Generic;

static class EventSourcingDemo
{
    // イベント列が正本。残高は再生で導く
    private static int Apply(int balance, (string Kind, int Amount) e) =>
        e.Kind == "deposit" ? balance + e.Amount : balance - e.Amount;

    public static int Demo()
    {
        var events = new List<(string, int)>
        {
            ("deposit", 100), ("withdraw", 30),
            ("deposit", 50), ("withdraw", 20),
        };
        int snapshot = 0;
        for (int i = 0; i < 3; i++) snapshot = Apply(snapshot, events[i]);
        int balance = snapshot;
        for (int i = 3; i < events.Count; i++) // 残りだけ再生する
            balance = Apply(balance, events[i]);
        return balance;
    }
}
```
