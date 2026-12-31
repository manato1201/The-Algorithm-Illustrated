---
name: バク・スネッペンの進化モデル
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(種の数)"
summary: いちばん弱い種と両どなりを、くじで作り直すことをくり返すと、静かな時期と大きな絶滅がひとりでに現れる。
---

## 概要

生き物の歴史は、長い静かな時期と、短い大きな入れ替わりの連続だ。1993 年、バクとスネッペンは、隕石のような外の原因がなくても、弱い種が入れ替わり、それがとなりに響くだけで、大小さまざまな連鎖が起きることを示した。調整なしで境目の状態に落ち着く、代表的な例。

## 仕組み

1. 種ごとに、環境への強さをくじで決める
2. いちばん弱い種と両どなりを、新しいくじの値に替える
3. くり返すと、ほとんどの種が約 0.67 より上に落ち着く

## 特性・トレードオフ

- **現れるもの**: 大きさのそろわない、入れ替わりの連鎖
- **読み方**: 弱い所は 1 つでも、影響はとなりへ伝わる

## 実装例

`bakSneppen(30,1600,13)` の結果は `23`(図と同じ入力)。

```python
def bak_sneppen(n: int, steps: int, seed: int) -> int:
    fit = [0.0] * n
    s = seed
    strong = 0
    for i in range(n):
        s = s * 16807 % 2147483647
        fit[i] = s / 2147483647
    for t in range(1, steps + 1):
        k = 0
        for i in range(1, n):
            if fit[i] < fit[k]:
                k = i
        for i in [(k + n - 1) % n, k, (k + 1) % n]:
            s = s * 16807 % 2147483647
            fit[i] = s / 2147483647
    for v in fit:
        if v > 0.6:
            strong += 1
    return strong
```

```typescript
function bakSneppen(n: number, steps: number, seed: number): number {
  const fit = Array<number>(n).fill(0.0);
  let s = seed;
  let strong = 0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    fit[i] = s / 2147483647;
  }
  for (let t = 1; t <= steps; t++) {
    let k = 0;
    for (let i = 1; i < n; i++) {
      if (fit[i] < fit[k]) {
        k = i;
      }
    }
    for (const i of [(k + n - 1) % n, k, (k + 1) % n]) {
      s = (s * 16807) % 2147483647;
      fit[i] = s / 2147483647;
    }
  }
  for (const v of fit) {
    if (v > 0.6) {
      strong++;
    }
  }
  return strong;
}
```

```cpp
#include <vector>

long long bakSneppen(long long n, long long steps, long long seed) {
    std::vector<double> fit(n, 0.0);
    long long s = seed;
    long long strong = 0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        fit[i] = s / 2147483647.0;
    }
    for (long long t = 1; t <= steps; t++) {
        long long k = 0;
        for (long long i = 1; i < n; i++) {
            if (fit[i] < fit[k]) {
                k = i;
            }
        }
        for (long long i : std::vector<long long>{(k + n - 1) % n, k, (k + 1) % n}) {
            s = s * 16807 % 2147483647;
            fit[i] = s / 2147483647.0;
        }
    }
    for (double v : fit) {
        if (v > 0.6) {
            strong++;
        }
    }
    return strong;
}
```

```rust
fn bak_sneppen(n: i64, steps: i64, seed: i64) -> i64 {
    let mut fit = vec![0.0_f64; n as usize];
    let mut s = seed;
    let mut strong: i64 = 0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        fit[i as usize] = s as f64 / 2147483647.0;
    }
    for t in 1..=steps {
        let mut k: i64 = 0;
        for i in 1..n {
            if fit[i as usize] < fit[k as usize] {
                k = i;
            }
        }
        for i in vec![(k + n - 1) % n, k, (k + 1) % n] {
            s = s * 16807 % 2147483647;
            fit[i as usize] = s as f64 / 2147483647.0;
        }
    }
    for &v in &fit {
        if v > 0.6 {
            strong += 1;
        }
    }
    strong
}
```

```csharp
static long BakSneppen(long n, long steps, long seed)
{
    List<double> fit = Enumerable.Repeat(0.0, (int)n).ToList();
    long s = seed;
    long strong = 0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        fit[(int)i] = s / 2147483647.0;
    }
    for (long t = 1; t <= steps; t++)
    {
        long k = 0;
        for (long i = 1; i < n; i++)
        {
            if (fit[(int)i] < fit[(int)k])
            {
                k = i;
            }
        }
        foreach (long i in new List<long> { (k + n - 1) % n, k, (k + 1) % n }) {
            s = s * 16807 % 2147483647;
            fit[(int)i] = s / 2147483647.0;
        }
    }
    foreach (double v in fit)
    {
        if (v > 0.6)
        {
            strong++;
        }
    }
    return strong;
}
```
