---
name: 適応型シンプソン法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: 曲がりの激しさによる
summary: 誤差の大きい所だけを細かく分けて、必要な所に計算を集める。
---

## 概要

関数が 1 か所だけ急に変わるとき、全体を同じ細かさで分けるのは無駄が多い。区間をそのまま計算した値と、半分に分けて計算した値の差は、誤差の大きさの目安になる。差が大きい所だけを、さらに分ければよい。

## 仕組み

1. 区間全体と、半分ずつの和を、シンプソンの公式で比べる
2. 差が許せる範囲なら、その値を採用する
3. 大きければ半分に分け、許せる誤差も半分にしてくり返す

## 特性・トレードオフ

- **長所**: 平らな所は少ない計算で済む
- **弱点**: 細いとがりは、初めの点の間に落ちると見逃す

## 実装例

`adaptive(0,4,0.001)` の結果は `0.7036`(図と同じ入力)。

```python
def simpson(a: float, b: float) -> float:
    m = (a + b) / 2
    fa = 1 / (1 + 16 * (a - 1) * (a - 1))
    fm = 1 / (1 + 16 * (m - 1) * (m - 1))
    fb = 1 / (1 + 16 * (b - 1) * (b - 1))
    return (b - a) * (fa + 4 * fm + fb) / 6


def adaptive(lo: float, hi: float, eps: float) -> float:
    todo = [[lo, hi, eps]]
    total = 0.0
    while len(todo) > 0:
        a, b, e = todo.pop()
        m = (a + b) / 2
        one = simpson(a, b)
        two = simpson(a, m) + simpson(m, b)
        ok = abs(one - two) < 15 * e
        if ok:
            total += two
        else:
            todo.append([m, b, e / 2])
            todo.append([a, m, e / 2])
    return total
```

```typescript
function simpson(a: number, b: number): number {
  const m = (a + b) / 2;
  const fa = 1 / (1 + 16 * (a - 1) * (a - 1));
  const fm = 1 / (1 + 16 * (m - 1) * (m - 1));
  const fb = 1 / (1 + 16 * (b - 1) * (b - 1));
  return (b - a) * (fa + 4 * fm + fb) / 6;
}

function adaptive(lo: number, hi: number, eps: number): number {
  const todo: number[][] = [[lo, hi, eps]];
  let total = 0.0;
  while (todo.length > 0) {
    const [a, b, e] = todo.pop()!;
    const m = (a + b) / 2;
    const one = simpson(a, b);
    const two = simpson(a, m) + simpson(m, b);
    const ok = Math.abs(one - two) < 15 * e;
    if (ok) {
      total += two;
    } else {
      todo.push([m, b, e / 2]);
      todo.push([a, m, e / 2]);
    }
  }
  return total;
}
```

```cpp
#include <cmath>
#include <vector>

double simpson(double a, double b) {
    double m = (a + b) / 2;
    double fa = 1 / (1 + 16 * (a - 1) * (a - 1));
    double fm = 1 / (1 + 16 * (m - 1) * (m - 1));
    double fb = 1 / (1 + 16 * (b - 1) * (b - 1));
    return (b - a) * (fa + 4 * fm + fb) / 6;
}

double adaptive(double lo, double hi, double eps) {
    std::vector<std::vector<double>> todo = {std::vector<double>{lo, hi, eps}};
    double total = 0.0;
    while ((int)todo.size() > 0) {
        std::vector<double> item = todo.back();
        todo.pop_back();
        double a = item[0], b = item[1], e = item[2];
        double m = (a + b) / 2;
        double one = simpson(a, b);
        double two = simpson(a, m) + simpson(m, b);
        bool ok = std::abs(one - two) < 15 * e;
        if (ok) {
            total += two;
        } else {
            todo.push_back(std::vector<double>{m, b, e / 2});
            todo.push_back(std::vector<double>{a, m, e / 2});
        }
    }
    return total;
}
```

```rust
fn simpson(a: f64, b: f64) -> f64 {
    let m = (a + b) / 2.0;
    let fa = 1.0 / (1.0 + 16.0 * (a - 1.0) * (a - 1.0));
    let fm = 1.0 / (1.0 + 16.0 * (m - 1.0) * (m - 1.0));
    let fb = 1.0 / (1.0 + 16.0 * (b - 1.0) * (b - 1.0));
    (b - a) * (fa + 4.0 * fm + fb) / 6.0
}

fn adaptive(lo: f64, hi: f64, eps: f64) -> f64 {
    let mut todo: Vec<Vec<f64>> = vec![vec![lo, hi, eps]];
    let mut total: f64 = 0.0;
    while todo.len() as i32 > 0 {
        let item = todo.pop().unwrap();
        let (a, b, e) = (item[0], item[1], item[2]);
        let m = (a + b) / 2.0;
        let one = simpson(a, b);
        let two = simpson(a, m) + simpson(m, b);
        let ok = (one - two).abs() < 15.0 * e;
        if ok {
            total += two;
        } else {
            todo.push(vec![m, b, e / 2.0]);
            todo.push(vec![a, m, e / 2.0]);
        }
    }
    total
}
```

```csharp
static double Simpson(double a, double b)
{
    double m = (a + b) / 2;
    double fa = 1 / (1 + 16 * (a - 1) * (a - 1));
    double fm = 1 / (1 + 16 * (m - 1) * (m - 1));
    double fb = 1 / (1 + 16 * (b - 1) * (b - 1));
    return (b - a) * (fa + 4 * fm + fb) / 6;
}

static double Adaptive(double lo, double hi, double eps)
{
    var todo = new List<List<double>> { new List<double> { lo, hi, eps } };
    double total = 0.0;
    while (todo.Count > 0)
    {
        var item = todo[^1];
        todo.RemoveAt(todo.Count - 1);
        double a = item[0], b = item[1], e = item[2];
        double m = (a + b) / 2;
        double one = Simpson(a, b);
        double two = Simpson(a, m) + Simpson(m, b);
        bool ok = Math.Abs(one - two) < 15 * e;
        if (ok)
        {
            total += two;
        }
        else
        {
            todo.Add(new List<double> { m, b, e / 2 });
            todo.Add(new List<double> { a, m, e / 2 });
        }
    }
    return total;
}
```
