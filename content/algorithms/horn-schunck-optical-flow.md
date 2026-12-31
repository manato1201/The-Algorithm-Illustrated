---
name: ホーン・シュンク法
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(画素数 × 回数)
summary: 「明るさは動いても変わらない」と「となりは似た動きをする」から、全画素の動きを求める。
---

## 概要

1 か所だけを見ても、動きは決まらない(床屋の看板の縞が上へ昇って見えるのと同じ)。1981 年、ホーンとシュンクは、となりどうしの動きがなめらかだという条件を加え、画像全体の動きを 1 つの問題として解いた。

## 仕組み

1. 場所による明るさの変化と、時間による変化を求める
2. まわりの動きの平均を、いまの見積もりとする
3. 明るさのずれが小さくなるように直し、くり返す

## 特性・トレードオフ

- **特徴**: 模様のない所にも、まわりから動きが伝わる
- **弱点**: 物の境目でも動きがなめらかになってしまう

## 実装例

`hornSchunck(16,60)` の結果は `[0.521,0.5423,0.5455,0.5474,0.5486,0.5488,0.5489,0.5489,0.5489,0.5488,0.5486,0.5475,0.5459,0.5429,0.523,0.4128]`(図と同じ入力)。

```python
import math

def horn_schunck(n: int, rounds: int) -> list[float]:
    a: list[float] = []
    b: list[float] = []
    for i in range(n):
        a.append(5 + 3 * math.sin(i * 0.7))
        b.append(5 + 3 * math.sin((i - 0.5) * 0.7))
    u = [0.0] * n
    for t in range(rounds):
        next_: list[float] = []
        for i in range(n):
            l = max(0, i - 1)
            r = min(n - 1, i + 1)
            ex = (a[r] - a[l] + b[r] - b[l]) / (2 * (r - l))
            et = b[i] - a[i]
            mean = (u[l] + u[r]) / 2
            next_.append(mean - ex * (ex * mean + et) / (2 + ex * ex))
        u = next_
    return u
```

```typescript
function hornSchunck(n: number, rounds: number): number[] {
  const a: number[] = [];
  const b: number[] = [];
  for (let i = 0; i < n; i++) {
    a.push(5 + 3 * Math.sin(i * 0.7));
    b.push(5 + 3 * Math.sin((i - 0.5) * 0.7));
  }
  let u: number[] = Array<number>(n).fill(0.0);
  for (let t = 0; t < rounds; t++) {
    const next: number[] = [];
    for (let i = 0; i < n; i++) {
      const l = Math.max(0, i - 1);
      const r = Math.min(n - 1, i + 1);
      const ex = (a[r] - a[l] + b[r] - b[l]) / (2 * (r - l));
      const et = b[i] - a[i];
      const mean = (u[l] + u[r]) / 2;
      next.push(mean - ex * (ex * mean + et) / (2 + ex * ex));
    }
    u = next;
  }
  return u;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> hornSchunck(int n, int rounds) {
    std::vector<double> a;
    std::vector<double> b;
    for (int i = 0; i < n; i++) {
        a.push_back(5 + 3 * std::sin(i * 0.7));
        b.push_back(5 + 3 * std::sin((i - 0.5) * 0.7));
    }
    std::vector<double> u(n, 0.0);
    for (int t = 0; t < rounds; t++) {
        std::vector<double> next;
        for (int i = 0; i < n; i++) {
            int l = std::max(0, i - 1);
            int r = std::min(n - 1, i + 1);
            double ex = (a[r] - a[l] + b[r] - b[l]) / (2 * (r - l));
            double et = b[i] - a[i];
            double mean = (u[l] + u[r]) / 2;
            next.push_back(mean - ex * (ex * mean + et) / (2 + ex * ex));
        }
        u = next;
    }
    return u;
}
```

```rust
fn horn_schunck(n: i32, rounds: i32) -> Vec<f64> {
    let mut a: Vec<f64> = vec![];
    let mut b: Vec<f64> = vec![];
    for i in 0..n {
        a.push(5.0 + 3.0 * (i as f64 * 0.7).sin());
        b.push(5.0 + 3.0 * ((i as f64 - 0.5) * 0.7).sin());
    }
    let mut u = vec![0.0_f64; n as usize];
    for t in 0..rounds {
        let mut next: Vec<f64> = vec![];
        for i in 0..n {
            let l = 0_i32.max(i - 1);
            let r = (n - 1).min(i + 1);
            let ex = (a[r as usize] - a[l as usize] + b[r as usize] - b[l as usize]) / (2 * (r - l)) as f64;
            let et = b[i as usize] - a[i as usize];
            let mean = (u[l as usize] + u[r as usize]) / 2.0;
            next.push(mean - ex * (ex * mean + et) / (2.0 + ex * ex));
        }
        u = next.clone();
    }
    u
}
```

```csharp
static List<double> HornSchunck(int n, int rounds)
{
    var a = new List<double>();
    var b = new List<double>();
    for (int i = 0; i < n; i++)
    {
        a.Add(5 + 3 * Math.Sin(i * 0.7));
        b.Add(5 + 3 * Math.Sin((i - 0.5) * 0.7));
    }
    List<double> u = Enumerable.Repeat(0.0, n).ToList();
    for (int t = 0; t < rounds; t++)
    {
        var next = new List<double>();
        for (int i = 0; i < n; i++)
        {
            int l = Math.Max(0, i - 1);
            int r = Math.Min(n - 1, i + 1);
            double ex = (a[r] - a[l] + b[r] - b[l]) / (2 * (r - l));
            double et = b[i] - a[i];
            double mean = (u[l] + u[r]) / 2;
            next.Add(mean - ex * (ex * mean + et) / (2 + ex * ex));
        }
        u = next;
    }
    return u;
}
```
