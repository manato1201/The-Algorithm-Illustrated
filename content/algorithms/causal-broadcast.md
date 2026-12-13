---
name: Causal Broadcast(因果ブロードキャスト)
category: 分散システム
subcategory: データ分散・整合性
complexity: メッセージあたりのメタデータと配送判定はベクタクロックの大きさ(ノード数)に比例(保留バッファの再判定分は別途)
summary: 因果関係のあるメッセージを、原因より先に配送しないことを保証する。
---
## 概要

「質問への返信」が「質問」より先に届くと、受け手は文脈を理解できない。ネットワークの遅延差で到着順が入れ替わる以上、配送側で因果順序を守る仕組みが要る。Causal Broadcast はベクタクロック等で依存関係を表し、依存するメッセージが未配送なら保留して、揃ってから配送する。生まれた背景は、並行なメッセージ同士の順序までは縛らずに、因果だけは守りたいという要求である。

## 仕組み

1. 送信者はメッセージにベクタクロック(各ノードの通番)を付ける
2. 受信者は、送信者の通番が「次に期待する値」で、他ノード分が配送済み以下なら配送する
3. 依存が未配送なら保留バッファへ入れ、依存の配送後に再判定する
4. 並行な(因果関係のない)メッセージ同士は、ノードごとに違う順序で配送されてよい

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。Cへm2がm1より先に届く到着順を再生し、保留を経て配送順がm1・m2・m3になる遷移を示す。

## 特性・トレードオフ

- **因果の保証**: 返信が質問より先に見えるような逆転が起きない
- **保留の滞留**: 依存メッセージが失われると、後続が保留され続けるため、再送などによる信頼性のある配送が前提になる
- **メタデータ**: ベクタクロックはノード数に比例して大きくなる

## よくある誤解

全ノードで同じ順序になるわけではない。それは全順序ブロードキャストの保証であり、因果ブロードキャストはより弱く、その分軽い。

## 実装例

依存が揃うまで保留する受信側の例。結果は "m1,m2,m3" になる。

```python
# ノード順は A, B, C。C の配送済みクロックで判定する
def demo():
    delivered_clock = [0, 0, 0]
    buffer = []
    delivered = []
    arrivals = [("m2", 1, [1, 1, 0]),   # B発、m1に依存
                ("m1", 0, [1, 0, 0]),   # A発
                ("m3", 0, [2, 0, 0])]   # A発

    def deliverable(msg):
        _, sender, clock = msg
        return all(clock[i] == delivered_clock[i] + 1 if i == sender
                   else clock[i] <= delivered_clock[i]
                   for i in range(3))

    for arrival in arrivals:
        buffer.append(arrival)
        progressed = True
        while progressed:
            progressed = False
            for msg in list(buffer):
                if deliverable(msg):
                    buffer.remove(msg)
                    delivered_clock[msg[1]] += 1
                    delivered.append(msg[0])
                    progressed = True
    return ",".join(delivered)
```

```typescript
type Msg = { name: string; sender: number; clock: number[] };
// ノード順は A, B, C。C の配送済みクロックで判定する
function demo(): string {
  const deliveredClock = [0, 0, 0];
  const buffer: Msg[] = [];
  const delivered: string[] = [];
  const arrivals: Msg[] = [
    { name: "m2", sender: 1, clock: [1, 1, 0] }, // B発、m1に依存
    { name: "m1", sender: 0, clock: [1, 0, 0] }, // A発
    { name: "m3", sender: 0, clock: [2, 0, 0] }, // A発
  ];
  const deliverable = (msg: Msg): boolean =>
    msg.clock.every((v, i) =>
      i === msg.sender ? v === deliveredClock[i] + 1 : v <= deliveredClock[i]);
  for (const arrival of arrivals) {
    buffer.push(arrival);
    let progressed = true;
    while (progressed) {
      progressed = false;
      const idx = buffer.findIndex(deliverable);
      if (idx >= 0) {
        const [msg] = buffer.splice(idx, 1);
        deliveredClock[msg.sender]++;
        delivered.push(msg.name);
        progressed = true;
      }
    }
  }
  return delivered.join(",");
}
```

