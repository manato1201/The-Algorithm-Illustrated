---
name: ジップの法則を当てはめる
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語の種類)
summary: 語を多い順に並べると、回数はだいたい順位に反比例する。両方の対数を取って直線を当て、その傾きを測る。
---

## 概要

1930 年代、言語学者のジップは、どの本でも、2 番目に多い語は 1 番の約半分、3 番目は約 3 分の 1 しか出ないことを広く示した。町の人口や、ウェブページの見られる回数にも同じ形が現れる。ごく少しの物がほとんどを占めるので、索引の縮め方や、覚えておく物の選び方の土台になる。

## 仕組み

1. 回数を多い順に並べる
2. 順位と回数の、両方の対数を取る
3. 最小二乗法で直線を当てる
4. 傾きが −1 に近ければ、ジップの法則に合う

## 特性・トレードオフ

- **使い道**: 索引の大きさの見積もり、キャッシュの効き目の予想

## 実装例

`zipf([1000,520,345,240,205,160,148,121,110,101])` の結果は `-1.0108`(図と同じ入力)。

```python
import math

def zipf(many: list[int]) -> float:
    n = 0
    sx = 0.0
    sy = 0.0
    sxx = 0.0
    sxy = 0.0
    k = 0.0
    for r in range(1, len(many) + 1):
        x = math.log10(r)
        y = math.log10(many[r - 1])
        n += 1
        sx += x
        sy += y
        sxx += x * x
        sxy += x * y
        if n > 1:
            k = (n * sxy - sx * sy) / (n * sxx - sx * sx)
    return k
```

```typescript
function zipf(many: number[]): number {
  let n = 0;
  let sx = 0.0;
  let sy = 0.0;
  let sxx = 0.0;
  let sxy = 0.0;
  let k = 0.0;
  for (let r = 1; r <= many.length; r++) {
    const x = Math.log10(r);
    const y = Math.log10(many[r - 1]);
    n++;
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
    if (n > 1) {
      k = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    }
  }
  return k;
}
```

```cpp
#include <cmath>
#include <vector>

double zipf(const std::vector<int>& many) {
    int n = 0;
    double sx = 0.0;
    double sy = 0.0;
    double sxx = 0.0;
    double sxy = 0.0;
    double k = 0.0;
    for (int r = 1; r <= (int)many.size(); r++) {
        double x = std::log10(r);
        double y = std::log10(many[r - 1]);
        n++;
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        if (n > 1) {
            k = (n * sxy - sx * sy) / (n * sxx - sx * sx);
        }
    }
    return k;
}
```

```rust
fn zipf(many: &[i32]) -> f64 {
    let mut n: i32 = 0;
    let mut sx: f64 = 0.0;
    let mut sy: f64 = 0.0;
    let mut sxx: f64 = 0.0;
    let mut sxy: f64 = 0.0;
    let mut k: f64 = 0.0;
    for r in 1..=many.len() as i32 {
        let x = (r as f64).log10();
        let y = (many[(r - 1) as usize] as f64).log10();
        n += 1;
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        if n > 1 {
            k = (n as f64 * sxy - sx * sy) / (n as f64 * sxx - sx * sx);
        }
    }
    k
}
```

```csharp
static double Zipf(List<int> many)
{
    int n = 0;
    double sx = 0.0;
    double sy = 0.0;
    double sxx = 0.0;
    double sxy = 0.0;
    double k = 0.0;
    for (int r = 1; r <= many.Count; r++)
    {
        double x = Math.Log10(r);
        double y = Math.Log10(many[r - 1]);
        n++;
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        if (n > 1)
        {
            k = (n * sxy - sx * sy) / (n * sxx - sx * sx);
        }
    }
    return k;
}
```
