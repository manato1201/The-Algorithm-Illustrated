---
name: 自分以外の積
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、答え配列を除く追加メモリO(1)
summary: 各要素について自分以外の全要素の積を、割り算を使わず左からの積と右からの積で求める。
---

## 概要

各位置について「自分以外の全要素の積」を求める問題である。全体の積を各要素で割れば簡単だが、0が含まれると割り算が壊れ、そもそも割り算禁止という条件が付くことが多い。左側の積と右側の積を別々に用意して掛け合わせれば、0があっても正しく、O(n)時間で求められる。

## 仕組み

1. 答え配列の各位置に、まず「左側の要素すべての積」を書く。左から累積を保持しながら1回走査する
2. 次に右から走査し、「右側の要素すべての積」を各位置に掛け合わせる
3. これで各位置は 左の積 × 右の積 = 自分以外の積 になる
4. 右側の積は変数1つで保持できるため、答え配列以外の追加メモリはO(1)

## 特性・トレードオフ

- **計算量**: O(n)時間。答え配列を除く追加メモリはO(1)
- **0の扱い**: 0が1個あれば、その位置以外はすべて0になり、0の位置は残りの積になる。0が2個以上あれば全位置が0。割り算方式と違い、場合分けなしで自然に処理できる
- **オーバーフロー**: 積は急速に大きくなるため、実務では桁あふれに注意が要る。問題の制約で剰余を取る指定がある場合は、各段階で剰余を取る
- **考え方の一般化**: 「左からの累積」と「右からの累積」を組み合わせる手法は、結合法則を満たし単位元を持つ演算(最大値など)であれば、逆元がなくても応用できる

## 実装例

```python
def product_except_self(arr: list[int]) -> list[int]:
    n = len(arr)
    result = [1] * n
    acc = 1
    for i in range(n):  # 左側の積を書く
        result[i] = acc
        acc *= arr[i]
    acc = 1
    for i in range(n - 1, -1, -1):  # 右側の積を掛ける
        result[i] *= acc
        acc *= arr[i]
    return result
```

```typescript
function productExceptSelf(arr: number[]): number[] {
  const n = arr.length;
  const result = new Array<number>(n).fill(1);
  let acc = 1;
  for (let i = 0; i < n; i++) {
    // 左側の積を書く
    result[i] = acc;
    acc *= arr[i];
  }
  acc = 1;
  for (let i = n - 1; i >= 0; i--) {
    // 右側の積を掛ける
    result[i] *= acc;
    acc *= arr[i];
  }
  return result;
}
```

```cpp
#include <vector>

std::vector<int> productExceptSelf(const std::vector<int>& arr) {
    int n = static_cast<int>(arr.size());
    std::vector<int> result(n, 1);
    int acc = 1;
    for (int i = 0; i < n; i++) {  // 左側の積を書く
        result[i] = acc;
        acc *= arr[i];
    }
    acc = 1;
    for (int i = n - 1; i >= 0; i--) {  // 右側の積を掛ける
        result[i] *= acc;
        acc *= arr[i];
    }
    return result;
}
```

```rust
fn product_except_self(arr: &[i32]) -> Vec<i32> {
    let n = arr.len();
    let mut result = vec![1; n];
    let mut acc = 1;
    for i in 0..n {
        // 左側の積を書く
        result[i] = acc;
        acc *= arr[i];
    }
    acc = 1;
    for i in (0..n).rev() {
        // 右側の積を掛ける
        result[i] *= acc;
        acc *= arr[i];
    }
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] ProductExceptSelf(int[] arr)
{
    int n = arr.Length;
    var result = new int[n];
    int acc = 1;
    for (int i = 0; i < n; i++) // 左側の積を書く
    {
        result[i] = acc;
        acc *= arr[i];
    }
    acc = 1;
    for (int i = n - 1; i >= 0; i--) // 右側の積を掛ける
    {
        result[i] *= acc;
        acc *= arr[i];
    }
    return result;
}
```
