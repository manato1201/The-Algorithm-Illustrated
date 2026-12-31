---
name: 二重検査ロック
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: "2 回目からは鍵なし"
summary: 鍵を取る前と取った後の 2 回確かめ、1 度だけの準備を、ふだんは鍵なしで済ませる。
---

## 概要

重い準備は、最初に使う人が 1 度だけ行えばよい。毎回鍵を取れば安全だが、準備が終わったあともずっと遅い。鍵の外で 1 度見て、なければ鍵を取り、中でもう 1 度見る。書く順番が入れ替わる機械では壊れることが 2000 年ごろ広く知られ、言語の決まりが見直された。

## 仕組み

1. 鍵なしで「準備できているか」を見る。できていればそのまま使う
2. なければ鍵を取り、もう一度見る
3. それでもなければ準備をして、終わった印を付ける

## 特性・トレードオフ

- **なぜ 2 回か**: 鍵を待つ間に、別の人が準備を終えているかもしれない
- **注意**: 印は、準備が見えるようになってから書く(Java では volatile)

## 実装例

`doubleChecked([0,0,0,5,6,7],2)` の結果は `[1,3]`(図と同じ入力)。

```python
def double_checked(arrive: list[int], cost: int) -> list[int]:
    n = len(arrive)
    ready = -1
    free = 0
    made = 0
    locked = 0
    for i in range(n):
        t = arrive[i]
        if ready >= 0 and t >= ready:
            continue
        # 1 回目の確かめに落ちた。鍵を待つ
        got = max(t, free)
        locked += 1
        if ready < 0:
            made += 1
            ready = got + cost
            free = ready
        else:
            free = got + 1
    return [made, locked]
```

```typescript
function doubleChecked(arrive: number[], cost: number): number[] {
  const n = arrive.length;
  let ready = -1;
  let free = 0;
  let made = 0;
  let locked = 0;
  for (let i = 0; i < n; i++) {
    const t = arrive[i];
    if (ready >= 0 && t >= ready) {
      continue;
    }
    // 1 回目の確かめに落ちた。鍵を待つ
    const got = Math.max(t, free);
    locked++;
    if (ready < 0) {
      made++;
      ready = got + cost;
      free = ready;
    } else {
      free = got + 1;
    }
  }
  return [made, locked];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> doubleChecked(const std::vector<int>& arrive, int cost) {
    int n = (int)arrive.size();
    int ready = -1;
    int free = 0;
    int made = 0;
    int locked = 0;
    for (int i = 0; i < n; i++) {
        int t = arrive[i];
        if (ready >= 0 && t >= ready) {
            continue;
        }
        // 1 回目の確かめに落ちた。鍵を待つ
        int got = std::max(t, free);
        locked++;
        if (ready < 0) {
            made++;
            ready = got + cost;
            free = ready;
        } else {
            free = got + 1;
        }
    }
    return std::vector<int>{made, locked};
}
```

```rust
fn double_checked(arrive: &[i32], cost: i32) -> Vec<i32> {
    let n = arrive.len() as i32;
    let mut ready: i32 = -1;
    let mut free: i32 = 0;
    let mut made: i32 = 0;
    let mut locked: i32 = 0;
    for i in 0..n {
        let t = arrive[i as usize];
        if ready >= 0 && t >= ready {
            continue;
        }
        // 1 回目の確かめに落ちた。鍵を待つ
        let got = t.max(free);
        locked += 1;
        if ready < 0 {
            made += 1;
            ready = got + cost;
            free = ready;
        } else {
            free = got + 1;
        }
    }
    vec![made, locked]
}
```

```csharp
static List<int> DoubleChecked(List<int> arrive, int cost)
{
    int n = arrive.Count;
    int ready = -1;
    int free = 0;
    int made = 0;
    int locked = 0;
    for (int i = 0; i < n; i++)
    {
        int t = arrive[i];
        if (ready >= 0 && t >= ready)
        {
            continue;
        }
        // 1 回目の確かめに落ちた。鍵を待つ
        int got = Math.Max(t, free);
        locked++;
        if (ready < 0)
        {
            made++;
            ready = got + cost;
            free = ready;
        }
        else
        {
            free = got + 1;
        }
    }
    return new List<int> { made, locked };
}
```
