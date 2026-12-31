---
name: "2 次元のいもす法"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(長方形の数 + マスの数)
summary: たくさんの長方形を重ねた高さを、四隅に +1 と −1 を書くだけにして、最後に縦と横の累積和で一度に求める。
---

## 概要

長方形ごとに中のマスを全部 1 増やすと、広い長方形がたくさんあるときに時間がかかる。いもす法は、1 次元なら両はし 2 か所、2 次元なら四隅 4 か所だけに書き、最後にならして足し上げる。書く手間が、長方形の広さに関わらなくなる。

## 仕組み

1. 左上に +1、右上の外に −1、左下の外に −1、右下の外に +1 を書く
2. 横に累積和を取る
3. 縦に累積和を取る
4. それぞれのマスが、重なった枚数になる

## 特性・トレードオフ

- **使い道**: いちばん多く重なる所を探す、画像への範囲の書き込み

## 実装例

`imos2d(6,[[0,0,3,3],[2,1,5,4],[1,2,4,6],[3,3,6,6]])` の結果は `3`(図と同じ入力)。

```python
def imos2d(n: int, boxes: list[list[int]]) -> int:
    g = [[0] * (n + 1) for _ in range(n + 1)]
    for r0, c0, r1, c1 in boxes:
        g[r0][c0] += 1
        g[r0][c1] -= 1
        g[r1][c0] -= 1
        g[r1][c1] += 1
    for r in range(n + 1):
        for c in range(1, n + 1):
            g[r][c] += g[r][c - 1]
    best = 0
    for r in range(n + 1):
        for c in range(n + 1):
            if r > 0:
                g[r][c] += g[r - 1][c]
            best = max(best, g[r][c])
    return best
```

```typescript
function imos2d(n: number, boxes: number[][]): number {
  const g = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  for (const [r0, c0, r1, c1] of boxes) {
    g[r0][c0]++;
    g[r0][c1]--;
    g[r1][c0]--;
    g[r1][c1]++;
  }
  for (let r = 0; r <= n; r++) {
    for (let c = 1; c <= n; c++) {
      g[r][c] += g[r][c - 1];
    }
  }
  let best = 0;
  for (let r = 0; r <= n; r++) {
    for (let c = 0; c <= n; c++) {
      if (r > 0) {
        g[r][c] += g[r - 1][c];
      }
      best = Math.max(best, g[r][c]);
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int imos2d(int n, const std::vector<std::vector<int>>& boxes) {
    std::vector<std::vector<int>> g(n + 1, std::vector<int>(n + 1, 0));
    for (const auto& item : boxes) {
        int r0 = item[0], c0 = item[1], r1 = item[2], c1 = item[3];
        g[r0][c0]++;
        g[r0][c1]--;
        g[r1][c0]--;
        g[r1][c1]++;
    }
    for (int r = 0; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            g[r][c] += g[r][c - 1];
        }
    }
    int best = 0;
    for (int r = 0; r <= n; r++) {
        for (int c = 0; c <= n; c++) {
            if (r > 0) {
                g[r][c] += g[r - 1][c];
            }
            best = std::max(best, g[r][c]);
        }
    }
    return best;
}
```

```rust
fn imos2d(n: i32, boxes: &[Vec<i32>]) -> i32 {
    let mut g = vec![vec![0; (n + 1) as usize]; (n + 1) as usize];
    for item in boxes {
        let (r0, c0, r1, c1) = (item[0], item[1], item[2], item[3]);
        g[r0 as usize][c0 as usize] += 1;
        g[r0 as usize][c1 as usize] -= 1;
        g[r1 as usize][c0 as usize] -= 1;
        g[r1 as usize][c1 as usize] += 1;
    }
    for r in 0..=n {
        for c in 1..=n {
            g[r as usize][c as usize] += g[r as usize][(c - 1) as usize];
        }
    }
    let mut best: i32 = 0;
    for r in 0..=n {
        for c in 0..=n {
            if r > 0 {
                g[r as usize][c as usize] += g[(r - 1) as usize][c as usize];
            }
            best = best.max(g[r as usize][c as usize]);
        }
    }
    best
}
```

```csharp
static int Imos2d(int n, List<List<int>> boxes)
{
    List<List<int>> g = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    foreach (var item in boxes)
    {
        int r0 = item[0], c0 = item[1], r1 = item[2], c1 = item[3];
        g[r0][c0]++;
        g[r0][c1]--;
        g[r1][c0]--;
        g[r1][c1]++;
    }
    for (int r = 0; r <= n; r++)
    {
        for (int c = 1; c <= n; c++)
        {
            g[r][c] += g[r][c - 1];
        }
    }
    int best = 0;
    for (int r = 0; r <= n; r++)
    {
        for (int c = 0; c <= n; c++)
        {
            if (r > 0)
            {
                g[r][c] += g[r - 1][c];
            }
            best = Math.Max(best, g[r][c]);
        }
    }
    return best;
}
```
