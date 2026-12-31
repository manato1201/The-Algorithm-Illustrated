---
name: 必要な所だけ作るセグメント木
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log 範囲)
summary: 番号の範囲が 10 億もあっても、値を入れた道の節だけを作ることで、少ない場所で区間の合計を答える。
---

## 概要

ふつうのセグメント木は、番号の範囲の 2 倍の場所を先に用意する。番号が時刻や座標だと、とても置けない。先に番号を全部集めて詰め直す方法もあるが、後から来る分には使えない。「触った所だけ作る」なら、1 回の書きこみで増えるのは範囲の log だけで済む。

## 仕組み

1. 根だけの木から始める
2. 書きこむ番号へ下りながら、無い節を作る
3. 通った節の合計に足す
4. 合計を聞くときは、無い節を 0 とみなす

## 特性・トレードオフ

- **場所**: 書きこみの回数 × log(範囲)
- **応用**: 節を写しながら作れば、永続にもなる

## 実装例

`dynamicTree(16,[[3,5],[12,4],[2,7],[13,1]],2,13)` の結果は `16`(図と同じ入力)。

```python
def dynamic_tree(size: int, puts: list[list[int]], l: int, r: int) -> int:
    left = [-1]
    right = [-1]
    all = [0]
    lo = [0]
    hi = [size]
    for at, v in puts:
        x = 0
        while True:
            all[x] += v
            if hi[x] - lo[x] == 1:
                break
            mid = (lo[x] + hi[x]) // 2
            go_left = at < mid
            y = left[x] if go_left else right[x]
            if y < 0:
                y = len(left)
                left.append(-1)
                right.append(-1)
                all.append(0)
                lo.append(lo[x] if go_left else mid)
                hi.append(mid if go_left else hi[x])
                if go_left:
                    left[x] = y
                else:
                    right[x] = y
            x = y
    total = 0
    stack = [0]
    while len(stack) > 0:
        x = stack.pop()
        if x < 0 or hi[x] <= l or r <= lo[x]:
            continue
        if l <= lo[x] and hi[x] <= r:
            total += all[x]
            continue
        stack.append(right[x])
        stack.append(left[x])
    return total
```

```typescript
function dynamicTree(size: number, puts: number[][], l: number, r: number): number {
  const left = [-1];
  const right = [-1];
  const all = [0];
  const lo = [0];
  const hi = [size];
  for (const [at, v] of puts) {
    let x = 0;
    while (true) {
      all[x] += v;
      if (hi[x] - lo[x] === 1) {
        break;
      }
      const mid = Math.floor((lo[x] + hi[x]) / 2);
      const goLeft = at < mid;
      let y = goLeft ? left[x] : right[x];
      if (y < 0) {
        y = left.length;
        left.push(-1);
        right.push(-1);
        all.push(0);
        lo.push(goLeft ? lo[x] : mid);
        hi.push(goLeft ? mid : hi[x]);
        if (goLeft) {
          left[x] = y;
        } else {
          right[x] = y;
        }
      }
      x = y;
    }
  }
  let total = 0;
  const stack = [0];
  while (stack.length > 0) {
    const x = stack.pop()!;
    if (x < 0 || hi[x] <= l || r <= lo[x]) {
      continue;
    }
    if (l <= lo[x] && hi[x] <= r) {
      total += all[x];
      continue;
    }
    stack.push(right[x]);
    stack.push(left[x]);
  }
  return total;
}
```

