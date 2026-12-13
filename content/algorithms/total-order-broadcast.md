---
name: Total Order Broadcast(全順序ブロードキャスト)
category: 分散システム
subcategory: 合意形成
complexity: シーケンサ方式ではメッセージあたりノード数への配信
summary: 全ノードが同じ順序でメッセージを配送し、状態機械複製の土台になる。
---
## 概要

複製した状態機械を一致させるには、全ノードが同じ入力集合を同じ順序で、決定的な遷移として適用する必要がある。到着順がノードごとに違うままでは状態が分岐してしまう。全順序ブロードキャストは、全ノードで配送順序が一致することを保証する。生まれた背景は、状態機械複製や分散ログのように「順序の一致」そのものが正しさの条件になる場面である。

## 仕組み

1. 順序付け役(シーケンサや合意プロトコル)が各メッセージへ通番を割り当てる
2. 各ノードは通番順に配送し、欠けた通番がある間は後続を保留する
3. 到着順が乱れても、配送順は全ノードで一致する
4. 実装方式には、シーケンサ方式のほか合意(Paxos等)でスロットを決める方式がある

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。通番1〜3がBへ2・3・1の順で届く到着を再生し、保留を経て配送順がm1・m2・m3になる遷移を示す。

## 特性・トレードオフ

- **強い一致**: 全ノードの状態遷移が揃い、状態機械複製が成立する
- **ボトルネック**: シーケンサ方式では順序付け役が単一障害点・性能上限になり得る
- **保留の遅延**: 1通の欠落で後続全体が止まるため、再送と障害時の扱いが要る

## よくある誤解

因果ブロードキャストより強い保証であり、その分コストも高い。並行メッセージの順序まで一致させる必要がある場合に選ぶ。ただし全順序だけでは因果順序(返信が質問より後になること)は保証されず、必要な場合は因果の条件を併せて課す(送信者ごとのFIFOだけでは、他ノードを経由した因果は守れない)。

## 実装例

通番順に配送する受信側の例。結果は "m1,m2,m3" になる。

```python
def demo():
    msg_of = {1: "m1", 2: "m2", 3: "m3"}  # シーケンサの割り当て
    arrivals = [2, 3, 1]  # Bへの到着順は乱れている
    buffer = set()
    delivered = []
    next_expected = 1
    for seq in arrivals:
        buffer.add(seq)
        while next_expected in buffer:  # 通番順にだけ配送
            buffer.remove(next_expected)
            delivered.append(msg_of[next_expected])
            next_expected += 1
    return ",".join(delivered)
```

```typescript
function demo(): string {
  const msgOf = new Map([[1, "m1"], [2, "m2"], [3, "m3"]]); // シーケンサの割り当て
  const arrivals = [2, 3, 1]; // Bへの到着順は乱れている
  const buffer = new Set<number>();
  const delivered: string[] = [];
  let nextExpected = 1;
  for (const seq of arrivals) {
    buffer.add(seq);
    while (buffer.has(nextExpected)) { // 通番順にだけ配送
      buffer.delete(nextExpected);
      delivered.push(msgOf.get(nextExpected) ?? "");
      nextExpected++;
    }
  }
  return delivered.join(",");
}
```

```cpp
#include <map>
#include <set>
#include <string>
#include <vector>

std::string demo() {
    std::map<int, std::string> msgOf = {{1, "m1"}, {2, "m2"}, {3, "m3"}};
    std::vector<int> arrivals = {2, 3, 1};  // 到着順は乱れている
    std::set<int> buffer;
    std::vector<std::string> delivered;
    int nextExpected = 1;
    for (int seq : arrivals) {
        buffer.insert(seq);
        while (buffer.count(nextExpected)) {  // 通番順にだけ配送
            buffer.erase(nextExpected);
            delivered.push_back(msgOf[nextExpected]);
            nextExpected++;
        }
    }
    std::string out;
    for (const auto& name : delivered) {
        if (!out.empty()) out += ",";
        out += name;
    }
    return out;
}
```

```rust
use std::collections::{BTreeMap, BTreeSet};

fn demo() -> String {
    let msg_of: BTreeMap<i32, &str> =
        [(1, "m1"), (2, "m2"), (3, "m3")].into_iter().collect();
    let arrivals = [2, 3, 1]; // Bへの到着順は乱れている
    let mut buffer = BTreeSet::new();
    let mut delivered: Vec<&str> = Vec::new();
    let mut next_expected = 1;
    for seq in arrivals {
        buffer.insert(seq);
        while buffer.remove(&next_expected) { // 通番順にだけ配送
            delivered.push(msg_of[&next_expected]);
            next_expected += 1;
        }
    }
    delivered.join(",")
}
```

```csharp
using System.Collections.Generic;

static class TotalOrderDemo
{
    public static string Demo()
    {
        var msgOf = new Dictionary<int, string>
        {
            [1] = "m1", [2] = "m2", [3] = "m3", // シーケンサの割り当て
        };
        var arrivals = new[] { 2, 3, 1 }; // Bへの到着順は乱れている
        var buffer = new HashSet<int>();
        var delivered = new List<string>();
        int nextExpected = 1;
        foreach (var seq in arrivals)
        {
            buffer.Add(seq);
            while (buffer.Remove(nextExpected)) // 通番順にだけ配送
            {
                delivered.Add(msgOf[nextExpected]);
                nextExpected++;
            }
        }
        return string.Join(",", delivered);
    }
}
```
