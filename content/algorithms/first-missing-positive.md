---
name: 最小の欠けた正の数
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 数 v を v−1 番目の席に座らせていき、最初に正しい人がいない席を答えとする。
---

## 概要

「使われていない最も小さい番号」を、余分な場所を使わずに求めたい。答えは必ず 1〜n+1 の中にあるので、列そのものを座席表として使える。それぞれの数を自分の席へ入れ替えていけば、1 回の入れ替えで必ず 1 人が正しく座るので、全体でも n 回で終わる。

## 仕組み

1. いまの席の数 v が 1〜n で、自分の席にいなければ、その席の数と入れ替える
2. 正しい人が来るか、範囲の外の数が来るまでくり返す
3. 左から見て、最初に番号の合わない席が答え

## 特性・トレードオフ

- **計算量**: 入れ替えは全部で n 回以下
- **場所**: 列の中だけで済む

## 実装例

`firstMissing([4,7,1,-2,3,1,6])` の結果は `2`(図と同じ入力)。

```python
def first_missing(data: list[int]) -> int:
    a = data[:]
    n = len(a)
    for i in range(n):
        while a[i] >= 1 and a[i] <= n and a[a[i] - 1] != a[i]:
            to = a[i] - 1
            v = a[to]
            a[to] = a[i]
            a[i] = v
    k = 0
    while k < n and a[k] == k + 1:
        k += 1
    return k + 1
```

```typescript
function firstMissing(data: number[]): number {
  const a = [...data];
  const n = a.length;
  for (let i = 0; i < n; i++) {
    while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) {
      const to = a[i] - 1;
      const v = a[to];
      a[to] = a[i];
      a[i] = v;
    }
  }
  let k = 0;
  while (k < n && a[k] === k + 1) {
    k++;
  }
  return k + 1;
}
```

```cpp
#include <vector>

int firstMissing(const std::vector<int>& data) {
    std::vector<int> a = data;
    int n = (int)a.size();
    for (int i = 0; i < n; i++) {
        while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i]) {
            int to = a[i] - 1;
            int v = a[to];
            a[to] = a[i];
            a[i] = v;
        }
    }
    int k = 0;
    while (k < n && a[k] == k + 1) {
        k++;
    }
    return k + 1;
}
```

```rust
fn first_missing(data: &[i32]) -> i32 {
    let mut a = data.to_vec();
    let n = a.len() as i32;
    for i in 0..n {
        while a[i as usize] >= 1 && a[i as usize] <= n && a[(a[i as usize] - 1) as usize] != a[i as usize] {
            let to = a[i as usize] - 1;
            let v = a[to as usize];
            a[to as usize] = a[i as usize];
            a[i as usize] = v;
        }
    }
    let mut k: i32 = 0;
    while k < n && a[k as usize] == k + 1 {
        k += 1;
    }
    k + 1
}
```

```csharp
static int FirstMissing(List<int> data)
{
    var a = new List<int>(data);
    int n = a.Count;
    for (int i = 0; i < n; i++)
    {
        while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i])
        {
            int to = a[i] - 1;
            int v = a[to];
            a[to] = a[i];
            a[i] = v;
        }
    }
    int k = 0;
    while (k < n && a[k] == k + 1)
    {
        k++;
    }
    return k + 1;
}
```
