---
name: 特徴の大切さを、混ぜて測る
category: 機械学習
subcategory: 教師あり学習
complexity: O(特徴の数 × データ)
summary: 特徴を 1 つだけでたらめに並べ替え、予想がどれだけ悪くなるかを見て、その特徴の大切さを測る。
---

## 概要

複雑な予想では、何を見て答えたのかが分からない。2001 年、ブライマンはランダムフォレストの論文で、1 つの列だけを客の間で混ぜて関係を壊し、間違いの増え方を見る方法を示した。予想の中身を知らなくても、どんな物にも使える。

## 仕組み

1. そのままのデータで、ずれを測る
2. 特徴を 1 列だけ、でたらめに並べ替える
3. もう一度ずれを測る
4. 増えた分が、その特徴の大切さ

## 特性・トレードオフ

- **注意**: 似た特徴が 2 つあると、片方を壊しても、もう片方が代わりをして小さく見える

## 実装例

`importance([[1,5,3],[2,3,8],[3,8,1],[4,1,6],[5,6,4],[6,2,7],[7,7,2],[8,4,5]],13)` の結果は `[8.25,3,0]`(図と同じ入力)。

```python
def importance(rows: list[list[float]], seed: int) -> list[float]:
    # 予想 = 3 × 特徴 0 + 1 × 特徴 1。特徴 2 は使っていない
    n = len(rows)
    out: list[float] = []
    s = seed
    for c in range(3):
        col = list(range(n))
        for i in range(n - 1, 0, -1):
            s = s * 16807 % 2147483647 * 16807 % 2147483647
            j = s % (i + 1)
            t = col[i]
            col[i] = col[j]
            col[j] = t
        miss = 0.0
        for i in range(n):
            v = rows[col[i]][0] if c == 0 else rows[i][0]
            w = rows[col[i]][1] if c == 1 else rows[i][1]
            gap = abs(3 * v + w - 3 * rows[i][0] - rows[i][1])
            miss += gap / n
        out.append(miss)
    return out
```

```typescript
function importance(rows: number[][], seed: number): number[] {
  // 予想 = 3 × 特徴 0 + 1 × 特徴 1。特徴 2 は使っていない
  const n = rows.length;
  const out: number[] = [];
  let s = seed;
  for (let c = 0; c < 3; c++) {
    const col = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
      const j = s % (i + 1);
      const t = col[i];
      col[i] = col[j];
      col[j] = t;
    }
    let miss = 0.0;
    for (let i = 0; i < n; i++) {
      const v = c === 0 ? rows[col[i]][0] : rows[i][0];
      const w = c === 1 ? rows[col[i]][1] : rows[i][1];
      const gap = Math.abs(3 * v + w - 3 * rows[i][0] - rows[i][1]);
      miss += gap / n;
    }
    out.push(miss);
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

std::vector<double> importance(const std::vector<std::vector<double>>& rows, long long seed) {
    // 予想 = 3 × 特徴 0 + 1 × 特徴 1。特徴 2 は使っていない
    long long n = (long long)rows.size();
    std::vector<double> out;
    long long s = seed;
    for (long long c = 0; c < 3; c++) {
        std::vector<long long> col = range(n);
        for (long long i = n - 1; i > 0; i--) {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            long long j = s % (i + 1);
            long long t = col[i];
            col[i] = col[j];
            col[j] = t;
        }
        double miss = 0.0;
        for (long long i = 0; i < n; i++) {
            double v = c == 0 ? rows[col[i]][0] : rows[i][0];
            double w = c == 1 ? rows[col[i]][1] : rows[i][1];
            double gap = std::abs(3 * v + w - 3 * rows[i][0] - rows[i][1]);
            miss += gap / n;
        }
        out.push_back(miss);
    }
    return out;
}
```

```rust
fn importance(rows: &[Vec<f64>], seed: i64) -> Vec<f64> {
    // 予想 = 3 × 特徴 0 + 1 × 特徴 1。特徴 2 は使っていない
    let n = rows.len() as i64;
    let mut out: Vec<f64> = vec![];
    let mut s = seed;
    for c in 0..3 {
        let mut col = (0..n).collect::<Vec<i64>>();
        for i in (1..=n - 1).rev() {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            let j = s % (i + 1);
            let t = col[i as usize];
            col[i as usize] = col[j as usize];
            col[j as usize] = t;
        }
        let mut miss: f64 = 0.0;
        for i in 0..n {
            let v = if c == 0 { rows[col[i as usize] as usize][0] } else { rows[i as usize][0] };
            let w = if c == 1 { rows[col[i as usize] as usize][1] } else { rows[i as usize][1] };
            let gap = (3.0 * v + w - 3.0 * rows[i as usize][0] - rows[i as usize][1]).abs();
            miss += gap / n as f64;
        }
        out.push(miss);
    }
    out
}
```

```csharp
static List<double> Importance(List<List<double>> rows, long seed)
{
    // 予想 = 3 × 特徴 0 + 1 × 特徴 1。特徴 2 は使っていない
    long n = rows.Count;
    var @out = new List<double>();
    long s = seed;
    for (long c = 0; c < 3; c++)
    {
        List<long> col = Enumerable.Range(0, (int)n).Select(i => (long)i).ToList();
        for (long i = n - 1; i > 0; i--)
        {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            long j = s % (i + 1);
            long t = col[(int)i];
            col[(int)i] = col[(int)j];
            col[(int)j] = t;
        }
        double miss = 0.0;
        for (long i = 0; i < n; i++)
        {
            double v = c == 0 ? rows[(int)col[(int)i]][0] : rows[(int)i][0];
            double w = c == 1 ? rows[(int)col[(int)i]][1] : rows[(int)i][1];
            double gap = Math.Abs(3 * v + w - 3 * rows[(int)i][0] - rows[(int)i][1]);
            miss += gap / n;
        }
        @out.Add(miss);
    }
    return @out;
}
```
