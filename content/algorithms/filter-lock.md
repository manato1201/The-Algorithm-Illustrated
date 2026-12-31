---
name: フィルターロック
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: O(n²)
summary: n 階建ての部屋を 1 階ずつ進み、各階で必ず 1 人は足止めされるようにして、最後の部屋を 1 人だけにする。
---

## 概要

ピーターソンの方法は 2 人の間でしか使えない。これを n 人に広げるため、ピーターソン自身が 1981 年に示した形で、n−1 段のふるいを順に通る。各段で「最後に来た人」が待つので、段を上がるごとに少なくとも 1 人ずつ減っていく。

## 仕組み

1. いまの段に自分の名前を書き、「最後に来たのは自分」とする
2. 同じか上の段にほかの人がいて、最後が自分のままなら待つ
3. そうでなくなったら次の段へ。全部抜けたら入ってよい

## 特性・トレードオフ

- **保証**: 同時に入るのは 1 人だけ。いつか必ず入れる
- **弱点**: 人数が多いと、待つ間の読み取りが多い

## 実装例

`filterLock(4,5)` の結果は `[1,2,3,0]`(図と同じ入力)。

```python
def filter_lock(n: int, seed: int) -> list[int]:
    level = [0] * n
    last = [-1] * n
    out: list[int] = []
    need = [0] * n
    s = seed
    while len(out) < n:
        s = s * 16807 % 2147483647
        i = s // 64 % n
        if i in out:
            continue
        if need[i] == 0:
            if level[i] == n - 1:
                out.append(i)
                level[i] = 0
                continue
            level[i] += 1
            last[level[i]] = i
            need[i] = 1
        else:
            block = False
            for k in range(n):
                if k != i and level[k] >= level[i]:
                    block = True
            if last[level[i]] != i or not block:
                need[i] = 0
    return out
```

```typescript
function filterLock(n: number, seed: number): number[] {
  const level = Array<number>(n).fill(0);
  const last = Array<number>(n).fill(-1);
  const out: number[] = [];
  const need = Array<number>(n).fill(0);
  let s = seed;
  while (out.length < n) {
    s = (s * 16807) % 2147483647;
    const i = Math.floor(s / 64) % n;
    if (out.includes(i)) {
      continue;
    }
    if (need[i] === 0) {
      if (level[i] === n - 1) {
        out.push(i);
        level[i] = 0;
        continue;
      }
      level[i]++;
      last[level[i]] = i;
      need[i] = 1;
    } else {
      let block = false;
      for (let k = 0; k < n; k++) {
        if (k !== i && level[k] >= level[i]) {
          block = true;
        }
      }
      if (last[level[i]] !== i || !block) {
        need[i] = 0;
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<long long> filterLock(long long n, long long seed) {
    std::vector<long long> level(n, 0);
    std::vector<long long> last(n, -1);
    std::vector<long long> out;
    std::vector<long long> need(n, 0);
    long long s = seed;
    while ((long long)out.size() < n) {
        s = s * 16807 % 2147483647;
        long long i = s / 64 % n;
        if (std::find(out.begin(), out.end(), i) != out.end()) {
            continue;
        }
        if (need[i] == 0) {
            if (level[i] == n - 1) {
                out.push_back(i);
                level[i] = 0;
                continue;
            }
            level[i]++;
            last[level[i]] = i;
            need[i] = 1;
        } else {
            bool block = false;
            for (long long k = 0; k < n; k++) {
                if (k != i && level[k] >= level[i]) {
                    block = true;
                }
            }
            if (last[level[i]] != i || !block) {
                need[i] = 0;
            }
        }
    }
    return out;
}
```

```rust
fn filter_lock(n: i64, seed: i64) -> Vec<i64> {
    let mut level = vec![0; n as usize];
    let mut last = vec![-1; n as usize];
    let mut out: Vec<i64> = vec![];
    let mut need = vec![0; n as usize];
    let mut s = seed;
    while (out.len() as i64) < n {
        s = s * 16807 % 2147483647;
        let i = s / 64 % n;
        if out.contains(&i) {
            continue;
        }
        if need[i as usize] == 0 {
            if level[i as usize] == n - 1 {
                out.push(i);
                level[i as usize] = 0;
                continue;
            }
            level[i as usize] += 1;
            last[level[i as usize] as usize] = i;
            need[i as usize] = 1;
        } else {
            let mut block = false;
            for k in 0..n {
                if k != i && level[k as usize] >= level[i as usize] {
                    block = true;
                }
            }
            if last[level[i as usize] as usize] != i || !block {
                need[i as usize] = 0;
            }
        }
    }
    out
}
```

```csharp
static List<long> FilterLock(long n, long seed)
{
    List<long> level = Enumerable.Repeat((long)0, (int)n).ToList();
    List<long> last = Enumerable.Repeat((long)-1, (int)n).ToList();
    var @out = new List<long>();
    List<long> need = Enumerable.Repeat((long)0, (int)n).ToList();
    long s = seed;
    while (@out.Count < n)
    {
        s = s * 16807 % 2147483647;
        long i = s / 64 % n;
        if (@out.Contains(i))
        {
            continue;
        }
        if (need[(int)i] == 0)
        {
            if (level[(int)i] == n - 1)
            {
                @out.Add(i);
                level[(int)i] = 0;
                continue;
            }
            level[(int)i]++;
            last[(int)level[(int)i]] = i;
            need[(int)i] = 1;
        }
        else
        {
            bool block = false;
            for (long k = 0; k < n; k++)
            {
                if (k != i && level[(int)k] >= level[(int)i])
                {
                    block = true;
                }
            }
            if (last[(int)level[(int)i]] != i || !block)
            {
                need[(int)i] = 0;
            }
        }
    }
    return @out;
}
```
