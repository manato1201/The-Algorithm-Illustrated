---
name: 弦グラフの判定(最大濃度探索)
category: グラフ
subcategory: 連結性・順序
complexity: O(V + E)
summary: 番号のついた隣が最も多い点から順に番号を付け、弦グラフかどうかを調べる。
---

## 概要

4 つ以上の点の輪に必ず近道(弦)があるグラフを、弦グラフという。色分けや最大クリークが直線の時間で解ける、扱いやすい仲間。番号の付け方を工夫するだけで判定できる。

## 仕組み

1. まだ番号のない点のうち、番号のついた隣が最も多いものを選ぶ
2. その点に次の番号を付ける
3. 選んだとき、番号のついた隣どうしがすべてつながっていれば弦グラフ

## 特性・トレードオフ

- **なぜ役に立つか**: 逆の順に色を塗ると、最少の色で塗れる
- **応用**: 疎な行列の計算の順番決め、ベイズネットワークの計算
- **仲間**: 区間の重なりのグラフは、いつも弦グラフになる

## 実装例

`isChordal(7,[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[2,4],[4,5],[3,5],[5,6]])` の結果は `true`(図と同じ入力)。

```python
def is_chordal(n: int, edges: list[list[int]]) -> bool:
    near = [[False] * n for _ in range(n)]
    done = [0] * n
    weight = [0] * n
    for a, b in edges:
        near[a][b] = True
        near[b][a] = True
    ok = True
    for step in range(n):
        v = -1
        for i in range(n):
            if done[i] == 0 and (v < 0 or weight[i] > weight[v]):
                v = i
        before: list[int] = []
        for i in range(n):
            if near[v][i] and done[i] == 1:
                before.append(i)
            if near[v][i] and done[i] == 0:
                weight[i] += 1
        # 番号のついた隣どうしが、互いにつながっているか
        for a in before:
            for b in before:
                if a != b and not near[a][b]:
                    ok = False
        done[v] = 1
    return ok
```

```typescript
function isChordal(n: number, edges: number[][]): boolean {
  const near = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const done = Array<number>(n).fill(0);
  const weight = Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    near[a][b] = true;
    near[b][a] = true;
  }
  let ok = true;
  for (let step = 0; step < n; step++) {
    let v = -1;
    for (let i = 0; i < n; i++) {
      if (done[i] === 0 && (v < 0 || weight[i] > weight[v])) {
        v = i;
      }
    }
    const before: number[] = [];
    for (let i = 0; i < n; i++) {
      if (near[v][i] && done[i] === 1) {
        before.push(i);
      }
      if (near[v][i] && done[i] === 0) {
        weight[i]++;
      }
    }
    // 番号のついた隣どうしが、互いにつながっているか
    for (const a of before) {
      for (const b of before) {
        if (a !== b && !near[a][b]) {
          ok = false;
        }
      }
    }
    done[v] = 1;
  }
  return ok;
}
```

```cpp
#include <vector>

bool isChordal(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<bool>> near_(n, std::vector<bool>(n, false));
    std::vector<int> done(n, 0);
    std::vector<int> weight(n, 0);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        near_[a][b] = true;
        near_[b][a] = true;
    }
    bool ok = true;
    for (int step = 0; step < n; step++) {
        int v = -1;
        for (int i = 0; i < n; i++) {
            if (done[i] == 0 && (v < 0 || weight[i] > weight[v])) {
                v = i;
            }
        }
        std::vector<int> before;
        for (int i = 0; i < n; i++) {
            if (near_[v][i] && done[i] == 1) {
                before.push_back(i);
            }
            if (near_[v][i] && done[i] == 0) {
                weight[i]++;
            }
        }
        // 番号のついた隣どうしが、互いにつながっているか
        for (int a : before) {
            for (int b : before) {
                if (a != b && !near_[a][b]) {
                    ok = false;
                }
            }
        }
        done[v] = 1;
    }
    return ok;
}
```

```rust
fn is_chordal(n: i32, edges: &[Vec<i32>]) -> bool {
    let mut near = vec![vec![false; n as usize]; n as usize];
    let mut done = vec![0; n as usize];
    let mut weight = vec![0; n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        near[a as usize][b as usize] = true;
        near[b as usize][a as usize] = true;
    }
    let mut ok = true;
    for step in 0..n {
        let mut v: i32 = -1;
        for i in 0..n {
            if done[i as usize] == 0 && (v < 0 || weight[i as usize] > weight[v as usize]) {
                v = i;
            }
        }
        let mut before: Vec<i32> = vec![];
        for i in 0..n {
            if near[v as usize][i as usize] && done[i as usize] == 1 {
                before.push(i);
            }
            if near[v as usize][i as usize] && done[i as usize] == 0 {
                weight[i as usize] += 1;
            }
        }
        // 番号のついた隣どうしが、互いにつながっているか
        for &a in &before {
            for &b in &before {
                if a != b && !near[a as usize][b as usize] {
                    ok = false;
                }
            }
        }
        done[v as usize] = 1;
    }
    ok
}
```

```csharp
static bool IsChordal(int n, List<List<int>> edges)
{
    List<List<bool>> near = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(false, n).ToList()).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    List<int> weight = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        near[a][b] = true;
        near[b][a] = true;
    }
    bool ok = true;
    for (int step = 0; step < n; step++)
    {
        int v = -1;
        for (int i = 0; i < n; i++)
        {
            if (done[i] == 0 && (v < 0 || weight[i] > weight[v]))
            {
                v = i;
            }
        }
        var before = new List<int>();
        for (int i = 0; i < n; i++)
        {
            if (near[v][i] && done[i] == 1)
            {
                before.Add(i);
            }
            if (near[v][i] && done[i] == 0)
            {
                weight[i]++;
            }
        }
        // 番号のついた隣どうしが、互いにつながっているか
        foreach (int a in before)
        {
            foreach (int b in before)
            {
                if (a != b && !near[a][b])
                {
                    ok = false;
                }
            }
        }
        done[v] = 1;
    }
    return ok;
}
```
