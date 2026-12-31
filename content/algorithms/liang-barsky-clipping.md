---
name: リャン・バースキー法
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(1)
summary: 線分を長方形の窓で切り取るとき、交点を計算する前に残る範囲を絞り込む。
---

## 概要

線分を「始点から t の割合だけ進んだ点」と見れば、4 つの辺ごとに「t がいくつ以上・以下なら窓の中か」が決まる。その範囲を狭めていくだけなので、いらない交点を計算しない。1984 年に示され、コーエン・サザランド法より割り算が少ない。

## 仕組み

1. 線分を t = 0〜1 で表す
2. 窓の 4 辺ごとに、入る t(下限)か出る t(上限)を求めて範囲を狭める
3. 下限が上限を超えたら、線分は窓の外

## 特性・トレードオフ

- **計算量**: 割り算は多くて 4 回
- **考え方**: 図形の問題を、1 つの数の範囲の問題に変える
- **3 次元の箱**: 光線と箱の当たり判定(スラブ法)も同じ

## 実装例

`clip([-2,1,12,9],[0,0,10,7])` の結果は `[0,2.1429,8.5,7]`(図と同じ入力)。

```python
def clip(s: list[int], w: list[int]) -> list[float]:
    dx = s[2] - s[0]
    dy = s[3] - s[1]
    lo = 0.0
    hi = 1.0
    p = [-dx, dx, -dy, dy]
    q = [s[0] - w[0], w[2] - s[0], s[1] - w[1], w[3] - s[1]]
    for k in range(4):
        if p[k] == 0 and q[k] < 0:
            return []
        if p[k] < 0:
            lo = max(lo, q[k] / p[k])
        if p[k] > 0:
            hi = min(hi, q[k] / p[k])
        if lo > hi:
            return []
    return [s[0] + lo * dx, s[1] + lo * dy, s[0] + hi * dx, s[1] + hi * dy]
```

```typescript
function clip(s: number[], w: number[]): number[] {
  const dx = s[2] - s[0];
  const dy = s[3] - s[1];
  let lo = 0.0;
  let hi = 1.0;
  const p: number[] = [-dx, dx, -dy, dy];
  const q: number[] = [s[0] - w[0], w[2] - s[0], s[1] - w[1], w[3] - s[1]];
  for (let k = 0; k < 4; k++) {
    if (p[k] === 0 && q[k] < 0) {
      return [];
    }
    if (p[k] < 0) {
      lo = Math.max(lo, q[k] / p[k]);
    }
    if (p[k] > 0) {
      hi = Math.min(hi, q[k] / p[k]);
    }
    if (lo > hi) {
      return [];
    }
  }
  return [s[0] + lo * dx, s[1] + lo * dy, s[0] + hi * dx, s[1] + hi * dy];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> clip(const std::vector<int>& s, const std::vector<int>& w) {
    int dx = s[2] - s[0];
    int dy = s[3] - s[1];
    double lo = 0.0;
    double hi = 1.0;
    std::vector<int> p = {-dx, dx, -dy, dy};
    std::vector<int> q = {s[0] - w[0], w[2] - s[0], s[1] - w[1], w[3] - s[1]};
    for (int k = 0; k < 4; k++) {
        if (p[k] == 0 && q[k] < 0) {
            return std::vector<double>{};
        }
        if (p[k] < 0) {
            lo = std::max(lo, (double)q[k] / p[k]);
        }
        if (p[k] > 0) {
            hi = std::min(hi, (double)q[k] / p[k]);
        }
        if (lo > hi) {
            return std::vector<double>{};
        }
    }
    return std::vector<double>{s[0] + lo * dx, s[1] + lo * dy, s[0] + hi * dx, s[1] + hi * dy};
}
```

```rust
fn clip(s: &[i32], w: &[i32]) -> Vec<f64> {
    let dx = s[2] - s[0];
    let dy = s[3] - s[1];
    let mut lo: f64 = 0.0;
    let mut hi: f64 = 1.0;
    let p = vec![-dx, dx, -dy, dy];
    let q = vec![s[0] - w[0], w[2] - s[0], s[1] - w[1], w[3] - s[1]];
    for k in 0..4 {
        if p[k as usize] == 0 && q[k as usize] < 0 {
            return vec![];
        }
        if p[k as usize] < 0 {
            lo = lo.max(q[k as usize] as f64 / p[k as usize] as f64);
        }
        if p[k as usize] > 0 {
            hi = hi.min(q[k as usize] as f64 / p[k as usize] as f64);
        }
        if lo > hi {
            return vec![];
        }
    }
    vec![s[0] as f64 + lo * dx as f64, s[1] as f64 + lo * dy as f64, s[0] as f64 + hi * dx as f64, s[1] as f64 + hi * dy as f64]
}
```

```csharp
static List<double> Clip(List<int> s, List<int> w)
{
    int dx = s[2] - s[0];
    int dy = s[3] - s[1];
    double lo = 0.0;
    double hi = 1.0;
    var p = new List<int> { -dx, dx, -dy, dy };
    var q = new List<int> { s[0] - w[0], w[2] - s[0], s[1] - w[1], w[3] - s[1] };
    for (int k = 0; k < 4; k++)
    {
        if (p[k] == 0 && q[k] < 0)
        {
            return new List<double>();
        }
        if (p[k] < 0)
        {
            lo = Math.Max(lo, (double)q[k] / p[k]);
        }
        if (p[k] > 0)
        {
            hi = Math.Min(hi, (double)q[k] / p[k]);
        }
        if (lo > hi)
        {
            return new List<double>();
        }
    }
    return new List<double> { s[0] + lo * dx, s[1] + lo * dy, s[0] + hi * dx, s[1] + hi * dy };
}
```
