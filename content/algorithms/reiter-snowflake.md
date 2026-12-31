---
name: 雪の結晶(ライターのモデル)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: 六角形の格子で、氷のとなりだけに水がたまって凍る決まりから、6 本の枝を持つ結晶を育てる。
---

## 概要

1611 年、ケプラーは「なぜ雪はいつも 6 つの角を持つのか」という小さな本を書いた。2005 年、ライターは、氷の縁に水蒸気が足されて、縁でない所では均されていくという 2 つの決まりだけで、星の形から木の葉のような形まで作れることを示した。

## 仕組み

1. 真ん中のマスを氷にし、ほかは薄い水蒸気 β にする
2. 氷とそのとなりのマスには、毎回 γ だけ水を足す
3. ほかのマスでは、となりとの平均へ近づける
4. 1 を超えたマスは氷になる

## 特性・トレードオフ

- **β が小さい**: 細い枝。大きい: 平らな板
- **対称になる理由**: 決まりが、どの向きにも同じ

## 実装例

`snowflake(19,0.35,0.02,60)` の結果は `61`(図と同じ入力)。

```python
def far(y: int, x: int) -> int:
    return max(abs(y), max(abs(x), abs(y + x)))


def snowflake(n: int, vapor: float, add: float, steps: int) -> int:
    # 六角形の格子を、斜めの座標 (y, x) で持つ
    s = [[vapor] * n for _ in range(n)]
    mid = n // 2
    s[mid][mid] = 1.0
    ice = 1
    near6 = [[0, 1], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1]]
    for t in range(steps):
        wet = [[0.0] * n for _ in range(n)]
        next_ = [[0.0] * n for _ in range(n)]
        for y in range(1, n - 1):
            for x in range(1, n - 1):
                if far(y - mid, x - mid) >= mid:
                    continue
                edge = s[y][x] >= 1
                for dy, dx in near6:
                    if s[y + dy][x + dx] >= 1:
                        edge = True
                if edge:
                    next_[y][x] = s[y][x] + add
                else:
                    wet[y][x] = s[y][x]
        for y in range(1, n - 1):
            for x in range(1, n - 1):
                if far(y - mid, x - mid) >= mid:
                    continue
                around = 0.0
                for dy, dx in near6:
                    a = y + dy
                    b = x + dx
                    around += vapor if far(a - mid, b - mid) >= mid else wet[a][b]
                next_[y][x] += wet[y][x] * 0.5 + around / 12
                # 足す順番のわずかな誤差で、形がゆがまないようにする
                if next_[y][x] > 1 - 1e-9:
                    next_[y][x] = max(1.0, next_[y][x])
                now = next_[y][x] >= 1
                if now and s[y][x] < 1:
                    ice += 1
        s = next_
    return ice
```

```typescript
function far(y: number, x: number): number {
  return Math.max(Math.abs(y), Math.max(Math.abs(x), Math.abs(y + x)));
}

function snowflake(n: number, vapor: number, add: number, steps: number): number {
  // 六角形の格子を、斜めの座標 (y, x) で持つ
  let s = Array.from({ length: n }, () => Array<number>(n).fill(vapor));
  const mid = Math.floor(n / 2);
  s[mid][mid] = 1.0;
  let ice = 1;
  const near6 = [[0, 1], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1]];
  for (let t = 0; t < steps; t++) {
    const wet = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        if (far(y - mid, x - mid) >= mid) {
          continue;
        }
        let edge = s[y][x] >= 1;
        for (const [dy, dx] of near6) {
          if (s[y + dy][x + dx] >= 1) {
            edge = true;
          }
        }
        if (edge) {
          next[y][x] = s[y][x] + add;
        } else {
          wet[y][x] = s[y][x];
        }
      }
    }
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        if (far(y - mid, x - mid) >= mid) {
          continue;
        }
        let around = 0.0;
        for (const [dy, dx] of near6) {
          const a = y + dy;
          const b = x + dx;
          around += far(a - mid, b - mid) >= mid ? vapor : wet[a][b];
        }
        next[y][x] += wet[y][x] * 0.5 + around / 12;
        // 足す順番のわずかな誤差で、形がゆがまないようにする
        if (next[y][x] > 1 - 1e-9) {
          next[y][x] = Math.max(1.0, next[y][x]);
        }
        const now = next[y][x] >= 1;
        if (now && s[y][x] < 1) {
          ice++;
        }
      }
    }
    s = next;
  }
  return ice;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

int far(int y, int x) {
    return std::max(std::abs(y), std::max(std::abs(x), std::abs(y + x)));
}

int snowflake(int n, double vapor, double add, int steps) {
    // 六角形の格子を、斜めの座標 (y, x) で持つ
    std::vector<std::vector<double>> s(n, std::vector<double>(n, vapor));
    int mid = n / 2;
    s[mid][mid] = 1.0;
    int ice = 1;
    std::vector<std::vector<int>> near6 = {std::vector<int>{0, 1}, std::vector<int>{1, 0}, std::vector<int>{1, -1}, std::vector<int>{0, -1}, std::vector<int>{-1, 0}, std::vector<int>{-1, 1}};
    for (int t = 0; t < steps; t++) {
        std::vector<std::vector<double>> wet(n, std::vector<double>(n, 0.0));
        std::vector<std::vector<double>> next(n, std::vector<double>(n, 0.0));
        for (int y = 1; y < n - 1; y++) {
            for (int x = 1; x < n - 1; x++) {
                if (far(y - mid, x - mid) >= mid) {
                    continue;
                }
                bool edge = s[y][x] >= 1;
                for (const auto& item : near6) {
                    int dy = item[0], dx = item[1];
                    if (s[y + dy][x + dx] >= 1) {
                        edge = true;
                    }
                }
                if (edge) {
                    next[y][x] = s[y][x] + add;
                } else {
                    wet[y][x] = s[y][x];
                }
            }
        }
        for (int y = 1; y < n - 1; y++) {
            for (int x = 1; x < n - 1; x++) {
                if (far(y - mid, x - mid) >= mid) {
                    continue;
                }
                double around = 0.0;
                for (const auto& item2 : near6) {
                    int dy = item2[0], dx = item2[1];
                    int a = y + dy;
                    int b = x + dx;
                    around += far(a - mid, b - mid) >= mid ? vapor : wet[a][b];
                }
                next[y][x] += wet[y][x] * 0.5 + around / 12;
                // 足す順番のわずかな誤差で、形がゆがまないようにする
                if (next[y][x] > 1 - 1e-9) {
                    next[y][x] = std::max(1.0, next[y][x]);
                }
                bool now = next[y][x] >= 1;
                if (now && s[y][x] < 1) {
                    ice++;
                }
            }
        }
        s = next;
    }
    return ice;
}
```