```cpp
#include <vector>

int dynamicTree(int size, const std::vector<std::vector<int>>& puts, int l, int r) {
    std::vector<int> left = {-1};
    std::vector<int> right = {-1};
    std::vector<int> all = {0};
    std::vector<int> lo = {0};
    std::vector<int> hi = {size};
    for (const auto& item : puts) {
        int at = item[0], v = item[1];
        int x = 0;
        while (true) {
            all[x] += v;
            if (hi[x] - lo[x] == 1) {
                break;
            }
            int mid = (lo[x] + hi[x]) / 2;
            bool goLeft = at < mid;
            int y = goLeft ? left[x] : right[x];
            if (y < 0) {
                y = (int)left.size();
                left.push_back(-1);
                right.push_back(-1);
                all.push_back(0);
                lo.push_back(goLeft ? lo[x] : mid);
                hi.push_back(goLeft ? mid : hi[x]);
                if (goLeft) {
                    left[x] = y;
                } else {
                    right[x] = y;
                }
            }
            x = y;
        }
    }
    int total = 0;
    std::vector<int> stack = {0};
    while ((int)stack.size() > 0) {
        int x = stack.back();
        stack.pop_back();
        if (x < 0 || hi[x] <= l || r <= lo[x]) {
            continue;
        }
        if (l <= lo[x] && hi[x] <= r) {
            total += all[x];
            continue;
        }
        stack.push_back(right[x]);
        stack.push_back(left[x]);
    }
    return total;
}
```

```rust
fn dynamic_tree(size: i32, puts: &[Vec<i32>], l: i32, r: i32) -> i32 {
    let mut left = vec![-1];
    let mut right = vec![-1];
    let mut all = vec![0];
    let mut lo = vec![0];
    let mut hi = vec![size];
    for item in puts {
        let (at, v) = (item[0], item[1]);
        let mut x: i32 = 0;
        loop {
            all[x as usize] += v;
            if hi[x as usize] - lo[x as usize] == 1 {
                break;
            }
            let mid = (lo[x as usize] + hi[x as usize]) / 2;
            let go_left = at < mid;
            let mut y = if go_left { left[x as usize] } else { right[x as usize] };
            if y < 0 {
                y = left.len() as i32;
                left.push(-1);
                right.push(-1);
                all.push(0);
                lo.push(if go_left { lo[x as usize] } else { mid });
                hi.push(if go_left { mid } else { hi[x as usize] });
                if go_left {
                    left[x as usize] = y;
                } else {
                    right[x as usize] = y;
                }
            }
            x = y;
        }
    }
    let mut total: i32 = 0;
    let mut stack = vec![0];
    while stack.len() as i32 > 0 {
        let mut x = stack.pop().unwrap();
        if x < 0 || hi[x as usize] <= l || r <= lo[x as usize] {
            continue;
        }
        if l <= lo[x as usize] && hi[x as usize] <= r {
            total += all[x as usize];
            continue;
        }
        stack.push(right[x as usize]);
        stack.push(left[x as usize]);
    }
    total
}
```

```csharp
static int DynamicTree(int size, List<List<int>> puts, int l, int r)
{
    var left = new List<int> { -1 };
    var right = new List<int> { -1 };
    var all = new List<int> { 0 };
    var lo = new List<int> { 0 };
    var hi = new List<int> { size };
    foreach (var item in puts)
    {
        int at = item[0], v = item[1];
        int x = 0;
        while (true)
        {
            all[x] += v;
            if (hi[x] - lo[x] == 1)
            {
                break;
            }
            int mid = (lo[x] + hi[x]) / 2;
            bool goLeft = at < mid;
            int y = goLeft ? left[x] : right[x];
            if (y < 0)
            {
                y = left.Count;
                left.Add(-1);
                right.Add(-1);
                all.Add(0);
                lo.Add(goLeft ? lo[x] : mid);
                hi.Add(goLeft ? mid : hi[x]);
                if (goLeft)
                {
                    left[x] = y;
                }
                else
                {
                    right[x] = y;
                }
            }
            x = y;
        }
    }
    int total = 0;
    var stack = new List<int> { 0 };
    while (stack.Count > 0)
    {
        int x = stack[^1];
        stack.RemoveAt(stack.Count - 1);
        if (x < 0 || hi[x] <= l || r <= lo[x])
        {
            continue;
        }
        if (l <= lo[x] && hi[x] <= r)
        {
            total += all[x];
            continue;
        }
        stack.Add(right[x]);
        stack.Add(left[x]);
    }
    return total;
}
```
