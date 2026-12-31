---
name: デカルト木ソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n)(ほぼ整列済みなら O(n) に近い)
summary: 入力の順番を保った最小の木を作り、根から優先度つきで取り出すソート。
---

## 概要

デカルト木は「左から右へたどると元の順番、親は子より小さい」木。入力の中の整列している所が、そのまま 1 本の枝になる。取り出しの候補を少なく保てるので、ほぼ整列した入力に強い。

## 仕組み

1. 左から順に、スタックを使ってデカルト木を O(n) で作る
2. 候補に根だけを入れる
3. 候補の中の最小を取り出し、その子を候補に加える
4. 候補がなくなるまで続ける

## 特性・トレードオフ

- **計算量**: 候補の数を k とすると O(n log k)。整列済みなら k は 1 のまま
- **ヒープソートとの差**: ヒープ全体でなく、いま必要な所だけを候補にする
- **木の作り方**: スタックには右端の枝だけが残る

## 実装例

`cartesianSort([3,6,8,2,5,9,1,7])` の結果は `[1,2,3,5,6,7,8,9]`(図と同じ入力)。

```python
def cartesian_sort(a: list[int]) -> list[int]:
    n = len(a)
    left = [-1] * n
    right = [-1] * n
    stack: list[int] = []
    for i in range(n):
        last = -1
        while len(stack) > 0 and a[stack[len(stack) - 1]] > a[i]:
            last = stack.pop()
        left[i] = last
        if len(stack) > 0:
            right[stack[len(stack) - 1]] = i
        stack.append(i)
    ready = [stack[0]]
    out: list[int] = []
    while len(ready) > 0:
        best = 0
        for k in range(1, len(ready)):
            if a[ready[k]] < a[ready[best]]:
                best = k
        v = ready[best]
        ready[best] = ready[len(ready) - 1]
        ready.pop()
        out.append(a[v])
        if left[v] >= 0:
            ready.append(left[v])
        if right[v] >= 0:
            ready.append(right[v])
    return out
```

```typescript
function cartesianSort(a: number[]): number[] {
  const n = a.length;
  const left = Array<number>(n).fill(-1);
  const right = Array<number>(n).fill(-1);
  const stack: number[] = [];
  for (let i = 0; i < n; i++) {
    let last = -1;
    while (stack.length > 0 && a[stack[stack.length - 1]] > a[i]) {
      last = stack.pop()!;
    }
    left[i] = last;
    if (stack.length > 0) {
      right[stack[stack.length - 1]] = i;
    }
    stack.push(i);
  }
  const ready: number[] = [stack[0]];
  const out: number[] = [];
  while (ready.length > 0) {
    let best = 0;
    for (let k = 1; k < ready.length; k++) {
      if (a[ready[k]] < a[ready[best]]) {
        best = k;
      }
    }
    const v = ready[best];
    ready[best] = ready[ready.length - 1];
    ready.pop()!;
    out.push(a[v]);
    if (left[v] >= 0) {
      ready.push(left[v]);
    }
    if (right[v] >= 0) {
      ready.push(right[v]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> cartesianSort(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> left(n, -1);
    std::vector<int> right(n, -1);
    std::vector<int> stack;
    for (int i = 0; i < n; i++) {
        int last = -1;
        while ((int)stack.size() > 0 && a[stack[(int)stack.size() - 1]] > a[i]) {
            last = stack.back();
            stack.pop_back();
        }
        left[i] = last;
        if ((int)stack.size() > 0) {
            right[stack[(int)stack.size() - 1]] = i;
        }
        stack.push_back(i);
    }
    std::vector<int> ready = {stack[0]};
    std::vector<int> out;
    while ((int)ready.size() > 0) {
        int best = 0;
        for (int k = 1; k < (int)ready.size(); k++) {
            if (a[ready[k]] < a[ready[best]]) {
                best = k;
            }
        }
        int v = ready[best];
        ready[best] = ready[(int)ready.size() - 1];
        ready.pop_back();
        out.push_back(a[v]);
        if (left[v] >= 0) {
            ready.push_back(left[v]);
        }
        if (right[v] >= 0) {
            ready.push_back(right[v]);
        }
    }
    return out;
}
```

```rust
fn cartesian_sort(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut left = vec![-1; n as usize];
    let mut right = vec![-1; n as usize];
    let mut stack: Vec<i32> = vec![];
    for i in 0..n {
        let mut last: i32 = -1;
        while stack.len() as i32 > 0 && a[stack[(stack.len() as i32 - 1) as usize] as usize] > a[i as usize] {
            last = stack.pop().unwrap();
        }
        left[i as usize] = last;
        if stack.len() as i32 > 0 {
            right[stack[(stack.len() as i32 - 1) as usize] as usize] = i;
        }
        stack.push(i);
    }
    let mut ready = vec![stack[0]];
    let mut out: Vec<i32> = vec![];
    while ready.len() as i32 > 0 {
        let mut best: i32 = 0;
        for k in 1..ready.len() as i32 {
            if a[ready[k as usize] as usize] < a[ready[best as usize] as usize] {
                best = k;
            }
        }
        let v = ready[best as usize];
        ready[best as usize] = ready[(ready.len() as i32 - 1) as usize];
        ready.pop().unwrap();
        out.push(a[v as usize]);
        if left[v as usize] >= 0 {
            ready.push(left[v as usize]);
        }
        if right[v as usize] >= 0 {
            ready.push(right[v as usize]);
        }
    }
    out
}
```

```csharp
static List<int> CartesianSort(List<int> a)
{
    int n = a.Count;
    List<int> left = Enumerable.Repeat(-1, n).ToList();
    List<int> right = Enumerable.Repeat(-1, n).ToList();
    var stack = new List<int>();
    for (int i = 0; i < n; i++)
    {
        int last = -1;
        while (stack.Count > 0 && a[stack[stack.Count - 1]] > a[i])
        {
            last = stack[^1];
            stack.RemoveAt(stack.Count - 1);
        }
        left[i] = last;
        if (stack.Count > 0)
        {
            right[stack[stack.Count - 1]] = i;
        }
        stack.Add(i);
    }
    var ready = new List<int> { stack[0] };
    var @out = new List<int>();
    while (ready.Count > 0)
    {
        int best = 0;
        for (int k = 1; k < ready.Count; k++)
        {
            if (a[ready[k]] < a[ready[best]])
            {
                best = k;
            }
        }
        int v = ready[best];
        ready[best] = ready[ready.Count - 1];
        ready.RemoveAt(ready.Count - 1);
        @out.Add(a[v]);
        if (left[v] >= 0)
        {
            ready.Add(left[v]);
        }
        if (right[v] >= 0)
        {
            ready.Add(right[v]);
        }
    }
    return @out;
}
```
