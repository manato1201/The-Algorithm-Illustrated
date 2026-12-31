---
name: 洪水方式の合意
category: 分散システム
subcategory: 合意形成
complexity: O(故障の数 + 1) 回
summary: 知っている値を全員に配り合うことを「止まる台の数 + 1」回くり返せば、途中で台が止まっても、残りが同じ値を選ぶ。
---

## 概要

時計がそろって動く世界でさえ、台が「配っている途中」で止まると、一部だけに知らせが届いて食い違う。回数を f + 1 にすれば、少なくとも 1 回は「だれも止まらない回」があり、そこで全員の知識がそろう。これより少ない回数では必ず失敗する場合があることも、証明されている。

## 仕組み

1. 自分の値だけを知っているところから始める
2. 知っている値を全部、全員に送る
3. f + 1 回くり返す
4. 知っている値の最小を選ぶ

## 特性・トレードオフ

- **条件**: 知らせの遅れに上限があること
- **上限がない場合**: 1 台の故障でも、必ず決まる方法は作れない(FLP の結果)

## 実装例

`floodingConsensus([1,5,7,4,9],[[0,1],[1,2]])` の結果は `[-1,-1,1,1,1]`(図と同じ入力)。

```python
def flooding_consensus(value: list[int], crash: list[list[int]]) -> list[int]:
    # crash[r] = [r 回目に止まる台, その台が最後に送れた相手]
    n = len(value)
    know = [[0] * n for _ in range(n)]
    dead = [0] * n
    for i in range(n):
        know[i][i] = 1
    for r in range(len(crash) + 1):
        next_ = [row[:] for row in know]
        bad = crash[r][0] if r < len(crash) else -1
        only = crash[r][1] if r < len(crash) else -1
        for i in range(n):
            if dead[i] == 1:
                continue
            for k in range(n):
                if dead[k] == 1 or i == bad and k != only:
                    continue
                for j in range(n):
                    if know[i][j] == 1 and next_[k][j] == 0:
                        next_[k][j] = 1
        if bad >= 0:
            dead[bad] = 1
        for i in range(n):
            know[i] = next_[i]
    out: list[int] = []
    for i in range(n):
        low = 10**9
        for j in range(n):
            if know[i][j] == 1:
                low = min(low, value[j])
        out.append(-1 if dead[i] == 1 else low)
    return out
```

```typescript
function floodingConsensus(value: number[], crash: number[][]): number[] {
  // crash[r] = [r 回目に止まる台, その台が最後に送れた相手]
  const n = value.length;
  const know = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const dead = Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    know[i][i] = 1;
  }
  for (let r = 0; r <= crash.length; r++) {
    const next = know.map((row) => [...row]);
    const bad = r < crash.length ? crash[r][0] : -1;
    const only = r < crash.length ? crash[r][1] : -1;
    for (let i = 0; i < n; i++) {
      if (dead[i] === 1) {
        continue;
      }
      for (let k = 0; k < n; k++) {
        if (dead[k] === 1 || i === bad && k !== only) {
          continue;
        }
        for (let j = 0; j < n; j++) {
          if (know[i][j] === 1 && next[k][j] === 0) {
            next[k][j] = 1;
          }
        }
      }
    }
    if (bad >= 0) {
      dead[bad] = 1;
    }
    for (let i = 0; i < n; i++) {
      know[i] = next[i];
    }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let low = 1e9;
    for (let j = 0; j < n; j++) {
      if (know[i][j] === 1) {
        low = Math.min(low, value[j]);
      }
    }
    out.push(dead[i] === 1 ? -1 : low);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> floodingConsensus(const std::vector<int>& value, const std::vector<std::vector<int>>& crash) {
    // crash[r] = [r 回目に止まる台, その台が最後に送れた相手]
    int n = (int)value.size();
    std::vector<std::vector<int>> know(n, std::vector<int>(n, 0));
    std::vector<int> dead(n, 0);
    for (int i = 0; i < n; i++) {
        know[i][i] = 1;
    }
    for (int r = 0; r <= (int)crash.size(); r++) {
        std::vector<std::vector<int>> next = know;
        int bad = r < (int)crash.size() ? crash[r][0] : -1;
        int only = r < (int)crash.size() ? crash[r][1] : -1;
        for (int i = 0; i < n; i++) {
            if (dead[i] == 1) {
                continue;
            }
            for (int k = 0; k < n; k++) {
                if (dead[k] == 1 || i == bad && k != only) {
                    continue;
                }
                for (int j = 0; j < n; j++) {
                    if (know[i][j] == 1 && next[k][j] == 0) {
                        next[k][j] = 1;
                    }
                }
            }
        }
        if (bad >= 0) {
            dead[bad] = 1;
        }
        for (int i = 0; i < n; i++) {
            know[i] = next[i];
        }
    }
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        int low = 1000000000;
        for (int j = 0; j < n; j++) {
            if (know[i][j] == 1) {
                low = std::min(low, value[j]);
            }
        }
        out.push_back(dead[i] == 1 ? -1 : low);
    }
    return out;
}
```

