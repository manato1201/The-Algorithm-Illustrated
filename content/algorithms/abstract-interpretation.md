---
name: 抽象解釈(区間解析と拡大・縮小)
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: 拡大により反復回数が抑えられる(区間1個あたりの演算は定数時間)
summary: プログラムの具体的な値の代わりに区間のような抽象値で実行を模倣し、ループでも必ず有限回で終わる解析を行う理論的枠組み。
---

## 概要

プログラムが取りうる値をすべて列挙するのは不可能だが、「xは0以上10以下」といった粗い情報でも最適化や検証には十分なことが多い。抽象解釈は、この粗さを数学的に統制する方法として生まれた。具体的な値の集合を区間などの抽象値で近似し、演算も抽象値の上で行う。ループでは区間が少しずつ広がって終わらなくなる問題があるため、拡大(widening)で上限を無限へ跳ばして強制的に止め、必要なら縮小(narrowing)で精度を戻す。

## 仕組み

1. 変数の値を区間[下限, 上限]で表し、代入や加算を区間演算として実行する
2. ループの判定点では、入口から来る区間と本体から戻る区間を合流(和集合を包む最小の区間)する
3. 合流で上限が広がり続けたら、拡大により上限を+∞へ跳ばして反復を止める
4. 縮小(narrowing)演算子で、拡大で∞へ跳ばした上限を、方程式を満たす範囲まで戻して精度を回復する(実装例の単純なループでは合流の反復で代用している)
5. ループ出口では条件の否定と交わり、終了時の区間を得る

## 特性・トレードオフ

- **健全性**: 抽象演算子が具体的な意味論を健全に近似するよう設計すれば、「区間外の値は起こらない」という結論は信頼できる(演算子の設計や整数オーバーフロー等の意味論の取りこぼしがあると健全性は崩れる)
- **精度と終了性の両立**: 拡大が終了を保証し、縮小が精度を取り戻す。どちらをどう設計するかで解析の性格が決まる
- **使いどころ**: 配列範囲外アクセスの検証、定数範囲の推定、静的解析ツールの理論的基盤

## 使うときの注意

- 実装例はstepが正の場合を前提にしている
- 区間だけでは「偶数である」のような性質は表せず、結果には幅が残る。より精密な抽象領域を使うと表現力は上がるが計算は重くなる

## 実装例(x=start; while (x<limit) x+=step; というループを解析し、[判定点の下限, 上限, 終了時の下限, 上限] を返す。+∞は大きな数で表す)

```python
from typing import List, Tuple


def abstract_loop(start: int, limit: int, step: int) -> List:
    # 区間 [lo, hi]。hi が None のとき +∞ を表す
    entry = (start, start)

    def body(head):
        lo, hi = head
        capped = limit - 1 if hi is None else min(hi, limit - 1)
        return (lo + step, capped + step)

    def join(a, b):
        hi = None if a[1] is None or b[1] is None else max(a[1], b[1])
        return (min(a[0], b[0]), hi)

    head = entry
    # 拡大(widening): 広がった上限を +∞ へ跳ばして必ず止める
    while True:
        joined = join(entry, body(head))
        if joined == head:
            break
        grows = joined[1] is None or (head[1] is not None and joined[1] > head[1])
        head = (head[0], None if grows else head[1])
        if head[1] is None:
            break
    # 縮小(narrowing): 拡大なしの合流で上限を戻す
    while True:
        joined = join(entry, body(head))
        if joined == head:
            break
        head = joined
    hi = 10 ** 9 if head[1] is None else head[1]  # +∞は大きな数で表す
    return [head[0], hi, max(head[0], limit), hi]
```

