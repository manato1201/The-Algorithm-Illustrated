---
name: 余裕の小さい順スケジューリング
category: スケジューリング
subcategory: CPUスケジューリング
complexity: "1 回が O(n)"
summary: 「しめきり − いま − 残りの仕事」が最も小さい仕事から動かし、しめきりを守る。
---

## 概要

しめきりが近い順(EDF)では、しめきりは遠いが仕事がとても長いものを後回しにして、気づいたときには間に合わないことがある。残りの仕事を引いた「余裕」で比べれば、危ない順に手を付けられる。CPU が複数あるときに特に効く。

## 仕組み

1. 仕事ごとに「しめきり − いまの時刻 − 残りの仕事」を計算する
2. 余裕の小さい順に、CPU の数だけ選んで動かす
3. 時刻を進めて、計算し直す

## 特性・トレードオフ

- **弱点**: 余裕が同じ仕事どうしで、入れ替えが頻繁に起こる
- **保証**: CPU が 1 つなら、守れる並びがあれば必ず守れる

## 実装例

`leastLaxity([2,2,5],[3,3,6],2)` の結果は `[0,0,0]`(図と同じ入力)。

```python
def least_laxity(work: list[int], due: list[int], cpu: int) -> list[int]:
    n = len(work)
    left = work[:]
    late = [0] * n
    time = 0
    rest = n
    while rest > 0:
        ready: list[int] = []
        for i in range(n):
            if left[i] > 0:
                ready.append(i)
        ready.sort(key=lambda i: due[i] - time - left[i])
        k = 0
        while k < cpu and k < len(ready):
            i = ready[k]
            left[i] -= 1
            if left[i] == 0:
                rest -= 1
                late[i] = max(0, time + 1 - due[i])
            k += 1
        time += 1
    return late
```

```typescript
function leastLaxity(work: number[], due: number[], cpu: number): number[] {
  const n = work.length;
  const left = [...work];
  const late = Array<number>(n).fill(0);
  let time = 0;
  let rest = n;
  while (rest > 0) {
    const ready: number[] = [];
    for (let i = 0; i < n; i++) {
      if (left[i] > 0) {
        ready.push(i);
      }
    }
    ready.sort((x, y) => due[x] - time - left[x] - (due[y] - time - left[y]));
    for (let k = 0; k < cpu && k < ready.length; k++) {
      const i = ready[k];
      left[i]--;
      if (left[i] === 0) {
        rest--;
        late[i] = Math.max(0, time + 1 - due[i]);
      }
    }
    time++;
  }
  return late;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> leastLaxity(const std::vector<int>& work, const std::vector<int>& due, int cpu) {
    int n = (int)work.size();
    std::vector<int> left = work;
    std::vector<int> late(n, 0);
    int time_ = 0;
    int rest = n;
    while (rest > 0) {
        std::vector<int> ready;
        for (int i = 0; i < n; i++) {
            if (left[i] > 0) {
                ready.push_back(i);
            }
        }
        std::stable_sort(ready.begin(), ready.end(), [&](const auto& x, const auto& y) { return due[x] - time_ - left[x] < due[y] - time_ - left[y]; });
        for (int k = 0; k < cpu && k < (int)ready.size(); k++) {
            int i = ready[k];
            left[i]--;
            if (left[i] == 0) {
                rest--;
                late[i] = std::max(0, time_ + 1 - due[i]);
            }
        }
        time_++;
    }
    return late;
}
```

```rust
fn least_laxity(work: &[i32], due: &[i32], cpu: i32) -> Vec<i32> {
    let n = work.len() as i32;
    let mut left = work.to_vec();
    let mut late = vec![0; n as usize];
    let mut time: i32 = 0;
    let mut rest = n;
    while rest > 0 {
        let mut ready: Vec<i32> = vec![];
        for i in 0..n {
            if left[i as usize] > 0 {
                ready.push(i);
            }
        }
        ready.sort_by_key(|&i| due[i as usize] - time - left[i as usize]);
        let mut k: i32 = 0;
        while k < cpu && k < ready.len() as i32 {
            let mut i = ready[k as usize];
            left[i as usize] -= 1;
            if left[i as usize] == 0 {
                rest -= 1;
                late[i as usize] = 0_i32.max(time + 1 - due[i as usize]);
            }
            k += 1;
        }
        time += 1;
    }
    late
}
```

```csharp
static List<int> LeastLaxity(List<int> work, List<int> due, int cpu)
{
    int n = work.Count;
    var left = new List<int>(work);
    List<int> late = Enumerable.Repeat(0, n).ToList();
    int time = 0;
    int rest = n;
    while (rest > 0)
    {
        var ready = new List<int>();
        for (int i = 0; i < n; i++)
        {
            if (left[i] > 0)
            {
                ready.Add(i);
            }
        }
        ready = ready.OrderBy(i => due[i] - time - left[i]).ToList();
        for (int k = 0; k < cpu && k < ready.Count; k++)
        {
            int i = ready[k];
            left[i]--;
            if (left[i] == 0)
            {
                rest--;
                late[i] = Math.Max(0, time + 1 - due[i]);
            }
        }
        time++;
    }
    return late;
}
```
