---
name: ルーンのアルゴリズム
category: 数論・暗号
subcategory: 高速演算
complexity: O(桁数)
summary: 番号の打ち間違いを見つける、最後の 1 桁の決め方。
---

## 概要

カード番号を 1 桁打ち間違えたとき、すぐに気づきたい。1 つおきに 2 倍して足し、10 で割り切れるようにしておくと、1 桁の間違いは全部、隣どうしの入れ替えもほとんど見つかる。1954 年に考えられ、いまも使われる。

## 仕組み

1. 右から数えて、1 つおきの桁を 2 倍する
2. 2 桁になったら 9 を引く(各桁の和と同じ)
3. 全部足して 10 で割り切れれば正しい

## 特性・トレードオフ

- **見つかる**: 1 桁の間違いはすべて
- **見つからない**: 0 と 9 が隣どうしで入れ替わった場合
- **目的**: 打ち間違いの検査。偽造を防ぐ力はない

## 実装例

`luhn([7,9,9,2,7,3,9,8,7,1,3])` の結果は `true`(図と同じ入力)。

```python
def luhn(digits: list[int]) -> bool:
    total = 0
    n = len(digits)
    for i in range(n - 1, -1, -1):
        v = digits[i]
        if (n - 1 - i) % 2 == 1:
            v *= 2
            if v > 9:
                v -= 9
        total += v
    return total % 10 == 0
```

```typescript
function luhn(digits: number[]): boolean {
  let total = 0;
  const n = digits.length;
  for (let i = n - 1; i >= 0; i--) {
    let v = digits[i];
    if ((n - 1 - i) % 2 === 1) {
      v *= 2;
      if (v > 9) {
        v -= 9;
      }
    }
    total += v;
  }
  return total % 10 === 0;
}
```

```cpp
#include <vector>

bool luhn(const std::vector<int>& digits) {
    int total = 0;
    int n = (int)digits.size();
    for (int i = n - 1; i >= 0; i--) {
        int v = digits[i];
        if ((n - 1 - i) % 2 == 1) {
            v *= 2;
            if (v > 9) {
                v -= 9;
            }
        }
        total += v;
    }
    return total % 10 == 0;
}
```

```rust
fn luhn(digits: &[i32]) -> bool {
    let mut total: i32 = 0;
    let n = digits.len() as i32;
    for i in (0..=n - 1).rev() {
        let mut v = digits[i as usize];
        if (n - 1 - i) % 2 == 1 {
            v *= 2;
            if v > 9 {
                v -= 9;
            }
        }
        total += v;
    }
    total % 10 == 0
}
```

```csharp
static bool Luhn(List<int> digits)
{
    int total = 0;
    int n = digits.Count;
    for (int i = n - 1; i >= 0; i--)
    {
        int v = digits[i];
        if ((n - 1 - i) % 2 == 1)
        {
            v *= 2;
            if (v > 9)
            {
                v -= 9;
            }
        }
        total += v;
    }
    return total % 10 == 0;
}
```
