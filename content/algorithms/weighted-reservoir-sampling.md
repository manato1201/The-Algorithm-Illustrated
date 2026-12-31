---
name: 重み付きリザーバサンプリング(A-ES)
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(n log k)時間、O(k)追加メモリ
summary: 重み付き非復元抽出を、ストリームを保持せずに行う。キー u^(1/w) の上位k個を残す(k=1なら重みに比例した確率で選ばれる)。
---

## 概要

全体の件数が分からないデータの流れから、重み付きでk個を選びたい場面がある。重み付き抽選を素朴に行うには全体の重みの合計が必要だが、ストリームではそれが分からない。A-ES方式は、各要素にランダムなキーを付け、キーの大きい上位k個だけを保持することで、重み付き非復元抽出を1パス・O(k)メモリで実現する。

## 仕組み

1. 各要素について一様乱数 u(0<u<1)を引き、キー = u^(1/w)(wはその要素の重み)を計算する。重みが大きいほどキーは1に寄りやすくなる(実装例の乱数はu=0を返すこともあり、その場合キーは0になる)
2. キーの大きい上位k個をリザーバに保持する。実装例では最小ヒープで「リザーバ内の最小キー」を管理する
3. 新しい要素のキーがリザーバの最小キーより大きければ入れ替え、そうでなければ捨てる
4. ストリームが終わった時点でリザーバに残っているk個が標本になる。キーの大きい順に並べると「残りの中から重みに比例して1個ずつ引く」逐次抽出と同じ分布になるが、k≧2では各要素が標本に入る確率そのものは重みに比例しない(重み100・1・1から2個選ぶと、重み1の要素が入る確率は約1/2で、比例配分の1/102ではない)

## 特性・トレードオフ

- **計算量**: 最小ヒープを使えばO(n log k)時間、保持するのはk個分だけ。TypeScript版は最小キーを線形走査するためO(nk)時間になる(kが小さい前提)
- **正しさの直感**: キーの分布は重みで歪められており、「キーが最大の要素」は重みに比例した確率で選ばれる。k個版はその逐次抽出としての一般化である
- **乱数の再現性**: 実装例は再現性のため固定シードの線形合同法を使っている。実務では言語標準の乱数生成器でよい
- **注意**: 重みは正の数であること。重みが極端に大きい・小さい場合は、キーの計算で浮動小数点の精度に注意が要る(対数を取る変形もある)

## 実装例

```python
import heapq

def weighted_reservoir_sample(
    weights: list[float], k: int, seed: int
) -> list[int]:
    # 重み付き非復元抽出でk個の添字を選ぶ(A-ES方式。k=1なら重みに比例)
    state = seed & 0xFFFFFFFF

    def next_u() -> float:
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296

    reservoir: list[tuple[float, int]] = []  # (キー, 添字)の最小ヒープ
    for i, w in enumerate(weights):
        key = next_u() ** (1.0 / w)
        if len(reservoir) < k:
            heapq.heappush(reservoir, (key, i))
        elif k > 0 and key > reservoir[0][0]:
            heapq.heapreplace(reservoir, (key, i))
    return sorted(i for _, i in reservoir)
```

```typescript
function weightedReservoirSample(
  weights: number[],
  k: number,
  seed: number,
): number[] {
  // 重み付き非復元抽出でk個の添字を選ぶ(A-ES方式。k=1なら重みに比例)
  let state = seed >>> 0;
  const nextU = (): number => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const reservoir: { key: number; index: number }[] = [];
  for (let i = 0; i < weights.length; i++) {
    const key = Math.pow(nextU(), 1 / weights[i]);
    if (reservoir.length < k) {
      reservoir.push({ key, index: i });
    } else if (k > 0) {
      // リザーバ内の最小キーを探して入れ替える(kが小さい前提の線形走査)
      let minPos = 0;
      for (let j = 1; j < reservoir.length; j++) {
        if (reservoir[j].key < reservoir[minPos].key) minPos = j;
      }
      if (key > reservoir[minPos].key) reservoir[minPos] = { key, index: i };
    }
  }
  return reservoir.map((r) => r.index).sort((a, b) => a - b);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <queue>
#include <utility>
#include <vector>
#include <functional>

// 重み付き非復元抽出でk個の添字を選ぶ(A-ES方式。k=1なら重みに比例)
std::vector<int> weightedReservoirSample(
    const std::vector<double>& weights, int k, uint32_t seed) {
    uint32_t state = seed;
    auto nextU = [&]() {
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    };
    // (キー, 添字)の最小ヒープ
    std::priority_queue<std::pair<double, int>,
                        std::vector<std::pair<double, int>>,
                        std::greater<std::pair<double, int>>> reservoir;
    for (int i = 0; i < static_cast<int>(weights.size()); i++) {
        double key = std::pow(nextU(), 1.0 / weights[i]);
        if (static_cast<int>(reservoir.size()) < k) {
            reservoir.push({key, i});
        } else if (k > 0 && key > reservoir.top().first) {
            reservoir.pop();
            reservoir.push({key, i});
        }
    }
    std::vector<int> result;
    while (!reservoir.empty()) {
        result.push_back(reservoir.top().second);
        reservoir.pop();
    }
    std::sort(result.begin(), result.end());
    return result;
}
```

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

// 重み付き非復元抽出でk個の添字を選ぶ(A-ES方式。k=1なら重みに比例)
fn weighted_reservoir_sample(weights: &[f64], k: usize, seed: u32) -> Vec<usize> {
    let mut state = seed;
    let mut next_u = move || {
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    // (キーのビット表現, 添字)の最小ヒープ。キーは正なので順序が保たれる
    let mut reservoir: BinaryHeap<Reverse<(u64, usize)>> = BinaryHeap::new();
    for (i, &w) in weights.iter().enumerate() {
        let key = next_u().powf(1.0 / w);
        if reservoir.len() < k {
            reservoir.push(Reverse((key.to_bits(), i)));
        } else if k > 0 {
            let Reverse((min_bits, _)) = *reservoir.peek().unwrap();
            if key > f64::from_bits(min_bits) {
                reservoir.pop();
                reservoir.push(Reverse((key.to_bits(), i)));
            }
        }
    }
    let mut result: Vec<usize> = reservoir.into_iter().map(|Reverse((_, i))| i).collect();
    result.sort();
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// 重み付き非復元抽出でk個の添字を選ぶ(A-ES方式。k=1なら重みに比例)
static int[] WeightedReservoirSample(double[] weights, int k, uint seed)
{
    uint state = seed;
    double NextU()
    {
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    }
    var reservoir = new PriorityQueue<int, double>(); // 添字をキー順に保持
    for (int i = 0; i < weights.Length; i++)
    {
        double key = Math.Pow(NextU(), 1.0 / weights[i]);
        if (reservoir.Count < k)
        {
            reservoir.Enqueue(i, key);
        }
        else if (k > 0 && reservoir.TryPeek(out _, out double minKey) && key > minKey)
        {
            reservoir.Dequeue();
            reservoir.Enqueue(i, key);
        }
    }
    var result = new List<int>();
    while (reservoir.Count > 0) result.Add(reservoir.Dequeue());
    result.Sort();
    return result.ToArray();
}
```
