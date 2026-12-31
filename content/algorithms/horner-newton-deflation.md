---
name: 組立除法による次数下げ
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(n)"
summary: 多項式の値を掛け算と足し算だけで求め、見つけた根で割って次の根を探す。
---

## 概要

x³ や x² を別々に計算すると、掛け算が無駄に多い。「係数を掛けては足す」を内側から順にくり返せば、n 回で済む。途中の値がそのまま割り算の商になっているので、根が 1 つ見つかるたびに、次数を 1 つ下げて続けられる。

## 仕組み

1. 先頭の係数から「x を掛けて次の係数を足す」をくり返す
2. 最後の値が f(x)。途中の値は (x − r) で割った商
3. ニュートン法で根を求め、商で同じことを続ける

## 特性・トレードオフ

- **計算量**: 掛け算と足し算が n 回ずつ(これより少なくできない)
- **注意**: 割るたびに誤差がたまる。最後にもとの式で直す

## 実装例

`allRoots([1,-6,11,-6])` の結果は `[1,2,3]`(図と同じ入力)。

```python
def all_roots(coef: list[int]) -> list[float]:
    a: list[float] = []
    for c in coef:
        a.append(c + 0.0)
    out: list[float] = []
    x = 0.0
    while len(a) > 2:
        q: list[float] = []
        for t in range(60):
            q = [a[0]]
            slope = a[0]
            for i in range(1, len(a)):
                q.append(q[i - 1] * x + a[i])
                if i < len(a) - 1:
                    slope = slope * x + q[i]
            v = q[len(q) - 1]
            if abs(v) < 1e-12:
                break
            x -= v / slope
        out.append(x)
        a = q[0:len(q) - 1]
    out.append(-a[1] / a[0])
    return out
```

```typescript
function allRoots(coef: number[]): number[] {
  let a: number[] = [];
  for (const c of coef) {
    a.push(c + 0.0);
  }
  const out: number[] = [];
  let x = 0.0;
  while (a.length > 2) {
    let q: number[] = [];
    for (let t = 0; t < 60; t++) {
      q = [a[0]];
      let slope = a[0];
      for (let i = 1; i < a.length; i++) {
        q.push(q[i - 1] * x + a[i]);
        if (i < a.length - 1) {
          slope = slope * x + q[i];
        }
      }
      const v = q[q.length - 1];
      if (Math.abs(v) < 1e-12) {
        break;
      }
      x -= v / slope;
    }
    out.push(x);
    a = q.slice(0, q.length - 1);
  }
  out.push(-a[1] / a[0]);
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> allRoots(const std::vector<int>& coef) {
    std::vector<double> a;
    for (int c : coef) {
        a.push_back(c + 0.0);
    }
    std::vector<double> out;
    double x = 0.0;
    while ((int)a.size() > 2) {
        std::vector<double> q;
        for (int t = 0; t < 60; t++) {
            q = std::vector<double>{a[0]};
            double slope = a[0];
            for (int i = 1; i < (int)a.size(); i++) {
                q.push_back(q[i - 1] * x + a[i]);
                if (i < (int)a.size() - 1) {
                    slope = slope * x + q[i];
                }
            }
            double v = q[(int)q.size() - 1];
            if (std::abs(v) < 1e-12) {
                break;
            }
            x -= v / slope;
        }
        out.push_back(x);
        a = std::vector<double>(q.begin() + 0, q.begin() + ((int)q.size() - 1));
    }
    out.push_back(-a[1] / a[0]);
    return out;
}
```

```rust
fn all_roots(coef: &[i32]) -> Vec<f64> {
    let mut a: Vec<f64> = vec![];
    for &c in coef {
        a.push(c as f64 + 0.0);
    }
    let mut out: Vec<f64> = vec![];
    let mut x: f64 = 0.0;
    while a.len() as i32 > 2 {
        let mut q: Vec<f64> = vec![];
        for t in 0..60 {
            q = vec![a[0]];
            let mut slope = a[0];
            for i in 1..a.len() as i32 {
                q.push(q[(i - 1) as usize] * x + a[i as usize]);
                if i < a.len() as i32 - 1 {
                    slope = slope * x + q[i as usize];
                }
            }
            let v = q[(q.len() as i32 - 1) as usize];
            if v.abs() < 1e-12 {
                break;
            }
            x -= v / slope;
        }
        out.push(x);
        a = q[0..(q.len() as i32 - 1) as usize].to_vec();
    }
    out.push(-a[1] / a[0]);
    out
}
```

```csharp
static List<double> AllRoots(List<int> coef)
{
    var a = new List<double>();
    foreach (int c in coef)
    {
        a.Add(c + 0.0);
    }
    var @out = new List<double>();
    double x = 0.0;
    while (a.Count > 2)
    {
        var q = new List<double>();
        for (int t = 0; t < 60; t++)
        {
            q = new List<double> { a[0] };
            double slope = a[0];
            for (int i = 1; i < a.Count; i++)
            {
                q.Add(q[i - 1] * x + a[i]);
                if (i < a.Count - 1)
                {
                    slope = slope * x + q[i];
                }
            }
            double v = q[q.Count - 1];
            if (Math.Abs(v) < 1e-12)
            {
                break;
            }
            x -= v / slope;
        }
        @out.Add(x);
        a = q.GetRange(0, q.Count - 1 - 0);
    }
    @out.Add(-a[1] / a[0]);
    return @out;
}
```
