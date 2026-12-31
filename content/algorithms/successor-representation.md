---
name: 後継表現(どこへ行きそうかを覚える)
category: 強化学習
subcategory: モデルベース・探索
complexity: 更新 1 回が O(状態の数)
summary: 「ここから出ると、どの場所にどれくらい通うか」を学んでおく。ごほうびの場所が変わっても、掛け算だけで価値を出し直せる。
---

## 概要

価値だけを学ぶ方法は、ごほうびの場所が変わると、初めから学び直しになる。地図を全部学ぶ方法は、考える手間が大きい。1993 年、ダヤンはその中間として、通う回数の見込みを学ぶ方法を考えた。脳の海馬の場所細胞の働きを、うまく説明できるとして、いまも注目されている。

## 仕組み

1. 表 M[いまの場所][行き先] を 0 で始める
2. 動くたびに、M[s] を「いまの場所に 1 + γ × M[次の場所]」へ近づける
3. 価値 = M × ごほうび
4. ごほうびが変わったら、掛け算だけやり直す

## 特性・トレードオフ

- **強み**: ごほうびが変わっても、学び直しが要らない
- **弱点**: 道がふさがるなど、動き方が変わると学び直す

## 実装例

`successor(6,400,0.8,4)` の結果は `[[0.0253,0.0456,0.1267,0.4533,1.0319,2.4536],[1.9944,0.9904,0.3164,0.0694,0.0275,0.0114]]`(図と同じ入力)。

```python
def successor(n: int, steps: int, g: float, seed: int) -> list[list[float]]:
    m = [[0.0] * n for _ in range(n)]
    out = [[0.0] * n, [0.0] * n]
    s = 2
    r = seed
    for t in range(1, steps + 1):
        r = r * 16807 % 2147483647 * 16807 % 2147483647
        next_ = max(0, min(n - 1, s + (1 if r // 8 % 2 == 0 else -1)))
        for k in range(n):
            goal = (1.0 if k == s else 0.0) + g * m[next_][k]
            m[s][k] += 0.1 * (goal - m[s][k])
        s = next_
    # ごほうびが右はしにあるときと、左はしに移ったとき
    for i in range(n):
        out[0][i] = m[i][n - 1]
        out[1][i] = m[i][0]
    return out
```

```typescript
function successor(n: number, steps: number, g: number, seed: number): number[][] {
  const m = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const out = [Array<number>(n).fill(0.0), Array<number>(n).fill(0.0)];
  let s = 2;
  let r = seed;
  for (let t = 1; t <= steps; t++) {
    r = ((r * 16807) % 2147483647 * 16807) % 2147483647;
    const next = Math.max(0, Math.min(n - 1, s + (Math.floor(r / 8) % 2 === 0 ? 1 : -1)));
    for (let k = 0; k < n; k++) {
      const goal = (k === s ? 1.0 : 0.0) + g * m[next][k];
      m[s][k] += 0.1 * (goal - m[s][k]);
    }
    s = next;
  }
  // ごほうびが右はしにあるときと、左はしに移ったとき
  for (let i = 0; i < n; i++) {
    out[0][i] = m[i][n - 1];
    out[1][i] = m[i][0];
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<double>> successor(long long n, long long steps, double g, long long seed) {
    std::vector<std::vector<double>> m(n, std::vector<double>(n, 0.0));
    std::vector<std::vector<double>> out = {std::vector<double>(n, 0.0), std::vector<double>(n, 0.0)};
    long long s = 2;
    long long r = seed;
    for (long long t = 1; t <= steps; t++) {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        long long next = std::max<long long>(0, std::min<long long>(n - 1, s + (r / 8 % 2 == 0 ? 1 : -1)));
        for (long long k = 0; k < n; k++) {
            double goal = (k == s ? 1.0 : 0.0) + g * m[next][k];
            m[s][k] += 0.1 * (goal - m[s][k]);
        }
        s = next;
    }
    // ごほうびが右はしにあるときと、左はしに移ったとき
    for (long long i = 0; i < n; i++) {
        out[0][i] = m[i][n - 1];
        out[1][i] = m[i][0];
    }
    return out;
}
```

```rust
fn successor(n: i64, steps: i64, g: f64, seed: i64) -> Vec<Vec<f64>> {
    let mut m = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut out: Vec<Vec<f64>> = vec![vec![0.0_f64; n as usize], vec![0.0_f64; n as usize]];
    let mut s: i64 = 2;
    let mut r = seed;
    for t in 1..=steps {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        let next = 0_i64.max((n - 1).min(s + (if r / 8 % 2 == 0 { 1 } else { -1 })));
        for k in 0..n {
            let goal = (if k == s { 1.0 } else { 0.0 }) + g * m[next as usize][k as usize];
            m[s as usize][k as usize] += 0.1 * (goal - m[s as usize][k as usize]);
        }
        s = next;
    }
    // ごほうびが右はしにあるときと、左はしに移ったとき
    for i in 0..n {
        out[0][i as usize] = m[i as usize][(n - 1) as usize];
        out[1][i as usize] = m[i as usize][0];
    }
    out
}
```

```csharp
static List<List<double>> Successor(long n, long steps, double g, long seed)
{
    List<List<double>> m = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(0.0, (int)n).ToList()).ToList();
    var @out = new List<List<double>> { Enumerable.Repeat(0.0, (int)n).ToList(), Enumerable.Repeat(0.0, (int)n).ToList() };
    long s = 2;
    long r = seed;
    for (long t = 1; t <= steps; t++)
    {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        long next = Math.Max(0, Math.Min(n - 1, s + (r / 8 % 2 == 0 ? 1 : -1)));
        for (long k = 0; k < n; k++)
        {
            double goal = (k == s ? 1.0 : 0.0) + g * m[(int)next][(int)k];
            m[(int)s][(int)k] += 0.1 * (goal - m[(int)s][(int)k]);
        }
        s = next;
    }
    // ごほうびが右はしにあるときと、左はしに移ったとき
    for (long i = 0; i < n; i++)
    {
        @out[0][(int)i] = m[(int)i][(int)(n - 1)];
        @out[1][(int)i] = m[(int)i][0];
    }
    return @out;
}
```
