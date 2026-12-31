---
name: N50 統計量
category: バイオインフォマティクス
subcategory: ゲノムアセンブリ
complexity: O(n log n)
summary: 長い順に足していき、全体の半分に達したときの長さで、組み立ての出来を測る。
---

## 概要

組み立てた断片が何千本もあるとき、平均の長さは、短いかけらの数に大きく左右される。「全体の半分は、これ以上の長さの断片に入っている」という値なら、実際に役立つ長さが分かる。ヒトゲノムの論文でも使われ、今も標準のものさしになっている。

## 仕組み

1. 断片を長い順に並べる
2. 上から長さを足していく
3. 合計の半分に達したときの断片の長さが N50

## 特性・トレードオフ

- **注意**: 間違ってつないだ長い断片でも、値は良くなってしまう
- **仲間**: 90% に達するときの N90、使った本数の L50

## 実装例

`n50([40,20,50,30,10,60,40,30,20])` の結果は `40`(図と同じ入力)。

```python
def n50(size: list[int]) -> int:
    a = size[:]
    a.sort(key=lambda v: -v)
    total = 0
    for v in a:
        total += v
    now = 0
    for i in range(len(a)):
        now += a[i]
        if now * 2 >= total:
            return a[i]
    return 0
```

```typescript
function n50(size: number[]): number {
  const a = [...size];
  a.sort((x, y) => -x - -y);
  let total = 0;
  for (const v of a) {
    total += v;
  }
  let now = 0;
  for (let i = 0; i < a.length; i++) {
    now += a[i];
    if (now * 2 >= total) {
      return a[i];
    }
  }
  return 0;
}
```

```cpp
#include <algorithm>
#include <vector>

int n50(const std::vector<int>& size) {
    std::vector<int> a = size;
    std::stable_sort(a.begin(), a.end(), [&](const auto& x, const auto& y) { return -x < -y; });
    int total = 0;
    for (int v : a) {
        total += v;
    }
    int now = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        now += a[i];
        if (now * 2 >= total) {
            return a[i];
        }
    }
    return 0;
}
```

```rust
fn n50(size: &[i32]) -> i32 {
    let mut a = size.to_vec();
    a.sort_by_key(|&v| -v);
    let mut total: i32 = 0;
    for &v in &a {
        total += v;
    }
    let mut now: i32 = 0;
    for i in 0..a.len() as i32 {
        now += a[i as usize];
        if now * 2 >= total {
            return a[i as usize];
        }
    }
    0
}
```

```csharp
static int N50(List<int> size)
{
    var a = new List<int>(size);
    a = a.OrderBy(v => -v).ToList();
    int total = 0;
    foreach (int v in a)
    {
        total += v;
    }
    int now = 0;
    for (int i = 0; i < a.Count; i++)
    {
        now += a[i];
        if (now * 2 >= total)
        {
            return a[i];
        }
    }
    return 0;
}
```
