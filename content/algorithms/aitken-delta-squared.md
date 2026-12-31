---
name: エイトケンの Δ² 加速
category: 数値計算
subcategory: 求根アルゴリズム
complexity: O(n)
summary: ゆっくり近づく数列の続き方を読み取り、行き着く先を先回りして求める。
---

## 概要

くり返し計算が、毎回同じ割合で答えに近づくなら、3 つ続けて見れば行き着く先が計算できる。1926 年にエイトケンが広めた。元の計算には手を加えず、出てきた数を足し引きするだけで、必要な回数が何分の 1 にもなる。

## 仕組み

1. 続く 3 つの値を取る
2. 1 つ目 −(差の 2 乗)÷(差の差)を計算する
3. できた数列は、もとより早く答えに近づく

## 特性・トレードオフ

- **条件**: 一定の割合で近づく数列でよく効く
- **注意**: 分母が 0 に近いと、誤差が大きくなる

## 実装例

`aitken(12)` の結果は `[3.1667,3.1333,3.1452,3.1397,3.1427,3.1409,3.1421,3.1413,3.1418,3.1414]`(図と同じ入力)。

```python
def aitken(n: int) -> list[float]:
    s: list[float] = []
    out: list[float] = []
    total = 0.0
    for k in range(n):
        # 円周率に近づく級数 4(1 − 1/3 + 1/5 − …)
        total += (4 if k % 2 == 0 else -4) / (2 * k + 1)
        s.append(total)
        if k >= 2:
            d1 = s[k - 1] - s[k - 2]
            d2 = s[k] - s[k - 1]
            out.append(s[k - 2] - d1 * d1 / (d2 - d1))
    return out
```

```typescript
function aitken(n: number): number[] {
  const s: number[] = [];
  const out: number[] = [];
  let total = 0.0;
  for (let k = 0; k < n; k++) {
    // 円周率に近づく級数 4(1 − 1/3 + 1/5 − …)
    total += (k % 2 === 0 ? 4 : -4) / (2 * k + 1);
    s.push(total);
    if (k >= 2) {
      const d1 = s[k - 1] - s[k - 2];
      const d2 = s[k] - s[k - 1];
      out.push(s[k - 2] - d1 * d1 / (d2 - d1));
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> aitken(int n) {
    std::vector<double> s;
    std::vector<double> out;
    double total = 0.0;
    for (int k = 0; k < n; k++) {
        // 円周率に近づく級数 4(1 − 1/3 + 1/5 − …)
        total += (double)(k % 2 == 0 ? 4 : -4) / (2 * k + 1);
        s.push_back(total);
        if (k >= 2) {
            double d1 = s[k - 1] - s[k - 2];
            double d2 = s[k] - s[k - 1];
            out.push_back(s[k - 2] - d1 * d1 / (d2 - d1));
        }
    }
    return out;
}
```

```rust
fn aitken(n: i32) -> Vec<f64> {
    let mut s: Vec<f64> = vec![];
    let mut out: Vec<f64> = vec![];
    let mut total: f64 = 0.0;
    for k in 0..n {
        // 円周率に近づく級数 4(1 − 1/3 + 1/5 − …)
        total += (if k % 2 == 0 { 4.0 } else { -4.0 }) / (2 * k + 1) as f64;
        s.push(total);
        if k >= 2 {
            let d1 = s[(k - 1) as usize] - s[(k - 2) as usize];
            let d2 = s[k as usize] - s[(k - 1) as usize];
            out.push(s[(k - 2) as usize] - d1 * d1 / (d2 - d1));
        }
    }
    out
}
```

```csharp
static List<double> Aitken(int n)
{
    var s = new List<double>();
    var @out = new List<double>();
    double total = 0.0;
    for (int k = 0; k < n; k++)
    {
        // 円周率に近づく級数 4(1 − 1/3 + 1/5 − …)
        total += (double)(k % 2 == 0 ? 4 : -4) / (2 * k + 1);
        s.Add(total);
        if (k >= 2)
        {
            double d1 = s[k - 1] - s[k - 2];
            double d2 = s[k] - s[k - 1];
            @out.Add(s[k - 2] - d1 * d1 / (d2 - d1));
        }
    }
    return @out;
}
```
