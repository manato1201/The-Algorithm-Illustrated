---
name: ラプラシアン平滑化
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: "1 回が O(頂点の数)"
summary: 頂点を「となりの平均」へ少しずつ寄せることをくり返し、でこぼこをなめらかにする。
---

## 概要

立体を読み取る機械の形には、細かいざらざらが必ず入る。となりの平均へ寄せれば消えるが、くり返すほど全体が縮んでしまう。1995 年、タウビンは「寄せる」と「少し離す」を交互に行うと、ざらざらだけが消えて大きさが残ることを、音の濾波と同じ考えで示した。

## 仕組み

1. 頂点ごとに、となりの平均との差を求める
2. 差の λ 倍だけ寄せる
3. 差の μ 倍だけ離す(μ は λ より少し大きい)

## 特性・トレードオフ

- **縮まない理由**: 大きな形はそのまま、細かい波だけを弱める
- **弱点**: とがった角も丸くなる

## 実装例

`smooth(28,12,5)` の結果は `[2.1523,2.9332]`(図と同じ入力)。

```python
import math

def smooth(n: int, rounds: int, seed: int) -> list[float]:
    a: list[list[float]] = []
    b: list[list[float]] = []
    s = seed
    for i in range(n):
        s = s * 16807 % 2147483647
        r = 3 + (s // 64 % 100 / 100 - 0.5) * 0.9
        t = 2 * math.pi * i / n
        a.append([r * math.cos(t), r * math.sin(t)])
        b.append([r * math.cos(t), r * math.sin(t)])
    for t in range(rounds):
        for which, w in [[0, 50], [0, 50], [1, 50], [1, -53]]:
            p = a if which == 0 else b
            q: list[list[float]] = []
            for i in range(n):
                l = p[(i + n - 1) % n]
                r = p[(i + 1) % n]
                q.append([p[i][0] + w / 100 * ((l[0] + r[0]) / 2 - p[i][0]), p[i][1] + w / 100 * ((l[1] + r[1]) / 2 - p[i][1])])
            if which == 0:
                a = q
            else:
                b = q
    out = [0.0, 0.0]
    for i in range(n):
        out[0] += math.hypot(a[i][0], a[i][1]) / n
        out[1] += math.hypot(b[i][0], b[i][1]) / n
    return out
```

```typescript
function smooth(n: number, rounds: number, seed: number): number[] {
  let a: number[][] = [];
  let b: number[][] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const r = 3 + (Math.floor(s / 64) % 100 / 100 - 0.5) * 0.9;
    const t = 2 * Math.PI * i / n;
    a.push([r * Math.cos(t), r * Math.sin(t)]);
    b.push([r * Math.cos(t), r * Math.sin(t)]);
  }
  for (let t = 0; t < rounds; t++) {
    for (const [which, w] of [[0, 50], [0, 50], [1, 50], [1, -53]]) {
      const p = which === 0 ? a : b;
      const q: number[][] = [];
      for (let i = 0; i < n; i++) {
        const l = p[(i + n - 1) % n];
        const r = p[(i + 1) % n];
        q.push([p[i][0] + w / 100 * ((l[0] + r[0]) / 2 - p[i][0]), p[i][1] + w / 100 * ((l[1] + r[1]) / 2 - p[i][1])]);
      }
      if (which === 0) {
        a = q;
      } else {
        b = q;
      }
    }
  }
  const out = [0.0, 0.0];
  for (let i = 0; i < n; i++) {
    out[0] += Math.hypot(a[i][0], a[i][1]) / n;
    out[1] += Math.hypot(b[i][0], b[i][1]) / n;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> smooth(long long n, long long rounds, long long seed) {
    std::vector<std::vector<double>> a;
    std::vector<std::vector<double>> b;
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double r = 3 + (s / 64 % 100 / 100.0 - 0.5) * 0.9;
        double t = 2 * std::numbers::pi * i / n;
        a.push_back(std::vector<double>{r * std::cos(t), r * std::sin(t)});
        b.push_back(std::vector<double>{r * std::cos(t), r * std::sin(t)});
    }
    for (long long t = 0; t < rounds; t++) {
        for (const auto& item : std::vector<std::vector<long long>>{std::vector<long long>{0, 50}, std::vector<long long>{0, 50}, std::vector<long long>{1, 50}, std::vector<long long>{1, -53}}) {
            long long which = item[0], w = item[1];
            std::vector<std::vector<double>> p = which == 0 ? a : b;
            std::vector<std::vector<double>> q;
            for (long long i = 0; i < n; i++) {
                std::vector<double> l = p[(i + n - 1) % n];
                std::vector<double> r = p[(i + 1) % n];
                q.push_back(std::vector<double>{p[i][0] + w / 100.0 * ((l[0] + r[0]) / 2 - p[i][0]), p[i][1] + w / 100.0 * ((l[1] + r[1]) / 2 - p[i][1])});
            }
            if (which == 0) {
                a = q;
            } else {
                b = q;
            }
        }
    }
    std::vector<double> out = {0.0, 0.0};
    for (long long i = 0; i < n; i++) {
        out[0] += std::hypot(a[i][0], a[i][1]) / n;
        out[1] += std::hypot(b[i][0], b[i][1]) / n;
    }
    return out;
}
```

