---
name: 同じ色の箱を消す
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n⁴)
summary: 同じ色が続いた k 個を消すと k² 点。消す順番を選んで点を最大にする。
---

## 概要

すぐに消すか、間の箱を先に消して同じ色をくっつけるか。区間だけを状態にすると「左に何個くっついているか」が分からず、解けない。その数を状態に加えると解けるようになる、状態の選び方の練習になる問題。

## 仕組み

1. 状態は(区間 i〜j, i と同じ色が左に k 個くっついている)
2. いま消すと (k+1)² 点と、残りの区間の答え
3. 間を先に消して、同じ色の m にくっつける場合も試す

## 特性・トレードオフ

- **計算量**: 状態が n³、選び方が n で O(n⁴)
- **コツ**: 「あとで効いてくる情報」を状態に入れる
- **消し方の見本**: パズルゲームの連鎖の、最も良い順番

## 実装例

`removeBoxes([1,3,2,2,3,1])` の結果は `12`(図と同じ入力)。

```python
def best(box: list[int], memo: list[list[int]], i: int, j: int, k: int) -> int:
    if i > j:
        return 0
    n = len(box)
    key = i * n + j
    if memo[key][k] >= 0:
        return memo[key][k]
    top = (k + 1) * (k + 1) + best(box, memo, i + 1, j, 0)
    for m in range(i + 1, j + 1):
        if box[m] != box[i]:
            continue
        c = best(box, memo, i + 1, m - 1, 0) + best(box, memo, m, j, k + 1)
        if c > top:
            top = c
    memo[key][k] = top
    return top


def remove_boxes(box: list[int]) -> int:
    n = len(box)
    memo = [[-1] * n for _ in range(n * n)]
    out = best(box, memo, 0, n - 1, 0)
    return out
```

```typescript
function best(box: number[], memo: number[][], i: number, j: number, k: number): number {
  if (i > j) {
    return 0;
  }
  const n = box.length;
  const key = i * n + j;
  if (memo[key][k] >= 0) {
    return memo[key][k];
  }
  let top = (k + 1) * (k + 1) + best(box, memo, i + 1, j, 0);
  for (let m = i + 1; m <= j; m++) {
    if (box[m] !== box[i]) {
      continue;
    }
    const c = best(box, memo, i + 1, m - 1, 0) + best(box, memo, m, j, k + 1);
    if (c > top) {
      top = c;
    }
  }
  memo[key][k] = top;
  return top;
}

function removeBoxes(box: number[]): number {
  const n = box.length;
  const memo = Array.from({ length: n * n }, () => Array<number>(n).fill(-1));
  const out = best(box, memo, 0, n - 1, 0);
  return out;
}
```

```cpp
#include <vector>

int best(const std::vector<int>& box, std::vector<std::vector<int>>& memo, int i, int j, int k) {
    if (i > j) {
        return 0;
    }
    int n = (int)box.size();
    int key = i * n + j;
    if (memo[key][k] >= 0) {
        return memo[key][k];
    }
    int top = (k + 1) * (k + 1) + best(box, memo, i + 1, j, 0);
    for (int m = i + 1; m <= j; m++) {
        if (box[m] != box[i]) {
            continue;
        }
        int c = best(box, memo, i + 1, m - 1, 0) + best(box, memo, m, j, k + 1);
        if (c > top) {
            top = c;
        }
    }
    memo[key][k] = top;
    return top;
}

int removeBoxes(const std::vector<int>& box) {
    int n = (int)box.size();
    std::vector<std::vector<int>> memo(n * n, std::vector<int>(n, -1));
    int out = best(box, memo, 0, n - 1, 0);
    return out;
}
```

```rust
fn best(box_: &[i32], memo: &mut Vec<Vec<i32>>, i: i32, j: i32, k: i32) -> i32 {
    if i > j {
        return 0;
    }
    let n = box_.len() as i32;
    let key = i * n + j;
    if memo[key as usize][k as usize] >= 0 {
        return memo[key as usize][k as usize];
    }
    let mut top = (k + 1) * (k + 1) + best(box_, memo, i + 1, j, 0);
    for m in i + 1..=j {
        if box_[m as usize] != box_[i as usize] {
            continue;
        }
        let c = best(box_, memo, i + 1, m - 1, 0) + best(box_, memo, m, j, k + 1);
        if c > top {
            top = c;
        }
    }
    memo[key as usize][k as usize] = top;
    top
}

fn remove_boxes(box_: &[i32]) -> i32 {
    let n = box_.len() as i32;
    let mut memo = vec![vec![-1; n as usize]; (n * n) as usize];
    let out = best(box_, &mut memo, 0, n - 1, 0);
    out
}
```

```csharp
static int Best(List<int> box, List<List<int>> memo, int i, int j, int k)
{
    if (i > j)
    {
        return 0;
    }
    int n = box.Count;
    int key = i * n + j;
    if (memo[key][k] >= 0)
    {
        return memo[key][k];
    }
    int top = (k + 1) * (k + 1) + Best(box, memo, i + 1, j, 0);
    for (int m = i + 1; m <= j; m++)
    {
        if (box[m] != box[i])
        {
            continue;
        }
        int c = Best(box, memo, i + 1, m - 1, 0) + Best(box, memo, m, j, k + 1);
        if (c > top)
        {
            top = c;
        }
    }
    memo[key][k] = top;
    return top;
}

static int RemoveBoxes(List<int> box)
{
    int n = box.Count;
    List<List<int>> memo = Enumerable.Range(0, n * n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
    int @out = Best(box, memo, 0, n - 1, 0);
    return @out;
}
```
