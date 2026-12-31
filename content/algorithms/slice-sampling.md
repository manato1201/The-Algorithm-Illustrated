---
name: スライスサンプリング
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: "1 点に 数回の計算"
summary: 山の下から高さをくじで決め、その高さで山を横に切った範囲から次の点を引く。歩幅を決めなくても、ひとりでに合う。
---

## 概要

ふつうの山登りのくじ引きは、歩幅が小さいと進まず、大きいと断られてばかりになり、調整が難しい。2003 年、ニールは「山の形の下から、同じ確からしさで点を選ぶ」と考え、縦と横を代わる代わる引く方法をまとめた。切った幅に合わせて、動く大きさが自然に決まる。

## 仕組み

1. いまの点の高さより低い所に、高さ u をくじで決める
2. u より高い範囲を含むまで、左右に幅を広げる
3. 幅の中からくじで引き、u より低ければ、その分だけ幅を縮めて引き直す
4. 当たった所を次の点にする

## 特性・トレードオフ

- **長所**: 断られて同じ所に留まることがない

## 実装例

`sliceSample(300,1,3)` の結果は `[1.2222,0.8841,-2.5433,2.7268,1.207,-1.1623,-1.2895,-0.779,0.3934,1.7524,1.5427,2.3561,1.1377,2.7382,0.545,0.7591,2.369,-1.4123,-1.6619,-1.9999,-2.438…`(図と同じ入力)。

```python
import math

def slice_sample(times: int, wide: float, seed: int) -> list[float]:
    s = seed
    x = 0.0
    out: list[float] = []
    many = [0] * 16
    for t in range(1, times + 1):
        high = 0.4 * math.exp(-math.pow(x + 1.5, 2) / 0.6) + 0.6 * math.exp(-math.pow(x - 1.6, 2) / 1.2)
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        u = high * s / 2147483647
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        l = x - wide * s / 2147483647
        r = l + wide
        while 0.4 * math.exp(-math.pow(l + 1.5, 2) / 0.6) + 0.6 * math.exp(-math.pow(l - 1.6, 2) / 1.2) > u:
            l -= wide
        while 0.4 * math.exp(-math.pow(r + 1.5, 2) / 0.6) + 0.6 * math.exp(-math.pow(r - 1.6, 2) / 1.2) > u:
            r += wide
        old = x
        while True:
            s = s * 16807 % 2147483647 * 16807 % 2147483647
            x = l + (r - l) * s / 2147483647
            if 0.4 * math.exp(-math.pow(x + 1.5, 2) / 0.6) + 0.6 * math.exp(-math.pow(x - 1.6, 2) / 1.2) > u:
                break
            if x < old:
                l = x
            else:
                r = x
        out.append(x)
        k = math.floor((x + 4) * 2)
        if k >= 0 and k < 16:
            many[k] += 1
    return out
```

```typescript
function sliceSample(times: number, wide: number, seed: number): number[] {
  let s = seed;
  let x = 0.0;
  const out: number[] = [];
  const many = Array<number>(16).fill(0);
  for (let t = 1; t <= times; t++) {
    const high = 0.4 * Math.exp(-Math.pow(x + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(x - 1.6, 2) / 1.2);
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const u = high * s / 2147483647;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    let l = x - wide * s / 2147483647;
    let r = l + wide;
    while (0.4 * Math.exp(-Math.pow(l + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(l - 1.6, 2) / 1.2) > u) {
      l -= wide;
    }
    while (0.4 * Math.exp(-Math.pow(r + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(r - 1.6, 2) / 1.2) > u) {
      r += wide;
    }
    const old = x;
    while (true) {
      s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
      x = l + (r - l) * s / 2147483647;
      if (0.4 * Math.exp(-Math.pow(x + 1.5, 2) / 0.6) + 0.6 * Math.exp(-Math.pow(x - 1.6, 2) / 1.2) > u) {
        break;
      }
      if (x < old) {
        l = x;
      } else {
        r = x;
      }
    }
    out.push(x);
    const k = Math.floor((x + 4) * 2);
    if (k >= 0 && k < 16) {
      many[k]++;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> sliceSample(long long times, double wide, long long seed) {
    long long s = seed;
    double x = 0.0;
    std::vector<double> out;
    std::vector<long long> many(16, 0);
    for (long long t = 1; t <= times; t++) {
        double high = 0.4 * std::exp(-std::pow(x + 1.5, 2) / 0.6) + 0.6 * std::exp(-std::pow(x - 1.6, 2) / 1.2);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double u = high * s / 2147483647;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double l = x - wide * s / 2147483647;
        double r = l + wide;
        while (0.4 * std::exp(-std::pow(l + 1.5, 2) / 0.6) + 0.6 * std::exp(-std::pow(l - 1.6, 2) / 1.2) > u) {
            l -= wide;
        }
        while (0.4 * std::exp(-std::pow(r + 1.5, 2) / 0.6) + 0.6 * std::exp(-std::pow(r - 1.6, 2) / 1.2) > u) {
            r += wide;
        }
        double old = x;
        while (true) {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            x = l + (r - l) * s / 2147483647;
            if (0.4 * std::exp(-std::pow(x + 1.5, 2) / 0.6) + 0.6 * std::exp(-std::pow(x - 1.6, 2) / 1.2) > u) {
                break;
            }
            if (x < old) {
                l = x;
            } else {
                r = x;
            }
        }
        out.push_back(x);
        long long k = (long long)std::floor((x + 4) * 2);
        if (k >= 0 && k < 16) {
            many[k]++;
        }
    }
    return out;
}
```

