---
name: Bulkhead(バルクヘッド)パターン
category: デザインパターン
subcategory: 構造
complexity: 要求あたり定数時間の枠判定
summary: 実行枠を依存先ごとに隔離し、一つの遅延が全体を食い尽くすのを防ぐ。
---
## 概要

全ての依存先でスレッドプールを共有すると、1つの遅い依存先への待ちで枠が埋まり、無関係な処理まで止まってしまう。Bulkhead は船の隔壁(バルクヘッド)のように実行枠を区切り、依存先ごとに同時実行数と待機数を制限する。生まれた背景は、部分的な遅延・障害の影響範囲を区画内に閉じ込めたいという要求である。

## 仕組み

1. 依存先(または処理種別)ごとに、同時実行枠と待機キューの上限を割り当てる
2. 枠が空いていれば実行し、待機に空きがあれば並ばせ、どちらも無ければ即時拒否する
3. 1つの区画が飽和しても、他の区画の枠は無傷で処理を続けられる(ただしCPU・DB・下流サービスなど区画の外で共有する資源が詰まれば、影響は区画を越える)
4. 完了で枠が空けば待機中の要求が繰り上がる

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。プールAへ4件・Bへ2件の要求を流し、Aで1件拒否されてもBは全て実行できる遷移を示す。

## 特性・トレードオフ

- **影響の局所化**: 遅い依存先が全体の資源を占有できない
- **利用率の低下**: 区画ごとに枠を固定するため、空いている区画の枠を他へ回せない
- **容量設計**: 区画ごとの枠数と待機上限を、負荷特性に合わせて決める必要がある

## 使うときの注意

拒否された要求の扱い(エラー応答・後回し・縮退)を決めておかないと、隔離しても利用者体験は守れない。

## 実装例

2つのプールへ要求を流す例。結果は "A:run=2,reject=1 B:run=2,reject=0" になる。

```python
class Bulkhead:
    def __init__(self, capacity=2, queue=1):
        self.pools = {name: {"run": 0, "wait": 0, "reject": 0}
                      for name in ("A", "B")}
        self.capacity = capacity
        self.queue = queue

    def request(self, pool):
        p = self.pools[pool]
        if p["run"] < self.capacity:
            p["run"] += 1
        elif p["wait"] < self.queue:
            p["wait"] += 1
        else:
            p["reject"] += 1  # 枠も待機も満杯なら即時拒否

def demo():
    bh = Bulkhead()
    for pool in ["A", "A", "A", "A", "B", "B"]:
        bh.request(pool)
    a, b = bh.pools["A"], bh.pools["B"]
    return (f"A:run={a['run']},reject={a['reject']} "
            f"B:run={b['run']},reject={b['reject']}")
```

```typescript
type Pool = { run: number; wait: number; reject: number };
class Bulkhead {
  pools: Record<string, Pool> = {
    A: { run: 0, wait: 0, reject: 0 },
    B: { run: 0, wait: 0, reject: 0 },
  };
  private capacity: number;
  private queue: number;
  constructor(capacity = 2, queue = 1) {
    this.capacity = capacity;
    this.queue = queue;
  }
  request(pool: string): void {
    const p = this.pools[pool];
    if (p.run < this.capacity) p.run++;
    else if (p.wait < this.queue) p.wait++;
    else p.reject++; // 枠も待機も満杯なら即時拒否
  }
}
function demo(): string {
  const bh = new Bulkhead();
  for (const pool of ["A", "A", "A", "A", "B", "B"]) bh.request(pool);
  const a = bh.pools.A;
  const b = bh.pools.B;
  return `A:run=${a.run},reject=${a.reject} B:run=${b.run},reject=${b.reject}`;
}
```

```cpp
#include <map>
#include <string>

struct Pool { int run = 0; int wait = 0; int reject = 0; };

class Bulkhead {
    int capacity = 2;
    int queue = 1;
public:
    std::map<std::string, Pool> pools{{"A", {}}, {"B", {}}};
    void request(const std::string& pool) {
        Pool& p = pools[pool];
        if (p.run < capacity) p.run++;
        else if (p.wait < queue) p.wait++;
        else p.reject++;  // 枠も待機も満杯なら即時拒否
    }
};

std::string demo() {
    Bulkhead bh;
    for (const std::string& pool : {"A", "A", "A", "A", "B", "B"})
        bh.request(pool);
    Pool a = bh.pools["A"];
    Pool b = bh.pools["B"];
    return "A:run=" + std::to_string(a.run) + ",reject=" + std::to_string(a.reject)
         + " B:run=" + std::to_string(b.run) + ",reject=" + std::to_string(b.reject);
}
```

```rust
use std::collections::BTreeMap;

#[derive(Default, Clone, Copy)]
struct Pool { run: i32, wait: i32, reject: i32 }

struct Bulkhead {
    pools: BTreeMap<&'static str, Pool>,
    capacity: i32,
    queue: i32,
}

impl Bulkhead {
    fn request(&mut self, pool: &str) {
        let p = self.pools.get_mut(pool).unwrap();
        if p.run < self.capacity {
            p.run += 1;
        } else if p.wait < self.queue {
            p.wait += 1;
        } else {
            p.reject += 1; // 枠も待機も満杯なら即時拒否
        }
    }
}

fn demo() -> String {
    let mut bh = Bulkhead {
        pools: [("A", Pool::default()), ("B", Pool::default())].into_iter().collect(),
        capacity: 2,
        queue: 1,
    };
    for pool in ["A", "A", "A", "A", "B", "B"] {
        bh.request(pool);
    }
    let a = bh.pools["A"];
    let b = bh.pools["B"];
    format!("A:run={},reject={} B:run={},reject={}",
        a.run, a.reject, b.run, b.reject)
}
```

```csharp
using System.Collections.Generic;

class Bulkhead
{
    public class Pool { public int Run; public int Wait; public int Reject; }
    public Dictionary<string, Pool> Pools { get; } = new()
    {
        ["A"] = new Pool(), ["B"] = new Pool(),
    };
    private readonly int capacity = 2;
    private readonly int queue = 1;

    public void Request(string pool)
    {
        var p = Pools[pool];
        if (p.Run < capacity) p.Run++;
        else if (p.Wait < queue) p.Wait++;
        else p.Reject++; // 枠も待機も満杯なら即時拒否
    }
}

static class BulkheadDemo
{
    public static string Demo()
    {
        var bh = new Bulkhead();
        foreach (var pool in new[] { "A", "A", "A", "A", "B", "B" })
            bh.Request(pool);
        var a = bh.Pools["A"];
        var b = bh.Pools["B"];
        return $"A:run={a.Run},reject={a.Reject} B:run={b.Run},reject={b.Reject}";
    }
}
```
