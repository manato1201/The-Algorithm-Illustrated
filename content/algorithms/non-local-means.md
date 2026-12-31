---
name: 非局所平均法(似た模様どうしで平均)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数 × 探す範囲 × 模様の大きさ)
summary: 近い画素ではなく、まわりの模様が似ている画素を写真じゅうから集め、似ているほど重くして平均する。
---

## 概要

近くを平均するとざらつきは消えるが、細かな模様もぼけてしまう。2005 年、ブアデスたちは、写真の中には似た模様が何度も現れることに目を付けた。離れていても同じ模様なら、本当の値も同じはず。それらを平均すれば、模様を残したままざらつきだけが消える。

## 仕組み

1. 直したい画素の、まわりの小さな模様を取り出す
2. ほかの画素の模様と、差の 2 乗を比べる
3. 差が小さいほど大きな重みを付ける
4. 重み付きの平均を、その画素の値にする

## 特性・トレードオフ

- **代わりの手間**: 比べる回数がとても多い。探す範囲を限って速くする

## 実装例

`nonLocalMeans([1.3,5.2,0.8,1.1,4.7,1.2,0.7,5.4,1.1,0.9,4.8,0.8,1.2,5.1,1],1)` の結果は `[1.0513,5.0433,0.9725,1.0515,5.0213,0.9877,1.0271,5.0565,0.9804,1.0401,5.0285,0.9715,1.052,5.0392,0.9728]`(図と同じ入力)。

```python
import math

def non_local_means(x: list[float], h: float) -> list[float]:
    n = len(x)
    out: list[float] = []
    for i in range(n):
        w = [0.0] * n
        all = 0.0
        s = 0.0
        for j in range(n):
            d = 0.0
            for k in range(-1, 2):
                d += math.pow(x[(i + k + n) % n] - x[(j + k + n) % n], 2)
            w[j] = math.exp(-d / (3 * h * h))
            all += w[j]
            s += w[j] * x[j]
        out.append(s / all)
    return out
```

```typescript
function nonLocalMeans(x: number[], h: number): number[] {
  const n = x.length;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const w = Array<number>(n).fill(0.0);
    let all = 0.0;
    let s = 0.0;
    for (let j = 0; j < n; j++) {
      let d = 0.0;
      for (let k = -1; k <= 1; k++) {
        d += Math.pow(x[(i + k + n) % n] - x[(j + k + n) % n], 2);
      }
      w[j] = Math.exp(-d / (3 * h * h));
      all += w[j];
      s += w[j] * x[j];
    }
    out.push(s / all);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> nonLocalMeans(const std::vector<double>& x, double h) {
    int n = (int)x.size();
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        std::vector<double> w(n, 0.0);
        double all = 0.0;
        double s = 0.0;
        for (int j = 0; j < n; j++) {
            double d = 0.0;
            for (int k = -1; k <= 1; k++) {
                d += std::pow(x[(i + k + n) % n] - x[(j + k + n) % n], 2);
            }
            w[j] = std::exp(-d / (3 * h * h));
            all += w[j];
            s += w[j] * x[j];
        }
        out.push_back(s / all);
    }
    return out;
}
```

```rust
fn non_local_means(x: &[f64], h: f64) -> Vec<f64> {
    let n = x.len() as i32;
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let mut w = vec![0.0_f64; n as usize];
        let mut all: f64 = 0.0;
        let mut s: f64 = 0.0;
        for j in 0..n {
            let mut d: f64 = 0.0;
            for k in -1..=1 {
                d += (x[((i + k + n) % n) as usize] - x[((j + k + n) % n) as usize]).powf(2.0);
            }
            w[j as usize] = (-d / (3.0 * h * h)).exp();
            all += w[j as usize];
            s += w[j as usize] * x[j as usize];
        }
        out.push(s / all);
    }
    out
}
```

```csharp
static List<double> NonLocalMeans(List<double> x, double h)
{
    int n = x.Count;
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        List<double> w = Enumerable.Repeat(0.0, n).ToList();
        double all = 0.0;
        double s = 0.0;
        for (int j = 0; j < n; j++)
        {
            double d = 0.0;
            for (int k = -1; k <= 1; k++)
            {
                d += Math.Pow(x[(i + k + n) % n] - x[(j + k + n) % n], 2);
            }
            w[j] = Math.Exp(-d / (3 * h * h));
            all += w[j];
            s += w[j] * x[j];
        }
        @out.Add(s / all);
    }
    return @out;
}
```
