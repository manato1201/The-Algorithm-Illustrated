---
name: ブロックマッチング
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(探す範囲 × ブロックの大きさ)
summary: 前の画像の小さな四角が、次の画像のどこへ動いたかを探す。動画の圧縮の中心。
---

## 概要

動画では、となり合う 2 枚はほとんど同じで、少し動いただけの所が多い。「この四角は、前の画像の右に 2 つ動いたもの」と書ければ、絵を送らなくて済む。1980 年代からの動画の圧縮は、すべてこの動き探しを使っている。

## 仕組み

1. いまの画像を、小さな四角に分ける
2. 前の画像で、少しずつずらした場所と見比べる
3. 差の合計(SAD)が最も小さいずれを、動きとして記録する

## 特性・トレードオフ

- **計算量**: ずらす範囲の広さに比例。圧縮でいちばん重い処理
- **速くする**: 粗く探してから、近くを細かく探す

## 実装例

`blockMatch([[1,1,1,1,1,1],[1,1,1,7,8,1],[1,1,1,9,6,1],[1,1,1,1,1,1],[1,1,1,1,1,1],[1,1,1,1,1,1]],[[7,8],[9,5]],[2,2])` の結果は `[-1,1]`(図と同じ入力)。

```python
def block_match(before: list[list[int]], block: list[list[int]], at: list[int]) -> list[int]:
    n = len(before)
    best = [0, 0]
    low = 10**9
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            y = at[0] + dy
            x = at[1] + dx
            if y < 0 or x < 0 or y + 2 > n or x + 2 > n:
                continue
            sad = 0
            for k in range(4):
                j = k // 2
                i = k % 2
                sad += abs(before[y + j][x + i] - block[j][i])
            if sad < low:
                low = sad
                best = [dy, dx]
    return best
```

```typescript
function blockMatch(before: number[][], block: number[][], at: number[]): number[] {
  const n = before.length;
  let best: number[] = [0, 0];
  let low = 1e9;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const y = at[0] + dy;
      const x = at[1] + dx;
      if (y < 0 || x < 0 || y + 2 > n || x + 2 > n) {
        continue;
      }
      let sad = 0;
      for (let k = 0; k < 4; k++) {
        const j = Math.floor(k / 2);
        const i = k % 2;
        sad += Math.abs(before[y + j][x + i] - block[j][i]);
      }
      if (sad < low) {
        low = sad;
        best = [dy, dx];
      }
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> blockMatch(const std::vector<std::vector<int>>& before, const std::vector<std::vector<int>>& block, const std::vector<int>& at) {
    int n = (int)before.size();
    std::vector<int> best = {0, 0};
    int low = 1000000000;
    for (int dy = -2; dy <= 2; dy++) {
        for (int dx = -2; dx <= 2; dx++) {
            int y = at[0] + dy;
            int x = at[1] + dx;
            if (y < 0 || x < 0 || y + 2 > n || x + 2 > n) {
                continue;
            }
            int sad = 0;
            for (int k = 0; k < 4; k++) {
                int j = k / 2;
                int i = k % 2;
                sad += std::abs(before[y + j][x + i] - block[j][i]);
            }
            if (sad < low) {
                low = sad;
                best = std::vector<int>{dy, dx};
            }
        }
    }
    return best;
}
```

```rust
fn block_match(before: &[Vec<i32>], block: &[Vec<i32>], at: &[i32]) -> Vec<i32> {
    let n = before.len() as i32;
    let mut best = vec![0, 0];
    let mut low = 1_000_000_000;
    for dy in -2..=2 {
        for dx in -2..=2 {
            let y = at[0] + dy;
            let x = at[1] + dx;
            if y < 0 || x < 0 || y + 2 > n || x + 2 > n {
                continue;
            }
            let mut sad: i32 = 0;
            for k in 0..4 {
                let j = k / 2;
                let i = k % 2;
                sad += (before[(y + j) as usize][(x + i) as usize] - block[j as usize][i as usize]).abs();
            }
            if sad < low {
                low = sad;
                best = vec![dy, dx];
            }
        }
    }
    best
}
```

```csharp
static List<int> BlockMatch(List<List<int>> before, List<List<int>> block, List<int> at)
{
    int n = before.Count;
    var best = new List<int> { 0, 0 };
    int low = 1_000_000_000;
    for (int dy = -2; dy <= 2; dy++)
    {
        for (int dx = -2; dx <= 2; dx++)
        {
            int y = at[0] + dy;
            int x = at[1] + dx;
            if (y < 0 || x < 0 || y + 2 > n || x + 2 > n)
            {
                continue;
            }
            int sad = 0;
            for (int k = 0; k < 4; k++)
            {
                int j = k / 2;
                int i = k % 2;
                sad += Math.Abs(before[y + j][x + i] - block[j][i]);
            }
            if (sad < low)
            {
                low = sad;
                best = new List<int> { dy, dx };
            }
        }
    }
    return best;
}
```
