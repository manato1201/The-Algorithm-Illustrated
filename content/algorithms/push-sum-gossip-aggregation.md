---
name: プッシュサム(うわさで平均を出す)
category: 分散システム
subcategory: データ分散・整合性
complexity: およそ O(log 台数) 回
summary: 値と重みを半分ずつでたらめな相手に渡し続けると、まとめ役がいなくても、全員が全体の平均を知る。
---

## 概要

何千台もの機械の平均の負荷を知りたいとき、1 台に集めるとそこが混み、止まれば何も分からない。2003 年、ケンペらは、値と重みの両方を配り、割り算をするだけで平均に近づくことを示した。合計は渡し合っても変わらないので、答えがずれていかない。

## 仕組み

1. 値 s と重み w = 1 を持つ
2. 半分を手元に残し、半分をくじの相手に送る
3. 届いた分を足す
4. s ÷ w が、いまの平均の見積もり

## 特性・トレードオフ

- **長所**: まとめ役がいらず、数回で全員がほぼ同じ答えになる
- **注意**: 途中で知らせが失われると、合計が変わってしまう

## 実装例

`pushSum([8,40,16,72,24,56,4,36],14,3)` の結果は `[31.8623,32.0806,32.0381,32.0097,31.9113,31.9865,32.0667,31.9872]`(図と同じ入力)。

```python
def push_sum(value: list[int], rounds: int, seed: int) -> list[float]:
    n = len(value)
    s: list[float] = []
    w: list[float] = []
    r = seed
    for v in value:
        s.append(v)
        w.append(1.0)
    for t in range(1, rounds + 1):
        s2: list[float] = []
        w2: list[float] = []
        for i in range(n):
            s2.append(s[i] / 2)
            w2.append(w[i] / 2)
        for i in range(n):
            r = r * 16807 % 2147483647
            j = (i + 1 + r // 64 % (n - 1)) % n
            s2[j] += s[i] / 2
            w2[j] += w[i] / 2
        s = s2
        w = w2
    out: list[float] = []
    for i in range(n):
        out.append(s[i] / w[i])
    return out
```

```typescript
function pushSum(value: number[], rounds: number, seed: number): number[] {
  const n = value.length;
  let s: number[] = [];
  let w: number[] = [];
  let r = seed;
  for (const v of value) {
    s.push(v);
    w.push(1.0);
  }
  for (let t = 1; t <= rounds; t++) {
    const s2: number[] = [];
    const w2: number[] = [];
    for (let i = 0; i < n; i++) {
      s2.push(s[i] / 2);
      w2.push(w[i] / 2);
    }
    for (let i = 0; i < n; i++) {
      r = (r * 16807) % 2147483647;
      const j = (i + 1 + Math.floor(r / 64) % (n - 1)) % n;
      s2[j] += s[i] / 2;
      w2[j] += w[i] / 2;
    }
    s = s2;
    w = w2;
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(s[i] / w[i]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> pushSum(const std::vector<long long>& value, long long rounds, long long seed) {
    long long n = (long long)value.size();
    std::vector<double> s;
    std::vector<double> w;
    long long r = seed;
    for (long long v : value) {
        s.push_back(v);
        w.push_back(1.0);
    }
    for (long long t = 1; t <= rounds; t++) {
        std::vector<double> s2;
        std::vector<double> w2;
        for (long long i = 0; i < n; i++) {
            s2.push_back(s[i] / 2);
            w2.push_back(w[i] / 2);
        }
        for (long long i = 0; i < n; i++) {
            r = r * 16807 % 2147483647;
            long long j = (i + 1 + r / 64 % (n - 1)) % n;
            s2[j] += s[i] / 2;
            w2[j] += w[i] / 2;
        }
        s = s2;
        w = w2;
    }
    std::vector<double> out;
    for (long long i = 0; i < n; i++) {
        out.push_back(s[i] / w[i]);
    }
    return out;
}
```

```rust
fn push_sum(value: &[i64], rounds: i64, seed: i64) -> Vec<f64> {
    let n = value.len() as i64;
    let mut s: Vec<f64> = vec![];
    let mut w: Vec<f64> = vec![];
    let mut r = seed;
    for &v in value {
        s.push(v as f64);
        w.push(1.0);
    }
    for t in 1..=rounds {
        let mut s2: Vec<f64> = vec![];
        let mut w2: Vec<f64> = vec![];
        for i in 0..n {
            s2.push(s[i as usize] / 2.0);
            w2.push(w[i as usize] / 2.0);
        }
        for i in 0..n {
            r = r * 16807 % 2147483647;
            let j = (i + 1 + r / 64 % (n - 1)) % n;
            s2[j as usize] += s[i as usize] / 2.0;
            w2[j as usize] += w[i as usize] / 2.0;
        }
        s = s2.clone();
        w = w2.clone();
    }
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        out.push(s[i as usize] / w[i as usize]);
    }
    out
}
```

```csharp
static List<double> PushSum(List<long> value, long rounds, long seed)
{
    long n = value.Count;
    var s = new List<double>();
    var w = new List<double>();
    long r = seed;
    foreach (long v in value)
    {
        s.Add(v);
        w.Add(1.0);
    }
    for (long t = 1; t <= rounds; t++)
    {
        var s2 = new List<double>();
        var w2 = new List<double>();
        for (long i = 0; i < n; i++)
        {
            s2.Add(s[(int)i] / 2);
            w2.Add(w[(int)i] / 2);
        }
        for (long i = 0; i < n; i++)
        {
            r = r * 16807 % 2147483647;
            long j = (i + 1 + r / 64 % (n - 1)) % n;
            s2[(int)j] += s[(int)i] / 2;
            w2[(int)j] += w[(int)i] / 2;
        }
        s = s2;
        w = w2;
    }
    var @out = new List<double>();
    for (long i = 0; i < n; i++)
    {
        @out.Add(s[(int)i] / w[(int)i]);
    }
    return @out;
}
```
