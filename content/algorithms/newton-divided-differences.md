---
name: ニュートンの差分商補間
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: 表に O(点の数²)
summary: となりとの差を割った表を 1 段ずつ作り、点が増えても前の計算を捨てずに、曲線を育てていく。
---

## 概要

ラグランジュの形は、点を 1 つ足すと全部作り直しになる。ニュートンが 17 世紀に使っていた差分商の形なら、表に 1 列足すだけで済み、式の最後に 1 つの項が加わる。計算する回数も少なく、手で計算していた時代から長く使われてきた。

## 仕組み

1. 1 段目に点の値を並べる
2. となりの差 ÷ x の差 を、次の段に書く
3. 表の先頭の数が、そのまま式の係数になる
4. 入れ子にして、内側から計算する

## 特性・トレードオフ

- **長所**: 点を足しても、前の計算がそのまま使える
- **関係**: 係数は、その次数の微分に近い値になる

## 実装例

`dividedDifferences([0,1,3,4,6],[2,4,1,3,5])` の結果は `[2,2,-1.1667,0.5833,-0.1472]`(図と同じ入力)。

```python
def divided_differences(xs: list[float], ys: list[float]) -> list[float]:
    n = len(xs)
    t = [[0.0] * n for _ in range(n)]
    out: list[float] = []
    for i in range(n):
        t[i][0] = ys[i]
    out.append(t[0][0])
    for j in range(1, n):
        i = 0
        while i + j < n:
            t[i][j] = (t[i + 1][j - 1] - t[i][j - 1]) / (xs[i + j] - xs[i])
            if i == 0:
                out.append(t[0][j])
            i += 1
    return out
```

```typescript
function dividedDifferences(xs: number[], ys: number[]): number[] {
  const n = xs.length;
  const t = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    t[i][0] = ys[i];
  }
  out.push(t[0][0]);
  for (let j = 1; j < n; j++) {
    for (let i = 0; i + j < n; i++) {
      t[i][j] = (t[i + 1][j - 1] - t[i][j - 1]) / (xs[i + j] - xs[i]);
      if (i === 0) {
        out.push(t[0][j]);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> dividedDifferences(const std::vector<double>& xs, const std::vector<double>& ys) {
    int n = (int)xs.size();
    std::vector<std::vector<double>> t(n, std::vector<double>(n, 0.0));
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        t[i][0] = ys[i];
    }
    out.push_back(t[0][0]);
    for (int j = 1; j < n; j++) {
        for (int i = 0; i + j < n; i++) {
            t[i][j] = (t[i + 1][j - 1] - t[i][j - 1]) / (xs[i + j] - xs[i]);
            if (i == 0) {
                out.push_back(t[0][j]);
            }
        }
    }
    return out;
}
```

```rust
fn divided_differences(xs: &[f64], ys: &[f64]) -> Vec<f64> {
    let n = xs.len() as i32;
    let mut t = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        t[i as usize][0] = ys[i as usize];
    }
    out.push(t[0][0]);
    for j in 1..n {
        let mut i: i32 = 0;
        while i + j < n {
            t[i as usize][j as usize] = (t[(i + 1) as usize][(j - 1) as usize] - t[i as usize][(j - 1) as usize]) / (xs[(i + j) as usize] - xs[i as usize]);
            if i == 0 {
                out.push(t[0][j as usize]);
            }
            i += 1;
        }
    }
    out
}
```

```csharp
static List<double> DividedDifferences(List<double> xs, List<double> ys)
{
    int n = xs.Count;
    List<List<double>> t = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        t[i][0] = ys[i];
    }
    @out.Add(t[0][0]);
    for (int j = 1; j < n; j++)
    {
        for (int i = 0; i + j < n; i++)
        {
            t[i][j] = (t[i + 1][j - 1] - t[i][j - 1]) / (xs[i + j] - xs[i]);
            if (i == 0)
            {
                @out.Add(t[0][j]);
            }
        }
    }
    return @out;
}
```
