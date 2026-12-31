---
name: 研修医の割り当て
category: グラフ
subcategory: 最大流・マッチング
complexity: O(希望の総数)
summary: 定員のある病院と研修医を、どちらも抜け駆けしたくならないように組み合わせる。
---

## 概要

安定結婚問題を、片方に定員がある形へ広げたもの。日本やアメリカの研修医の配属、学校の選択で実際に使われている。仮の受け入れをためておき、もっと良い人が来たら入れ替えるので、早い者勝ちにならない。

## 仕組み

1. まだ決まっていない研修医が、希望の上から順に申し込む
2. 病院は、定員まで仮に受け入れる
3. 定員を超えたら、いちばん順位の低い人を断る
4. 断られた人は、次の希望に申し込む

## 特性・トレードオフ

- **結果**: 研修医から見て、安定な組み合わせの中で最良になる
- **正直**: 研修医は、本当の希望を書くのが得になる
- **決まらない人**: どの安定な組み合わせでも、残る人は同じ(田舎の病院の定理)

## 実装例

`assign([[0,1,2],[0,2,1],[1,0,2],[0,1,2],[1,2,0]],[[3,1,0,2,4],[0,4,2,1,3],[2,1,4,0,3]],[1,2,1])` の結果は `[1,-1,2,0,1]`(図と同じ入力)。

```python
def assign(wish: list[list[int]], rank: list[list[int]], seats: list[int]) -> list[int]:
    n = len(wish)
    at = [-1] * n
    next_ = [0] * n
    free: list[int] = []
    for i in range(n - 1, -1, -1):
        free.append(i)
    while len(free) > 0:
        i = free.pop()
        if next_[i] >= len(wish[i]):
            continue
        h = wish[i][next_[i]]
        next_[i] += 1
        at[i] = h
        count = 0
        worst = -1
        for k in range(n):
            if at[k] == h:
                count += 1
                if worst < 0 or rank[h].index(k) > rank[h].index(worst):
                    worst = k
        if count > seats[h]:
            at[worst] = -1
            free.append(worst)
    return at
```

```typescript
function assign(wish: number[][], rank: number[][], seats: number[]): number[] {
  const n = wish.length;
  const at = Array<number>(n).fill(-1);
  const next = Array<number>(n).fill(0);
  const free: number[] = [];
  for (let i = n - 1; i >= 0; i--) {
    free.push(i);
  }
  while (free.length > 0) {
    const i = free.pop()!;
    if (next[i] >= wish[i].length) {
      continue;
    }
    const h = wish[i][next[i]];
    next[i]++;
    at[i] = h;
    let count = 0;
    let worst = -1;
    for (let k = 0; k < n; k++) {
      if (at[k] === h) {
        count++;
        if (worst < 0 || rank[h].indexOf(k) > rank[h].indexOf(worst)) {
          worst = k;
        }
      }
    }
    if (count > seats[h]) {
      at[worst] = -1;
      free.push(worst);
    }
  }
  return at;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> assign(const std::vector<std::vector<int>>& wish, const std::vector<std::vector<int>>& rank, const std::vector<int>& seats) {
    int n = (int)wish.size();
    std::vector<int> at(n, -1);
    std::vector<int> next(n, 0);
    std::vector<int> free;
    for (int i = n - 1; i >= 0; i--) {
        free.push_back(i);
    }
    while ((int)free.size() > 0) {
        int i = free.back();
        free.pop_back();
        if (next[i] >= (int)wish[i].size()) {
            continue;
        }
        int h = wish[i][next[i]];
        next[i]++;
        at[i] = h;
        int count = 0;
        int worst = -1;
        for (int k = 0; k < n; k++) {
            if (at[k] == h) {
                count++;
                if (worst < 0 || (int)(std::find(rank[h].begin(), rank[h].end(), k) - rank[h].begin()) > (int)(std::find(rank[h].begin(), rank[h].end(), worst) - rank[h].begin())) {
                    worst = k;
                }
            }
        }
        if (count > seats[h]) {
            at[worst] = -1;
            free.push_back(worst);
        }
    }
    return at;
}
```

```rust
fn assign(wish: &[Vec<i32>], rank: &[Vec<i32>], seats: &[i32]) -> Vec<i32> {
    let n = wish.len() as i32;
    let mut at = vec![-1; n as usize];
    let mut next = vec![0; n as usize];
    let mut free: Vec<i32> = vec![];
    for i in (0..=n - 1).rev() {
        free.push(i);
    }
    while free.len() as i32 > 0 {
        let mut i = free.pop().unwrap();
        if next[i as usize] >= wish[i as usize].len() as i32 {
            continue;
        }
        let h = wish[i as usize][next[i as usize] as usize];
        next[i as usize] += 1;
        at[i as usize] = h;
        let mut count: i32 = 0;
        let mut worst: i32 = -1;
        for k in 0..n {
            if at[k as usize] == h {
                count += 1;
                if worst < 0 || rank[h as usize].iter().position(|v| *v == k).unwrap() as i32 > rank[h as usize].iter().position(|v| *v == worst).unwrap() as i32 {
                    worst = k;
                }
            }
        }
        if count > seats[h as usize] {
            at[worst as usize] = -1;
            free.push(worst);
        }
    }
    at
}
```

```csharp
static List<int> Assign(List<List<int>> wish, List<List<int>> rank, List<int> seats)
{
    int n = wish.Count;
    List<int> at = Enumerable.Repeat(-1, n).ToList();
    List<int> next = Enumerable.Repeat(0, n).ToList();
    var free = new List<int>();
    for (int i = n - 1; i >= 0; i--)
    {
        free.Add(i);
    }
    while (free.Count > 0)
    {
        int i = free[^1];
        free.RemoveAt(free.Count - 1);
        if (next[i] >= wish[i].Count)
        {
            continue;
        }
        int h = wish[i][next[i]];
        next[i]++;
        at[i] = h;
        int count = 0;
        int worst = -1;
        for (int k = 0; k < n; k++)
        {
            if (at[k] == h)
            {
                count++;
                if (worst < 0 || rank[h].IndexOf(k) > rank[h].IndexOf(worst))
                {
                    worst = k;
                }
            }
        }
        if (count > seats[h])
        {
            at[worst] = -1;
            free.Add(worst);
        }
    }
    return at;
}
```
