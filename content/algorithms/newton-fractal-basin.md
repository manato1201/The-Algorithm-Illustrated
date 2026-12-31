---
name: ニュートン法の吸い込み域
category: 数値計算
subcategory: 求根アルゴリズム
complexity: O(点の数 × 回数)
summary: どこから始めるとどの根に着くかを塗り分けると、境目が無限に入り組んだ模様になる。
---

## 概要

1879 年、ケイリーは「ニュートン法をどこから始めたら、どの根に着くか」を調べた。2 次式なら、ただ半分に分かれるだけだったが、3 次式では答えを出せなかった。計算機で塗ってみると、境目のどこを拡大しても 3 つの色が現れるフラクタルだった。

## 仕組み

1. 複素平面のマスごとに、そこからニュートン法を始める
2. どの根に着いたかを番号で書く
3. 着くまでの回数を濃さで表す

## 特性・トレードオフ

- **教訓**: 初めの場所のわずかな違いで、行き先が変わる
- **境目**: どの点のそばにも、3 つの根すべての領域がある

## 実装例

`newtonBasin(11,24)` の結果は `[[1,1,1,1,1,1,1,1,2,0,0],[1,1,1,1,1,1,1,0,0,0,0],[1,1,1,1,1,1,1,2,0,0,0],[1,1,1,1,1,1,2,0,0,0,0],[1,1,1,1,1,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0],[2,2,…`(図と同じ入力)。

```python
def newton_basin(n: int, rounds: int) -> list[list[int]]:
    out = [[-1] * n for _ in range(n)]
    half = n // 2
    for r in range(n):
        for c in range(n):
            x = (c - half) * 0.3 + 0.01
            y = (half - r) * 0.3 + 0.0001
            for t in range(rounds):
                # z − (z³ − 1) ÷ 3z² = (2z + 1/z²) ÷ 3
                a = x * x - y * y
                b = 2 * x * y
                d = a * a + b * b
                nx = (2 * x + a / d) / 3
                ny = (2 * y - b / d) / 3
                x = nx
                y = ny
            out[r][c] = 0 if x > 0.5 else 1 if y > 0 else 2
    return out
```

```typescript
function newtonBasin(n: number, rounds: number): number[][] {
  const out = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  const half = Math.floor(n / 2);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let x = (c - half) * 0.3 + 0.01;
      let y = (half - r) * 0.3 + 0.0001;
      for (let t = 0; t < rounds; t++) {
        // z − (z³ − 1) ÷ 3z² = (2z + 1/z²) ÷ 3
        const a = x * x - y * y;
        const b = 2 * x * y;
        const d = a * a + b * b;
        const nx = (2 * x + a / d) / 3;
        const ny = (2 * y - b / d) / 3;
        x = nx;
        y = ny;
      }
      out[r][c] = x > 0.5 ? 0 : y > 0 ? 1 : 2;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> newtonBasin(int n, int rounds) {
    std::vector<std::vector<int>> out(n, std::vector<int>(n, -1));
    int half = n / 2;
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            double x = (c - half) * 0.3 + 0.01;
            double y = (half - r) * 0.3 + 0.0001;
            for (int t = 0; t < rounds; t++) {
                // z − (z³ − 1) ÷ 3z² = (2z + 1/z²) ÷ 3
                double a = x * x - y * y;
                double b = 2 * x * y;
                double d = a * a + b * b;
                double nx = (2 * x + a / d) / 3;
                double ny = (2 * y - b / d) / 3;
                x = nx;
                y = ny;
            }
            out[r][c] = x > 0.5 ? 0 : y > 0 ? 1 : 2;
        }
    }
    return out;
}
```

```rust
fn newton_basin(n: i32, rounds: i32) -> Vec<Vec<i32>> {
    let mut out = vec![vec![-1; n as usize]; n as usize];
    let half = n / 2;
    for r in 0..n {
        for c in 0..n {
            let mut x = (c - half) as f64 * 0.3 + 0.01;
            let mut y = (half - r) as f64 * 0.3 + 0.0001;
            for t in 0..rounds {
                // z − (z³ − 1) ÷ 3z² = (2z + 1/z²) ÷ 3
                let a = x * x - y * y;
                let b = 2.0 * x * y;
                let d = a * a + b * b;
                let nx = (2.0 * x + a / d) / 3.0;
                let ny = (2.0 * y - b / d) / 3.0;
                x = nx;
                y = ny;
            }
            out[r as usize][c as usize] = if x > 0.5 { 0 } else { if y > 0.0 { 1 } else { 2 } };
        }
    }
    out
}
```

```csharp
static List<List<int>> NewtonBasin(int n, int rounds)
{
    List<List<int>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
    int half = n / 2;
    for (int r = 0; r < n; r++)
    {
        for (int c = 0; c < n; c++)
        {
            double x = (c - half) * 0.3 + 0.01;
            double y = (half - r) * 0.3 + 0.0001;
            for (int t = 0; t < rounds; t++)
            {
                // z − (z³ − 1) ÷ 3z² = (2z + 1/z²) ÷ 3
                double a = x * x - y * y;
                double b = 2 * x * y;
                double d = a * a + b * b;
                double nx = (2 * x + a / d) / 3;
                double ny = (2 * y - b / d) / 3;
                x = nx;
                y = ny;
            }
            @out[r][c] = x > 0.5 ? 0 : y > 0 ? 1 : 2;
        }
    }
    return @out;
}
```
