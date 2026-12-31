---
name: オイラー数(上がる所の数え上げ)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: "1〜n の並べ方のうち、「前より大きくなる所」がちょうど k か所ある物が何通りあるかを、三角形の表で求める。"
---

## 概要

1755 年、オイラーがべき乗の和を調べる中で見つけた数。1 つ大きい数を並びに差し込むとき、上がる所の真ん中か左端なら上がる所の数は変わらず、それ以外なら 1 つ増える。左右が対称の、きれいな三角形になり、カードを切ったときの「続きの本数」の調べにも出てくる。

## 仕組み

1. n を差し込んで上がる所が増えない場所は k + 1 か所
2. 増える場所は n − k か所
3. A(n, k) = (k + 1) × A(n−1, k) + (n − k) × A(n−1, k−1)

## 特性・トレードオフ

- **横の合計**: n!
- **形**: 並べ方が増えると、つりがね形に近づく

## 実装例

`eulerian(5)` の結果は `[1,26,66,26,1]`(図と同じ入力)。

```python
def eulerian(n: int) -> list[int]:
    a = [[0] * n for _ in range(n)]
    a[0][0] = 1
    for i in range(1, n):
        for k in range(i + 1):
            a[i][k] = (k + 1) * a[i - 1][k]
            if k > 0:
                a[i][k] += (i + 1 - k) * a[i - 1][k - 1]
    return a[n - 1]
```

```typescript
function eulerian(n: number): number[] {
  const a = Array.from({ length: n }, () => Array<number>(n).fill(0));
  a[0][0] = 1;
  for (let i = 1; i < n; i++) {
    for (let k = 0; k <= i; k++) {
      a[i][k] = (k + 1) * a[i - 1][k];
      if (k > 0) {
        a[i][k] += (i + 1 - k) * a[i - 1][k - 1];
      }
    }
  }
  return a[n - 1];
}
```

```cpp
#include <vector>

std::vector<int> eulerian(int n) {
    std::vector<std::vector<int>> a(n, std::vector<int>(n, 0));
    a[0][0] = 1;
    for (int i = 1; i < n; i++) {
        for (int k = 0; k <= i; k++) {
            a[i][k] = (k + 1) * a[i - 1][k];
            if (k > 0) {
                a[i][k] += (i + 1 - k) * a[i - 1][k - 1];
            }
        }
    }
    return a[n - 1];
}
```

```rust
fn eulerian(n: i32) -> Vec<i32> {
    let mut a = vec![vec![0; n as usize]; n as usize];
    a[0][0] = 1;
    for i in 1..n {
        for k in 0..=i {
            a[i as usize][k as usize] = (k + 1) * a[(i - 1) as usize][k as usize];
            if k > 0 {
                a[i as usize][k as usize] += (i + 1 - k) * a[(i - 1) as usize][(k - 1) as usize];
            }
        }
    }
    a[(n - 1) as usize].clone()
}
```

```csharp
static List<int> Eulerian(int n)
{
    List<List<int>> a = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    a[0][0] = 1;
    for (int i = 1; i < n; i++)
    {
        for (int k = 0; k <= i; k++)
        {
            a[i][k] = (k + 1) * a[i - 1][k];
            if (k > 0)
            {
                a[i][k] += (i + 1 - k) * a[i - 1][k - 1];
            }
        }
    }
    return a[n - 1];
}
```
