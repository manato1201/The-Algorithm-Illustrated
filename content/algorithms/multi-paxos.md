---
name: Multi-Paxos(マルチパクソス)
category: 分散システム
subcategory: 合意形成
complexity: 定常時はスロットあたり1往復(過半数への送信)
summary: リーダーを固定して Prepare を省略し、連続する合意を高速化する。
---
## 概要

単一の値について合意する Paxos を、ログの各スロットへ素朴に繰り返すと、毎回 Prepare と Accept の2往復が必要になる。Multi-Paxos は安定したリーダーを1台決め、最初の Prepare で「このリーダーの提案を受け付ける」約束を取り付けた後は、各スロットを Accept だけで決める。生まれた背景は、状態機械複製のように合意を連続して行う場面で、往復数を減らしたいという要求である。

## 仕組み

1. リーダーが ballot 番号で Prepare し、過半数の受付から約束と既存の受理状況を集める
2. 受理済みの値が返ってきたスロットでは、最も大きい ballot で受理された値を引き継いで提案し直す(決まった可能性のある値を上書きしないため)
3. 以降のスロットは Accept 提案だけで、過半数の受理で確定する
4. リーダーが落ちたら、新リーダーがより大きい ballot で Prepare からやり直す

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。受付3台へ Prepare を1回行い、スロット1〜3を Accept だけで確定させる遷移を示す。

## 特性・トレードオフ

- **往復削減**: 定常時はスロットあたり1往復で済む
- **リーダー依存**: リーダーがボトルネックになり、落ちると新リーダーの選出と再 Prepare が終わるまで進めない(過半数が生きていれば回復できるため、永続的な単一障害点ではない)
- **実装の複雑さ**: スロットの穴埋めや学習者への伝播など、単一 Paxos より部品が多い

## 使うときの注意

過半数が確定条件である点は単一 Paxos と同じで、少数派に分断された側は進めない。可用性より整合性を優先する方式である。

## 実装例

Prepare 1回とスロット3件の Accept を模した例。結果は "1:X,2:Y,3:Z,messages=12" になる。

```python
class Acceptor:
    def __init__(self):
        self.promised = 0
        self.accepted = {}

    def prepare(self, ballot):
        if ballot > self.promised:
            self.promised = ballot
            return True
        return False

    def accept(self, ballot, slot, value):
        if ballot >= self.promised:
            self.promised = ballot
            self.accepted[slot] = value
            return True
        return False

def demo():
    acceptors = [Acceptor() for _ in range(3)]
    majority = len(acceptors) // 2 + 1
    messages = 0
    ballot = 1
    promises = 0
    for acc in acceptors:  # Prepare は最初に1回だけ
        messages += 1
        promises += acc.prepare(ballot)
    assert promises >= majority
    decided = {}
    for slot, value in [(1, "X"), (2, "Y"), (3, "Z")]:
        acks = 0
        for acc in acceptors:  # 以降は Accept だけ
            messages += 1
            acks += acc.accept(ballot, slot, value)
        if acks >= majority:
            decided[slot] = value
    body = ",".join(f"{s}:{v}" for s, v in decided.items())
    return f"{body},messages={messages}"
```

```typescript
class Acceptor {
  private promised = 0;
  accepted = new Map<number, string>();
  prepare(ballot: number): boolean {
    if (ballot > this.promised) {
      this.promised = ballot;
      return true;
    }
    return false;
  }
  accept(ballot: number, slot: number, value: string): boolean {
    if (ballot >= this.promised) {
      this.promised = ballot;
      this.accepted.set(slot, value);
      return true;
    }
    return false;
  }
}
function demo(): string {
  const acceptors = [new Acceptor(), new Acceptor(), new Acceptor()];
  const majority = Math.floor(acceptors.length / 2) + 1;
  let messages = 0;
  const ballot = 1;
  let promises = 0;
  for (const acc of acceptors) { // Prepare は最初に1回だけ
    messages++;
    if (acc.prepare(ballot)) promises++;
  }
  const decided = new Map<number, string>();
  if (promises >= majority) {
    for (const [slot, value] of [[1, "X"], [2, "Y"], [3, "Z"]] as const) {
      let acks = 0;
      for (const acc of acceptors) { // 以降は Accept だけ
        messages++;
        if (acc.accept(ballot, slot, value)) acks++;
      }
      if (acks >= majority) decided.set(slot, value);
    }
  }
  const body = [...decided].map(([s, v]) => `${s}:${v}`).join(",");
  return `${body},messages=${messages}`;
}
```

