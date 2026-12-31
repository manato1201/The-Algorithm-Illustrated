---
name: 有名人を探す
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 「A は B を知っているか」と 1 回聞くたびに 1 人を候補から外し、全員に知られ、だれも知らない人を見つける。
---

## 概要

有名人とは、全員から知られているのに、自分はだれも知らない人のこと。全部の組に聞くと n² 回かかる。しかし 1 回聞くだけで、知っていれば聞かれた側だけが残り、知らなければ相手が消える。n−1 回で候補は 1 人になり、あとは確かめるだけ。

## 仕組み

1. 候補を 0 番とする
2. 次の人を知っているかと候補に聞き、知っていれば候補を次の人に変える
3. 残った候補が本当に有名人か、全員について確かめる

## 特性・トレードオフ

- **質問の数**: 3n 回以下
- **考え方**: 質問の答えがどちらでも、必ず 1 人減らせる

## 実装例

`celebrity([[0,1,1,1,0,0],[0,0,1,1,0,1],[1,0,0,1,0,0],[0,0,0,0,0,0],[1,0,0,1,0,1],[0,1,0,1,1,0]])` の結果は `3`(図と同じ入力)。

```python
def celebrity(knows: list[list[int]]) -> int:
    n = len(knows)
    who = 0
    for i in range(1, n):
        yes = knows[who][i] == 1
        if yes:
            who = i
    for i in range(n):
        if i != who and (knows[who][i] == 1 or knows[i][who] == 0):
            return -1
    return who
```

```typescript
function celebrity(knows: number[][]): number {
  const n = knows.length;
  let who = 0;
  for (let i = 1; i < n; i++) {
    const yes = knows[who][i] === 1;
    if (yes) {
      who = i;
    }
  }
  for (let i = 0; i < n; i++) {
    if (i !== who && (knows[who][i] === 1 || knows[i][who] === 0)) {
      return -1;
    }
  }
  return who;
}
```

```cpp
#include <vector>

int celebrity(const std::vector<std::vector<int>>& knows) {
    int n = (int)knows.size();
    int who = 0;
    for (int i = 1; i < n; i++) {
        bool yes = knows[who][i] == 1;
        if (yes) {
            who = i;
        }
    }
    for (int i = 0; i < n; i++) {
        if (i != who && (knows[who][i] == 1 || knows[i][who] == 0)) {
            return -1;
        }
    }
    return who;
}
```

```rust
fn celebrity(knows: &[Vec<i32>]) -> i32 {
    let n = knows.len() as i32;
    let mut who: i32 = 0;
    for i in 1..n {
        let yes = knows[who as usize][i as usize] == 1;
        if yes {
            who = i;
        }
    }
    for i in 0..n {
        if i != who && (knows[who as usize][i as usize] == 1 || knows[i as usize][who as usize] == 0) {
            return -1;
        }
    }
    who
}
```

```csharp
static int Celebrity(List<List<int>> knows)
{
    int n = knows.Count;
    int who = 0;
    for (int i = 1; i < n; i++)
    {
        bool yes = knows[who][i] == 1;
        if (yes)
        {
            who = i;
        }
    }
    for (int i = 0; i < n; i++)
    {
        if (i != who && (knows[who][i] == 1 || knows[i][who] == 0))
        {
            return -1;
        }
    }
    return who;
}
```
