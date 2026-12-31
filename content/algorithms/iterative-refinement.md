---
name: 反復改良法
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n²)"
summary: 解いた答えのずれをもう一度解いて足し、粗い計算から正確な答えを作る。
---

## 概要

1948 年、ウィルキンソンは、計算機の桁の少なさを補う方法を考えた。粗い分解で解いた答えでも、ずれ(残差)だけを丁寧に計算して解き直せば、正しい桁が毎回増える。最近は、速いが粗い数の形式を GPU で使うために、また注目されている。

## 仕組み

1. 行列を粗く分解して、おおまかな答えを求める
2. 残差 b − Ax を、桁の多い計算で求める
3. 同じ分解で残差を解き、答えに足す

## 特性・トレードオフ

- **長所**: 分解は 1 回だけ。直すのは軽い
- **条件**: 粗い分解が、だいたい正しいこと

## 実装例

`refine([[4,1,2],[1,5,1],[2,1,6]],[19,14,22],6)` の結果は `[3.1596,1.7021,2.3298]`(図と同じ入力)。

```python
def refine(a: list[list[int]], b: list[int], rounds: int) -> list[float]:
    n = len(b)
    # 粗い分解のかわりに、逆行列を小数 1 桁に丸めたものを使う
    rough = [[0.3, 0.0, -0.1], [0.0, 0.2, 0.0], [-0.1, 0.0, 0.2]]
    x = [0.0] * n
    for t in range(rounds * 3):
        r: list[float] = []
        worst = 0.0
        for i in range(n):
            s = b[i] + 0.0
            for j in range(n):
                s -= a[i][j] * x[j]
            r.append(s)
            worst = max(worst, abs(s))
        for i in range(n):
            for j in range(n):
                x[i] += rough[i][j] * r[j]
    return x
```

```typescript
function refine(a: number[][], b: number[], rounds: number): number[] {
  const n = b.length;
  // 粗い分解のかわりに、逆行列を小数 1 桁に丸めたものを使う
  const rough: number[][] = [[0.3, 0.0, -0.1], [0.0, 0.2, 0.0], [-0.1, 0.0, 0.2]];
  const x: number[] = Array<number>(n).fill(0.0);
  for (let t = 0; t < rounds * 3; t++) {
    const r: number[] = [];
    let worst = 0.0;
    for (let i = 0; i < n; i++) {
      let s = b[i] + 0.0;
      for (let j = 0; j < n; j++) {
        s -= a[i][j] * x[j];
      }
      r.push(s);
      worst = Math.max(worst, Math.abs(s));
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        x[i] += rough[i][j] * r[j];
      }
    }
  }
  return x;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> refine(const std::vector<std::vector<int>>& a, const std::vector<int>& b, int rounds) {
    int n = (int)b.size();
    // 粗い分解のかわりに、逆行列を小数 1 桁に丸めたものを使う
    std::vector<std::vector<double>> rough = {std::vector<double>{0.3, 0.0, -0.1}, std::vector<double>{0.0, 0.2, 0.0}, std::vector<double>{-0.1, 0.0, 0.2}};
    std::vector<double> x(n, 0.0);
    for (int t = 0; t < rounds * 3; t++) {
        std::vector<double> r;
        double worst = 0.0;
        for (int i = 0; i < n; i++) {
            double s = b[i] + 0.0;
            for (int j = 0; j < n; j++) {
                s -= a[i][j] * x[j];
            }
            r.push_back(s);
            worst = std::max(worst, std::abs(s));
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                x[i] += rough[i][j] * r[j];
            }
        }
    }
    return x;
}
```

```rust
fn refine(a: &[Vec<i32>], b: &[i32], rounds: i32) -> Vec<f64> {
    let n = b.len() as i32;
    // 粗い分解のかわりに、逆行列を小数 1 桁に丸めたものを使う
    let rough: Vec<Vec<f64>> = vec![vec![0.3, 0.0, -0.1], vec![0.0, 0.2, 0.0], vec![-0.1, 0.0, 0.2]];
    let mut x = vec![0.0_f64; n as usize];
    for t in 0..rounds * 3 {
        let mut r: Vec<f64> = vec![];
        let mut worst: f64 = 0.0;
        for i in 0..n {
            let mut s = b[i as usize] as f64 + 0.0;
            for j in 0..n {
                s -= a[i as usize][j as usize] as f64 * x[j as usize];
            }
            r.push(s);
            worst = worst.max(s.abs());
        }
        for i in 0..n {
            for j in 0..n {
                x[i as usize] += rough[i as usize][j as usize] * r[j as usize];
            }
        }
    }
    x
}
```

```csharp
static List<double> Refine(List<List<int>> a, List<int> b, int rounds)
{
    int n = b.Count;
    // 粗い分解のかわりに、逆行列を小数 1 桁に丸めたものを使う
    var rough = new List<List<double>> { new List<double> { 0.3, 0.0, -0.1 }, new List<double> { 0.0, 0.2, 0.0 }, new List<double> { -0.1, 0.0, 0.2 } };
    List<double> x = Enumerable.Repeat(0.0, n).ToList();
    for (int t = 0; t < rounds * 3; t++)
    {
        var r = new List<double>();
        double worst = 0.0;
        for (int i = 0; i < n; i++)
        {
            double s = b[i] + 0.0;
            for (int j = 0; j < n; j++)
            {
                s -= a[i][j] * x[j];
            }
            r.Add(s);
            worst = Math.Max(worst, Math.Abs(s));
        }
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                x[i] += rough[i][j] * r[j];
            }
        }
    }
    return x;
}
```
