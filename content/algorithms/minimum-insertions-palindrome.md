---
name: 回文にする最少の挿入
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 文字を足して回文にするとき、足す数の最小を求める。
---

## 概要

両端の文字が同じなら、その 2 文字はもう対になっているので、内側だけを考えればよい。違うなら、どちらか片方の相手を反対側に足す。短い区間から順に埋めていく、区間の動的計画法の入り口。

## 仕組み

1. 長さ 1 の区間は 0 とする
2. 両端が同じなら、内側の答えをそのまま使う
3. 違うなら「左を除いた区間」「右を除いた区間」の小さい方に 1 を足す

## 特性・トレードオフ

- **計算量**: 区間の数だけの O(n²)
- **関係**: 文字数 − 最長の回文部分列 と等しい
- **削除でも**: 消して回文にする最少の数も、同じ値になる

## 実装例

`minInsertions("google")` の結果は `2`(図と同じ入力)。

```python
def min_insertions(s: str) -> int:
    n = len(s)
    need = [[0] * n for _ in range(n)]
    for len_ in range(2, n + 1):
        i = 0
        while i + len_ <= n:
            j = i + len_ - 1
            if s[i] == s[j]:
                need[i][j] = need[i + 1][j - 1] if len_ > 2 else 0
            else:
                need[i][j] = min(need[i + 1][j], need[i][j - 1]) + 1
            i += 1
    return need[0][n - 1]
```

```typescript
function minInsertions(s: string): number {
  const n = s.length;
  const need = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) {
        need[i][j] = len > 2 ? need[i + 1][j - 1] : 0;
      } else {
        need[i][j] = Math.min(need[i + 1][j], need[i][j - 1]) + 1;
      }
    }
  }
  return need[0][n - 1];
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int minInsertions(const std::string& s) {
    int n = (int)s.size();
    std::vector<std::vector<int>> need(n, std::vector<int>(n, 0));
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len <= n; i++) {
            int j = i + len - 1;
            if (s[i] == s[j]) {
                need[i][j] = len > 2 ? need[i + 1][j - 1] : 0;
            } else {
                need[i][j] = std::min(need[i + 1][j], need[i][j - 1]) + 1;
            }
        }
    }
    return need[0][n - 1];
}
```

```rust
fn min_insertions(s: &str) -> i32 {
    let n = s.len() as i32;
    let mut need = vec![vec![0; n as usize]; n as usize];
    for len in 2..=n {
        let mut i: i32 = 0;
        while i + len <= n {
            let j = i + len - 1;
            if s.as_bytes()[i as usize] as char == s.as_bytes()[j as usize] as char {
                need[i as usize][j as usize] = if len > 2 { need[(i + 1) as usize][(j - 1) as usize] } else { 0 };
            } else {
                need[i as usize][j as usize] = need[(i + 1) as usize][j as usize].min(need[i as usize][(j - 1) as usize]) + 1;
            }
            i += 1;
        }
    }
    need[0][(n - 1) as usize]
}
```

```csharp
static int MinInsertions(string s)
{
    int n = s.Length;
    List<List<int>> need = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int len = 2; len <= n; len++)
    {
        for (int i = 0; i + len <= n; i++)
        {
            int j = i + len - 1;
            if (s[i] == s[j])
            {
                need[i][j] = len > 2 ? need[i + 1][j - 1] : 0;
            }
            else
            {
                need[i][j] = Math.Min(need[i + 1][j], need[i][j - 1]) + 1;
            }
        }
    }
    return need[0][n - 1];
}
```
