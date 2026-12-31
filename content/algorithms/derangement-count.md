---
name: かくらん順列(だれも自分のに当たらない)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: プレゼント交換で、全員が自分以外の物を受け取る配り方の数を、1 人分と 2 人分前の答えから求める。
---

## 概要

1708 年、モンモールがカードの賭けの本に載せた問い。「n 組のカードを切って、同じ番号が 1 度も重ならない見込みはどれだけか」。オイラーやベルヌーイも取り組んだ。人数が増えても見込みは 0 にも 1 にもならず、約 36.8%(1 ÷ e)に落ち着くのが不思議な所。

## 仕組み

1. 1 人目が k さんの物を受け取る。k の選び方は n − 1 通り
2. k さんが 1 人目の物を受け取るなら、残り n − 2 人の問題
3. そうでなければ、残り n − 1 人の問題と同じ形
4. D(n) = (n − 1) × (D(n − 1) + D(n − 2))

## 特性・トレードオフ

- **割合**: D(n) ÷ n! は、すぐに 1 ÷ e に近づく

## 実装例

`derange(8)` の結果は `[1,0,1,2,9,44,265,1854,14833]`(図と同じ入力)。

```python
def derange(n: int) -> list[int]:
    d = [1, 0]
    all = 1.0
    for i in range(2, n + 1):
        d.append((i - 1) * (d[i - 1] + d[i - 2]))
        all *= i
    return d
```

```typescript
function derange(n: number): number[] {
  const d = [1, 0];
  let all = 1.0;
  for (let i = 2; i <= n; i++) {
    d.push((i - 1) * (d[i - 1] + d[i - 2]));
    all *= i;
  }
  return d;
}
```

```cpp
#include <vector>

std::vector<int> derange(int n) {
    std::vector<int> d = {1, 0};
    double all = 1.0;
    for (int i = 2; i <= n; i++) {
        d.push_back((i - 1) * (d[i - 1] + d[i - 2]));
        all *= i;
    }
    return d;
}
```

```rust
fn derange(n: i32) -> Vec<i32> {
    let mut d = vec![1, 0];
    let mut all: f64 = 1.0;
    for i in 2..=n {
        d.push((i - 1) * (d[(i - 1) as usize] + d[(i - 2) as usize]));
        all *= i as f64;
    }
    d
}
```

```csharp
static List<int> Derange(int n)
{
    var d = new List<int> { 1, 0 };
    double all = 1.0;
    for (int i = 2; i <= n; i++)
    {
        d.Add((i - 1) * (d[i - 1] + d[i - 2]));
        all *= i;
    }
    return d;
}
```
