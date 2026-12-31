---
name: 階段の上り方
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n × 1 歩の種類)
summary: "1 段か 2 段ずつ上るとき、上まで行く方法は何通りあるか。"
---

## 概要

動的計画法の最初の例としてよく使われる。最後の 1 歩だけを考えると、「1 段下から来た」か「2 段下から来た」のどちらか。だから通り数は前の 2 つの和になり、フィボナッチ数が出てくる。

## 仕組み

1. 0 段目は「何もしない」の 1 通り
2. n 段目 = 1 段下の通り数 + 2 段下の通り数
3. 下から順に足していく

## 特性・トレードオフ

- **計算量**: 段の数だけ足せばよい
- **なぜ再帰だけだと遅いか**: 同じ段を何度も数え直し、指数的に増える
- **一般化**: 歩幅の種類を増やすと、コインの数え上げと似た形になる

## 実装例

`climb(8,[1,2])` の結果は `34`(図と同じ入力)。

```python
def climb(n: int, steps: list[int]) -> int:
    ways = [0] * (n + 1)
    ways[0] = 1
    for i in range(1, n + 1):
        for s in steps:
            if i >= s:
                ways[i] += ways[i - s]
    return ways[n]
```

```typescript
function climb(n: number, steps: number[]): number {
  const ways = Array<number>(n + 1).fill(0);
  ways[0] = 1;
  for (let i = 1; i <= n; i++) {
    for (const s of steps) {
      if (i >= s) {
        ways[i] += ways[i - s];
      }
    }
  }
  return ways[n];
}
```

```cpp
#include <vector>

int climb(int n, const std::vector<int>& steps) {
    std::vector<int> ways(n + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= n; i++) {
        for (int s : steps) {
            if (i >= s) {
                ways[i] += ways[i - s];
            }
        }
    }
    return ways[n];
}
```

```rust
fn climb(n: i32, steps: &[i32]) -> i32 {
    let mut ways = vec![0; (n + 1) as usize];
    ways[0] = 1;
    for i in 1..=n {
        for &s in steps {
            if i >= s {
                ways[i as usize] += ways[(i - s) as usize];
            }
        }
    }
    ways[n as usize]
}
```

```csharp
static int Climb(int n, List<int> steps)
{
    List<int> ways = Enumerable.Repeat(0, n + 1).ToList();
    ways[0] = 1;
    for (int i = 1; i <= n; i++)
    {
        foreach (int s in steps)
        {
            if (i >= s)
            {
                ways[i] += ways[i - s];
            }
        }
    }
    return ways[n];
}
```
