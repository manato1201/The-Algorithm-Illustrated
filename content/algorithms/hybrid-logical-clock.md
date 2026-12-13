---
name: Hybrid Logical Clock(ハイブリッド論理時計)
category: 分散システム
subcategory: データ分散・整合性
complexity: イベントあたり定数時間の更新
summary: 物理時刻に近い成分と論理カウンタを組み合わせ、因果順序と実時刻の近さを両立する。
---
## 概要

物理時計はノード間でずれ、論理時計(Lamport時刻など)は実時刻との対応が分からない。Hybrid Logical Clock(HLC)は (l, c) の組を持ち、l を物理時刻に近く保ちながら、c で同値内の因果順序を区別する。生まれた背景は、因果順序を守りつつ「だいたい何時か」も分かる時刻が欲しい、という分散DBなどの要求である。

## 仕組み

1. 局所イベント・送信時: l = max(自分のl, 物理時刻)。lが変わらなければ c を+1し、進めば c=0 にする
2. 受信時: l = max(自分のl, 送信者のl, 物理時刻) とし、どの成分が最大かで c を決める
3. 送信イベントの時刻は受信イベントの時刻より必ず小さくなる(因果順序の保存)
4. 物理時計のずれが有界なら、l は物理時刻からそのずれの範囲程度に収まるため、実時刻の近似としても使える(大きく進んだ時計を持つノードがいると、l は未来へ引っ張られる)

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。物理時計のずれた3ノードで送受信を再生し、最終時計がA=(11,0)・B=(20,0)・C=(20,2)になる遷移を示す。

## 特性・トレードオフ

- **両立**: 因果順序を守りながら、時刻の大きさが実時間の目安になる
- **ずれへの依存**: 物理時計のずれが大きいと、l が未来へ引っ張られて戻らなくなる
- **単調性の管理**: 物理時計の巻き戻し等でも l を後退させない実装が要る

## よくある誤解

因果的に前ならHLCは必ず小さい(必要条件)が、逆は成り立たない。時刻が小さいからといって因果的に前とは限らず、並行イベント同士にも順序が付いてしまう。

## 実装例

ずれた物理時計で送受信する例。結果は "A=(11,0),B=(20,0),C=(20,2)" になる。

```python
class Hlc:
    def __init__(self):
        self.l = 0
        self.c = 0

    def tick(self, physical):
        # 局所イベント・送信時
        if physical > self.l:
            self.l, self.c = physical, 0
        else:
            self.c += 1
        return (self.l, self.c)

    def receive(self, msg, physical):
        l = max(self.l, msg[0], physical)
        if l == self.l == msg[0]:
            c = max(self.c, msg[1]) + 1
        elif l == self.l:
            c = self.c + 1
        elif l == msg[0]:
            c = msg[1] + 1
        else:
            c = 0
        self.l, self.c = l, c
        return (self.l, self.c)

def demo():
    a, b, c = Hlc(), Hlc(), Hlc()
    a.tick(10)
    sent = a.tick(11)
    b.receive(sent, 5)   # Bの物理時計は遅れている
    b.tick(6)
    sent = b.tick(20)
    c.receive(sent, 15)
    c.tick(15)
    fmt = lambda h: f"({h.l},{h.c})"
    return f"A={fmt(a)},B={fmt(b)},C={fmt(c)}"
```

```typescript
class Hlc {
  l = 0;
  c = 0;
  tick(physical: number): [number, number] {
    // 局所イベント・送信時
    if (physical > this.l) {
      this.l = physical;
      this.c = 0;
    } else {
      this.c++;
    }
    return [this.l, this.c];
  }
  receive(msg: [number, number], physical: number): [number, number] {
    const l = Math.max(this.l, msg[0], physical);
    let c: number;
    if (l === this.l && l === msg[0]) c = Math.max(this.c, msg[1]) + 1;
    else if (l === this.l) c = this.c + 1;
    else if (l === msg[0]) c = msg[1] + 1;
    else c = 0;
    this.l = l;
    this.c = c;
    return [this.l, this.c];
  }
}
function demo(): string {
  const a = new Hlc();
  const b = new Hlc();
  const c = new Hlc();
  a.tick(10);
  let sent = a.tick(11);
  b.receive(sent, 5); // Bの物理時計は遅れている
  b.tick(6);
  sent = b.tick(20);
  c.receive(sent, 15);
  c.tick(15);
  const fmt = (h: Hlc) => `(${h.l},${h.c})`;
  return `A=${fmt(a)},B=${fmt(b)},C=${fmt(c)}`;
}
```

