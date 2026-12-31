---
name: 先読みリミッター
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: ならして O(1)
summary: 少し先の大きな音を前もって見つけ、そこに着くまでに音量をなめらかに下げて、音割れを防ぐ。
---

## 概要

音の大きさには上限があり、超えると切れてひどい音になる。急に音量を下げても、それ自体が耳ざわりになる。そこで音を少しだけ遅らせておき、「これから来る大きな音」を先に知って、なめらかに下げておく。放送や音楽の仕上げに欠かせない道具。

## 仕組み

1. 標本ごとに、上限に収まる音量を求める
2. 少し先までの中で、最も小さい音量を選ぶ
3. さらに平均してなめらかにし、遅らせた音に掛ける

## 特性・トレードオフ

- **保証**: 先読みの幅と平均の幅を同じにすると、必ず上限に収まる
- **計算量**: 最小値を両端キューで求めれば、ならして O(1)

## 実装例

`limiter([2,3,2,4,3,9,12,5,3,2,4,3,2,7,3,2],6,3)` の結果は `[2,3,2,3.5556,2.1667,5,6,3.3333,2.5,2,4,2.8571,1.8095,6,2.7143,1.9048]`(図と同じ入力)。

```python
def limiter(x: list[int], top: int, w: int) -> list[float]:
    n = len(x)
    need: list[float] = []
    low: list[float] = []
    out: list[float] = []
    for v in x:
        need.append(min(1.0, top / v))
    for i in range(n):
        m = 1.0
        for k in range(i, min(n, i + w)):
            m = min(m, need[k])
        low.append(m)
    for i in range(n):
        g = 0.0
        for k in range(w):
            g += (low[i - k] if i - k >= 0 else low[0]) / w
        out.append(x[i] * g)
    return out
```

```typescript
function limiter(x: number[], top: number, w: number): number[] {
  const n = x.length;
  const need: number[] = [];
  const low: number[] = [];
  const out: number[] = [];
  for (const v of x) {
    need.push(Math.min(1.0, top / v));
  }
  for (let i = 0; i < n; i++) {
    let m = 1.0;
    for (let k = i; k < Math.min(n, i + w); k++) {
      m = Math.min(m, need[k]);
    }
    low.push(m);
  }
  for (let i = 0; i < n; i++) {
    let g = 0.0;
    for (let k = 0; k < w; k++) {
      g += (i - k >= 0 ? low[i - k] : low[0]) / w;
    }
    out.push(x[i] * g);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> limiter(const std::vector<int>& x, int top, int w) {
    int n = (int)x.size();
    std::vector<double> need;
    std::vector<double> low;
    std::vector<double> out;
    for (int v : x) {
        need.push_back(std::min(1.0, (double)top / v));
    }
    for (int i = 0; i < n; i++) {
        double m = 1.0;
        for (int k = i; k < std::min(n, i + w); k++) {
            m = std::min(m, need[k]);
        }
        low.push_back(m);
    }
    for (int i = 0; i < n; i++) {
        double g = 0.0;
        for (int k = 0; k < w; k++) {
            g += (i - k >= 0 ? low[i - k] : low[0]) / w;
        }
        out.push_back(x[i] * g);
    }
    return out;
}
```

```rust
fn limiter(x: &[i32], top: i32, w: i32) -> Vec<f64> {
    let n = x.len() as i32;
    let mut need: Vec<f64> = vec![];
    let mut low: Vec<f64> = vec![];
    let mut out: Vec<f64> = vec![];
    for &v in x {
        need.push(1.0_f64.min(top as f64 / v as f64));
    }
    for i in 0..n {
        let mut m: f64 = 1.0;
        for k in i..n.min(i + w) {
            m = m.min(need[k as usize]);
        }
        low.push(m);
    }
    for i in 0..n {
        let mut g: f64 = 0.0;
        for k in 0..w {
            g += (if i - k >= 0 { low[(i - k) as usize] } else { low[0] }) / w as f64;
        }
        out.push(x[i as usize] as f64 * g);
    }
    out
}
```

```csharp
static List<double> Limiter(List<int> x, int top, int w)
{
    int n = x.Count;
    var need = new List<double>();
    var low = new List<double>();
    var @out = new List<double>();
    foreach (int v in x)
    {
        need.Add(Math.Min(1.0, (double)top / v));
    }
    for (int i = 0; i < n; i++)
    {
        double m = 1.0;
        for (int k = i; k < Math.Min(n, i + w); k++)
        {
            m = Math.Min(m, need[k]);
        }
        low.Add(m);
    }
    for (int i = 0; i < n; i++)
    {
        double g = 0.0;
        for (int k = 0; k < w; k++)
        {
            g += (i - k >= 0 ? low[i - k] : low[0]) / w;
        }
        @out.Add(x[i] * g);
    }
    return @out;
}
```