```cpp
#include <map>
#include <string>
#include <utility>
#include <vector>

class Acceptor {
    int promised = 0;
public:
    std::map<int, std::string> accepted;
    bool prepare(int ballot) {
        if (ballot > promised) { promised = ballot; return true; }
        return false;
    }
    bool accept(int ballot, int slot, const std::string& value) {
        if (ballot >= promised) { promised = ballot; accepted[slot] = value; return true; }
        return false;
    }
};

std::string demo() {
    std::vector<Acceptor> acceptors(3);
    int majority = static_cast<int>(acceptors.size()) / 2 + 1;
    int messages = 0;
    int ballot = 1;
    int promises = 0;
    for (auto& acc : acceptors) {  // Prepare は最初に1回だけ
        messages++;
        if (acc.prepare(ballot)) promises++;
    }
    std::map<int, std::string> decided;
    if (promises >= majority) {
        std::vector<std::pair<int, std::string>> slots =
            {{1, "X"}, {2, "Y"}, {3, "Z"}};
        for (const auto& [slot, value] : slots) {
            int acks = 0;
            for (auto& acc : acceptors) {  // 以降は Accept だけ
                messages++;
                if (acc.accept(ballot, slot, value)) acks++;
            }
            if (acks >= majority) decided[slot] = value;
        }
    }
    std::string body;
    for (const auto& [slot, value] : decided) {
        if (!body.empty()) body += ",";
        body += std::to_string(slot) + ":" + value;
    }
    return body + ",messages=" + std::to_string(messages);
}
```

```rust
use std::collections::BTreeMap;

struct Acceptor {
    promised: i32,
    accepted: BTreeMap<i32, &'static str>,
}

impl Acceptor {
    fn prepare(&mut self, ballot: i32) -> bool {
        if ballot > self.promised {
            self.promised = ballot;
            true
        } else {
            false
        }
    }
    fn accept(&mut self, ballot: i32, slot: i32, value: &'static str) -> bool {
        if ballot >= self.promised {
            self.promised = ballot;
            self.accepted.insert(slot, value);
            true
        } else {
            false
        }
    }
}

fn demo() -> String {
    let mut acceptors: Vec<Acceptor> = (0..3)
        .map(|_| Acceptor { promised: 0, accepted: BTreeMap::new() })
        .collect();
    let majority = acceptors.len() / 2 + 1;
    let mut messages = 0;
    let ballot = 1;
    let mut promises = 0;
    for acc in &mut acceptors { // Prepare は最初に1回だけ
        messages += 1;
        if acc.prepare(ballot) { promises += 1; }
    }
    let mut decided = BTreeMap::new();
    if promises >= majority {
        for (slot, value) in [(1, "X"), (2, "Y"), (3, "Z")] {
            let mut acks = 0;
            for acc in &mut acceptors { // 以降は Accept だけ
                messages += 1;
                if acc.accept(ballot, slot, value) { acks += 1; }
            }
            if acks >= majority {
                decided.insert(slot, value);
            }
        }
    }
    let body = decided.iter()
        .map(|(s, v)| format!("{s}:{v}"))
        .collect::<Vec<_>>().join(",");
    format!("{body},messages={messages}")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

class Acceptor
{
    private int promised;
    public Dictionary<int, string> Accepted { get; } = new();
    public bool Prepare(int ballot)
    {
        if (ballot > promised) { promised = ballot; return true; }
        return false;
    }
    public bool Accept(int ballot, int slot, string value)
    {
        if (ballot >= promised) { promised = ballot; Accepted[slot] = value; return true; }
        return false;
    }
}

static class MultiPaxosDemo
{
    public static string Demo()
    {
        var acceptors = new List<Acceptor> { new(), new(), new() };
        int majority = acceptors.Count / 2 + 1;
        int messages = 0;
        int ballot = 1;
        int promises = 0;
        foreach (var acc in acceptors) // Prepare は最初に1回だけ
        {
            messages++;
            if (acc.Prepare(ballot)) promises++;
        }
        var decided = new Dictionary<int, string>();
        if (promises >= majority)
        {
            foreach (var (slot, value) in new[] { (1, "X"), (2, "Y"), (3, "Z") })
            {
                int acks = 0;
                foreach (var acc in acceptors) // 以降は Accept だけ
                {
                    messages++;
                    if (acc.Accept(ballot, slot, value)) acks++;
                }
                if (acks >= majority) decided[slot] = value;
            }
        }
        var body = string.Join(",", decided.Select(kv => $"{kv.Key}:{kv.Value}"));
        return $"{body},messages={messages}";
    }
}
```
