---
name: クーン法(二部マッチング)
category: グラフ
subcategory: 最大流・マッチング
complexity: O(VE)
summary: 左の点を 1 つずつ入れ、相手が埋まっていれば、その人に別の相手を探してもらう。
---

## 概要

仕事と人の割り当て。先に来た人がよい相手を取ってしまっても、「ずれてもらう」ことで組を増やせる。このずらす道(増加道)がなくなったとき、組の数が最大になっている(ベルジュの定理)。

## 仕組み

1. 左の点から、つながる右の点を順に見る
2. 右の点が空いていれば、組にする
3. 埋まっていれば、いまの相手に別の右の点を探してもらう
4. 探せたら入れ替え、だめなら次を試す

## 特性・トレードオフ

- **計算量**: 左の点 1 つに O(E)、全体で O(VE)
- **もっと速く**: 短い増加道をまとめて使うのがホップクロフト・カープ法
- **注意**: 1 回の探索の中で、同じ右の点は 2 度見ない

## 実装例

`kuhn(4,4,[[0,1],[0,2],[2],[1,3]])` の結果は `4`(図と同じ入力)。

```python
def try_place(v: int, likes: list[list[int]], mate: list[int], seen: list[int]) -> bool:
    for w in likes[v]:
        if seen[w] == 1:
            continue
        seen[w] = 1
        if mate[w] < 0 or try_place(mate[w], likes, mate, seen):
            mate[w] = v
            return True
    return False


def kuhn(left: int, right: int, likes: list[list[int]]) -> int:
    mate = [-1] * right
    count = 0
    for v in range(left):
        seen = [0] * right
        if try_place(v, likes, mate, seen):
            count += 1
    return count
```

```typescript
function tryPlace(v: number, likes: number[][], mate: number[], seen: number[]): boolean {
  for (const w of likes[v]) {
    if (seen[w] === 1) {
      continue;
    }
    seen[w] = 1;
    if (mate[w] < 0 || tryPlace(mate[w], likes, mate, seen)) {
      mate[w] = v;
      return true;
    }
  }
  return false;
}

function kuhn(left: number, right: number, likes: number[][]): number {
  const mate = Array<number>(right).fill(-1);
  let count = 0;
  for (let v = 0; v < left; v++) {
    const seen = Array<number>(right).fill(0);
    if (tryPlace(v, likes, mate, seen)) {
      count++;
    }
  }
  return count;
}
```

```cpp
#include <vector>

bool tryPlace(int v, const std::vector<std::vector<int>>& likes, std::vector<int>& mate, std::vector<int>& seen) {
    for (int w : likes[v]) {
        if (seen[w] == 1) {
            continue;
        }
        seen[w] = 1;
        if (mate[w] < 0 || tryPlace(mate[w], likes, mate, seen)) {
            mate[w] = v;
            return true;
        }
    }
    return false;
}

int kuhn(int left, int right, const std::vector<std::vector<int>>& likes) {
    std::vector<int> mate(right, -1);
    int count = 0;
    for (int v = 0; v < left; v++) {
        std::vector<int> seen(right, 0);
        if (tryPlace(v, likes, mate, seen)) {
            count++;
        }
    }
    return count;
}
```

```rust
fn try_place(v: i32, likes: &[Vec<i32>], mate: &mut Vec<i32>, seen: &mut Vec<i32>) -> bool {
    for &w in &likes[v as usize] {
        if seen[w as usize] == 1 {
            continue;
        }
        seen[w as usize] = 1;
        if mate[w as usize] < 0 || { let v_now = mate[w as usize]; try_place(v_now, likes, mate, seen) } {
            mate[w as usize] = v;
            return true;
        }
    }
    false
}

fn kuhn(left: i32, right: i32, likes: &[Vec<i32>]) -> i32 {
    let mut mate = vec![-1; right as usize];
    let mut count: i32 = 0;
    for v in 0..left {
        let mut seen = vec![0; right as usize];
        if try_place(v, likes, &mut mate, &mut seen) {
            count += 1;
        }
    }
    count
}
```

```csharp
static bool TryPlace(int v, List<List<int>> likes, List<int> mate, List<int> seen)
{
    foreach (int w in likes[v])
    {
        if (seen[w] == 1)
        {
            continue;
        }
        seen[w] = 1;
        if (mate[w] < 0 || TryPlace(mate[w], likes, mate, seen))
        {
            mate[w] = v;
            return true;
        }
    }
    return false;
}

static int Kuhn(int left, int right, List<List<int>> likes)
{
    List<int> mate = Enumerable.Repeat(-1, right).ToList();
    int count = 0;
    for (int v = 0; v < left; v++)
    {
        List<int> seen = Enumerable.Repeat(0, right).ToList();
        if (TryPlace(v, likes, mate, seen))
        {
            count++;
        }
    }
    return count;
}
```