```cpp
#include <algorithm>
#include <string>
#include <utility>

class Hlc {
public:
    int l = 0;
    int c = 0;
    std::pair<int, int> tick(int physical) {
        // 局所イベント・送信時
        if (physical > l) { l = physical; c = 0; }
        else c++;
        return {l, c};
    }
    std::pair<int, int> receive(std::pair<int, int> msg, int physical) {
        int nl = std::max({l, msg.first, physical});
        int nc;
        if (nl == l && nl == msg.first) nc = std::max(c, msg.second) + 1;
        else if (nl == l) nc = c + 1;
        else if (nl == msg.first) nc = msg.second + 1;
        else nc = 0;
        l = nl;
        c = nc;
        return {l, c};
    }
};

std::string demo() {
    Hlc a, b, c;
    a.tick(10);
    auto sent = a.tick(11);
    b.receive(sent, 5);  // Bの物理時計は遅れている
    b.tick(6);
    sent = b.tick(20);
    c.receive(sent, 15);
    c.tick(15);
    auto fmt = [](const Hlc& h) {
        return "(" + std::to_string(h.l) + "," + std::to_string(h.c) + ")";
    };
    return "A=" + fmt(a) + ",B=" + fmt(b) + ",C=" + fmt(c);
}
```

```rust
#[derive(Clone, Copy)]
struct Hlc { l: i32, c: i32 }

impl Hlc {
    fn tick(&mut self, physical: i32) -> (i32, i32) {
        // 局所イベント・送信時
        if physical > self.l {
            self.l = physical;
            self.c = 0;
        } else {
            self.c += 1;
        }
        (self.l, self.c)
    }
    fn receive(&mut self, msg: (i32, i32), physical: i32) -> (i32, i32) {
        let l = self.l.max(msg.0).max(physical);
        let c = if l == self.l && l == msg.0 {
            self.c.max(msg.1) + 1
        } else if l == self.l {
            self.c + 1
        } else if l == msg.0 {
            msg.1 + 1
        } else {
            0
        };
        self.l = l;
        self.c = c;
        (self.l, self.c)
    }
}

fn demo() -> String {
    let mut a = Hlc { l: 0, c: 0 };
    let mut b = Hlc { l: 0, c: 0 };
    let mut c = Hlc { l: 0, c: 0 };
    a.tick(10);
    let sent = a.tick(11);
    b.receive(sent, 5); // Bの物理時計は遅れている
    b.tick(6);
    let sent = b.tick(20);
    c.receive(sent, 15);
    c.tick(15);
    format!("A=({},{}),B=({},{}),C=({},{})",
        a.l, a.c, b.l, b.c, c.l, c.c)
}
```

```csharp
using System;

class Hlc
{
    public int L { get; private set; }
    public int C { get; private set; }

    public (int, int) Tick(int physical)
    {
        // 局所イベント・送信時
        if (physical > L) { L = physical; C = 0; }
        else C++;
        return (L, C);
    }
    public (int, int) Receive((int L, int C) msg, int physical)
    {
        int l = Math.Max(Math.Max(L, msg.L), physical);
        int c;
        if (l == L && l == msg.L) c = Math.Max(C, msg.C) + 1;
        else if (l == L) c = C + 1;
        else if (l == msg.L) c = msg.C + 1;
        else c = 0;
        L = l;
        C = c;
        return (L, C);
    }
}

static class HlcDemo
{
    public static string Demo()
    {
        var a = new Hlc();
        var b = new Hlc();
        var c = new Hlc();
        a.Tick(10);
        var sent = a.Tick(11);
        b.Receive(sent, 5); // Bの物理時計は遅れている
        b.Tick(6);
        sent = b.Tick(20);
        c.Receive(sent, 15);
        c.Tick(15);
        return $"A=({a.L},{a.C}),B=({b.L},{b.C}),C=({c.L},{c.C})";
    }
}
```