```rust
fn far(y: i32, x: i32) -> i32 {
    y.abs().max(x.abs().max((y + x).abs()))
}

fn snowflake(n: i32, vapor: f64, add: f64, steps: i32) -> i32 {
    // 六角形の格子を、斜めの座標 (y, x) で持つ
    let mut s = vec![vec![vapor; n as usize]; n as usize];
    let mid = n / 2;
    s[mid as usize][mid as usize] = 1.0;
    let mut ice: i32 = 1;
    let near6 = vec![vec![0, 1], vec![1, 0], vec![1, -1], vec![0, -1], vec![-1, 0], vec![-1, 1]];
    for t in 0..steps {
        let mut wet = vec![vec![0.0_f64; n as usize]; n as usize];
        let mut next = vec![vec![0.0_f64; n as usize]; n as usize];
        for y in 1..n - 1 {
            for x in 1..n - 1 {
                if far(y - mid, x - mid) >= mid {
                    continue;
                }
                let mut edge = s[y as usize][x as usize] >= 1.0;
                for item in &near6 {
                    let (dy, dx) = (item[0], item[1]);
                    if s[(y + dy) as usize][(x + dx) as usize] >= 1.0 {
                        edge = true;
                    }
                }
                if edge {
                    next[y as usize][x as usize] = s[y as usize][x as usize] + add;
                } else {
                    wet[y as usize][x as usize] = s[y as usize][x as usize];
                }
            }
        }
        for y in 1..n - 1 {
            for x in 1..n - 1 {
                if far(y - mid, x - mid) >= mid {
                    continue;
                }
                let mut around: f64 = 0.0;
                for item in &near6 {
                    let (dy, dx) = (item[0], item[1]);
                    let a = y + dy;
                    let b = x + dx;
                    around += if far(a - mid, b - mid) >= mid { vapor } else { wet[a as usize][b as usize] };
                }
                next[y as usize][x as usize] += wet[y as usize][x as usize] * 0.5 + around / 12.0;
                // 足す順番のわずかな誤差で、形がゆがまないようにする
                if next[y as usize][x as usize] > 1.0 - 1e-9 {
                    next[y as usize][x as usize] = 1.0_f64.max(next[y as usize][x as usize]);
                }
                let now = next[y as usize][x as usize] >= 1.0;
                if now && s[y as usize][x as usize] < 1.0 {
                    ice += 1;
                }
            }
        }
        s = next.clone();
    }
    ice
}
```

```csharp
static int Far(int y, int x)
{
    return Math.Max(Math.Abs(y), Math.Max(Math.Abs(x), Math.Abs(y + x)));
}

static int Snowflake(int n, double vapor, double add, int steps)
{
    // 六角形の格子を、斜めの座標 (y, x) で持つ
    List<List<double>> s = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(vapor, n).ToList()).ToList();
    int mid = n / 2;
    s[mid][mid] = 1.0;
    int ice = 1;
    var near6 = new List<List<int>> { new List<int> { 0, 1 }, new List<int> { 1, 0 }, new List<int> { 1, -1 }, new List<int> { 0, -1 }, new List<int> { -1, 0 }, new List<int> { -1, 1 } };
    for (int t = 0; t < steps; t++)
    {
        List<List<double>> wet = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        List<List<double>> next = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        for (int y = 1; y < n - 1; y++)
        {
            for (int x = 1; x < n - 1; x++)
            {
                if (Far(y - mid, x - mid) >= mid)
                {
                    continue;
                }
                bool edge = s[y][x] >= 1;
                foreach (var item in near6)
                {
                    int dy = item[0], dx = item[1];
                    if (s[y + dy][x + dx] >= 1)
                    {
                        edge = true;
                    }
                }
                if (edge)
                {
                    next[y][x] = s[y][x] + add;
                }
                else
                {
                    wet[y][x] = s[y][x];
                }
            }
        }
        for (int y = 1; y < n - 1; y++)
        {
            for (int x = 1; x < n - 1; x++)
            {
                if (Far(y - mid, x - mid) >= mid)
                {
                    continue;
                }
                double around = 0.0;
                foreach (var item2 in near6)
                {
                    int dy = item2[0], dx = item2[1];
                    int a = y + dy;
                    int b = x + dx;
                    around += Far(a - mid, b - mid) >= mid ? vapor : wet[a][b];
                }
                next[y][x] += wet[y][x] * 0.5 + around / 12;
                // 足す順番のわずかな誤差で、形がゆがまないようにする
                if (next[y][x] > 1 - 1e-9)
                {
                    next[y][x] = Math.Max(1.0, next[y][x]);
                }
                bool now = next[y][x] >= 1;
                if (now && s[y][x] < 1)
                {
                    ice++;
                }
            }
        }
        s = next;
    }
    return ice;
}
```
