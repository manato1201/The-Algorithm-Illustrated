---
name: 混み具合の地図でばらける
category: キャラクターAI・空間AI
subcategory: 群衆・マルチエージェント
complexity: "1 歩が O(人数 + マスの数)"
summary: いま何人いるかをマスごとに数え、混んだマスを「遠い」とみなして進む道を決め、出口へ分かれさせる。
---

## 概要

全員に最短の道を教えると、同じ扉に全員が集まってしまう。混んだマスを通る費用を上げておけば、少し遠くても空いた道を選ぶ人が出てくる。1 人ずつ相手をよける計算をしなくても、数の表 1 枚だけで、群れ全体が自然に分かれていく。

## 仕組み

1. マスごとの人数を数える
2. 出口からの距離に、人数 × 重みを足した費用を作る
3. それぞれが、となりで費用の最も小さいマスへ進む

## 特性・トレードオフ

- **計算量**: 人数が何千人でも、表は 1 枚
- **調整**: 重みが大きいほど、遠回りしてもばらける

## 実装例

`densityMap([0,0,0,2,8,12,0,0,0,0,0],12,2)` の結果は `[15,7]`(図と同じ入力)。

```python
def density_map(start: list[int], steps: int, weight: int) -> list[int]:
    at = start[:]
    n = len(at)
    left = 0
    right = 0
    for t in range(steps):
        next_ = [0] * n
        for i in range(n):
            for k in range(at[i]):
                a = i + 1 + weight * (next_[i - 1] + 0 if i > 0 else 0)
                b = n - i + weight * (next_[i + 1] + 0 if i < n - 1 else 0)
                if a <= b:
                    if i == 0:
                        left += 1
                    else:
                        next_[i - 1] += 1
                elif i == n - 1:
                    right += 1
                else:
                    next_[i + 1] += 1
        at = next_
    return [left, right]
```

```typescript
function densityMap(start: number[], steps: number, weight: number): number[] {
  let at = [...start];
  const n = at.length;
  let left = 0;
  let right = 0;
  for (let t = 0; t < steps; t++) {
    const next = Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < at[i]; k++) {
        const a = i + 1 + weight * (i > 0 ? next[i - 1] + 0 : 0);
        const b = n - i + weight * (i < n - 1 ? next[i + 1] + 0 : 0);
        if (a <= b) {
          if (i === 0) {
            left++;
          } else {
            next[i - 1]++;
          }
        } else if (i === n - 1) {
          right++;
        } else {
          next[i + 1]++;
        }
      }
    }
    at = next;
  }
  return [left, right];
}
```

```cpp
#include <vector>

std::vector<int> densityMap(const std::vector<int>& start, int steps, int weight) {
    std::vector<int> at = start;
    int n = (int)at.size();
    int left = 0;
    int right = 0;
    for (int t = 0; t < steps; t++) {
        std::vector<int> next(n, 0);
        for (int i = 0; i < n; i++) {
            for (int k = 0; k < at[i]; k++) {
                int a = i + 1 + weight * (i > 0 ? next[i - 1] + 0 : 0);
                int b = n - i + weight * (i < n - 1 ? next[i + 1] + 0 : 0);
                if (a <= b) {
                    if (i == 0) {
                        left++;
                    } else {
                        next[i - 1]++;
                    }
                } else if (i == n - 1) {
                    right++;
                } else {
                    next[i + 1]++;
                }
            }
        }
        at = next;
    }
    return std::vector<int>{left, right};
}
```

```rust
fn density_map(start: &[i32], steps: i32, weight: i32) -> Vec<i32> {
    let mut at = start.to_vec();
    let n = at.len() as i32;
    let mut left: i32 = 0;
    let mut right: i32 = 0;
    for t in 0..steps {
        let mut next = vec![0; n as usize];
        for i in 0..n {
            for k in 0..at[i as usize] {
                let a = i + 1 + weight * (if i > 0 { next[(i - 1) as usize] + 0 } else { 0 });
                let b = n - i + weight * (if i < n - 1 { next[(i + 1) as usize] + 0 } else { 0 });
                if a <= b {
                    if i == 0 {
                        left += 1;
                    } else {
                        next[(i - 1) as usize] += 1;
                    }
                } else if i == n - 1 {
                    right += 1;
                } else {
                    next[(i + 1) as usize] += 1;
                }
            }
        }
        at = next.clone();
    }
    vec![left, right]
}
```

```csharp
static List<int> DensityMap(List<int> start, int steps, int weight)
{
    var at = new List<int>(start);
    int n = at.Count;
    int left = 0;
    int right = 0;
    for (int t = 0; t < steps; t++)
    {
        List<int> next = Enumerable.Repeat(0, n).ToList();
        for (int i = 0; i < n; i++)
        {
            for (int k = 0; k < at[i]; k++)
            {
                int a = i + 1 + weight * (i > 0 ? next[i - 1] + 0 : 0);
                int b = n - i + weight * (i < n - 1 ? next[i + 1] + 0 : 0);
                if (a <= b)
                {
                    if (i == 0)
                    {
                        left++;
                    }
                    else
                    {
                        next[i - 1]++;
                    }
                }
                else if (i == n - 1)
                {
                    right++;
                }
                else
                {
                    next[i + 1]++;
                }
            }
        }
        at = next;
    }
    return new List<int> { left, right };
}
```
