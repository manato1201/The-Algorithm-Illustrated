---
name: モツキン数
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 円の上の点を、交わらない線で結ぶ方法の数。「右上・右・右下」の 3 つの動きで、地面にもぐらず 0 に戻る道の数でもある。
---

## 概要

1948 年、モツキンが、円の上の点を交わらない線で結ぶ方法を数えた。カタラン数の「上と下」だけの道に、「まっすぐ」を加えた物と考えると、同じ表の形で数えられる。RNA のように、折れ曲がって自分とくっつく分子の形の数え方にも現れる。

## 仕組み

1. 表[歩数][高さ] に、道の数を入れる
2. 下・同じ・上 の 3 つから来た数を足す
3. 高さは 0 より下にならない
4. 高さ 0 に戻った数が答え

## 特性・トレードオフ

- **式**: M(n) = M(n−1) + Σ M(k) M(n−2−k)

## 実装例

`motzkin(7)` の結果は `[1,1,2,4,9,21,51,127]`(図と同じ入力)。

```python
def motzkin(n: int) -> list[int]:
    t = [[0] * (n + 1) for _ in range(n + 1)]
    out = [1]
    t[0][0] = 1
    for i in range(1, n + 1):
        for h in range(n + 1):
            t[i][h] = t[i - 1][h]
            if h > 0:
                t[i][h] += t[i - 1][h - 1]
            if h < n:
                t[i][h] += t[i - 1][h + 1]
        out.append(t[i][0])
    return out
```

```typescript
function motzkin(n: number): number[] {
  const t = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  const out = [1];
  t[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let h = 0; h <= n; h++) {
      t[i][h] = t[i - 1][h];
      if (h > 0) {
        t[i][h] += t[i - 1][h - 1];
      }
      if (h < n) {
        t[i][h] += t[i - 1][h + 1];
      }
    }
    out.push(t[i][0]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> motzkin(int n) {
    std::vector<std::vector<int>> t(n + 1, std::vector<int>(n + 1, 0));
    std::vector<int> out = {1};
    t[0][0] = 1;
    for (int i = 1; i <= n; i++) {
        for (int h = 0; h <= n; h++) {
            t[i][h] = t[i - 1][h];
            if (h > 0) {
                t[i][h] += t[i - 1][h - 1];
            }
            if (h < n) {
                t[i][h] += t[i - 1][h + 1];
            }
        }
        out.push_back(t[i][0]);
    }
    return out;
}
```

```rust
fn motzkin(n: i32) -> Vec<i32> {
    let mut t = vec![vec![0; (n + 1) as usize]; (n + 1) as usize];
    let mut out = vec![1];
    t[0][0] = 1;
    for i in 1..=n {
        for h in 0..=n {
            t[i as usize][h as usize] = t[(i - 1) as usize][h as usize];
            if h > 0 {
                t[i as usize][h as usize] += t[(i - 1) as usize][(h - 1) as usize];
            }
            if h < n {
                t[i as usize][h as usize] += t[(i - 1) as usize][(h + 1) as usize];
            }
        }
        out.push(t[i as usize][0]);
    }
    out
}
```

```csharp
static List<int> Motzkin(int n)
{
    List<List<int>> t = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    var @out = new List<int> { 1 };
    t[0][0] = 1;
    for (int i = 1; i <= n; i++)
    {
        for (int h = 0; h <= n; h++)
        {
            t[i][h] = t[i - 1][h];
            if (h > 0)
            {
                t[i][h] += t[i - 1][h - 1];
            }
            if (h < n)
            {
                t[i][h] += t[i - 1][h + 1];
            }
        }
        @out.Add(t[i][0]);
    }
    return @out;
}
```
