---
name: 浸透(パーコレーション)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(マスの数)
summary: でたらめに開けたマスを通って、上から下まで水が抜けるかを調べ、急につながる境目の割合を見つける。
---

## 概要

1957 年、ブロードベントとハマーズリーは、防毒マスクの炭に気体がどう通るかを考えて、この問題を立てた。開いたマスが 59.3% より少なければ、大きな格子ではまず通らず、多ければほぼ必ず通る。山火事の広がりや電気の通りやすさまで、同じ「急な変わり目」で説明できる。

## 仕組み

1. 割合 p で、マスをくじで開ける
2. 上の端から、開いたとなりのマスへ水を流す
3. 下の端に届いたかを調べる

## 特性・トレードオフ

- **境目**: 正方形の格子では、およそ 0.5927
- **計算量**: マスを 1 度ずつ見るだけ

## 実装例

`percolation(11,62,7)` の結果は `0`(図と同じ入力)。

```python
def percolation(n: int, percent: int, seed: int) -> int:
    open = [[0] * n for _ in range(n)]
    wet = [[0] * n for _ in range(n)]
    s = seed
    for y in range(n):
        for x in range(n):
            s = s * 16807 % 2147483647
            if s // 256 % 100 < percent:
                open[y][x] = 1
    edge: list[int] = []
    for x in range(n):
        if open[0][x] == 1:
            wet[0][x] = 1
            edge.append(x)
    reach = 0
    while len(edge) > 0:
        next_: list[int] = []
        for v in edge:
            y = v // n
            x = v % n
            if y == n - 1:
                reach = 1
            for dy, dx in [[1, 0], [0, 1], [0, -1], [-1, 0]]:
                a = y + dy
                b = x + dx
                if a < 0 or b < 0 or a >= n or b >= n or open[a][b] == 0 or wet[a][b] == 1:
                    continue
                wet[a][b] = 1
                next_.append(a * n + b)
        edge = next_
    return reach
```

```typescript
function percolation(n: number, percent: number, seed: number): number {
  const open = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const wet = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let s = seed;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      s = (s * 16807) % 2147483647;
      if (Math.floor(s / 256) % 100 < percent) {
        open[y][x] = 1;
      }
    }
  }
  let edge: number[] = [];
  for (let x = 0; x < n; x++) {
    if (open[0][x] === 1) {
      wet[0][x] = 1;
      edge.push(x);
    }
  }
  let reach = 0;
  while (edge.length > 0) {
    const next: number[] = [];
    for (const v of edge) {
      const y = Math.floor(v / n);
      const x = v % n;
      if (y === n - 1) {
        reach = 1;
      }
      for (const [dy, dx] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
        const a = y + dy;
        const b = x + dx;
        if (a < 0 || b < 0 || a >= n || b >= n || open[a][b] === 0 || wet[a][b] === 1) {
          continue;
        }
        wet[a][b] = 1;
        next.push(a * n + b);
      }
    }
    edge = next;
  }
  return reach;
}
```

```cpp
#include <vector>

long long percolation(long long n, long long percent, long long seed) {
    std::vector<std::vector<long long>> open(n, std::vector<long long>(n, 0));
    std::vector<std::vector<long long>> wet(n, std::vector<long long>(n, 0));
    long long s = seed;
    for (long long y = 0; y < n; y++) {
        for (long long x = 0; x < n; x++) {
            s = s * 16807 % 2147483647;
            if (s / 256 % 100 < percent) {
                open[y][x] = 1;
            }
        }
    }
    std::vector<long long> edge;
    for (long long x = 0; x < n; x++) {
        if (open[0][x] == 1) {
            wet[0][x] = 1;
            edge.push_back(x);
        }
    }
    long long reach = 0;
    while ((long long)edge.size() > 0) {
        std::vector<long long> next;
        for (long long v : edge) {
            long long y = v / n;
            long long x = v % n;
            if (y == n - 1) {
                reach = 1;
            }
            for (const auto& item : std::vector<std::vector<long long>>{std::vector<long long>{1, 0}, std::vector<long long>{0, 1}, std::vector<long long>{0, -1}, std::vector<long long>{-1, 0}}) {
                long long dy = item[0], dx = item[1];
                long long a = y + dy;
                long long b = x + dx;
                if (a < 0 || b < 0 || a >= n || b >= n || open[a][b] == 0 || wet[a][b] == 1) {
                    continue;
                }
                wet[a][b] = 1;
                next.push_back(a * n + b);
            }
        }
        edge = next;
    }
    return reach;
}
```

```rust
fn percolation(n: i64, percent: i64, seed: i64) -> i64 {
    let mut open = vec![vec![0; n as usize]; n as usize];
    let mut wet = vec![vec![0; n as usize]; n as usize];
    let mut s = seed;
    for y in 0..n {
        for x in 0..n {
            s = s * 16807 % 2147483647;
            if s / 256 % 100 < percent {
                open[y as usize][x as usize] = 1;
            }
        }
    }
    let mut edge: Vec<i64> = vec![];
    for x in 0..n {
        if open[0][x as usize] == 1 {
            wet[0][x as usize] = 1;
            edge.push(x);
        }
    }
    let mut reach: i64 = 0;
    while edge.len() as i64 > 0 {
        let mut next: Vec<i64> = vec![];
        for &v in &edge {
            let mut y = v / n;
            let mut x = v % n;
            if y == n - 1 {
                reach = 1;
            }
            for item in vec![vec![1, 0], vec![0, 1], vec![0, -1], vec![-1, 0]] {
                let (dy, dx) = (item[0], item[1]);
                let a = y + dy;
                let b = x + dx;
                if a < 0 || b < 0 || a >= n || b >= n || open[a as usize][b as usize] == 0 || wet[a as usize][b as usize] == 1 {
                    continue;
                }
                wet[a as usize][b as usize] = 1;
                next.push(a * n + b);
            }
        }
        edge = next.clone();
    }
    reach
}
```

```csharp
static long Percolation(long n, long percent, long seed)
{
    List<List<long>> open = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    List<List<long>> wet = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    long s = seed;
    for (long y = 0; y < n; y++)
    {
        for (long x = 0; x < n; x++)
        {
            s = s * 16807 % 2147483647;
            if (s / 256 % 100 < percent)
            {
                open[(int)y][(int)x] = 1;
            }
        }
    }
    var edge = new List<long>();
    for (long x = 0; x < n; x++)
    {
        if (open[0][(int)x] == 1)
        {
            wet[0][(int)x] = 1;
            edge.Add(x);
        }
    }
    long reach = 0;
    while (edge.Count > 0)
    {
        var next = new List<long>();
        foreach (long v in edge)
        {
            long y = v / n;
            long x = v % n;
            if (y == n - 1)
            {
                reach = 1;
            }
            foreach (var item in new List<List<long>> { new List<long> { 1, 0 }, new List<long> { 0, 1 }, new List<long> { 0, -1 }, new List<long> { -1, 0 } }) {
                long dy = item[0], dx = item[1];
                long a = y + dy;
                long b = x + dx;
                if (a < 0 || b < 0 || a >= n || b >= n || open[(int)a][(int)b] == 0 || wet[(int)a][(int)b] == 1)
                {
                    continue;
                }
                wet[(int)a][(int)b] = 1;
                next.Add(a * n + b);
            }
        }
        edge = next;
    }
    return reach;
}
```
