---
name: ビット数の数え上げ
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 0からnまでの各数の二進表記に含まれる1の個数を、右シフトの漸化式で一括して求める。
---

## 概要

0からnまでのすべての数について、二進表記中の1の個数(ポップカウント)を求める問題。1つずつ数えると全体で O(n log n) かかるが、「iを右に1ビットずらした数の答えに、最下位ビットを足す」という漸化式を使えば、既に求めた答えの再利用で O(n) になる。小さいDPの再利用が効く最小の例であり、ビット演算との組み合わせの入門にもなる。

## 仕組み

1. `ans[0] = 0` とする。
2. i >= 1 について、`ans[i] = ans[i >> 1] + (i & 1)`。右シフトで最下位ビットを落とした数の答えに、そのビット分を足す。
3. `i >> 1` はiより小さいため、iの小さい順に計算すれば参照先は常に計算済みである。
4. `ans` 全体が答えになる。

## 特性・トレードオフ

- **計算量**: O(n)時間、答えの配列として O(n)メモリ。これ以上は出力サイズ自体が下限になる。
- **別の漸化式もある**: `ans[i] = ans[i & (i-1)] + 1`(最下位の1を消す)でも同じく O(n) で求まる。
- **単体なら組み込み命令**: 1つの数のポップカウントは多くの言語に組み込みがあり高速だが、範囲全体では漸化式の再利用が効く。

## 使うときの注意

右シフトは符号なしの非負整数を前提とする。負の数を含む範囲では二進表記の定義自体を決める必要がある。

## 実装例

```python
def count_bits(n: int) -> list[int]:
    ans = [0] * (n + 1)
    for i in range(1, n + 1):
        # 右シフトした数の答えに最下位ビットを足す
        ans[i] = ans[i >> 1] + (i & 1)
    return ans
```

```typescript
function countBits(n: number): number[] {
  const ans = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    // 右シフトした数の答えに最下位ビットを足す
    ans[i] = ans[i >> 1] + (i & 1);
  }
  return ans;
}
```

```cpp
#include <vector>

std::vector<int> countBits(int n) {
    std::vector<int> ans(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        // 右シフトした数の答えに最下位ビットを足す
        ans[i] = ans[i >> 1] + (i & 1);
    }
    return ans;
}
```

```rust
fn count_bits(n: usize) -> Vec<i32> {
    let mut ans = vec![0i32; n + 1];
    for i in 1..=n {
        // 右シフトした数の答えに最下位ビットを足す
        ans[i] = ans[i >> 1] + (i & 1) as i32;
    }
    ans
}
```

```csharp
static int[] CountBits(int n)
{
    var ans = new int[n + 1];
    for (int i = 1; i <= n; i++)
    {
        // 右シフトした数の答えに最下位ビットを足す
        ans[i] = ans[i >> 1] + (i & 1);
    }
    return ans;
}
```
