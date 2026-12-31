---
name: エージング法
category: スケジューリング
subcategory: キャッシュ置換ポリシー
complexity: "1 回が O(枠の数)"
summary: 使った印を右へずらしながらためていき、数の小さいページを追い出して LRU に近づける。
---

## 概要

「最近使ったか」の 1 ビットだけでは、少し前とずっと前の区別がつかない。時間が来るたびに数を右へ 1 桁ずらし、使った印を左端に入れれば、8 ビットで「いつごろ使ったか」の記録になる。古い記録は自然に薄れていく。

## 仕組み

1. 時間が来たら、各ページの数を右へ 1 桁ずらす
2. その間に使われていたら、左端の桁を 1 にする
3. 追い出すときは、数が最も小さいページを選ぶ

## 特性・トレードオフ

- **長所**: LRU にとても近いのに、毎回の書きこみがいらない
- **弱点**: 同じ区切りの中の順番と、8 回より前は分からない

## 実装例

`aging([[1,1,0,1],[0,1,1,0],[1,0,0,0],[0,0,1,0],[1,0,0,0]])` の結果は `3`(図と同じ入力)。

```python
def aging(used: list[list[int]]) -> int:
    n = len(used[0])
    age = [0] * n
    for t in range(len(used)):
        for i in range(n):
            age[i] = age[i] // 2
        for i in range(n):
            if used[t][i] == 1:
                age[i] += 128
    out = 0
    for i in range(1, n):
        if age[i] < age[out]:
            out = i
    return out
```

```typescript
function aging(used: number[][]): number {
  const n = used[0].length;
  const age = Array<number>(n).fill(0);
  for (let t = 0; t < used.length; t++) {
    for (let i = 0; i < n; i++) {
      age[i] = Math.floor(age[i] / 2);
    }
    for (let i = 0; i < n; i++) {
      if (used[t][i] === 1) {
        age[i] += 128;
      }
    }
  }
  let out = 0;
  for (let i = 1; i < n; i++) {
    if (age[i] < age[out]) {
      out = i;
    }
  }
  return out;
}
```

```cpp
#include <vector>

int aging(const std::vector<std::vector<int>>& used) {
    int n = (int)used[0].size();
    std::vector<int> age(n, 0);
    for (int t = 0; t < (int)used.size(); t++) {
        for (int i = 0; i < n; i++) {
            age[i] = age[i] / 2;
        }
        for (int i = 0; i < n; i++) {
            if (used[t][i] == 1) {
                age[i] += 128;
            }
        }
    }
    int out = 0;
    for (int i = 1; i < n; i++) {
        if (age[i] < age[out]) {
            out = i;
        }
    }
    return out;
}
```

```rust
fn aging(used: &[Vec<i32>]) -> i32 {
    let n = used[0].len() as i32;
    let mut age = vec![0; n as usize];
    for t in 0..used.len() as i32 {
        for i in 0..n {
            age[i as usize] = age[i as usize] / 2;
        }
        for i in 0..n {
            if used[t as usize][i as usize] == 1 {
                age[i as usize] += 128;
            }
        }
    }
    let mut out: i32 = 0;
    for i in 1..n {
        if age[i as usize] < age[out as usize] {
            out = i;
        }
    }
    out
}
```

```csharp
static int Aging(List<List<int>> used)
{
    int n = used[0].Count;
    List<int> age = Enumerable.Repeat(0, n).ToList();
    for (int t = 0; t < used.Count; t++)
    {
        for (int i = 0; i < n; i++)
        {
            age[i] = age[i] / 2;
        }
        for (int i = 0; i < n; i++)
        {
            if (used[t][i] == 1)
            {
                age[i] += 128;
            }
        }
    }
    int @out = 0;
    for (int i = 1; i < n; i++)
    {
        if (age[i] < age[@out])
        {
            @out = i;
        }
    }
    return @out;
}
```