```typescript
function abstractLoop(start: number, limit: number, step: number): number[] {
  // 区間 [lo, hi]。hi が INF のとき +∞ を表す
  const INF = 1000000000;
  const entry: [number, number] = [start, start];
  const body = (head: [number, number]): [number, number] => [
    head[0] + step,
    Math.min(head[1], limit - 1) + step,
  ];
  const join = (a: [number, number], b: [number, number]): [number, number] => [
    Math.min(a[0], b[0]),
    Math.max(a[1], b[1]),
  ];
  let head: [number, number] = [...entry];
  // 拡大(widening): 広がった上限を +∞ へ跳ばして必ず止める
  for (;;) {
    const joined = join(entry, body(head));
    if (joined[0] === head[0] && joined[1] === head[1]) break;
    head = [head[0], joined[1] > head[1] ? INF : head[1]];
    if (head[1] === INF) break;
  }
  // 縮小(narrowing): 拡大なしの合流で上限を戻す
  for (;;) {
    const joined = join(entry, body(head));
    if (joined[0] === head[0] && joined[1] === head[1]) break;
    head = joined;
  }
  return [head[0], head[1], Math.max(head[0], limit), head[1]];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <numeric>
#include <set>
#include <utility>
#include <vector>

std::vector<int> abstractLoop(int start, int limit, int step) {
    // 区間 [lo, hi]。hi が INF のとき +∞ を表す
    const int INF = 1000000000;
    std::pair<int, int> entry = {start, start};
    auto body = [&](std::pair<int, int> head) {
        return std::make_pair(head.first + step,
                              std::min(head.second, limit - 1) + step);
    };
    auto join = [](std::pair<int, int> a, std::pair<int, int> b) {
        return std::make_pair(std::min(a.first, b.first),
                              std::max(a.second, b.second));
    };
    auto head = entry;
    // 拡大(widening): 広がった上限を +∞ へ跳ばして必ず止める
    while (true) {
        auto joined = join(entry, body(head));
        if (joined == head) break;
        head = {head.first, joined.second > head.second ? INF : head.second};
        if (head.second == INF) break;
    }
    // 縮小(narrowing): 拡大なしの合流で上限を戻す
    while (true) {
        auto joined = join(entry, body(head));
        if (joined == head) break;
        head = joined;
    }
    return {head.first, head.second, std::max(head.first, limit), head.second};
}
```

```rust
fn abstract_loop(start: i32, limit: i32, step: i32) -> Vec<i32> {
    // 区間 [lo, hi]。hi が INF のとき +∞ を表す
    const INF: i32 = 1_000_000_000;
    let entry = (start, start);
    let body = |head: (i32, i32)| (head.0 + step, head.1.min(limit - 1) + step);
    let join = |a: (i32, i32), b: (i32, i32)| (a.0.min(b.0), a.1.max(b.1));
    let mut head = entry;
    // 拡大(widening): 広がった上限を +∞ へ跳ばして必ず止める
    loop {
        let joined = join(entry, body(head));
        if joined == head {
            break;
        }
        head = (head.0, if joined.1 > head.1 { INF } else { head.1 });
        if head.1 == INF {
            break;
        }
    }
    // 縮小(narrowing): 拡大なしの合流で上限を戻す
    loop {
        let joined = join(entry, body(head));
        if joined == head {
            break;
        }
        head = joined;
    }
    vec![head.0, head.1, head.0.max(limit), head.1]
}
```

```csharp
static int[] AbstractLoop(int start, int limit, int step)
{
    // 区間 [lo, hi]。hi が INF のとき +∞ を表す
    const int INF = 1000000000;
    (int, int) entry = (start, start);
    (int, int) Body((int, int) head) =>
        (head.Item1 + step, Math.Min(head.Item2, limit - 1) + step);
    (int, int) Join((int, int) a, (int, int) b) =>
        (Math.Min(a.Item1, b.Item1), Math.Max(a.Item2, b.Item2));
    var head = entry;
    // 拡大(widening): 広がった上限を +∞ へ跳ばして必ず止める
    while (true)
    {
        var joined = Join(entry, Body(head));
        if (joined == head) break;
        head = (head.Item1, joined.Item2 > head.Item2 ? INF : head.Item2);
        if (head.Item2 == INF) break;
    }
    // 縮小(narrowing): 拡大なしの合流で上限を戻す
    while (true)
    {
        var joined = Join(entry, Body(head));
        if (joined == head) break;
        head = joined;
    }
    return new[] { head.Item1, head.Item2, Math.Max(head.Item1, limit), head.Item2 };
}
```
