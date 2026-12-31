---
name: 強さの軽減
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(命令の数)
summary: ループの中の掛け算を、前の値への足し算に置きかえて速くする。
---

## 概要

配列の i 番目の場所は「先頭 + i × 大きさ」で、くり返すたびに掛け算をしている。i が 1 ずつ増えるなら、場所は大きさ分ずつ増えるだけ。昔の CPU では掛け算が足し算の何倍も遅かったので、とても効いた。今も、場所の計算で使われている。

## 仕組み

1. 1 ずつ増える変数 i を見つける
2. i × 定数 の計算を見つける
3. 前の値に定数を足す計算に置きかえる

## 特性・トレードオフ

- **ほかの例**: 2 倍を足し算に、8 で割るのをビットのずらしに
- **いま**: 掛け算も速いので、場所の計算と割り算で効く

## 実装例

`strengthReduce(100,12,7)` の結果は `[100,112,124,136,148,160,172]`(図と同じ入力)。

```python
def strength_reduce(base: int, size: int, n: int) -> list[int]:
    out: list[int] = []
    at = base
    for i in range(n):
        out.append(at)
        at += size
    return out
```

```typescript
function strengthReduce(base: number, size: number, n: number): number[] {
  const out: number[] = [];
  let at = base;
  for (let i = 0; i < n; i++) {
    out.push(at);
    at += size;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> strengthReduce(int base, int size, int n) {
    std::vector<int> out;
    int at = base;
    for (int i = 0; i < n; i++) {
        out.push_back(at);
        at += size;
    }
    return out;
}
```

```rust
fn strength_reduce(base: i32, size: i32, n: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut at = base;
    for i in 0..n {
        out.push(at);
        at += size;
    }
    out
}
```

```csharp
static List<int> StrengthReduce(int @base, int size, int n)
{
    var @out = new List<int>();
    int at = @base;
    for (int i = 0; i < n; i++)
    {
        @out.Add(at);
        at += size;
    }
    return @out;
}
```