```rust
fn slice_sample(times: i64, wide: f64, seed: i64) -> Vec<f64> {
    let mut s = seed;
    let mut x: f64 = 0.0;
    let mut out: Vec<f64> = vec![];
    let mut many = vec![0; 16];
    for t in 1..=times {
        let high = 0.4 * (-(x + 1.5).powf(2.0) / 0.6).exp() + 0.6 * (-(x - 1.6).powf(2.0) / 1.2).exp();
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let u = high * s as f64 / 2147483647.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let mut l = x - wide * s as f64 / 2147483647.0;
        let mut r = l + wide;
        while 0.4 * (-(l + 1.5).powf(2.0) / 0.6).exp() + 0.6 * (-(l - 1.6).powf(2.0) / 1.2).exp() > u {
            l -= wide;
        }
        while 0.4 * (-(r + 1.5).powf(2.0) / 0.6).exp() + 0.6 * (-(r - 1.6).powf(2.0) / 1.2).exp() > u {
            r += wide;
        }
        let old = x;
        loop {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            x = l + (r - l) * s as f64 / 2147483647.0;
            if 0.4 * (-(x + 1.5).powf(2.0) / 0.6).exp() + 0.6 * (-(x - 1.6).powf(2.0) / 1.2).exp() > u {
                break;
            }
            if x < old {
                l = x;
            } else {
                r = x;
            }
        }
        out.push(x);
        let k = ((x + 4.0) * 2.0).floor() as i64;
        if k >= 0 && k < 16 {
            many[k as usize] += 1;
        }
    }
    out
}
```

```csharp
static List<double> SliceSample(long times, double wide, long seed)
{
    long s = seed;
    double x = 0.0;
    var @out = new List<double>();
    List<long> many = Enumerable.Repeat((long)0, 16).ToList();
    for (long t = 1; t <= times; t++)
    {
        double high = 0.4 * Math.Exp(-Math.Pow(x + 1.5, 2) / 0.6) + 0.6 * Math.Exp(-Math.Pow(x - 1.6, 2) / 1.2);
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double u = high * s / 2147483647;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double l = x - wide * s / 2147483647;
        double r = l + wide;
        while (0.4 * Math.Exp(-Math.Pow(l + 1.5, 2) / 0.6) + 0.6 * Math.Exp(-Math.Pow(l - 1.6, 2) / 1.2) > u)
        {
            l -= wide;
        }
        while (0.4 * Math.Exp(-Math.Pow(r + 1.5, 2) / 0.6) + 0.6 * Math.Exp(-Math.Pow(r - 1.6, 2) / 1.2) > u)
        {
            r += wide;
        }
        double old = x;
        while (true)
        {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            x = l + (r - l) * s / 2147483647;
            if (0.4 * Math.Exp(-Math.Pow(x + 1.5, 2) / 0.6) + 0.6 * Math.Exp(-Math.Pow(x - 1.6, 2) / 1.2) > u)
            {
                break;
            }
            if (x < old)
            {
                l = x;
            }
            else
            {
                r = x;
            }
        }
        @out.Add(x);
        long k = (long)Math.Floor((x + 4) * 2);
        if (k >= 0 && k < 16)
        {
            many[(int)k]++;
        }
    }
    return @out;
}
```
