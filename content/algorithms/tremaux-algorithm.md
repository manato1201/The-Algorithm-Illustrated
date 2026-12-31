---
name: トレモー法
category: 探索
subcategory: グラフ・経路探索
complexity: O(通路の数)
summary: 通った通路に印を付けながら歩き、2 回印の付いた通路には入らない迷路の解き方。
---

## 概要

19 世紀の迷路の解き方で、深さ優先探索のもとになった。右手法と違って、壁が離れ小島でもよい。どの通路も多くて 2 回しか通らないので、必ず終わる。地図がなくても、地面に印さえ付けられれば使える。

## 仕組み

1. 分かれ道では、まだ印のない通路を選ぶ
2. 知っている分かれ道に戻ってしまったら、来た道を引き返す
3. 印のない通路がなければ、印が 1 つの通路を戻る
4. 出口に着いたとき、印が 1 つの通路だけをたどると道になる

## 特性・トレードオフ

- **計算量**: どの通路も 2 回まで
- **右手法との差**: 輪や離れ小島があっても必ず解ける
- **関係**: 印の付け方は、深さ優先探索の「行き」と「帰り」と同じ

## 実装例

`tremaux(8,[[0,1],[1,2],[2,3],[3,1],[2,4],[3,5],[5,6],[5,7]],0,7)` の結果は `[0,1,2,3,5,7]`(図と同じ入力)。

```python
def tremaux(n: int, edges: list[list[int]], start: int, goal: int) -> list[int]:
    mark = [0] * len(edges)
    seen = [0] * n
    at = start
    came = -1
    seen[start] = 1
    while at != goal:
        fresh = -1
        back = -1
        for i in range(len(edges)):
            if edges[i][0] != at and edges[i][1] != at:
                continue
            if mark[i] == 0 and fresh < 0:
                fresh = i
            if mark[i] == 1 and i != came:
                back = i
        # 新しい場所なら印のない通路へ。知っている場所に新しい通路から来たら、引き返す
        go = fresh if fresh >= 0 else back if back >= 0 else came
        if seen[at] > 1 and came >= 0 and mark[came] == 1:
            go = came
        mark[go] += 1
        at = edges[go][1] if edges[go][0] == at else edges[go][0]
        seen[at] += 1
        came = go
    path = [start]
    at = start
    came = -1
    while at != goal:
        for i in range(len(edges)):
            if mark[i] == 1 and i != came and (edges[i][0] == at or edges[i][1] == at):
                at = edges[i][1] if edges[i][0] == at else edges[i][0]
                came = i
                path.append(at)
                break
    return path
```

```typescript
function tremaux(n: number, edges: number[][], start: number, goal: number): number[] {
  const mark = Array<number>(edges.length).fill(0);
  const seen = Array<number>(n).fill(0);
  let at = start;
  let came = -1;
  seen[start] = 1;
  while (at !== goal) {
    let fresh = -1;
    let back = -1;
    for (let i = 0; i < edges.length; i++) {
      if (edges[i][0] !== at && edges[i][1] !== at) {
        continue;
      }
      if (mark[i] === 0 && fresh < 0) {
        fresh = i;
      }
      if (mark[i] === 1 && i !== came) {
        back = i;
      }
    }
    // 新しい場所なら印のない通路へ。知っている場所に新しい通路から来たら、引き返す
    let go = fresh >= 0 ? fresh : back >= 0 ? back : came;
    if (seen[at] > 1 && came >= 0 && mark[came] === 1) {
      go = came;
    }
    mark[go]++;
    at = edges[go][0] === at ? edges[go][1] : edges[go][0];
    seen[at]++;
    came = go;
  }
  const path: number[] = [start];
  at = start;
  came = -1;
  while (at !== goal) {
    for (let i = 0; i < edges.length; i++) {
      if (mark[i] === 1 && i !== came && (edges[i][0] === at || edges[i][1] === at)) {
        at = edges[i][0] === at ? edges[i][1] : edges[i][0];
        came = i;
        path.push(at);
        break;
      }
    }
  }
  return path;
}
```

