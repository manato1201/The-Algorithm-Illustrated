---
name: 隊列の席への割り当て
category: キャラクターAI・空間AI
subcategory: 群衆・マルチエージェント
complexity: O(人数²)
summary: 隊列の形を「席」の集まりとして先頭に付け、近い人から順に席へ付かせて、ぶつかり合わずに並ばせる。
---

## 概要

並んで歩く兵士を 1 人ずつ動かすと、角を曲がるたびに形が崩れる。席の位置を先頭の人から見た場所で決めておけば、先頭が向きを変えるだけで、全部の席が一緒に回る。だれがどの席に着くかを近さで決めると、道が交差しないので、すぐに形が整う。

## 仕組み

1. 席の位置を、先頭の向きに合わせて回す
2. まだの席と人の組を、近い順に決めていく
3. それぞれが自分の席へ向かう

## 特性・トレードオフ

- **計算量**: 組を並べ替えて O(n² log n)
- **よりよい割り当て**: 合計の距離を最小にするハンガリー法

## 実装例

`formation([[1,1],[2,5],[6,1],[7,6],[3,3]],[[0,0],[-1,-1],[1,-1],[-2,-2],[2,-2]],[4,7])` の結果は `[0,3,2,4,1]`(図と同じ入力)。

```python
def formation(men: list[list[int]], slot: list[list[int]], lead: list[int]) -> list[int]:
    n = len(men)
    pair: list[list[int]] = []
    out = [-1] * n
    used = [False] * n
    for i in range(n):
        for j in range(n):
            dx = slot[j][0] + lead[0] - men[i][0]
            dy = slot[j][1] + lead[1] - men[i][1]
            pair.append([dx * dx + dy * dy, i, j])
    pair.sort(key=lambda p: p[0])
    for d, i, j in pair:
        if out[i] >= 0 or used[j]:
            continue
        out[i] = j
        used[j] = True
    return out
```

```typescript
function formation(men: number[][], slot: number[][], lead: number[]): number[] {
  const n = men.length;
  const pair: number[][] = [];
  const out = Array<number>(n).fill(-1);
  const used = Array<boolean>(n).fill(false);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const dx = slot[j][0] + lead[0] - men[i][0];
      const dy = slot[j][1] + lead[1] - men[i][1];
      pair.push([dx * dx + dy * dy, i, j]);
    }
  }
  pair.sort((x, y) => x[0] - y[0]);
  for (const [d, i, j] of pair) {
    if (out[i] >= 0 || used[j]) {
      continue;
    }
    out[i] = j;
    used[j] = true;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> formation(const std::vector<std::vector<int>>& men, const std::vector<std::vector<int>>& slot, const std::vector<int>& lead) {
    int n = (int)men.size();
    std::vector<std::vector<int>> pair;
    std::vector<int> out(n, -1);
    std::vector<bool> used(n, false);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int dx = slot[j][0] + lead[0] - men[i][0];
            int dy = slot[j][1] + lead[1] - men[i][1];
            pair.push_back(std::vector<int>{dx * dx + dy * dy, i, j});
        }
    }
    std::stable_sort(pair.begin(), pair.end(), [&](const auto& x, const auto& y) { return x[0] < y[0]; });
    for (const auto& item : pair) {
        int d = item[0], i = item[1], j = item[2];
        if (out[i] >= 0 || used[j]) {
            continue;
        }
        out[i] = j;
        used[j] = true;
    }
    return out;
}
```

```rust
fn formation(men: &[Vec<i32>], slot: &[Vec<i32>], lead: &[i32]) -> Vec<i32> {
    let n = men.len() as i32;
    let mut pair: Vec<Vec<i32>> = vec![];
    let mut out = vec![-1; n as usize];
    let mut used = vec![false; n as usize];
    for i in 0..n {
        for j in 0..n {
            let dx = slot[j as usize][0] + lead[0] - men[i as usize][0];
            let dy = slot[j as usize][1] + lead[1] - men[i as usize][1];
            pair.push(vec![dx * dx + dy * dy, i, j]);
        }
    }
    pair.sort_by_key(|p| p[0]);
    for item in &pair {
        let (d, i, j) = (item[0], item[1], item[2]);
        if out[i as usize] >= 0 || used[j as usize] {
            continue;
        }
        out[i as usize] = j;
        used[j as usize] = true;
    }
    out
}
```

```csharp
static List<int> Formation(List<List<int>> men, List<List<int>> slot, List<int> lead)
{
    int n = men.Count;
    var pair = new List<List<int>>();
    List<int> @out = Enumerable.Repeat(-1, n).ToList();
    List<bool> used = Enumerable.Repeat(false, n).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            int dx = slot[j][0] + lead[0] - men[i][0];
            int dy = slot[j][1] + lead[1] - men[i][1];
            pair.Add(new List<int> { dx * dx + dy * dy, i, j });
        }
    }
    pair = pair.OrderBy(p => p[0]).ToList();
    foreach (var item in pair)
    {
        int d = item[0], i = item[1], j = item[2];
        if (@out[i] >= 0 || used[j])
        {
            continue;
        }
        @out[i] = j;
        used[j] = true;
    }
    return @out;
}
```
