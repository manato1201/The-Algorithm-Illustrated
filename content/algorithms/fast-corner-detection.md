---
name: FAST コーナー検出
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数)
summary: まわりの円の上の 16 画素だけを調べ、角になっている点を素早く見つける。
---

## 概要

動画の中で物を追いかけるには、目印になる角をすぐに見つけたい。ハリスの方法は正確だが、計算が重い。2006 年の FAST は、円の上で「明るい画素が 9 個以上続くか」だけを見る。角でない点は、数個見ただけで捨てられる。

## 仕組み

1. 点のまわりに、半径 3 の円を考える(16 画素)
2. 中心よりはっきり明るい(暗い)画素が、続けて何個並ぶか数える
3. 9 個以上続けば角とみなす

## 特性・トレードオフ

- **速さ**: 名前のとおり、とても速い
- **組み合わせ**: ORB 特徴量の、最初の段に使われている

## 実装例

`fastCorners([[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,9,9,9,9,9,9],[1,1,1,9,9,9,9,9,9],[1,1,1,9,9,9,9,9,9],[1,1,1,9,9,9,9,9,9],[1,1,1,9…)` の結果は `[[3,3],[3,4],[3,5],[4,3],[4,4],[5,3]]`(図と同じ入力)。

```python
def fast_corners(img: list[list[int]], gap: int) -> list[list[int]]:
    dy = [-3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3]
    dx = [0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3, -3, -3, -2, -1]
    h = len(img)
    w = len(img[0])
    out: list[list[int]] = []
    for y in range(3, h - 3):
        for x in range(3, w - 3):
            run = 0
            best = 0
            last = 0
            # 円を 2 周して、端をまたぐ並びも数える
            for k in range(32):
                v = img[y + dy[k % 16]][x + dx[k % 16]] - img[y][x]
                kind = 1 if v > gap else -1 if v < -gap else 0
                run = run + 1 if kind != 0 and kind == last else 1 if kind != 0 else 0
                last = kind
                best = max(best, run)
            best = min(best, 16)
            if best >= 9:
                out.append([y, x])
    return out
```

```typescript
function fastCorners(img: number[][], gap: number): number[][] {
  const dy = [-3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3];
  const dx = [0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3, -3, -3, -2, -1];
  const h = img.length;
  const w = img[0].length;
  const out: number[][] = [];
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 3; x++) {
      let run = 0;
      let best = 0;
      let last = 0;
      // 円を 2 周して、端をまたぐ並びも数える
      for (let k = 0; k < 32; k++) {
        const v = img[y + dy[k % 16]][x + dx[k % 16]] - img[y][x];
        const kind = v > gap ? 1 : v < -gap ? -1 : 0;
        run = kind !== 0 && kind === last ? run + 1 : kind !== 0 ? 1 : 0;
        last = kind;
        best = Math.max(best, run);
      }
      best = Math.min(best, 16);
      if (best >= 9) {
        out.push([y, x]);
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> fastCorners(const std::vector<std::vector<int>>& img, int gap) {
    std::vector<int> dy = {-3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3};
    std::vector<int> dx = {0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3, -3, -3, -2, -1};
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> out;
    for (int y = 3; y < h - 3; y++) {
        for (int x = 3; x < w - 3; x++) {
            int run = 0;
            int best = 0;
            int last = 0;
            // 円を 2 周して、端をまたぐ並びも数える
            for (int k = 0; k < 32; k++) {
                int v = img[y + dy[k % 16]][x + dx[k % 16]] - img[y][x];
                int kind = v > gap ? 1 : v < -gap ? -1 : 0;
                run = kind != 0 && kind == last ? run + 1 : kind != 0 ? 1 : 0;
                last = kind;
                best = std::max(best, run);
            }
            best = std::min(best, 16);
            if (best >= 9) {
                out.push_back(std::vector<int>{y, x});
            }
        }
    }
    return out;
}
```

```rust
fn fast_corners(img: &[Vec<i32>], gap: i32) -> Vec<Vec<i32>> {
    let dy = vec![-3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3];
    let dx = vec![0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3, -3, -3, -2, -1];
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut out: Vec<Vec<i32>> = vec![];
    for y in 3..h - 3 {
        for x in 3..w - 3 {
            let mut run: i32 = 0;
            let mut best: i32 = 0;
            let mut last: i32 = 0;
            // 円を 2 周して、端をまたぐ並びも数える
            for k in 0..32 {
                let v = img[(y + dy[(k % 16) as usize]) as usize][(x + dx[(k % 16) as usize]) as usize] - img[y as usize][x as usize];
                let kind = if v > gap { 1 } else { if v < -gap { -1 } else { 0 } };
                run = if kind != 0 && kind == last { run + 1 } else { if kind != 0 { 1 } else { 0 } };
                last = kind;
                best = best.max(run);
            }
            best = best.min(16);
            if best >= 9 {
                out.push(vec![y, x]);
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> FastCorners(List<List<int>> img, int gap)
{
    var dy = new List<int> { -3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3 };
    var dx = new List<int> { 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3, -3, -3, -2, -1 };
    int h = img.Count;
    int w = img[0].Count;
    var @out = new List<List<int>>();
    for (int y = 3; y < h - 3; y++)
    {
        for (int x = 3; x < w - 3; x++)
        {
            int run = 0;
            int best = 0;
            int last = 0;
            // 円を 2 周して、端をまたぐ並びも数える
            for (int k = 0; k < 32; k++)
            {
                int v = img[y + dy[k % 16]][x + dx[k % 16]] - img[y][x];
                int kind = v > gap ? 1 : v < -gap ? -1 : 0;
                run = kind != 0 && kind == last ? run + 1 : kind != 0 ? 1 : 0;
                last = kind;
                best = Math.Max(best, run);
            }
            best = Math.Min(best, 16);
            if (best >= 9)
            {
                @out.Add(new List<int> { y, x });
            }
        }
    }
    return @out;
}
```