```rust
fn flooding_consensus(value: &[i32], crash: &[Vec<i32>]) -> Vec<i32> {
    // crash[r] = [r 回目に止まる台, その台が最後に送れた相手]
    let n = value.len() as i32;
    let mut know = vec![vec![0; n as usize]; n as usize];
    let mut dead = vec![0; n as usize];
    for i in 0..n {
        know[i as usize][i as usize] = 1;
    }
    for r in 0..=crash.len() as i32 {
        let mut next = know.clone();
        let bad = if r < crash.len() as i32 { crash[r as usize][0] } else { -1 };
        let only = if r < crash.len() as i32 { crash[r as usize][1] } else { -1 };
        for i in 0..n {
            if dead[i as usize] == 1 {
                continue;
            }
            for k in 0..n {
                if dead[k as usize] == 1 || i == bad && k != only {
                    continue;
                }
                for j in 0..n {
                    if know[i as usize][j as usize] == 1 && next[k as usize][j as usize] == 0 {
                        next[k as usize][j as usize] = 1;
                    }
                }
            }
        }
        if bad >= 0 {
            dead[bad as usize] = 1;
        }
        for i in 0..n {
            know[i as usize] = next[i as usize].clone();
        }
    }
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        let mut low = 1_000_000_000;
        for j in 0..n {
            if know[i as usize][j as usize] == 1 {
                low = low.min(value[j as usize]);
            }
        }
        out.push(if dead[i as usize] == 1 { -1 } else { low });
    }
    out
}
```

```csharp
static List<int> FloodingConsensus(List<int> value, List<List<int>> crash)
{
    // crash[r] = [r 回目に止まる台, その台が最後に送れた相手]
    int n = value.Count;
    List<List<int>> know = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<int> dead = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        know[i][i] = 1;
    }
    for (int r = 0; r <= crash.Count; r++)
    {
        List<List<int>> next = know.Select(row => new List<int>(row)).ToList();
        int bad = r < crash.Count ? crash[r][0] : -1;
        int only = r < crash.Count ? crash[r][1] : -1;
        for (int i = 0; i < n; i++)
        {
            if (dead[i] == 1)
            {
                continue;
            }
            for (int k = 0; k < n; k++)
            {
                if (dead[k] == 1 || i == bad && k != only)
                {
                    continue;
                }
                for (int j = 0; j < n; j++)
                {
                    if (know[i][j] == 1 && next[k][j] == 0)
                    {
                        next[k][j] = 1;
                    }
                }
            }
        }
        if (bad >= 0)
        {
            dead[bad] = 1;
        }
        for (int i = 0; i < n; i++)
        {
            know[i] = next[i];
        }
    }
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        int low = 1_000_000_000;
        for (int j = 0; j < n; j++)
        {
            if (know[i][j] == 1)
            {
                low = Math.Min(low, value[j]);
            }
        }
        @out.Add(dead[i] == 1 ? -1 : low);
    }
    return @out;
}
```
