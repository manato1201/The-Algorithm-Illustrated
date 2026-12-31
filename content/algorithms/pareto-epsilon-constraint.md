---
name: ε 制約法(2 つの目標の良い組)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(刻みの数 × 1 回の計算)
summary: 片方の目標に「これ以下」という条件を付け、もう片方をいちばん良くする。条件を少しずつ動かし、釣り合いの線を描く。
---

## 概要

安さと速さのように、両方は同時に良くできない目標がある。重みを付けて足す方法では、へこんだ所にある良い組を見落としてしまう。1971 年、ハイムズたちは、片方を条件に回せば、へこんだ所も漏れなく見つかることを示した。どれを選ぶかは、線を見てから人が決められる。

## 仕組み

1. 目標 1 に「ε 以下」という条件を付ける
2. その中で、目標 2 がいちばん良い物を選ぶ
3. ε を少しずつきつくして、くり返す

## 特性・トレードオフ

- **見つかる組**: どちらも同時には良くできない「パレート最適」の組
- **重み付きの和との違い**: へこんだ所の組も見つかる

## 実装例

`epsilonMethod([[1,9],[2,7.6],[3,7.2],[4,6.6],[5,3.4],[6,3.1],[7,2.6],[8,1],[3,8.4],[5,6],[6.4,5],[7.4,4.2],[4.2,8],[8.6,3]])` の結果は `[7,6,5,4,3,2,1,0]`(図と同じ入力)。

```python
def epsilon_method(items: list[list[float]]) -> list[int]:
    out: list[int] = []
    eps = 1.0e9
    while True:
        best = -1
        for i in range(len(items)):
            if items[i][0] >= eps:
                continue
            if best < 0 or items[i][1] < items[best][1] or items[i][1] == items[best][1] and items[i][0] < items[best][0]:
                best = i
        if best < 0:
            break
        out.append(best)
        eps = items[best][0]
    return out
```

```typescript
function epsilonMethod(items: number[][]): number[] {
  const out: number[] = [];
  let eps = 1.0e9;
  while (true) {
    let best = -1;
    for (let i = 0; i < items.length; i++) {
      if (items[i][0] >= eps) {
        continue;
      }
      if (best < 0 || items[i][1] < items[best][1] || items[i][1] === items[best][1] && items[i][0] < items[best][0]) {
        best = i;
      }
    }
    if (best < 0) {
      break;
    }
    out.push(best);
    eps = items[best][0];
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> epsilonMethod(const std::vector<std::vector<double>>& items) {
    std::vector<int> out;
    double eps = 1.0e9;
    while (true) {
        int best = -1;
        for (int i = 0; i < (int)items.size(); i++) {
            if (items[i][0] >= eps) {
                continue;
            }
            if (best < 0 || items[i][1] < items[best][1] || items[i][1] == items[best][1] && items[i][0] < items[best][0]) {
                best = i;
            }
        }
        if (best < 0) {
            break;
        }
        out.push_back(best);
        eps = items[best][0];
    }
    return out;
}
```

```rust
fn epsilon_method(items: &[Vec<f64>]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut eps: f64 = 1.0e9;
    loop {
        let mut best: i32 = -1;
        for i in 0..items.len() as i32 {
            if items[i as usize][0] >= eps {
                continue;
            }
            if best < 0 || items[i as usize][1] < items[best as usize][1] || items[i as usize][1] == items[best as usize][1] && items[i as usize][0] < items[best as usize][0] {
                best = i;
            }
        }
        if best < 0 {
            break;
        }
        out.push(best);
        eps = items[best as usize][0];
    }
    out
}
```

```csharp
static List<int> EpsilonMethod(List<List<double>> items)
{
    var @out = new List<int>();
    double eps = 1.0e9;
    while (true)
    {
        int best = -1;
        for (int i = 0; i < items.Count; i++)
        {
            if (items[i][0] >= eps)
            {
                continue;
            }
            if (best < 0 || items[i][1] < items[best][1] || items[i][1] == items[best][1] && items[i][0] < items[best][0])
            {
                best = i;
            }
        }
        if (best < 0)
        {
            break;
        }
        @out.Add(best);
        eps = items[best][0];
    }
    return @out;
}
```
