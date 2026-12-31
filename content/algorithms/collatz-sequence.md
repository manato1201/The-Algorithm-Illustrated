---
name: コラッツの数列
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: 止まることは未解決
summary: 偶数なら半分に、奇数なら 3 倍して 1 を足す。どの数から始めても 1 に着くといわれるが、だれも証明できていない。
---

## 概要

1937 年ごろ、コラッツが考えたといわれる問い。決まりは小学生でも分かるのに、27 から始めると 9232 まで上がり、111 歩かけてやっと 1 に着く。2 の 68 乗までは計算機で確かめられたが、証明はない。数学者のエルデシュは「いまの数学では、まだ準備ができていない」と語った。

## 仕組み

1. 偶数なら 2 で割る
2. 奇数なら 3 倍して 1 を足す
3. 1 になるまで、歩数を数える
4. 前に調べた数に着いたら、覚えてある歩数を足す

## 特性・トレードオフ

- **覚えておく工夫**: たくさんの数を調べるとき、とても速くなる
- **注意**: 途中の数がとても大きくなることがある

## 実装例

`collatz(11)` の結果は `[11,34,17,52,26,13,40,20,10,5,16,8,4,2,1]`(図と同じ入力)。

```python
def collatz(n: int) -> list[int]:
    out = [n]
    x = n
    while x > 1:
        if x % 2 == 0:
            x = x // 2
        else:
            x = 3 * x + 1
        out.append(x)
    return out
```

```typescript
function collatz(n: number): number[] {
  const out = [n];
  let x = n;
  while (x > 1) {
    if (x % 2 === 0) {
      x = Math.floor(x / 2);
    } else {
      x = 3 * x + 1;
    }
    out.push(x);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> collatz(int n) {
    std::vector<int> out = {n};
    int x = n;
    while (x > 1) {
        if (x % 2 == 0) {
            x = x / 2;
        } else {
            x = 3 * x + 1;
        }
        out.push_back(x);
    }
    return out;
}
```

```rust
fn collatz(n: i32) -> Vec<i32> {
    let mut out = vec![n];
    let mut x = n;
    while x > 1 {
        if x % 2 == 0 {
            x = x / 2;
        } else {
            x = 3 * x + 1;
        }
        out.push(x);
    }
    out
}
```

```csharp
static List<int> Collatz(int n)
{
    var @out = new List<int> { n };
    int x = n;
    while (x > 1)
    {
        if (x % 2 == 0)
        {
            x = x / 2;
        }
        else
        {
            x = 3 * x + 1;
        }
        @out.Add(x);
    }
    return @out;
}
```
