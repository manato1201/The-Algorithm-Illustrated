---
name: 攻撃トークン(順番に襲う敵)
category: キャラクターAI・空間AI
subcategory: 群衆・マルチエージェント
complexity: "1 回が O(敵の数)"
summary: 攻撃してよい札を 2 枚だけ用意し、札を持つ敵だけが襲うことで、囲まれても理不尽にならないようにする。
---

## 概要

10 体の敵が同時に襲ってくると、どんなに上手でも避けられない。映画の立ち回りのように「1 人ずつ来る」仕組みとして、札を取り合わせる方法が広まった。札の枚数を変えるだけで、難しさを調整できる。待っている敵には、回りこむ動きをさせると自然に見える。

## 仕組み

1. 攻撃したい敵が、札をもらいに行く
2. 札があれば攻撃し、終わったら返して少し休む
3. なければ、にらみながら待つ

## 特性・トレードオフ

- **調整**: 難しさに合わせて札の枚数を変える
- **工夫**: 画面の外の敵には、札を渡さない

## 実装例

`attackTokens(6,2,24)` の結果は `[3,3,3,3,2,2]`(図と同じ入力)。

```python
def attack_tokens(n: int, tokens: int, ticks: int) -> list[int]:
    busy = [0] * n
    rest = [0] * n
    out = [0] * n
    free = tokens
    for t in range(ticks):
        order = list(range(n))
        order.sort(key=lambda i: out[i])
        for i in range(n):
            if busy[i] > 0:
                busy[i] -= 1
                if busy[i] == 0:
                    free += 1
                    rest[i] = 4
            elif rest[i] > 0:
                rest[i] -= 1
        for i in order:
            if free > 0 and busy[i] == 0 and rest[i] == 0:
                free -= 1
                busy[i] = 3
                out[i] += 1
    return out
```

```typescript
function attackTokens(n: number, tokens: number, ticks: number): number[] {
  const busy = Array<number>(n).fill(0);
  const rest = Array<number>(n).fill(0);
  const out = Array<number>(n).fill(0);
  let free = tokens;
  for (let t = 0; t < ticks; t++) {
    const order = Array.from({ length: n }, (_, i) => i);
    order.sort((x, y) => out[x] - out[y]);
    for (let i = 0; i < n; i++) {
      if (busy[i] > 0) {
        busy[i]--;
        if (busy[i] === 0) {
          free++;
          rest[i] = 4;
        }
      } else if (rest[i] > 0) {
        rest[i]--;
      }
    }
    for (const i of order) {
      if (free > 0 && busy[i] === 0 && rest[i] === 0) {
        free--;
        busy[i] = 3;
        out[i]++;
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> attackTokens(int n, int tokens, int ticks) {
    std::vector<int> busy(n, 0);
    std::vector<int> rest(n, 0);
    std::vector<int> out(n, 0);
    int free = tokens;
    for (int t = 0; t < ticks; t++) {
        std::vector<int> order = range(n);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return out[x] < out[y]; });
        for (int i = 0; i < n; i++) {
            if (busy[i] > 0) {
                busy[i]--;
                if (busy[i] == 0) {
                    free++;
                    rest[i] = 4;
                }
            } else if (rest[i] > 0) {
                rest[i]--;
            }
        }
        for (int i : order) {
            if (free > 0 && busy[i] == 0 && rest[i] == 0) {
                free--;
                busy[i] = 3;
                out[i]++;
            }
        }
    }
    return out;
}
```

```rust
fn attack_tokens(n: i32, tokens: i32, ticks: i32) -> Vec<i32> {
    let mut busy = vec![0; n as usize];
    let mut rest = vec![0; n as usize];
    let mut out = vec![0; n as usize];
    let mut free = tokens;
    for t in 0..ticks {
        let mut order = (0..n).collect::<Vec<i32>>();
        order.sort_by_key(|&i| out[i as usize]);
        for i in 0..n {
            if busy[i as usize] > 0 {
                busy[i as usize] -= 1;
                if busy[i as usize] == 0 {
                    free += 1;
                    rest[i as usize] = 4;
                }
            } else if rest[i as usize] > 0 {
                rest[i as usize] -= 1;
            }
        }
        for &i in &order {
            if free > 0 && busy[i as usize] == 0 && rest[i as usize] == 0 {
                free -= 1;
                busy[i as usize] = 3;
                out[i as usize] += 1;
            }
        }
    }
    out
}
```

```csharp
static List<int> AttackTokens(int n, int tokens, int ticks)
{
    List<int> busy = Enumerable.Repeat(0, n).ToList();
    List<int> rest = Enumerable.Repeat(0, n).ToList();
    List<int> @out = Enumerable.Repeat(0, n).ToList();
    int free = tokens;
    for (int t = 0; t < ticks; t++)
    {
        List<int> order = Enumerable.Range(0, n).ToList();
        order = order.OrderBy(i => @out[i]).ToList();
        for (int i = 0; i < n; i++)
        {
            if (busy[i] > 0)
            {
                busy[i]--;
                if (busy[i] == 0)
                {
                    free++;
                    rest[i] = 4;
                }
            }
            else if (rest[i] > 0)
            {
                rest[i]--;
            }
        }
        foreach (int i in order)
        {
            if (free > 0 && busy[i] == 0 && rest[i] == 0)
            {
                free--;
                busy[i] = 3;
                @out[i]++;
            }
        }
    }
    return @out;
}
```
