---
name: 鳩の巣原理で倍数の区間を見つける
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: n 個の整数の中には、合計が n の倍数になる連続した区間が必ずある。累積和の余りの重なりから見つける。
---

## 概要

「9 個の穴に 10 羽の鳩を入れれば、どこかに 2 羽いる」という当たり前の事実が、驚くほど強い証明になる。先頭からの合計は 0 個目を含めて n+1 個あるのに、余りは n 種類しかない。同じ余りが 2 つあれば、その間の合計は n の倍数になる。

## 仕組み

1. 先頭からの合計を、n で割った余りで記録する
2. 同じ余りが前にもあれば、その間の区間が答え
3. 遅くとも n 個目までに、必ず見つかる

## 特性・トレードオフ

- **計算量**: O(n)。必ず答えがある
- **歴史**: ディリクレが 1834 年に使ったことから、引き出し論法とも呼ばれる

## 実装例

`divisibleSegment([4,9,2,8,5,7])` の結果は `[1,5]`(図と同じ入力)。

```python
def divisible_segment(data: list[int]) -> list[int]:
    n = len(data)
    first = [-1] * n
    s = 0
    first[0] = 0
    for i in range(n):
        s = (s + data[i]) % n
        if first[s] >= 0:
            return [first[s], i + 1]
        first[s] = i + 1
    return []
```

```typescript
function divisibleSegment(data: number[]): number[] {
  const n = data.length;
  const first = Array<number>(n).fill(-1);
  let s = 0;
  first[0] = 0;
  for (let i = 0; i < n; i++) {
    s = (s + data[i]) % n;
    if (first[s] >= 0) {
      return [first[s], i + 1];
    }
    first[s] = i + 1;
  }
  return [];
}
```

```cpp
#include <vector>

std::vector<int> divisibleSegment(const std::vector<int>& data) {
    int n = (int)data.size();
    std::vector<int> first(n, -1);
    int s = 0;
    first[0] = 0;
    for (int i = 0; i < n; i++) {
        s = (s + data[i]) % n;
        if (first[s] >= 0) {
            return std::vector<int>{first[s], i + 1};
        }
        first[s] = i + 1;
    }
    return std::vector<int>{};
}
```

```rust
fn divisible_segment(data: &[i32]) -> Vec<i32> {
    let n = data.len() as i32;
    let mut first = vec![-1; n as usize];
    let mut s: i32 = 0;
    first[0] = 0;
    for i in 0..n {
        s = (s + data[i as usize]) % n;
        if first[s as usize] >= 0 {
            return vec![first[s as usize], i + 1];
        }
        first[s as usize] = i + 1;
    }
    vec![]
}
```

```csharp
static List<int> DivisibleSegment(List<int> data)
{
    int n = data.Count;
    List<int> first = Enumerable.Repeat(-1, n).ToList();
    int s = 0;
    first[0] = 0;
    for (int i = 0; i < n; i++)
    {
        s = (s + data[i]) % n;
        if (first[s] >= 0)
        {
            return new List<int> { first[s], i + 1 };
        }
        first[s] = i + 1;
    }
    return new List<int>();
}
```