```cpp
#include <vector>

std::vector<int> tremaux(int n, const std::vector<std::vector<int>>& edges, int start, int goal) {
    std::vector<int> mark((int)edges.size(), 0);
    std::vector<int> seen(n, 0);
    int at = start;
    int came = -1;
    seen[start] = 1;
    while (at != goal) {
        int fresh = -1;
        int back = -1;
        for (int i = 0; i < (int)edges.size(); i++) {
            if (edges[i][0] != at && edges[i][1] != at) {
                continue;
            }
            if (mark[i] == 0 && fresh < 0) {
                fresh = i;
            }
            if (mark[i] == 1 && i != came) {
                back = i;
            }
        }
        // 新しい場所なら印のない通路へ。知っている場所に新しい通路から来たら、引き返す
        int go = fresh >= 0 ? fresh : back >= 0 ? back : came;
        if (seen[at] > 1 && came >= 0 && mark[came] == 1) {
            go = came;
        }
        mark[go]++;
        at = edges[go][0] == at ? edges[go][1] : edges[go][0];
        seen[at]++;
        came = go;
    }
    std::vector<int> path = {start};
    at = start;
    came = -1;
    while (at != goal) {
        for (int i = 0; i < (int)edges.size(); i++) {
            if (mark[i] == 1 && i != came && (edges[i][0] == at || edges[i][1] == at)) {
                at = edges[i][0] == at ? edges[i][1] : edges[i][0];
                came = i;
                path.push_back(at);
                break;
            }
        }
    }
    return path;
}
```

```rust
fn tremaux(n: i32, edges: &[Vec<i32>], start: i32, goal: i32) -> Vec<i32> {
    let mut mark = vec![0; (edges.len() as i32) as usize];
    let mut seen = vec![0; n as usize];
    let mut at = start;
    let mut came: i32 = -1;
    seen[start as usize] = 1;
    while at != goal {
        let mut fresh: i32 = -1;
        let mut back: i32 = -1;
        for i in 0..edges.len() as i32 {
            if edges[i as usize][0] != at && edges[i as usize][1] != at {
                continue;
            }
            if mark[i as usize] == 0 && fresh < 0 {
                fresh = i;
            }
            if mark[i as usize] == 1 && i != came {
                back = i;
            }
        }
        // 新しい場所なら印のない通路へ。知っている場所に新しい通路から来たら、引き返す
        let mut go = if fresh >= 0 { fresh } else { if back >= 0 { back } else { came } };
        if seen[at as usize] > 1 && came >= 0 && mark[came as usize] == 1 {
            go = came;
        }
        mark[go as usize] += 1;
        at = if edges[go as usize][0] == at { edges[go as usize][1] } else { edges[go as usize][0] };
        seen[at as usize] += 1;
        came = go;
    }
    let mut path = vec![start];
    at = start;
    came = -1;
    while at != goal {
        for i in 0..edges.len() as i32 {
            if mark[i as usize] == 1 && i != came && (edges[i as usize][0] == at || edges[i as usize][1] == at) {
                at = if edges[i as usize][0] == at { edges[i as usize][1] } else { edges[i as usize][0] };
                came = i;
                path.push(at);
                break;
            }
        }
    }
    path
}
```

```csharp
static List<int> Tremaux(int n, List<List<int>> edges, int start, int goal)
{
    List<int> mark = Enumerable.Repeat(0, edges.Count).ToList();
    List<int> seen = Enumerable.Repeat(0, n).ToList();
    int at = start;
    int came = -1;
    seen[start] = 1;
    while (at != goal)
    {
        int fresh = -1;
        int back = -1;
        for (int i = 0; i < edges.Count; i++)
        {
            if (edges[i][0] != at && edges[i][1] != at)
            {
                continue;
            }
            if (mark[i] == 0 && fresh < 0)
            {
                fresh = i;
            }
            if (mark[i] == 1 && i != came)
            {
                back = i;
            }
        }
        // 新しい場所なら印のない通路へ。知っている場所に新しい通路から来たら、引き返す
        int go = fresh >= 0 ? fresh : back >= 0 ? back : came;
        if (seen[at] > 1 && came >= 0 && mark[came] == 1)
        {
            go = came;
        }
        mark[go]++;
        at = edges[go][0] == at ? edges[go][1] : edges[go][0];
        seen[at]++;
        came = go;
    }
    var path = new List<int> { start };
    at = start;
    came = -1;
    while (at != goal)
    {
        for (int i = 0; i < edges.Count; i++)
        {
            if (mark[i] == 1 && i != came && (edges[i][0] == at || edges[i][1] == at))
            {
                at = edges[i][0] == at ? edges[i][1] : edges[i][0];
                came = i;
                path.Add(at);
                break;
            }
        }
    }
    return path;
}
```
