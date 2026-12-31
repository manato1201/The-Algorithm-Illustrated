---
name: 移動平均フィルタ
category: 数値計算
subcategory: 信号処理
complexity: O(長さ)
summary: 近くの値の平均に置きかえて、ざらつきを取る。窓を 1 つずらすたび、入る値を足し、出る値を引くだけで済む。
---

## 概要

測った値は、いつも細かく揺れている。まわりといっしょに平均すると、でたらめな揺れは打ち消し合い、ゆっくりした動きだけが残る。毎回足し直すと窓の広さだけ時間がかかるので、合計を持ち回る工夫が昔から使われてきた。

## 仕組み

1. 初めの窓の合計を出す
2. 窓を 1 つずらし、入る値を足して、出る値を引く
3. 合計 ÷ 窓の広さ を答えにする

## 特性・トレードオフ

- **窓が広い**: なめらかになるが、変化がぼやけて遅れる
- **弱点**: 1 つの大きな外れ値に引っぱられる

## 実装例

`movingAverage([4,6,5,9,7,12,8,10,15,11,14,18,13,17,16,20],5)` の結果は `[6.2,7.8,8.2,9.2,10.4,11.2,11.6,13.6,14.2,14.6,15.6,16.8]`(図と同じ入力)。

```python
def moving_average(a: list[int], w: int) -> list[float]:
    out: list[float] = []
    total = 0
    for i in range(len(a)):
        total += a[i]
        if i >= w:
            total -= a[i - w]
        if i >= w - 1:
            out.append(total / w)
    return out
```

```typescript
function movingAverage(a: number[], w: number): number[] {
  const out: number[] = [];
  let total = 0;
  for (let i = 0; i < a.length; i++) {
    total += a[i];
    if (i >= w) {
      total -= a[i - w];
    }
    if (i >= w - 1) {
      out.push(total / w);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> movingAverage(const std::vector<int>& a, int w) {
    std::vector<double> out;
    int total = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        total += a[i];
        if (i >= w) {
            total -= a[i - w];
        }
        if (i >= w - 1) {
            out.push_back((double)total / w);
        }
    }
    return out;
}
```

```rust
fn moving_average(a: &[i32], w: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut total: i32 = 0;
    for i in 0..a.len() as i32 {
        total += a[i as usize];
        if i >= w {
            total -= a[(i - w) as usize];
        }
        if i >= w - 1 {
            out.push(total as f64 / w as f64);
        }
    }
    out
}
```

```csharp
static List<double> MovingAverage(List<int> a, int w)
{
    var @out = new List<double>();
    int total = 0;
    for (int i = 0; i < a.Count; i++)
    {
        total += a[i];
        if (i >= w)
        {
            total -= a[i - w];
        }
        if (i >= w - 1)
        {
            @out.Add((double)total / w);
        }
    }
    return @out;
}
```
