---
name: 置換選択
category: ソート
subcategory: 比較ベース
complexity: O(n log m)(m は手元に置ける数)
summary: 手元のメモリより長い整列済みの列を作る、外部ソートの最初の段。
---

## 概要

メモリに m 個しか置けないとき、m 個ずつ読んで整列すると、長さ m の列しかできない。出した所に次の値を入れ、まだ出せるなら同じ列に続ける。ランダムな入力なら、平均で 2m の長さの列になる。

## 仕組み

1. m 個を読み込んで、ヒープ(ここでは一覧)に置く
2. いまの列に続けられる値の中で最小を書き出す
3. 空いた所に次の入力を入れる。直前に書いた値より小さければ、次の列に回す
4. 続けられる値がなくなったら、新しい列を始める

## 特性・トレードオフ

- **列の長さ**: ランダムな入力で平均 2m。整列済みなら 1 本で終わる
- **効き目**: 列が半分の数になれば、混ぜる段が減る
- **いま**: 大きなメモリとキャッシュのため、クイックソートで区切る方法もよく使われる

## 実装例

`replacementSelection([5,9,2,7,1,8,6,3,4,10],3)` の結果は `[[2,5,7,8,9],[1,3,4,6,10]]`(図と同じ入力)。

```python
def replacement_selection(a: list[int], m: int) -> list[list[int]]:
    hold = a[0:m]
    group = [0] * m
    runs = [[]]
    next_ = m
    run = 0
    while len(hold) > 0:
        best = -1
        for i in range(len(hold)):
            if group[i] == run and (best < 0 or hold[i] < hold[best]):
                best = i
        if best < 0:
            run += 1
            runs.append([])
            continue
        x = hold[best]
        runs[run].append(x)
        if next_ < len(a):
            hold[best] = a[next_]
            group[best] = run if a[next_] >= x else run + 1
            next_ += 1
        else:
            hold[best] = hold[len(hold) - 1]
            group[best] = group[len(hold) - 1]
            hold.pop()
            group.pop()
    return runs
```

```typescript
function replacementSelection(a: number[], m: number): number[][] {
  const hold: number[] = a.slice(0, m);
  const group = Array<number>(m).fill(0);
  const runs: number[][] = [[]];
  let next = m;
  let run = 0;
  while (hold.length > 0) {
    let best = -1;
    for (let i = 0; i < hold.length; i++) {
      if (group[i] === run && (best < 0 || hold[i] < hold[best])) {
        best = i;
      }
    }
    if (best < 0) {
      run++;
      runs.push([]);
      continue;
    }
    const x = hold[best];
    runs[run].push(x);
    if (next < a.length) {
      hold[best] = a[next];
      group[best] = a[next] >= x ? run : run + 1;
      next++;
    } else {
      hold[best] = hold[hold.length - 1];
      group[best] = group[hold.length - 1];
      hold.pop()!;
      group.pop()!;
    }
  }
  return runs;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> replacementSelection(const std::vector<int>& a, int m) {
    std::vector<int> hold = std::vector<int>(a.begin() + 0, a.begin() + m);
    std::vector<int> group(m, 0);
    std::vector<std::vector<int>> runs = {std::vector<int>{}};
    int next = m;
    int run = 0;
    while ((int)hold.size() > 0) {
        int best = -1;
        for (int i = 0; i < (int)hold.size(); i++) {
            if (group[i] == run && (best < 0 || hold[i] < hold[best])) {
                best = i;
            }
        }
        if (best < 0) {
            run++;
            runs.push_back(std::vector<int>{});
            continue;
        }
        int x = hold[best];
        runs[run].push_back(x);
        if (next < (int)a.size()) {
            hold[best] = a[next];
            group[best] = a[next] >= x ? run : run + 1;
            next++;
        } else {
            hold[best] = hold[(int)hold.size() - 1];
            group[best] = group[(int)hold.size() - 1];
            hold.pop_back();
            group.pop_back();
        }
    }
    return runs;
}
```

```rust
fn replacement_selection(a: &[i32], m: i32) -> Vec<Vec<i32>> {
    let mut hold = a[0..m as usize].to_vec();
    let mut group = vec![0; m as usize];
    let mut runs = vec![vec![]];
    let mut next = m;
    let mut run: i32 = 0;
    while hold.len() as i32 > 0 {
        let mut best: i32 = -1;
        for i in 0..hold.len() as i32 {
            if group[i as usize] == run && (best < 0 || hold[i as usize] < hold[best as usize]) {
                best = i;
            }
        }
        if best < 0 {
            run += 1;
            runs.push(vec![]);
            continue;
        }
        let x = hold[best as usize];
        runs[run as usize].push(x);
        if next < a.len() as i32 {
            hold[best as usize] = a[next as usize];
            group[best as usize] = if a[next as usize] >= x { run } else { run + 1 };
            next += 1;
        } else {
            hold[best as usize] = hold[(hold.len() as i32 - 1) as usize];
            group[best as usize] = group[(hold.len() as i32 - 1) as usize];
            hold.pop().unwrap();
            group.pop().unwrap();
        }
    }
    runs
}
```

```csharp
static List<List<int>> ReplacementSelection(List<int> a, int m)
{
    List<int> hold = a.GetRange(0, m - 0);
    List<int> group = Enumerable.Repeat(0, m).ToList();
    var runs = new List<List<int>> { new List<int>() };
    int next = m;
    int run = 0;
    while (hold.Count > 0)
    {
        int best = -1;
        for (int i = 0; i < hold.Count; i++)
        {
            if (group[i] == run && (best < 0 || hold[i] < hold[best]))
            {
                best = i;
            }
        }
        if (best < 0)
        {
            run++;
            runs.Add(new List<int>());
            continue;
        }
        int x = hold[best];
        runs[run].Add(x);
        if (next < a.Count)
        {
            hold[best] = a[next];
            group[best] = a[next] >= x ? run : run + 1;
            next++;
        }
        else
        {
            hold[best] = hold[hold.Count - 1];
            group[best] = group[hold.Count - 1];
            hold.RemoveAt(hold.Count - 1);
            group.RemoveAt(group.Count - 1);
        }
    }
    return runs;
}
```
