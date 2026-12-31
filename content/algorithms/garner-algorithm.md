---
name: ガーナーのアルゴリズム
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(k²)
summary: いくつかの割り算の余りから、もとの数を「混合基数」の桁として順に戻す。
---

## 概要

中国剰余定理をそのまま使うと、途中で全部の法の積という大きな数が出てくる。ガーナーの方法は、桁を 1 つずつ決めていくので、小さい数のまま計算できる。大きな整数の掛け算や、RSA の復号の高速化で使われる。

## 仕組み

1. 最初の余りを、そのまま 1 桁目にする
2. 次の法で「いままでの桁が表す数」を計算し、足りない分を逆数で割って次の桁にする
3. 桁に法の積を掛けて足すと、もとの数になる

## 特性・トレードオフ

- **計算量**: 法が k 個なら O(k²)
- **条件**: 法どうしが互いに素
- **使いどころ**: NTT を 3 つの素数で行い、結果を合わせるとき

## 実装例

`garner([2,3,2,6],[3,5,7,11])` の結果は `1073`(図と同じ入力)。

```python
def inverse(a: int, m: int) -> int:
    for x in range(1, m):
        if a * x % m == 1:
            return x
    return 0


def garner(rem: list[int], mods: list[int]) -> int:
    digit: list[int] = []
    value = 0
    product = 1
    for i in range(len(mods)):
        m = mods[i]
        lack = (rem[i] - value) % m
        d = lack * inverse(product % m, m) % m
        digit.append(d)
        value += d * product
        product *= m
    return value
```

```typescript
function inverse(a: number, m: number): number {
  for (let x = 1; x < m; x++) {
    if (a * x % m === 1) {
      return x;
    }
  }
  return 0;
}

function garner(rem: number[], mods: number[]): number {
  const digit: number[] = [];
  let value = 0;
  let product = 1;
  for (let i = 0; i < mods.length; i++) {
    const m = mods[i];
    const lack = (((rem[i] - value) % m) + m) % m;
    const d = lack * inverse(product % m, m) % m;
    digit.push(d);
    value += d * product;
    product *= m;
  }
  return value;
}
```

```cpp
#include <vector>

int inverse(int a, int m) {
    for (int x = 1; x < m; x++) {
        if (a * x % m == 1) {
            return x;
        }
    }
    return 0;
}

int garner(const std::vector<int>& rem, const std::vector<int>& mods) {
    std::vector<int> digit;
    int value = 0;
    int product = 1;
    for (int i = 0; i < (int)mods.size(); i++) {
        int m = mods[i];
        int lack = ((rem[i] - value) % m + m) % m;
        int d = lack * inverse(product % m, m) % m;
        digit.push_back(d);
        value += d * product;
        product *= m;
    }
    return value;
}
```

```rust
fn inverse(a: i32, m: i32) -> i32 {
    for x in 1..m {
        if a * x % m == 1 {
            return x;
        }
    }
    0
}

fn garner(rem: &[i32], mods: &[i32]) -> i32 {
    let mut digit: Vec<i32> = vec![];
    let mut value: i32 = 0;
    let mut product: i32 = 1;
    for i in 0..mods.len() as i32 {
        let m = mods[i as usize];
        let lack = (rem[i as usize] - value).rem_euclid(m);
        let d = lack * inverse(product % m, m) % m;
        digit.push(d);
        value += d * product;
        product *= m;
    }
    value
}
```

```csharp
static int Inverse(int a, int m)
{
    for (int x = 1; x < m; x++)
    {
        if (a * x % m == 1)
        {
            return x;
        }
    }
    return 0;
}

static int Garner(List<int> rem, List<int> mods)
{
    var digit = new List<int>();
    int value = 0;
    int product = 1;
    for (int i = 0; i < mods.Count; i++)
    {
        int m = mods[i];
        int lack = ((rem[i] - value) % m + m) % m;
        int d = lack * Inverse(product % m, m) % m;
        digit.Add(d);
        value += d * product;
        product *= m;
    }
    return value;
}
```
