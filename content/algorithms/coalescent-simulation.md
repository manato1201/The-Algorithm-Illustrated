---
name: 合祖過程(コアレセント)
category: バイオインフォマティクス
subcategory: 系統樹・クラスタリング
complexity: O(標本の数)
summary: 今いる個体から過去へさかのぼり、共通の祖先に出会うまでの時間をくじで作る。
---

## 概要

集団の歴史を前から順に計算すると、子孫を残さなかった大多数まで計算することになる。1982 年、キングマンは「今いる標本だけを過去へたどる」逆向きの考え方を示した。標本が k 本なら、出会う組は k(k−1)/2 通りあるので、初めは早く、最後の 2 本は長くかかる。

## 仕組み

1. k 本の系統があるとき、出会うまでの時間をくじで決める(平均 2 ÷ (k(k−1)))
2. でたらめに 2 本を選んで 1 本にまとめる
3. 1 本になるまでくり返す

## 特性・トレードオフ

- **特徴**: 最後の 2 本がまとまるまでが、全体の約半分を占める
- **使いどころ**: 人類の歴史の推定、遺伝の多様さの計算

## 実装例

`coalescent(6,7)` の結果は `[0.6541,0.8099,0.9951,1.1987,1.4011]`(図と同じ入力)。

```python
import math

def coalescent(n: int, seed: int) -> list[float]:
    time = 0.0
    s = seed
    live = list(range(n))
    out: list[float] = []
    for k in range(n, 1, -1):
        s = s * 16807 % 2147483647
        time += -math.log(s / 2147483647) * 2 / (k * (k - 1))
        out.append(time)
        s = s * 16807 % 2147483647
        i = s % k
        a = live[i]
        live.pop(i)
        s = s * 16807 % 2147483647
        j = s % (k - 1)
        b = live[j]
        made = 2 * n - k
        live[j] = made
    return out
```

```typescript
function coalescent(n: number, seed: number): number[] {
  let time = 0.0;
  let s = seed;
  const live = Array.from({ length: n }, (_, i) => i);
  const out: number[] = [];
  for (let k = n; k > 1; k--) {
    s = (s * 16807) % 2147483647;
    time += -Math.log(s / 2147483647) * 2 / (k * (k - 1));
    out.push(time);
    s = (s * 16807) % 2147483647;
    const i = s % k;
    const a = live[i];
    live.splice(i, 1);
    s = (s * 16807) % 2147483647;
    const j = s % (k - 1);
    const b = live[j];
    const made = 2 * n - k;
    live[j] = made;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<double> coalescent(long long n, long long seed) {
    double time_ = 0.0;
    long long s = seed;
    std::vector<long long> live = range(n);
    std::vector<double> out;
    for (long long k = n; k > 1; k--) {
        s = s * 16807 % 2147483647;
        time_ += -std::log(s / 2147483647.0) * 2 / (k * (k - 1));
        out.push_back(time_);
        s = s * 16807 % 2147483647;
        long long i = s % k;
        long long a = live[i];
        live.erase(live.begin() + i);
        s = s * 16807 % 2147483647;
        long long j = s % (k - 1);
        long long b = live[j];
        long long made = 2 * n - k;
        live[j] = made;
    }
    return out;
}
```

```rust
fn coalescent(n: i64, seed: i64) -> Vec<f64> {
    let mut time: f64 = 0.0;
    let mut s = seed;
    let mut live = (0..n).collect::<Vec<i64>>();
    let mut out: Vec<f64> = vec![];
    for k in (2..=n).rev() {
        s = s * 16807 % 2147483647;
        time += -(s as f64 / 2147483647.0).ln() * 2.0 / (k * (k - 1)) as f64;
        out.push(time);
        s = s * 16807 % 2147483647;
        let i = s % k;
        let a = live[i as usize];
        live.remove(i as usize);
        s = s * 16807 % 2147483647;
        let j = s % (k - 1);
        let b = live[j as usize];
        let made = 2 * n - k;
        live[j as usize] = made;
    }
    out
}
```

```csharp
static List<double> Coalescent(long n, long seed)
{
    double time = 0.0;
    long s = seed;
    List<long> live = Enumerable.Range(0, (int)n).Select(i => (long)i).ToList();
    var @out = new List<double>();
    for (long k = n; k > 1; k--)
    {
        s = s * 16807 % 2147483647;
        time += -Math.Log(s / 2147483647.0) * 2 / (k * (k - 1));
        @out.Add(time);
        s = s * 16807 % 2147483647;
        long i = s % k;
        long a = live[(int)i];
        live.RemoveAt((int)(i));
        s = s * 16807 % 2147483647;
        long j = s % (k - 1);
        long b = live[(int)j];
        long made = 2 * n - k;
        live[(int)j] = made;
    }
    return @out;
}
```
