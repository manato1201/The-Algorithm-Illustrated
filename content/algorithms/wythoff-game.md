---
name: ワイトホフのゲーム
category: ゲーム
subcategory: 数理ゲーム理論
complexity: O(1)
summary: "2 つの山から「片方から好きなだけ」か「両方から同じ数」を取る遊びの、負ける形が黄金比の間隔で並ぶ。"
---

## 概要

1907 年、オランダの数学者ワイトホフが考えた。山の数を縦横のマスと見れば、チェスのクイーンを角へ近づけ合う遊びと同じになる。負ける形 (1,2)、(3,5)、(4,7)、(6,10)… は、差が 1, 2, 3 と増え、黄金比の倍数を切り捨てた数になるという、不思議な規則を持つ。

## 仕組み

1. (0, 0) を負けの形とする
2. 縦・横・斜めで負けの形へ行けるマスは、勝ちの形
3. どこへ行っても勝ちの形になるマスは、負けの形

## 特性・トレードオフ

- **式**: 負けの形は (⌊kφ⌋, ⌊kφ²⌋)。φ は約 1.618
- **遊び方**: 相手を、いつも負けの形に置く

## 実装例

`wythoff(11)` の結果は `[[0,0],[1,2],[2,1],[3,5],[5,3],[4,7],[7,4],[6,10],[10,6]]`(図と同じ入力)。

```python
def wythoff(n: int) -> list[list[int]]:
    win = [[0] * n for _ in range(n)]
    out: list[list[int]] = []
    for s in range(2 * n - 1):
        for y in range(max(0, s - n + 1), min(s, n - 1) + 1):
            x = s - y
            if win[y][x] == 1:
                continue
            out.append([y, x])
            for k in range(1, n):
                if y + k < n:
                    win[y + k][x] = 1
                if x + k < n:
                    win[y][x + k] = 1
                if y + k < n and x + k < n:
                    win[y + k][x + k] = 1
    return out
```

```typescript
function wythoff(n: number): number[][] {
  const win = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const out: number[][] = [];
  for (let s = 0; s < 2 * n - 1; s++) {
    for (let y = Math.max(0, s - n + 1); y <= Math.min(s, n - 1); y++) {
      const x = s - y;
      if (win[y][x] === 1) {
        continue;
      }
      out.push([y, x]);
      for (let k = 1; k < n; k++) {
        if (y + k < n) {
          win[y + k][x] = 1;
        }
        if (x + k < n) {
          win[y][x + k] = 1;
        }
        if (y + k < n && x + k < n) {
          win[y + k][x + k] = 1;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> wythoff(int n) {
    std::vector<std::vector<int>> win(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> out;
    for (int s = 0; s < 2 * n - 1; s++) {
        for (int y = std::max(0, s - n + 1); y <= std::min(s, n - 1); y++) {
            int x = s - y;
            if (win[y][x] == 1) {
                continue;
            }
            out.push_back(std::vector<int>{y, x});
            for (int k = 1; k < n; k++) {
                if (y + k < n) {
                    win[y + k][x] = 1;
                }
                if (x + k < n) {
                    win[y][x + k] = 1;
                }
                if (y + k < n && x + k < n) {
                    win[y + k][x + k] = 1;
                }
            }
        }
    }
    return out;
}
```

```rust
fn wythoff(n: i32) -> Vec<Vec<i32>> {
    let mut win = vec![vec![0; n as usize]; n as usize];
    let mut out: Vec<Vec<i32>> = vec![];
    for s in 0..2 * n - 1 {
        for y in 0_i32.max(s - n + 1)..=s.min(n - 1) {
            let x = s - y;
            if win[y as usize][x as usize] == 1 {
                continue;
            }
            out.push(vec![y, x]);
            for k in 1..n {
                if y + k < n {
                    win[(y + k) as usize][x as usize] = 1;
                }
                if x + k < n {
                    win[y as usize][(x + k) as usize] = 1;
                }
                if y + k < n && x + k < n {
                    win[(y + k) as usize][(x + k) as usize] = 1;
                }
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> Wythoff(int n)
{
    List<List<int>> win = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var @out = new List<List<int>>();
    for (int s = 0; s < 2 * n - 1; s++)
    {
        for (int y = Math.Max(0, s - n + 1); y <= Math.Min(s, n - 1); y++)
        {
            int x = s - y;
            if (win[y][x] == 1)
            {
                continue;
            }
            @out.Add(new List<int> { y, x });
            for (int k = 1; k < n; k++)
            {
                if (y + k < n)
                {
                    win[y + k][x] = 1;
                }
                if (x + k < n)
                {
                    win[y][x + k] = 1;
                }
                if (y + k < n && x + k < n)
                {
                    win[y + k][x + k] = 1;
                }
            }
        }
    }
    return @out;
}
```
