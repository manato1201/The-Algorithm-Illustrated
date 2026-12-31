---
name: モラベックのコーナー検出
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数 × 窓の大きさ)
summary: 小さな窓を上下左右にずらし、どの向きにずらしても見え方が変わる所を角とみなす。
---

## 概要

1980 年、モラベックはカメラで動く車のロボットを作っていて、「前の画像と同じ場所」を見つけられる目印が必要になった。平らな所や辺の途中では、ずらしても見え方が変わらない。どの向きでも変わる所だけが、確かな目印になる。

## 仕組み

1. 点のまわりの小さな窓を、4 つの向きに 1 画素ずらす
2. ずらす前との差の 2 乗を合計する
3. 4 つのうち最も小さい値が大きければ、角

## 特性・トレードオフ

- **発展**: 向きをなめらかに扱うようにしたのがハリスの方法
- **弱点**: 斜めの辺にも反応してしまう

## 実装例

`moravec([[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,5,5,5,5,5,5],[0,0,5,5,5,5,5,5],[0,0,5,5,5,5,5,5],[0,0,5,5,5,5,5,5],[0,0,5,5,5,5,5,5],[0,0,5,5,5,5,5,5]])` の結果は `[[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,50,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]]`(図と同じ入力)。

```python
def moravec(img: list[list[int]]) -> list[list[int]]:
    n = len(img)
    out = [[0] * n for _ in range(n)]
    dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]
    for y in range(2, n - 2):
        for x in range(2, n - 2):
            low = 10**9
            for d in dirs:
                s = 0
                for j in range(-1, 2):
                    for i in range(-1, 2):
                        t = img[y + j + d[0]][x + i + d[1]] - img[y + j][x + i]
                        s += t * t
                low = min(low, s)
            out[y][x] = low
    return out
```

```typescript
function moravec(img: number[][]): number[][] {
  const n = img.length;
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let y = 2; y < n - 2; y++) {
    for (let x = 2; x < n - 2; x++) {
      let low = 1e9;
      for (const d of dirs) {
        let s = 0;
        for (let j = -1; j <= 1; j++) {
          for (let i = -1; i <= 1; i++) {
            const t = img[y + j + d[0]][x + i + d[1]] - img[y + j][x + i];
            s += t * t;
          }
        }
        low = Math.min(low, s);
      }
      out[y][x] = low;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> moravec(const std::vector<std::vector<int>>& img) {
    int n = (int)img.size();
    std::vector<std::vector<int>> out(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> dirs = {std::vector<int>{0, 1}, std::vector<int>{1, 0}, std::vector<int>{1, 1}, std::vector<int>{1, -1}};
    for (int y = 2; y < n - 2; y++) {
        for (int x = 2; x < n - 2; x++) {
            int low = 1000000000;
            for (const std::vector<int>& d : dirs) {
                int s = 0;
                for (int j = -1; j <= 1; j++) {
                    for (int i = -1; i <= 1; i++) {
                        int t = img[y + j + d[0]][x + i + d[1]] - img[y + j][x + i];
                        s += t * t;
                    }
                }
                low = std::min(low, s);
            }
            out[y][x] = low;
        }
    }
    return out;
}
```

```rust
fn moravec(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let n = img.len() as i32;
    let mut out = vec![vec![0; n as usize]; n as usize];
    let dirs = vec![vec![0, 1], vec![1, 0], vec![1, 1], vec![1, -1]];
    for y in 2..n - 2 {
        for x in 2..n - 2 {
            let mut low = 1_000_000_000;
            for d in &dirs {
                let mut s: i32 = 0;
                for j in -1..=1 {
                    for i in -1..=1 {
                        let t = img[(y + j + d[0]) as usize][(x + i + d[1]) as usize] - img[(y + j) as usize][(x + i) as usize];
                        s += t * t;
                    }
                }
                low = low.min(s);
            }
            out[y as usize][x as usize] = low;
        }
    }
    out
}
```

```csharp
static List<List<int>> Moravec(List<List<int>> img)
{
    int n = img.Count;
    List<List<int>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var dirs = new List<List<int>> { new List<int> { 0, 1 }, new List<int> { 1, 0 }, new List<int> { 1, 1 }, new List<int> { 1, -1 } };
    for (int y = 2; y < n - 2; y++)
    {
        for (int x = 2; x < n - 2; x++)
        {
            int low = 1_000_000_000;
            foreach (List<int> d in dirs)
            {
                int s = 0;
                for (int j = -1; j <= 1; j++)
                {
                    for (int i = -1; i <= 1; i++)
                    {
                        int t = img[y + j + d[0]][x + i + d[1]] - img[y + j][x + i];
                        s += t * t;
                    }
                }
                low = Math.Min(low, s);
            }
            @out[y][x] = low;
        }
    }
    return @out;
}
```
