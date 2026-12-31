---
name: BBS 乱数
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(1)/ビット
summary: "2 乗して余りを取るだけの、安全さが証明された乱数の作り方。"
---

## 概要

ふつうの乱数は速いが、続きを当てられる。この方法は、続きを当てることが「大きな数の素因数分解」と同じくらい難しいと 1986 年に証明された。1 回の計算で 1 ビットしか出さないので遅く、理論の土台として知られる。

## 仕組み

1. 4 で割ると 3 余る素数を 2 つ選び、積を n とする
2. 値を 2 乗して n で割った余りにする
3. いちばん下のビットだけを出力する

## 特性・トレードオフ

- **安全さ**: 平方剰余の問題が難しいことによる
- **速さ**: 1 ビットごとに大きな数の 2 乗。実用には遅い
- **おもしろい性質**: 素因数を知っていれば、途中を飛ばして好きな番目を計算できる

## 実装例

`bbs(11,23,3,12)` の結果は `[1,1,0,0,1,0,1,0,0,0,0,0]`(図と同じ入力)。

```python
def bbs(p: int, q: int, seed: int, count: int) -> list[int]:
    n = p * q
    out: list[int] = []
    x = seed
    for i in range(count):
        x = x * x % n
        out.append(x % 2)
    return out
```

```typescript
function bbs(p: number, q: number, seed: number, count: number): number[] {
  const n = p * q;
  const out: number[] = [];
  let x = seed;
  for (let i = 0; i < count; i++) {
    x = x * x % n;
    out.push(x % 2);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> bbs(int p, int q, int seed, int count) {
    int n = p * q;
    std::vector<int> out;
    int x = seed;
    for (int i = 0; i < count; i++) {
        x = x * x % n;
        out.push_back(x % 2);
    }
    return out;
}
```

```rust
fn bbs(p: i32, q: i32, seed: i32, count: i32) -> Vec<i32> {
    let n = p * q;
    let mut out: Vec<i32> = vec![];
    let mut x = seed;
    for i in 0..count {
        x = x * x % n;
        out.push(x % 2);
    }
    out
}
```

```csharp
static List<int> Bbs(int p, int q, int seed, int count)
{
    int n = p * q;
    var @out = new List<int>();
    int x = seed;
    for (int i = 0; i < count; i++)
    {
        x = x * x % n;
        @out.Add(x % 2);
    }
    return @out;
}
```
