---
name: セグメント木の二分探索
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log n)
summary: 「x 以上が初めて現れる場所」を、木を根から下りるだけで見つける。
---

## 概要

最大値のセグメント木と二分探索を組み合わせると O(log² n) だが、木そのものが二分探索の形をしている。左の子の最大が x 以上なら左へ、そうでなければ右へ進めば、1 回下りるだけで済む。空き部屋や空き時間を左から探すときに使う。

## 仕組み

1. 根の最大が x より小さければ、見つからない
2. 左の子の最大が x 以上なら左へ、違えば右へ
3. 葉に着いたところが答え。使った分を減らして、根まで直す

## 特性・トレードオフ

- **計算量**: 1 回が O(log n)
- **考え方**: 木の形を、二分探索の「範囲を半分にする」ことに使う

## 実装例

`firstFit([3,5,2,8,4,6,1,7],[5,7,4,7])` の結果は `[1,3,4,7]`(図と同じ入力)。

```python
def first_fit(room: list[int], needs: list[int]) -> list[int]:
    n = len(room)
    top = [0] * (2 * n)
    out: list[int] = []
    for i in range(n):
        top[n + i] = room[i]
    for v in range(n - 1, 0, -1):
        top[v] = max(top[2 * v], top[2 * v + 1])
    for x in needs:
        if top[1] < x:
            out.append(-1)
            continue
        v = 1
        while v < n:
            v = 2 * v if top[2 * v] >= x else 2 * v + 1
        out.append(v - n)
        top[v] -= x
        while v > 1:
            v = v // 2
            top[v] = max(top[2 * v], top[2 * v + 1])
    return out
```

```typescript
function firstFit(room: number[], needs: number[]): number[] {
  const n = room.length;
  const top = Array<number>(2 * n).fill(0);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    top[n + i] = room[i];
  }
  for (let v = n - 1; v > 0; v--) {
    top[v] = Math.max(top[2 * v], top[2 * v + 1]);
  }
  for (const x of needs) {
    if (top[1] < x) {
      out.push(-1);
      continue;
    }
    let v = 1;
    while (v < n) {
      v = top[2 * v] >= x ? 2 * v : 2 * v + 1;
    }
    out.push(v - n);
    top[v] -= x;
    while (v > 1) {
      v = Math.floor(v / 2);
      top[v] = Math.max(top[2 * v], top[2 * v + 1]);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> firstFit(const std::vector<int>& room, const std::vector<int>& needs) {
    int n = (int)room.size();
    std::vector<int> top(2 * n, 0);
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        top[n + i] = room[i];
    }
    for (int v = n - 1; v > 0; v--) {
        top[v] = std::max(top[2 * v], top[2 * v + 1]);
    }
    for (int x : needs) {
        if (top[1] < x) {
            out.push_back(-1);
            continue;
        }
        int v = 1;
        while (v < n) {
            v = top[2 * v] >= x ? 2 * v : 2 * v + 1;
        }
        out.push_back(v - n);
        top[v] -= x;
        while (v > 1) {
            v = v / 2;
            top[v] = std::max(top[2 * v], top[2 * v + 1]);
        }
    }
    return out;
}
```

```rust
fn first_fit(room: &[i32], needs: &[i32]) -> Vec<i32> {
    let n = room.len() as i32;
    let mut top = vec![0; (2 * n) as usize];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        top[(n + i) as usize] = room[i as usize];
    }
    for v in (1..=n - 1).rev() {
        top[v as usize] = top[(2 * v) as usize].max(top[(2 * v + 1) as usize]);
    }
    for &x in needs {
        if top[1] < x {
            out.push(-1);
            continue;
        }
        let mut v: i32 = 1;
        while v < n {
            v = if top[(2 * v) as usize] >= x { 2 * v } else { 2 * v + 1 };
        }
        out.push(v - n);
        top[v as usize] -= x;
        while v > 1 {
            v = v / 2;
            top[v as usize] = top[(2 * v) as usize].max(top[(2 * v + 1) as usize]);
        }
    }
    out
}
```

```csharp
static List<int> FirstFit(List<int> room, List<int> needs)
{
    int n = room.Count;
    List<int> top = Enumerable.Repeat(0, 2 * n).ToList();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        top[n + i] = room[i];
    }
    for (int v = n - 1; v > 0; v--)
    {
        top[v] = Math.Max(top[2 * v], top[2 * v + 1]);
    }
    foreach (int x in needs)
    {
        if (top[1] < x)
        {
            @out.Add(-1);
            continue;
        }
        int v = 1;
        while (v < n)
        {
            v = top[2 * v] >= x ? 2 * v : 2 * v + 1;
        }
        @out.Add(v - n);
        top[v] -= x;
        while (v > 1)
        {
            v = v / 2;
            top[v] = Math.Max(top[2 * v], top[2 * v + 1]);
        }
    }
    return @out;
}
```
