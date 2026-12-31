---
name: 差分制約(牛ゲー)
category: グラフ
subcategory: 最短路
complexity: O(変数 × 制約)
summary: 「B は A より 3 以内」のような差の約束を矢印に置きかえ、最短路を求めるだけで、全部を満たす値を出す。
---

## 概要

予定の組み方では「準備は開始の 2 日以上前」のような、2 つの時刻の差だけの約束がたくさん出てくる。x_b − x_a ≤ w という式は、最短路の「b への道は、a への道 + w 以下」と全く同じ形をしている。だから、最短路の答えがそのまま約束を満たす値になる。

## 仕組み

1. x_b − x_a ≤ w を、a から b への重み w の矢印にする
2. 全部の点へ、長さ 0 で行ける出発点を加える
3. ベルマン・フォードで最短路を求める
4. 負の輪があれば、約束どうしが矛盾している

## 特性・トレードオフ

- **答えの性質**: 出発点から見て、できるだけ大きい値になる
- **呼び名**: 日本の競技プログラミングでは「牛ゲー」とも呼ばれる

## 実装例

`schedule(5,[[0,1,3],[1,0,-1],[1,2,4],[2,1,-2],[2,3,-2],[3,4,5],[4,0,-1]])` の結果は `[-3,-2,0,-2,0]`(図と同じ入力)。

```python
def schedule(n: int, rules: list[list[int]]) -> list[int]:
    x = [0] * n
    moved = True
    round = 0
    while moved and round < n:
        moved = False
        round += 1
        for k in range(len(rules)):
            a = rules[k][0]
            b = rules[k][1]
            w = rules[k][2]
            if x[a] + w >= x[b]:
                continue
            x[b] = x[a] + w
            moved = True
    return x
```

```typescript
function schedule(n: number, rules: number[][]): number[] {
  const x = Array<number>(n).fill(0);
  let moved = true;
  let round = 0;
  while (moved && round < n) {
    moved = false;
    round++;
    for (let k = 0; k < rules.length; k++) {
      const a = rules[k][0];
      const b = rules[k][1];
      const w = rules[k][2];
      if (x[a] + w >= x[b]) {
        continue;
      }
      x[b] = x[a] + w;
      moved = true;
    }
  }
  return x;
}
```

```cpp
#include <vector>

std::vector<int> schedule(int n, const std::vector<std::vector<int>>& rules) {
    std::vector<int> x(n, 0);
    bool moved = true;
    int round = 0;
    while (moved && round < n) {
        moved = false;
        round++;
        for (int k = 0; k < (int)rules.size(); k++) {
            int a = rules[k][0];
            int b = rules[k][1];
            int w = rules[k][2];
            if (x[a] + w >= x[b]) {
                continue;
            }
            x[b] = x[a] + w;
            moved = true;
        }
    }
    return x;
}
```

```rust
fn schedule(n: i32, rules: &[Vec<i32>]) -> Vec<i32> {
    let mut x = vec![0; n as usize];
    let mut moved = true;
    let mut round: i32 = 0;
    while moved && round < n {
        moved = false;
        round += 1;
        for k in 0..rules.len() as i32 {
            let a = rules[k as usize][0];
            let b = rules[k as usize][1];
            let w = rules[k as usize][2];
            if x[a as usize] + w >= x[b as usize] {
                continue;
            }
            x[b as usize] = x[a as usize] + w;
            moved = true;
        }
    }
    x
}
```

```csharp
static List<int> Schedule(int n, List<List<int>> rules)
{
    List<int> x = Enumerable.Repeat(0, n).ToList();
    bool moved = true;
    int round = 0;
    while (moved && round < n)
    {
        moved = false;
        round++;
        for (int k = 0; k < rules.Count; k++)
        {
            int a = rules[k][0];
            int b = rules[k][1];
            int w = rules[k][2];
            if (x[a] + w >= x[b])
            {
                continue;
            }
            x[b] = x[a] + w;
            moved = true;
        }
    }
    return x;
}
```
