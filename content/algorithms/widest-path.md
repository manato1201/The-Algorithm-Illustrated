---
name: 最大ボトルネック経路
category: グラフ
subcategory: 最短路
complexity: O(E log V)
summary: 道の中でいちばん細い所が、最も太くなる道を求める。
---

## 概要

最短路は重みの合計を小さくするが、「橋の重さ制限」「回線の速さ」では、道の中の最も弱い所が全体を決める。ダイクストラ法の「足し算」を「小さい方を取る」に、「最小」を「最大」に変えるだけで解ける。

## 仕組み

1. 始点の太さを無限大、ほかを 0 にする
2. まだ確定していない中で、最も太い点を選んで確定する
3. つながる先を「自分の太さと辺の太さの小さい方」で更新する

## 特性・トレードオフ

- **なぜ正しいか**: 道を延ばしても、太くなることはない
- **別の解き方**: 最大全域木の上の道が、そのまま答えになる
- **使いどころ**: 回線の割り当て、最大流の増やし方(最も太い道を選ぶ)

## 実装例

`widestPath(6,[[0,1,5],[0,2,3],[1,2,4],[1,3,2],[2,4,6],[3,4,7],[3,5,4],[4,5,3]])` の結果は `[1000000000,5,4,4,4,4]`(図と同じ入力)。

```python
def widest_path(n: int, edges: list[list[int]]) -> list[int]:
    width = [0] * n
    done = [0] * n
    width[0] = 10**9
    for step in range(n):
        v = -1
        for i in range(n):
            if done[i] == 0 and (v < 0 or width[i] > width[v]):
                v = i
        done[v] = 1
        for a, b, w in edges:
            if a != v and b != v:
                continue
            to = b if a == v else a
            wide = min(width[v], w)
            if wide > width[to]:
                width[to] = wide
    return width
```

```typescript
function widestPath(n: number, edges: number[][]): number[] {
  const width = Array<number>(n).fill(0);
  const done = Array<number>(n).fill(0);
  width[0] = 1e9;
  for (let step = 0; step < n; step++) {
    let v = -1;
    for (let i = 0; i < n; i++) {
      if (done[i] === 0 && (v < 0 || width[i] > width[v])) {
        v = i;
      }
    }
    done[v] = 1;
    for (const [a, b, w] of edges) {
      if (a !== v && b !== v) {
        continue;
      }
      const to = a === v ? b : a;
      const wide = Math.min(width[v], w);
      if (wide > width[to]) {
        width[to] = wide;
      }
    }
  }
  return width;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> widestPath(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> width(n, 0);
    std::vector<int> done(n, 0);
    width[0] = 1000000000;
    for (int step = 0; step < n; step++) {
        int v = -1;
        for (int i = 0; i < n; i++) {
            if (done[i] == 0 && (v < 0 || width[i] > width[v])) {
                v = i;
            }
        }
        done[v] = 1;
        for (const auto& item : edges) {
            int a = item[0], b = item[1], w = item[2];
            if (a != v && b != v) {
                continue;
            }
            int to = a == v ? b : a;
            int wide = std::min(width[v], w);
            if (wide > width[to]) {
                width[to] = wide;
            }
        }
    }
    return width;
}
```

```rust
fn widest_path(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut width = vec![0; n as usize];
    let mut done = vec![0; n as usize];
    width[0] = 1_000_000_000;
    for step in 0..n {
        let mut v: i32 = -1;
        for i in 0..n {
            if done[i as usize] == 0 && (v < 0 || width[i as usize] > width[v as usize]) {
                v = i;
            }
        }
        done[v as usize] = 1;
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if a != v && b != v {
                continue;
            }
            let to = if a == v { b } else { a };
            let wide = width[v as usize].min(w);
            if wide > width[to as usize] {
                width[to as usize] = wide;
            }
        }
    }
    width
}
```

```csharp
static List<int> WidestPath(int n, List<List<int>> edges)
{
    List<int> width = Enumerable.Repeat(0, n).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    width[0] = 1_000_000_000;
    for (int step = 0; step < n; step++)
    {
        int v = -1;
        for (int i = 0; i < n; i++)
        {
            if (done[i] == 0 && (v < 0 || width[i] > width[v]))
            {
                v = i;
            }
        }
        done[v] = 1;
        foreach (var item in edges)
        {
            int a = item[0], b = item[1], w = item[2];
            if (a != v && b != v)
            {
                continue;
            }
            int to = a == v ? b : a;
            int wide = Math.Min(width[v], w);
            if (wide > width[to])
            {
                width[to] = wide;
            }
        }
    }
    return width;
}
```
