---
name: "1 だけの最大の長方形"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(行 × 列)
summary: 行ごとに「上へ何個 1 が続くか」の棒グラフを作り、棒グラフの中の最大の長方形を求める方法を、行の数だけくり返す。
---

## 概要

左上と右下を全部試すと、マスの数の 2 乗以上の手間がかかる。だが、長方形の下の辺がどの行にあるかで場合分けすると、それぞれが「棒グラフの中の最大の長方形」という、もう解き方の分かった問題になる。難しい問題を、知っている問題に直す良い例。

## 仕組み

1. 行ごとに、上へ続く 1 の数を高さとして更新する(0 なら 0 に戻す)
2. 高さの列で、最大の長方形を単調な積み重ねで求める
3. 全部の行での最大が答え

## 特性・トレードオフ

- **仲間**: 正方形だけでよいなら、もっと短い DP で済む

## 実装例

`maximalRectangle([[1,0,1,1,0,1],[1,1,1,1,1,0],[0,1,1,1,1,1],[1,1,1,1,1,1],[1,0,0,1,0,1]])` の結果は `12`(図と同じ入力)。

```python
def maximal_rectangle(a: list[list[int]]) -> int:
    n = len(a)
    m = len(a[0])
    high = [0] * m
    best = 0
    for r in range(n):
        for c in range(m):
            high[c] = high[c] + 1 if a[r][c] == 1 else 0
        stack: list[int] = []
        for c in range(m + 1):
            h = 0 if c == m else high[c]
            while len(stack) > 0 and high[stack[len(stack) - 1]] >= h:
                top = stack.pop()
                left = stack[len(stack) - 1] + 1 if len(stack) > 0 else 0
                if high[top] * (c - left) > best:
                    best = high[top] * (c - left)
            stack.append(c)
    return best
```

```typescript
function maximalRectangle(a: number[][]): number {
  const n = a.length;
  const m = a[0].length;
  const high = Array<number>(m).fill(0);
  let best = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) {
      high[c] = a[r][c] === 1 ? high[c] + 1 : 0;
    }
    const stack: number[] = [];
    for (let c = 0; c <= m; c++) {
      const h = c === m ? 0 : high[c];
      while (stack.length > 0 && high[stack[stack.length - 1]] >= h) {
        const top = stack.pop()!;
        const left = stack.length > 0 ? stack[stack.length - 1] + 1 : 0;
        if (high[top] * (c - left) > best) {
          best = high[top] * (c - left);
        }
      }
      stack.push(c);
    }
  }
  return best;
}
```

```cpp
#include <vector>

int maximalRectangle(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    int m = (int)a[0].size();
    std::vector<int> high(m, 0);
    int best = 0;
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < m; c++) {
            high[c] = a[r][c] == 1 ? high[c] + 1 : 0;
        }
        std::vector<int> stack;
        for (int c = 0; c <= m; c++) {
            int h = c == m ? 0 : high[c];
            while ((int)stack.size() > 0 && high[stack[(int)stack.size() - 1]] >= h) {
                int top = stack.back();
                stack.pop_back();
                int left = (int)stack.size() > 0 ? stack[(int)stack.size() - 1] + 1 : 0;
                if (high[top] * (c - left) > best) {
                    best = high[top] * (c - left);
                }
            }
            stack.push_back(c);
        }
    }
    return best;
}
```

```rust
fn maximal_rectangle(a: &[Vec<i32>]) -> i32 {
    let n = a.len() as i32;
    let m = a[0].len() as i32;
    let mut high = vec![0; m as usize];
    let mut best: i32 = 0;
    for r in 0..n {
        for c in 0..m {
            high[c as usize] = if a[r as usize][c as usize] == 1 { high[c as usize] + 1 } else { 0 };
        }
        let mut stack: Vec<i32> = vec![];
        for c in 0..=m {
            let h = if c == m { 0 } else { high[c as usize] };
            while stack.len() as i32 > 0 && high[stack[(stack.len() as i32 - 1) as usize] as usize] >= h {
                let top = stack.pop().unwrap();
                let left = if stack.len() as i32 > 0 { stack[(stack.len() as i32 - 1) as usize] + 1 } else { 0 };
                if high[top as usize] * (c - left) > best {
                    best = high[top as usize] * (c - left);
                }
            }
            stack.push(c);
        }
    }
    best
}
```

```csharp
static int MaximalRectangle(List<List<int>> a)
{
    int n = a.Count;
    int m = a[0].Count;
    List<int> high = Enumerable.Repeat(0, m).ToList();
    int best = 0;
    for (int r = 0; r < n; r++)
    {
        for (int c = 0; c < m; c++)
        {
            high[c] = a[r][c] == 1 ? high[c] + 1 : 0;
        }
        var stack = new List<int>();
        for (int c = 0; c <= m; c++)
        {
            int h = c == m ? 0 : high[c];
            while (stack.Count > 0 && high[stack[stack.Count - 1]] >= h)
            {
                int top = stack[^1];
                stack.RemoveAt(stack.Count - 1);
                int left = stack.Count > 0 ? stack[stack.Count - 1] + 1 : 0;
                if (high[top] * (c - left) > best)
                {
                    best = high[top] * (c - left);
                }
            }
            stack.Add(c);
        }
    }
    return best;
}
```