```rust
fn smooth(n: i64, rounds: i64, seed: i64) -> Vec<f64> {
    let mut a: Vec<Vec<f64>> = vec![];
    let mut b: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let r = 3.0 + ((s / 64 % 100) as f64 / 100.0 - 0.5) * 0.9;
        let mut t = 2.0 * std::f64::consts::PI * i as f64 / n as f64;
        a.push(vec![r * t.cos(), r * t.sin()]);
        b.push(vec![r * t.cos(), r * t.sin()]);
    }
    for t in 0..rounds {
        for item in vec![vec![0, 50], vec![0, 50], vec![1, 50], vec![1, -53]] {
            let (which, w) = (item[0], item[1]);
            let p = if which == 0 { a.clone() } else { b.clone() };
            let mut q: Vec<Vec<f64>> = vec![];
            for i in 0..n {
                let l = p[((i + n - 1) % n) as usize].clone();
                let r = p[((i + 1) % n) as usize].clone();
                q.push(vec![p[i as usize][0] + w as f64 / 100.0 * ((l[0] + r[0]) / 2.0 - p[i as usize][0]), p[i as usize][1] + w as f64 / 100.0 * ((l[1] + r[1]) / 2.0 - p[i as usize][1])]);
            }
            if which == 0 {
                a = q.clone();
            } else {
                b = q.clone();
            }
        }
    }
    let mut out = vec![0.0, 0.0];
    for i in 0..n {
        out[0] += a[i as usize][0].hypot(a[i as usize][1]) / n as f64;
        out[1] += b[i as usize][0].hypot(b[i as usize][1]) / n as f64;
    }
    out
}
```

```csharp
static List<double> Smooth(long n, long rounds, long seed)
{
    var a = new List<List<double>>();
    var b = new List<List<double>>();
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double r = 3 + (s / 64 % 100 / 100.0 - 0.5) * 0.9;
        double t = 2 * Math.PI * i / n;
        a.Add(new List<double> { r * Math.Cos(t), r * Math.Sin(t) });
        b.Add(new List<double> { r * Math.Cos(t), r * Math.Sin(t) });
    }
    for (long t = 0; t < rounds; t++)
    {
        foreach (var item in new List<List<long>> { new List<long> { 0, 50 }, new List<long> { 0, 50 }, new List<long> { 1, 50 }, new List<long> { 1, -53 } }) {
            long which = item[0], w = item[1];
            List<List<double>> p = which == 0 ? a : b;
            var q = new List<List<double>>();
            for (long i = 0; i < n; i++)
            {
                List<double> l = p[(int)((i + n - 1) % n)];
                List<double> r = p[(int)((i + 1) % n)];
                q.Add(new List<double> { p[(int)i][0] + w / 100.0 * ((l[0] + r[0]) / 2 - p[(int)i][0]), p[(int)i][1] + w / 100.0 * ((l[1] + r[1]) / 2 - p[(int)i][1]) });
            }
            if (which == 0)
            {
                a = q;
            }
            else
            {
                b = q;
            }
        }
    }
    var @out = new List<double> { 0.0, 0.0 };
    for (long i = 0; i < n; i++)
    {
        @out[0] += Math.Sqrt(a[(int)i][0] * a[(int)i][0] + a[(int)i][1] * a[(int)i][1]) / n;
        @out[1] += Math.Sqrt(b[(int)i][0] * b[(int)i][0] + b[(int)i][1] * b[(int)i][1]) / n;
    }
    return @out;
}
```
