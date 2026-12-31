---
name: 主な資源の公平(DRF)
category: スケジューリング
subcategory: タスク・ジョブスケジューリング
complexity: 割り当て 1 回が O(人数)
summary: 計算機とメモリのように種類の違う資源を分けるとき、それぞれの人が「いちばん多く使っている資源の割合」をそろえる。
---

## 概要

計算機の数だけで平等に分けると、メモリをたくさん使う人が得をする。2011 年、ゴッシらは、人ごとに主に使う資源の割合をそろえれば、うそをついても得をせず、だれも他人の取り分をうらやまないことを示した。大きなデータ処理の仕組みの、資源の配り方に使われている。

## 仕組み

1. 人ごとに、使っている資源の割合を種類ごとに出す
2. そのうち最大の物を「主な割合」とする
3. 主な割合がいちばん小さい人の仕事を 1 つ始める
4. 資源が足りなくなるまでくり返す

## 特性・トレードオフ

- **性質**: 要る量を多めに言っても、得をしない

## 実装例

`drf([9,18],[[1,4],[3,1]])` の結果は `[3,2]`(図と同じ入力)。

```python
def drf(total: list[int], need: list[list[int]]) -> list[int]:
    people = len(need)
    kinds = len(total)
    count = [0] * people
    used = [0] * kinds
    share = [0.0] * people
    while True:
        who = 0
        for p in range(1, people):
            if share[p] < share[who]:
                who = p
        fits = True
        for k in range(kinds):
            if used[k] + need[who][k] > total[k]:
                fits = False
        if not fits:
            break
        count[who] += 1
        for k in range(kinds):
            used[k] += need[who][k]
            share[who] = max(share[who], count[who] * need[who][k] / total[k])
    return count
```

```typescript
function drf(total: number[], need: number[][]): number[] {
  const people = need.length;
  const kinds = total.length;
  const count = Array<number>(people).fill(0);
  const used = Array<number>(kinds).fill(0);
  const share = Array<number>(people).fill(0.0);
  while (true) {
    let who = 0;
    for (let p = 1; p < people; p++) {
      if (share[p] < share[who]) {
        who = p;
      }
    }
    let fits = true;
    for (let k = 0; k < kinds; k++) {
      if (used[k] + need[who][k] > total[k]) {
        fits = false;
      }
    }
    if (!fits) {
      break;
    }
    count[who]++;
    for (let k = 0; k < kinds; k++) {
      used[k] += need[who][k];
      share[who] = Math.max(share[who], count[who] * need[who][k] / total[k]);
    }
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> drf(const std::vector<int>& total, const std::vector<std::vector<int>>& need) {
    int people = (int)need.size();
    int kinds = (int)total.size();
    std::vector<int> count(people, 0);
    std::vector<int> used(kinds, 0);
    std::vector<double> share(people, 0.0);
    while (true) {
        int who = 0;
        for (int p = 1; p < people; p++) {
            if (share[p] < share[who]) {
                who = p;
            }
        }
        bool fits = true;
        for (int k = 0; k < kinds; k++) {
            if (used[k] + need[who][k] > total[k]) {
                fits = false;
            }
        }
        if (!fits) {
            break;
        }
        count[who]++;
        for (int k = 0; k < kinds; k++) {
            used[k] += need[who][k];
            share[who] = std::max(share[who], (double)(count[who] * need[who][k]) / total[k]);
        }
    }
    return count;
}
```

```rust
fn drf(total: &[i32], need: &[Vec<i32>]) -> Vec<i32> {
    let people = need.len() as i32;
    let kinds = total.len() as i32;
    let mut count = vec![0; people as usize];
    let mut used = vec![0; kinds as usize];
    let mut share = vec![0.0_f64; people as usize];
    loop {
        let mut who: i32 = 0;
        for p in 1..people {
            if share[p as usize] < share[who as usize] {
                who = p;
            }
        }
        let mut fits = true;
        for k in 0..kinds {
            if used[k as usize] + need[who as usize][k as usize] > total[k as usize] {
                fits = false;
            }
        }
        if !fits {
            break;
        }
        count[who as usize] += 1;
        for k in 0..kinds {
            used[k as usize] += need[who as usize][k as usize];
            share[who as usize] = share[who as usize].max((count[who as usize] * need[who as usize][k as usize]) as f64 / total[k as usize] as f64);
        }
    }
    count
}
```

```csharp
static List<int> Drf(List<int> total, List<List<int>> need)
{
    int people = need.Count;
    int kinds = total.Count;
    List<int> count = Enumerable.Repeat(0, people).ToList();
    List<int> used = Enumerable.Repeat(0, kinds).ToList();
    List<double> share = Enumerable.Repeat(0.0, people).ToList();
    while (true)
    {
        int who = 0;
        for (int p = 1; p < people; p++)
        {
            if (share[p] < share[who])
            {
                who = p;
            }
        }
        bool fits = true;
        for (int k = 0; k < kinds; k++)
        {
            if (used[k] + need[who][k] > total[k])
            {
                fits = false;
            }
        }
        if (!fits)
        {
            break;
        }
        count[who]++;
        for (int k = 0; k < kinds; k++)
        {
            used[k] += need[who][k];
            share[who] = Math.Max(share[who], (double)(count[who] * need[who][k]) / total[k]);
        }
    }
    return count;
}
```
