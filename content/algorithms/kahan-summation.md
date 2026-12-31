---
name: カハンの加算(誤差を取り戻す)
category: 数値計算
subcategory: 線形代数計算
complexity: O(個数)
summary: 足したときにこぼれ落ちた下の桁を覚えておき、次の値に混ぜて戻すことで、何度足しても誤差がたまらない。
---

## 概要

計算機の小数は桁数が決まっているので、大きな数に小さな数を足すと、下の桁が捨てられる。1965 年、カハンは「足した後に引き直せば、こぼれた分が分かる」ことに気付いた。のちに、小数の計算の国際的な決まり(IEEE 754)を作る中心になった人である。

## 仕組み

1. 足す値から、前にこぼれた分 c を引く
2. 合計に足す(ここで下の桁がこぼれる)
3. (新しい合計 − 前の合計) − 足した値 が、こぼれた分

## 特性・トレードオフ

- **手間**: 足し算が 4 回になるが、誤差は個数によらず小さい
- **注意**: 式を勝手に省略する設定で翻訳すると、効かなくなる

## 実装例

`kahan([1000,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4])` の結果は `[1000,1004]`(図と同じ入力)。

```python
import math

def four(v: float) -> float:
    # 4 けたに丸める
    if v == 0:
        return 0.0
    e = math.floor(math.log10(abs(v)))
    unit = math.pow(10.0, e - 3)
    return math.floor(v / unit + 0.5) * unit


def kahan(a: list[float]) -> list[float]:
    plain = 0.0
    total = 0.0
    lost = 0.0
    for v in a:
        plain = four(plain + v)
        y = four(v - lost)
        t = four(total + y)
        lost = four(four(t - total) - y)
        total = t
    return [plain, total]
```

```typescript
function four(v: number): number {
  // 4 けたに丸める
  if (v === 0) {
    return 0.0;
  }
  const e = Math.floor(Math.log10(Math.abs(v)));
  const unit = Math.pow(10.0, e - 3);
  return Math.floor(v / unit + 0.5) * unit;
}

function kahan(a: number[]): number[] {
  let plain = 0.0;
  let total = 0.0;
  let lost = 0.0;
  for (const v of a) {
    plain = four(plain + v);
    const y = four(v - lost);
    const t = four(total + y);
    lost = four(four(t - total) - y);
    total = t;
  }
  return [plain, total];
}
```

```cpp
#include <cmath>
#include <vector>

double four(double v) {
    // 4 けたに丸める
    if (v == 0) {
        return 0.0;
    }
    int e = (int)std::floor(std::log10(std::abs(v)));
    double unit = std::pow(10.0, e - 3);
    return (int)std::floor(v / unit + 0.5) * unit;
}

std::vector<double> kahan(const std::vector<double>& a) {
    double plain = 0.0;
    double total = 0.0;
    double lost = 0.0;
    for (double v : a) {
        plain = four(plain + v);
        double y = four(v - lost);
        double t = four(total + y);
        lost = four(four(t - total) - y);
        total = t;
    }
    return std::vector<double>{plain, total};
}
```

```rust
fn four(v: f64) -> f64 {
    // 4 けたに丸める
    if v == 0.0 {
        return 0.0;
    }
    let e = v.abs().log10().floor() as i32;
    let unit = 10.0_f64.powf((e - 3) as f64);
    ((v / unit + 0.5).floor() as i32) as f64 * unit
}

fn kahan(a: &[f64]) -> Vec<f64> {
    let mut plain: f64 = 0.0;
    let mut total: f64 = 0.0;
    let mut lost: f64 = 0.0;
    for &v in a {
        plain = four(plain + v);
        let y = four(v - lost);
        let t = four(total + y);
        lost = four(four(t - total) - y);
        total = t;
    }
    vec![plain, total]
}
```

```csharp
static double Four(double v)
{
    // 4 けたに丸める
    if (v == 0)
    {
        return 0.0;
    }
    int e = (int)Math.Floor(Math.Log10(Math.Abs(v)));
    double unit = Math.Pow(10.0, e - 3);
    return (int)Math.Floor(v / unit + 0.5) * unit;
}

static List<double> Kahan(List<double> a)
{
    double plain = 0.0;
    double total = 0.0;
    double lost = 0.0;
    foreach (double v in a)
    {
        plain = Four(plain + v);
        double y = Four(v - lost);
        double t = Four(total + y);
        lost = Four(Four(t - total) - y);
        total = t;
    }
    return new List<double> { plain, total };
}
```
