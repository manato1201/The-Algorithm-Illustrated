---
name: ヤコビ法
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n²)"
summary: 連立方程式を、全部の変数を前の回の値だけから同時に直して解く。
---

## 概要

大きな連立方程式を消去法で解くと、0 だったところが埋まって場所も時間も足りなくなる。1 つの式を 1 つの変数について解き、ほかには前の回の値を入れるだけなら、0 の多い行列でも場所が増えない。全部同時に計算できるので、並列計算にも合う。

## 仕組み

1. i 番目の式を、i 番目の変数について解いた形にする
2. 前の回の値を代入して、全部の変数を同時に直す
3. 変化が小さくなるまでくり返す

## 特性・トレードオフ

- **条件**: 対角の値が、同じ行のほかの合計より大きいと必ず収束する
- **仲間**: 直した値をすぐ使うのがガウス・ザイデル法

## 実装例

`jacobi([[5,1,1,0],[1,6,0,2],[1,0,4,1],[0,2,1,5]],[10,15,8,12],10)` の結果は `[1.3797,1.794,1.2975,1.4198]`(図と同じ入力)。

```python
def jacobi(a: list[list[int]], b: list[int], rounds: int) -> list[float]:
    n = len(b)
    x = [0.0] * n
    for t in range(rounds):
        next_: list[float] = []
        moved = 0.0
        for i in range(n):
            s = b[i] + 0.0
            for j in range(n):
                if j != i:
                    s -= a[i][j] * x[j]
            next_.append(s / a[i][i])
            moved = max(moved, abs(next_[i] - x[i]))
        x = next_
    return x
```

```typescript
function jacobi(a: number[][], b: number[], rounds: number): number[] {
  const n = b.length;
  let x: number[] = Array<number>(n).fill(0.0);
  for (let t = 0; t < rounds; t++) {
    const next: number[] = [];
    let moved = 0.0;
    for (let i = 0; i < n; i++) {
      let s = b[i] + 0.0;
      for (let j = 0; j < n; j++) {
        if (j !== i) {
          s -= a[i][j] * x[j];
        }
      }
      next.push(s / a[i][i]);
      moved = Math.max(moved, Math.abs(next[i] - x[i]));
    }
    x = next;
  }
  return x;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> jacobi(const std::vector<std::vector<int>>& a, const std::vector<int>& b, int rounds) {
    int n = (int)b.size();
    std::vector<double> x(n, 0.0);
    for (int t = 0; t < rounds; t++) {
        std::vector<double> next;
        double moved = 0.0;
        for (int i = 0; i < n; i++) {
            double s = b[i] + 0.0;
            for (int j = 0; j < n; j++) {
                if (j != i) {
                    s -= a[i][j] * x[j];
                }
            }
            next.push_back(s / a[i][i]);
            moved = std::max(moved, std::abs(next[i] - x[i]));
        }
        x = next;
    }
    return x;
}
```

```rust
fn jacobi(a: &[Vec<i32>], b: &[i32], rounds: i32) -> Vec<f64> {
    let n = b.len() as i32;
    let mut x = vec![0.0_f64; n as usize];
    for t in 0..rounds {
        let mut next: Vec<f64> = vec![];
        let mut moved: f64 = 0.0;
        for i in 0..n {
            let mut s = b[i as usize] as f64 + 0.0;
            for j in 0..n {
                if j != i {
                    s -= a[i as usize][j as usize] as f64 * x[j as usize];
                }
            }
            next.push(s / a[i as usize][i as usize] as f64);
            moved = moved.max((next[i as usize] - x[i as usize]).abs());
        }
        x = next.clone();
    }
    x
}
```

```csharp
static List<double> Jacobi(List<List<int>> a, List<int> b, int rounds)
{
    int n = b.Count;
    List<double> x = Enumerable.Repeat(0.0, n).ToList();
    for (int t = 0; t < rounds; t++)
    {
        var next = new List<double>();
        double moved = 0.0;
        for (int i = 0; i < n; i++)
        {
            double s = b[i] + 0.0;
            for (int j = 0; j < n; j++)
            {
                if (j != i)
                {
                    s -= a[i][j] * x[j];
                }
            }
            next.Add(s / a[i][i]);
            moved = Math.Max(moved, Math.Abs(next[i] - x[i]));
        }
        x = next;
    }
    return x;
}
```
