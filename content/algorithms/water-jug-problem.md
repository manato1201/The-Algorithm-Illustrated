---
name: 水差し問題(状態空間の探索)
category: 探索
subcategory: グラフ・経路探索
complexity: O(A × B)
summary: 「水の量の組」を点、1 回の操作を辺と見て、幅優先探索で最短の手順を求める。
---

## 概要

5 L と 3 L の容器で、ちょうど 4 L を量る昔からの問題。地図もグラフもないように見えるが、「いまの状態」を点、「できる操作」を辺と思えば、最短路の問題になる。パズルや作業手順の探索は、ほとんどこの形で解ける。

## 仕組み

1. 状態を(大の量, 小の量)とし、(0, 0) から始める
2. 満たす・空にする・移す、の 6 通りの操作で次の状態を作る
3. 初めての状態だけをキューに入れ、どこから来たかを覚える
4. 目標の量になったら、来た道を逆にたどる

## 特性・トレードオフ

- **計算量**: 状態は (A+1)(B+1) 個まで
- **解ける条件**: 目標の量が、2 つの容量の最大公約数の倍数であること
- **考え方**: グラフを先に作らず、必要な所だけをその場で作る

## 実装例

`waterJug(5,3,4)` の結果は `[[0,0],[5,0],[2,3],[2,0],[0,2],[5,2],[4,3]]`(図と同じ入力)。

```python
def water_jug(big: int, small: int, goal: int) -> list[list[int]]:
    wide = small + 1
    from_ = [-1] * ((big + 1) * wide)
    queue = [0]
    from_[0] = 0
    end = -1
    while len(queue) > 0 and end < 0:
        s = queue.pop(0)
        a = s // wide
        b = s % wide
        ab = min(a, small - b)
        ba = min(b, big - a)
        moves = [[big, b], [a, small], [0, b], [a, 0], [a - ab, b + ab], [a + ba, b - ba]]
        for x, y in moves:
            t = x * wide + y
            if from_[t] < 0:
                from_[t] = s
                queue.append(t)
        if a == goal or b == goal:
            end = s
    path: list[list[int]] = []
    at = end
    while at != 0:
        path.append([at // wide, at % wide])
        at = from_[at]
    path.append([0, 0])
    path.reverse()
    return path
```

```typescript
function waterJug(big: number, small: number, goal: number): number[][] {
  const wide = small + 1;
  const from = Array<number>((big + 1) * wide).fill(-1);
  const queue: number[] = [0];
  from[0] = 0;
  let end = -1;
  while (queue.length > 0 && end < 0) {
    const s = queue.shift()!;
    const a = Math.floor(s / wide);
    const b = s % wide;
    const ab = Math.min(a, small - b);
    const ba = Math.min(b, big - a);
    const moves = [[big, b], [a, small], [0, b], [a, 0], [a - ab, b + ab], [a + ba, b - ba]];
    for (const [x, y] of moves) {
      const t = x * wide + y;
      if (from[t] < 0) {
        from[t] = s;
        queue.push(t);
      }
    }
    if (a === goal || b === goal) {
      end = s;
    }
  }
  const path: number[][] = [];
  let at = end;
  while (at !== 0) {
    path.push([Math.floor(at / wide), at % wide]);
    at = from[at];
  }
  path.push([0, 0]);
  path.reverse();
  return path;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> waterJug(int big, int small_, int goal) {
    int wide = small_ + 1;
    std::vector<int> from((big + 1) * wide, -1);
    std::vector<int> queue = {0};
    from[0] = 0;
    int end = -1;
    while ((int)queue.size() > 0 && end < 0) {
        int s = queue.front();
        queue.erase(queue.begin());
        int a = s / wide;
        int b = s % wide;
        int ab = std::min(a, small_ - b);
        int ba = std::min(b, big - a);
        std::vector<std::vector<int>> moves = {std::vector<int>{big, b}, std::vector<int>{a, small_}, std::vector<int>{0, b}, std::vector<int>{a, 0}, std::vector<int>{a - ab, b + ab}, std::vector<int>{a + ba, b - ba}};
        for (const auto& item : moves) {
            int x = item[0], y = item[1];
            int t = x * wide + y;
            if (from[t] < 0) {
                from[t] = s;
                queue.push_back(t);
            }
        }
        if (a == goal || b == goal) {
            end = s;
        }
    }
    std::vector<std::vector<int>> path;
    int at = end;
    while (at != 0) {
        path.push_back(std::vector<int>{at / wide, at % wide});
        at = from[at];
    }
    path.push_back(std::vector<int>{0, 0});
    std::reverse(path.begin(), path.end());
    return path;
}
```

```rust
fn water_jug(big: i32, small: i32, goal: i32) -> Vec<Vec<i32>> {
    let wide = small + 1;
    let mut from = vec![-1; ((big + 1) * wide) as usize];
    let mut queue = vec![0];
    from[0] = 0;
    let mut end: i32 = -1;
    while queue.len() as i32 > 0 && end < 0 {
        let s = queue.remove(0);
        let a = s / wide;
        let b = s % wide;
        let ab = a.min(small - b);
        let ba = b.min(big - a);
        let moves = vec![vec![big, b], vec![a, small], vec![0, b], vec![a, 0], vec![a - ab, b + ab], vec![a + ba, b - ba]];
        for item in &moves {
            let (x, y) = (item[0], item[1]);
            let t = x * wide + y;
            if from[t as usize] < 0 {
                from[t as usize] = s;
                queue.push(t);
            }
        }
        if a == goal || b == goal {
            end = s;
        }
    }
    let mut path: Vec<Vec<i32>> = vec![];
    let mut at = end;
    while at != 0 {
        path.push(vec![at / wide, at % wide]);
        at = from[at as usize];
    }
    path.push(vec![0, 0]);
    path.reverse();
    path
}
```

```csharp
static List<List<int>> WaterJug(int big, int small, int goal)
{
    int wide = small + 1;
    List<int> from = Enumerable.Repeat(-1, (big + 1) * wide).ToList();
    var queue = new List<int> { 0 };
    from[0] = 0;
    int end = -1;
    while (queue.Count > 0 && end < 0)
    {
        int s = queue[0];
        queue.RemoveAt(0);
        int a = s / wide;
        int b = s % wide;
        int ab = Math.Min(a, small - b);
        int ba = Math.Min(b, big - a);
        var moves = new List<List<int>> { new List<int> { big, b }, new List<int> { a, small }, new List<int> { 0, b }, new List<int> { a, 0 }, new List<int> { a - ab, b + ab }, new List<int> { a + ba, b - ba } };
        foreach (var item in moves)
        {
            int x = item[0], y = item[1];
            int t = x * wide + y;
            if (from[t] < 0)
            {
                from[t] = s;
                queue.Add(t);
            }
        }
        if (a == goal || b == goal)
        {
            end = s;
        }
    }
    var path = new List<List<int>>();
    int at = end;
    while (at != 0)
    {
        path.Add(new List<int> { at / wide, at % wide });
        at = from[at];
    }
    path.Add(new List<int> { 0, 0 });
    path.Reverse();
    return path;
}
```
