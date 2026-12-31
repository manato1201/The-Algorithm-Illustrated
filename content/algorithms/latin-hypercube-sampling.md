---
name: ラテン超方格サンプリング
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(点の数 × 次元)
summary: どの行にも、どの列にも点がちょうど 1 つずつ入るように選び、少ない点でかたよりなく試す。
---

## 概要

くじで点を選ぶと、少ない数ではどうしてもかたまりとすき間ができる。1979 年、マッケイたちは、原子炉の計算で、入力の範囲を同じ幅に切り、それぞれをちょうど 1 回ずつ使う方法を発表した。1 回の計算に何時間もかかる実験で、試す所を選ぶのに広く使われる。

## 仕組み

1. それぞれの軸を、点の数だけの区間に切る
2. 軸ごとに、区間の順番をでたらめに並べ替える
3. 組にすると、どの行と列にも 1 点ずつになる
4. 区間の中の位置は、くじで決める

## 特性・トレードオフ

- **比べると**: 平均を見積もるときのずれが、ただのくじより小さい
- **仲間**: 数独のように、行と列に同じ物がない四角(ラテン方格)

## 実装例

`latin(9,5)` の結果は `[[0.0441,0.7415],[0.2131,0.8441],[0.2394,0.4637],[0.363,0.6276],[0.484,0.1154],[0.6575,0.3705],[0.6764,0.0482],[0.8828,0.2947],[0.9145,0.9594]]`(図と同じ入力)。

```python
def latin(n: int, seed: int) -> list[list[float]]:
    cols = list(range(n))
    out: list[list[float]] = []
    s = seed
    for i in range(n - 1, 0, -1):
        s = s * 16807 % 2147483647
        j = s // 64 % (i + 1)
        t = cols[i]
        cols[i] = cols[j]
        cols[j] = t
    for i in range(n):
        s = s * 16807 % 2147483647
        x = (i + s / 2147483647) / n
        s = s * 16807 % 2147483647
        y = (cols[i] + s / 2147483647) / n
        out.append([x, y])
    return out
```

```typescript
function latin(n: number, seed: number): number[][] {
  const cols = Array.from({ length: n }, (_, i) => i);
  const out: number[][] = [];
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = Math.floor(s / 64) % (i + 1);
    const t = cols[i];
    cols[i] = cols[j];
    cols[j] = t;
  }
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = (i + s / 2147483647) / n;
    s = (s * 16807) % 2147483647;
    const y = (cols[i] + s / 2147483647) / n;
    out.push([x, y]);
  }
  return out;
}
```

```cpp
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<std::vector<double>> latin(long long n, long long seed) {
    std::vector<long long> cols = range(n);
    std::vector<std::vector<double>> out;
    long long s = seed;
    for (long long i = n - 1; i > 0; i--) {
        s = s * 16807 % 2147483647;
        long long j = s / 64 % (i + 1);
        long long t = cols[i];
        cols[i] = cols[j];
        cols[j] = t;
    }
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = (i + s / 2147483647.0) / n;
        s = s * 16807 % 2147483647;
        double y = (cols[i] + s / 2147483647.0) / n;
        out.push_back(std::vector<double>{x, y});
    }
    return out;
}
```

```rust
fn latin(n: i64, seed: i64) -> Vec<Vec<f64>> {
    let mut cols = (0..n).collect::<Vec<i64>>();
    let mut out: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for i in (1..=n - 1).rev() {
        s = s * 16807 % 2147483647;
        let j = s / 64 % (i + 1);
        let t = cols[i as usize];
        cols[i as usize] = cols[j as usize];
        cols[j as usize] = t;
    }
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = (i as f64 + s as f64 / 2147483647.0) / n as f64;
        s = s * 16807 % 2147483647;
        let y = (cols[i as usize] as f64 + s as f64 / 2147483647.0) / n as f64;
        out.push(vec![x, y]);
    }
    out
}
```

```csharp
static List<List<double>> Latin(long n, long seed)
{
    List<long> cols = Enumerable.Range(0, (int)n).Select(i => (long)i).ToList();
    var @out = new List<List<double>>();
    long s = seed;
    for (long i = n - 1; i > 0; i--)
    {
        s = s * 16807 % 2147483647;
        long j = s / 64 % (i + 1);
        long t = cols[(int)i];
        cols[(int)i] = cols[(int)j];
        cols[(int)j] = t;
    }
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = (i + s / 2147483647.0) / n;
        s = s * 16807 % 2147483647;
        double y = (cols[(int)i] + s / 2147483647.0) / n;
        @out.Add(new List<double> { x, y });
    }
    return @out;
}
```
