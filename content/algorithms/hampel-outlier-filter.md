---
name: ハンペルフィルタ(外れ値の置きかえ)
category: 数値計算
subcategory: 信号処理
complexity: O(長さ × 窓 log 窓)
summary: 窓の真ん中の値と、そこからのずれの真ん中の値を使い、大きく外れた点だけを置きかえる。
---

## 概要

平均と標準偏差で外れ値を探すと、外れ値そのものが両方を大きくして、自分を見えにくくしてしまう。1970 年代、統計学者のハンペルたちは、少しくらいの外れ値では動かない「真ん中の値」を使う方法を深めた。まともな点には手を付けないのが、中央値フィルタとの違い。

## 仕組み

1. 窓の値の真ん中 m を出す
2. |値 − m| の真ん中 × 1.4826 を、ふつうの揺れの幅とする
3. 幅の 3 倍より外れていたら、m に置きかえる

## 特性・トレードオフ

- **1.4826 の意味**: ふつうの揺れなら、標準偏差と同じ大きさになる
- **長所**: 外れ値が窓の半分未満なら、だまされない

## 実装例

`hampel([10,11,10,12,45,11,12,13,12,14,13,2,14,15,14,16,15,17],2)` の結果は `[10,11,10,12,12,11,12,13,12,14,13,14,14,15,14,16,15,17]`(図と同じ入力)。

```python
def middle(a: list[float]) -> float:
    b: list[float] = []
    for v in a:
        b.append(v)
    b.sort()
    return b[len(b) // 2]


def hampel(a: list[float], h: int) -> list[float]:
    out: list[float] = []
    for v in a:
        out.append(v)
    for i in range(h, len(a) - h):
        w: list[float] = []
        off: list[float] = []
        for k in range(i - h, i + h + 1):
            w.append(a[k])
        m = middle(w)
        for v in w:
            off.append(abs(v - m))
        width = 3 * 1.4826 * middle(off)
        if abs(a[i] - m) > width:
            out[i] = m
    return out
```

```typescript
function middle(a: number[]): number {
  const b: number[] = [];
  for (const v of a) {
    b.push(v);
  }
  b.sort((x, y) => x - y);
  return b[Math.floor(b.length / 2)];
}

function hampel(a: number[], h: number): number[] {
  const out: number[] = [];
  for (const v of a) {
    out.push(v);
  }
  for (let i = h; i < a.length - h; i++) {
    const w: number[] = [];
    const off: number[] = [];
    for (let k = i - h; k <= i + h; k++) {
      w.push(a[k]);
    }
    const m = middle(w);
    for (const v of w) {
      off.push(Math.abs(v - m));
    }
    const width = 3 * 1.4826 * middle(off);
    if (Math.abs(a[i] - m) > width) {
      out[i] = m;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double middle(const std::vector<double>& a) {
    std::vector<double> b;
    for (double v : a) {
        b.push_back(v);
    }
    std::sort(b.begin(), b.end());
    return b[(int)b.size() / 2];
}

std::vector<double> hampel(const std::vector<double>& a, int h) {
    std::vector<double> out;
    for (double v : a) {
        out.push_back(v);
    }
    for (int i = h; i < (int)a.size() - h; i++) {
        std::vector<double> w;
        std::vector<double> off;
        for (int k = i - h; k <= i + h; k++) {
            w.push_back(a[k]);
        }
        double m = middle(w);
        for (double v : w) {
            off.push_back(std::abs(v - m));
        }
        double width = 3 * 1.4826 * middle(off);
        if (std::abs(a[i] - m) > width) {
            out[i] = m;
        }
    }
    return out;
}
```

```rust
fn middle(a: &[f64]) -> f64 {
    let mut b: Vec<f64> = vec![];
    for &v in a {
        b.push(v);
    }
    b.sort_by(|x, y| x.partial_cmp(y).unwrap());
    b[(b.len() as i32 / 2) as usize]
}

fn hampel(a: &[f64], h: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &v in a {
        out.push(v);
    }
    for i in h..a.len() as i32 - h {
        let mut w: Vec<f64> = vec![];
        let mut off: Vec<f64> = vec![];
        for k in i - h..=i + h {
            w.push(a[k as usize]);
        }
        let m = middle(&w);
        for &v in &w {
            off.push((v - m).abs());
        }
        let width = 3.0 * 1.4826 * middle(&off);
        if (a[i as usize] - m).abs() > width {
            out[i as usize] = m;
        }
    }
    out
}
```

```csharp
static double Middle(List<double> a)
{
    var b = new List<double>();
    foreach (double v in a)
    {
        b.Add(v);
    }
    b.Sort();
    return b[b.Count / 2];
}

static List<double> Hampel(List<double> a, int h)
{
    var @out = new List<double>();
    foreach (double v in a)
    {
        @out.Add(v);
    }
    for (int i = h; i < a.Count - h; i++)
    {
        var w = new List<double>();
        var off = new List<double>();
        for (int k = i - h; k <= i + h; k++)
        {
            w.Add(a[k]);
        }
        double m = Middle(w);
        foreach (double v in w)
        {
            off.Add(Math.Abs(v - m));
        }
        double width = 3 * 1.4826 * Middle(off);
        if (Math.Abs(a[i] - m) > width)
        {
            @out[i] = m;
        }
    }
    return @out;
}
```
