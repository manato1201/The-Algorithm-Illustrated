---
name: タイル・セン推定量
category: 機械学習
subcategory: 教師あり学習
complexity: O(n² log n)
summary: すべての 2 点の組で傾きを求め、その真ん中の値を直線の傾きにする。
---

## 概要

最小二乗法は、1 つでも飛び離れた値があると線が大きく曲がってしまう。どの 2 点からも傾きは求まるので、全部の傾きを並べて真ん中を取れば、少しくらい変な点が混ざっても動じない。約 29% までの外れた値に耐える。

## 仕組み

1. すべての 2 点の組の傾きを求める
2. 傾きを並べ、真ん中の値を取る
3. 切片も、点ごとの「y − 傾き × x」の真ん中の値にする

## 特性・トレードオフ

- **計算量**: 組が n² 個。並べ替えを工夫すると O(n log n)
- **使いどころ**: 気象や水質の長い記録の、増え方の判定

## 実装例

`theilSen([1,2,3,4,5,6],[2,3,4,14,6,7])` の結果は `[1,1]`(図と同じ入力)。

```python
def theil_sen(x: list[int], y: list[int]) -> list[float]:
    n = len(x)
    slope: list[float] = []
    cut: list[float] = []
    for i in range(n):
        for j in range(i + 1, n):
            slope.append((y[j] - y[i]) / (x[j] - x[i]))
    slope.sort()
    a = slope[len(slope) // 2]
    for i in range(n):
        cut.append(y[i] - a * x[i])
    cut.sort()
    b = cut[n // 2]
    return [a, b]
```

```typescript
function theilSen(x: number[], y: number[]): number[] {
  const n = x.length;
  const slope: number[] = [];
  const cut: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      slope.push((y[j] - y[i]) / (x[j] - x[i]));
    }
  }
  slope.sort((x, y) => x - y);
  const a = slope[Math.floor(slope.length / 2)];
  for (let i = 0; i < n; i++) {
    cut.push(y[i] - a * x[i]);
  }
  cut.sort((x, y) => x - y);
  const b = cut[Math.floor(n / 2)];
  return [a, b];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> theilSen(const std::vector<int>& x, const std::vector<int>& y) {
    int n = (int)x.size();
    std::vector<double> slope;
    std::vector<double> cut;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            slope.push_back((double)(y[j] - y[i]) / (x[j] - x[i]));
        }
    }
    std::sort(slope.begin(), slope.end());
    double a = slope[(int)slope.size() / 2];
    for (int i = 0; i < n; i++) {
        cut.push_back(y[i] - a * x[i]);
    }
    std::sort(cut.begin(), cut.end());
    double b = cut[n / 2];
    return std::vector<double>{a, b};
}
```

```rust
fn theil_sen(x: &[i32], y: &[i32]) -> Vec<f64> {
    let n = x.len() as i32;
    let mut slope: Vec<f64> = vec![];
    let mut cut: Vec<f64> = vec![];
    for i in 0..n {
        for j in i + 1..n {
            slope.push((y[j as usize] - y[i as usize]) as f64 / (x[j as usize] - x[i as usize]) as f64);
        }
    }
    slope.sort_by(|x, y| x.partial_cmp(y).unwrap());
    let a = slope[(slope.len() as i32 / 2) as usize];
    for i in 0..n {
        cut.push(y[i as usize] as f64 - a * x[i as usize] as f64);
    }
    cut.sort_by(|x, y| x.partial_cmp(y).unwrap());
    let b = cut[(n / 2) as usize];
    vec![a, b]
}
```

```csharp
static List<double> TheilSen(List<int> x, List<int> y)
{
    int n = x.Count;
    var slope = new List<double>();
    var cut = new List<double>();
    for (int i = 0; i < n; i++)
    {
        for (int j = i + 1; j < n; j++)
        {
            slope.Add((double)(y[j] - y[i]) / (x[j] - x[i]));
        }
    }
    slope.Sort();
    double a = slope[slope.Count / 2];
    for (int i = 0; i < n; i++)
    {
        cut.Add(y[i] - a * x[i]);
    }
    cut.Sort();
    double b = cut[n / 2];
    return new List<double> { a, b };
}
```
