---
name: ピックの定理
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n log 座標)
summary: 格子点の多角形の面積を、中と縁の点の数だけから求める。
---

## 概要

1899 年に見つかった、数えるだけで面積が分かるふしぎな定理。面積 = 中の点 + 縁の点 ÷ 2 − 1。逆に使えば、面積と縁の点から中の点の数が分かる。縁の点は、辺ごとに最大公約数で数えられる。

## 仕組み

1. 靴ひも公式で面積を求める
2. 辺ごとに gcd(|dx|, |dy|) を足して、縁の点の数を求める
3. 中の点 = 面積 − 縁の点 ÷ 2 + 1

## 特性・トレードオフ

- **条件**: 頂点が全部格子点にあること
- **3 次元では**: 同じ形の定理は成り立たない

## 実装例

`insidePoints([[0,0],[6,1],[8,6],[3,8],[1,5]])` の結果は `39`(図と同じ入力)。

```python
def gcd(a: int, b: int) -> int:
    return a if b == 0 else gcd(b, a % b)


def inside_points(p: list[list[int]]) -> int:
    n = len(p)
    twice = 0
    edge = 0
    for i in range(n):
        a = p[i]
        b = p[(i + 1) % n]
        twice += a[0] * b[1] - a[1] * b[0]
        g = gcd(abs(b[0] - a[0]), abs(b[1] - a[1]))
        edge += g
    inside = (twice - edge) // 2 + 1
    return inside
```

```typescript
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function insidePoints(p: number[][]): number {
  const n = p.length;
  let twice = 0;
  let edge = 0;
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    twice += a[0] * b[1] - a[1] * b[0];
    const g = gcd(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    edge += g;
  }
  const inside = Math.floor((twice - edge) / 2) + 1;
  return inside;
}
```

```cpp
#include <cmath>
#include <vector>

int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b);
}

int insidePoints(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    int twice = 0;
    int edge = 0;
    for (int i = 0; i < n; i++) {
        std::vector<int> a = p[i];
        std::vector<int> b = p[(i + 1) % n];
        twice += a[0] * b[1] - a[1] * b[0];
        int g = gcd(std::abs(b[0] - a[0]), std::abs(b[1] - a[1]));
        edge += g;
    }
    int inside = (twice - edge) / 2 + 1;
    return inside;
}
```

```rust
fn gcd(a: i32, b: i32) -> i32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

fn inside_points(p: &[Vec<i32>]) -> i32 {
    let n = p.len() as i32;
    let mut twice: i32 = 0;
    let mut edge: i32 = 0;
    for i in 0..n {
        let a = p[i as usize].clone();
        let b = p[((i + 1) % n) as usize].clone();
        twice += a[0] * b[1] - a[1] * b[0];
        let g = gcd((b[0] - a[0]).abs(), (b[1] - a[1]).abs());
        edge += g;
    }
    let inside = (twice - edge) / 2 + 1;
    inside
}
```

```csharp
static int Gcd(int a, int b)
{
    return b == 0 ? a : Gcd(b, a % b);
}

static int InsidePoints(List<List<int>> p)
{
    int n = p.Count;
    int twice = 0;
    int edge = 0;
    for (int i = 0; i < n; i++)
    {
        List<int> a = p[i];
        List<int> b = p[(i + 1) % n];
        twice += a[0] * b[1] - a[1] * b[0];
        int g = Gcd(Math.Abs(b[0] - a[0]), Math.Abs(b[1] - a[1]));
        edge += g;
    }
    int inside = (twice - edge) / 2 + 1;
    return inside;
}
```
