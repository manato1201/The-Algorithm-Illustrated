---
name: 足あとをたどる追従
category: キャラクターAI・空間AI
subcategory: 群衆・マルチエージェント
complexity: "1 歩が O(人数)"
summary: 先頭の人の通った場所を列に残し、後ろの人は「何歩か前の足あと」へ進んで、一列でついていく。
---

## 概要

仲間が主人公へまっすぐ向かうと、角の壁に引っかかる。主人公が通れた所なら、仲間も必ず通れる。足あとを残して同じ道を歩かせれば、道を探す計算は 1 つもいらない。1980 年代の家庭用ロールプレイングゲームから、いまも使われる形。

## 仕組み

1. 先頭が動くたびに、いた場所を列の先頭に入れる
2. k 番目の仲間は、列の「k × 間隔」番目の場所に立つ
3. 古い足あとは捨てる

## 特性・トレードオフ

- **計算量**: 場所を引くだけなので、1 人あたり O(1)
- **注意**: 先頭が止まったら、列も止まる

## 実装例

`follow(["......",".####.",".#..#.","......"],[[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[1,5],[2,5],[3,5],[3,4],[3,3],[3,2]],3,2)` の結果は `[[3,4],[2,5],[0,5]]`(図と同じ入力)。

```python
def follow(rows: list[str], path: list[list[int]], n: int, gap: int) -> list[list[int]]:
    trail: list[list[int]] = []
    out: list[list[int]] = []
    for p in path:
        next_ = [p]
        for t in trail:
            if len(next_) <= n * gap:
                next_.append(t)
        trail = next_
        out = []
        for k in range(1, n + 1):
            out.append(trail[min(k * gap, len(trail) - 1)])
    return out
```

```typescript
function follow(rows: string[], path: number[][], n: number, gap: number): number[][] {
  let trail: number[][] = [];
  let out: number[][] = [];
  for (const p of path) {
    const next = [p];
    for (const t of trail) {
      if (next.length <= n * gap) {
        next.push(t);
      }
    }
    trail = next;
    out = [];
    for (let k = 1; k <= n; k++) {
      out.push(trail[Math.min(k * gap, trail.length - 1)]);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<std::vector<int>> follow(const std::vector<std::string>& rows, const std::vector<std::vector<int>>& path, int n, int gap) {
    std::vector<std::vector<int>> trail;
    std::vector<std::vector<int>> out;
    for (const std::vector<int>& p : path) {
        std::vector<std::vector<int>> next = {p};
        for (const std::vector<int>& t : trail) {
            if ((int)next.size() <= n * gap) {
                next.push_back(t);
            }
        }
        trail = next;
        out = std::vector<std::vector<int>>{};
        for (int k = 1; k <= n; k++) {
            out.push_back(trail[std::min(k * gap, (int)trail.size() - 1)]);
        }
    }
    return out;
}
```

```rust
fn follow(rows: &[String], path: &[Vec<i32>], n: i32, gap: i32) -> Vec<Vec<i32>> {
    let mut trail: Vec<Vec<i32>> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for p in path {
        let mut next = vec![p.clone()];
        for t in &trail {
            if next.len() as i32 <= n * gap {
                next.push(t.clone());
            }
        }
        trail = next.clone();
        out = vec![];
        for k in 1..=n {
            out.push(trail[(k * gap).min(trail.len() as i32 - 1) as usize].clone());
        }
    }
    out
}
```

```csharp
static List<List<int>> Follow(List<string> rows, List<List<int>> path, int n, int gap)
{
    var trail = new List<List<int>>();
    var @out = new List<List<int>>();
    foreach (List<int> p in path)
    {
        var next = new List<List<int>> { p };
        foreach (List<int> t in trail)
        {
            if (next.Count <= n * gap)
            {
                next.Add(t);
            }
        }
        trail = next;
        @out = new List<List<int>>();
        for (int k = 1; k <= n; k++)
        {
            @out.Add(trail[Math.Min(k * gap, trail.Count - 1)]);
        }
    }
    return @out;
}
```
