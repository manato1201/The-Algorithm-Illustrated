---
name: 最長共通増加部分列
category: 動的計画法
subcategory: 数列・部分列
complexity: O(m × n)
summary: "2 つの数の列に共通していて、しかもだんだん大きくなる、いちばん長い部分列を、1 本の表だけで求める。"
---

## 概要

最長共通部分列と最長増加部分列を、別々に解いて組み合わせてもうまくいかない。2005 年ごろ、2 つの条件を同時に扱い、「いまの数より小さい、これまでの最良」を持ち歩くことで、2 重のくり返しだけで解く方法が知られるようになった。遺伝子の並びの比較などで使われる。

## 仕組み

1. 表[j] = b の j 番目で終わる、共通で増加する列の最長
2. a の数 x を 1 つ取り、b を左から見る
3. b[j] が x より小さければ、使える最良として覚える
4. b[j] が x と同じなら、最良 + 1 に書きかえる

## 特性・トレードオフ

- **順番の意味**: x より小さい所だけを通ってきたので、増加が保証される

## 実装例

`lcis([3,4,9,1,5,6],[5,3,8,4,9,1,5,6])` の結果は `4`(図と同じ入力)。

```python
def lcis(a: list[int], b: list[int]) -> int:
    n = len(b)
    len_ = [0] * n
    for i in range(len(a)):
        best = 0
        for j in range(n):
            if b[j] == a[i] and best + 1 > len_[j]:
                len_[j] = best + 1
            elif b[j] < a[i] and len_[j] > best:
                best = len_[j]
    return max(len_)
```

```typescript
function lcis(a: number[], b: number[]): number {
  const n = b.length;
  const len = Array<number>(n).fill(0);
  for (let i = 0; i < a.length; i++) {
    let best = 0;
    for (let j = 0; j < n; j++) {
      if (b[j] === a[i] && best + 1 > len[j]) {
        len[j] = best + 1;
      } else if (b[j] < a[i] && len[j] > best) {
        best = len[j];
      }
    }
  }
  return Math.max(...len);
}
```

```cpp
#include <algorithm>
#include <vector>

int lcis(const std::vector<int>& a, const std::vector<int>& b) {
    int n = (int)b.size();
    std::vector<int> len(n, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        int best = 0;
        for (int j = 0; j < n; j++) {
            if (b[j] == a[i] && best + 1 > len[j]) {
                len[j] = best + 1;
            } else if (b[j] < a[i] && len[j] > best) {
                best = len[j];
            }
        }
    }
    return *std::max_element(len.begin(), len.end());
}
```

```rust
fn lcis(a: &[i32], b: &[i32]) -> i32 {
    let n = b.len() as i32;
    let mut len = vec![0; n as usize];
    for i in 0..a.len() as i32 {
        let mut best: i32 = 0;
        for j in 0..n {
            if b[j as usize] == a[i as usize] && best + 1 > len[j as usize] {
                len[j as usize] = best + 1;
            } else if b[j as usize] < a[i as usize] && len[j as usize] > best {
                best = len[j as usize];
            }
        }
    }
    *len.iter().max().unwrap()
}
```

```csharp
static int Lcis(List<int> a, List<int> b)
{
    int n = b.Count;
    List<int> len = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < a.Count; i++)
    {
        int best = 0;
        for (int j = 0; j < n; j++)
        {
            if (b[j] == a[i] && best + 1 > len[j])
            {
                len[j] = best + 1;
            }
            else if (b[j] < a[i] && len[j] > best)
            {
                best = len[j];
            }
        }
    }
    return len.Max();
}
```