```cpp
#include <array>
#include <string>
#include <vector>

struct Msg {
    std::string name;
    int sender;
    std::array<int, 3> clock;
};

// ノード順は A, B, C。C の配送済みクロックで判定する
std::string demo() {
    std::array<int, 3> deliveredClock = {0, 0, 0};
    std::vector<Msg> buffer;
    std::vector<std::string> delivered;
    std::vector<Msg> arrivals = {
        {"m2", 1, {1, 1, 0}},  // B発、m1に依存
        {"m1", 0, {1, 0, 0}},  // A発
        {"m3", 0, {2, 0, 0}}}; // A発
    auto deliverable = [&](const Msg& msg) {
        for (int i = 0; i < 3; i++) {
            if (i == msg.sender) {
                if (msg.clock[i] != deliveredClock[i] + 1) return false;
            } else if (msg.clock[i] > deliveredClock[i]) {
                return false;
            }
        }
        return true;
    };
    for (const auto& arrival : arrivals) {
        buffer.push_back(arrival);
        bool progressed = true;
        while (progressed) {
            progressed = false;
            for (size_t i = 0; i < buffer.size(); i++) {
                if (deliverable(buffer[i])) {
                    deliveredClock[buffer[i].sender]++;
                    delivered.push_back(buffer[i].name);
                    buffer.erase(buffer.begin() + i);
                    progressed = true;
                    break;
                }
            }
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
struct Msg {
    name: &'static str,
    sender: usize,
    clock: [i32; 3],
}

// ノード順は A, B, C。C の配送済みクロックで判定する
fn demo() -> String {
    let mut delivered_clock = [0; 3];
    let mut buffer: Vec<Msg> = Vec::new();
    let mut delivered: Vec<&str> = Vec::new();
    let arrivals = [
        Msg { name: "m2", sender: 1, clock: [1, 1, 0] }, // B発、m1に依存
        Msg { name: "m1", sender: 0, clock: [1, 0, 0] }, // A発
        Msg { name: "m3", sender: 0, clock: [2, 0, 0] }, // A発
    ];
    let deliverable = |msg: &Msg, delivered_clock: &[i32; 3]| {
        (0..3).all(|i| {
            if i == msg.sender {
                msg.clock[i] == delivered_clock[i] + 1
            } else {
                msg.clock[i] <= delivered_clock[i]
            }
        })
    };
    for arrival in arrivals {
        buffer.push(arrival);
        loop {
            let pos = buffer.iter().position(|m| deliverable(m, &delivered_clock));
            match pos {
                Some(i) => {
                    let msg = buffer.remove(i);
                    delivered_clock[msg.sender] += 1;
                    delivered.push(msg.name);
                }
                None => break,
            }
        }
    }
    delivered.join(",")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static class CausalBroadcastDemo
{
    // ノード順は A, B, C。C の配送済みクロックで判定する
    public static string Demo()
    {
        var deliveredClock = new[] { 0, 0, 0 };
        var buffer = new List<(string Name, int Sender, int[] Clock)>();
        var delivered = new List<string>();
        var arrivals = new List<(string, int, int[])>
        {
            ("m2", 1, new[] { 1, 1, 0 }), // B発、m1に依存
            ("m1", 0, new[] { 1, 0, 0 }), // A発
            ("m3", 0, new[] { 2, 0, 0 }), // A発
        };
        bool Deliverable((string Name, int Sender, int[] Clock) msg) =>
            Enumerable.Range(0, 3).All(i =>
                i == msg.Sender
                    ? msg.Clock[i] == deliveredClock[i] + 1
                    : msg.Clock[i] <= deliveredClock[i]);

        foreach (var arrival in arrivals)
        {
            buffer.Add(arrival);
            bool progressed = true;
            while (progressed)
            {
                progressed = false;
                var msg = buffer.FirstOrDefault(m => Deliverable(m));
                if (msg.Name != null)
                {
                    buffer.Remove(msg);
                    deliveredClock[msg.Sender]++;
                    delivered.Add(msg.Name);
                    progressed = true;
                }
            }
        }
        return string.Join(",", delivered);
    }
}
```
