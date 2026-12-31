---
name: "1 つだけ違う数(桁ごとの数え上げ)"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n × 桁数)
summary: "3 個ずつある中で 1 個だけの数を、2 進数の桁ごとに 1 を数え、3 で割った余りから組み立てる。"
---

## 概要

2 個ずつなら、全部の xor を取ると組が消えて 1 個だけが残る。3 個ずつではこの手が使えない。しかし桁ごとに 1 の数を数えると、3 個組の分は必ず 3 の倍数になる。余りだけを集めれば、1 個だけの数がそのまま現れる。

## 仕組み

1. 2 進数の桁ごとに、1 の数を数える
2. 3 で割った余りを取る
3. 余りを桁に並べると、1 個だけの数になる

## 特性・トレードオフ

- **計算量**: O(n × 桁数)。場所はほとんど使わない
- **一般に**: k 個ずつなら、k で割った余りを使う

## 実装例

`singleNumber([5,9,5,12,9,9,5])` の結果は `12`(図と同じ入力)。

```python
def single_number(data: list[int]) -> int:
    out = 0
    for b in range(4):
        ones = 0
        for v in data:
            ones += v >> b & 1
        r = ones % 3
        out += r << b
    return out
```

```typescript
function singleNumber(data: number[]): number {
  let out = 0;
  for (let b = 0; b < 4; b++) {
    let ones = 0;
    for (const v of data) {
      ones += v >> b & 1;
    }
    const r = ones % 3;
    out += r << b;
  }
  return out;
}
```

```cpp
#include <vector>

int singleNumber(const std::vector<int>& data) {
    int out = 0;
    for (int b = 0; b < 4; b++) {
        int ones = 0;
        for (int v : data) {
            ones += v >> b & 1;
        }
        int r = ones % 3;
        out += r << b;
    }
    return out;
}
```

```rust
fn single_number(data: &[i32]) -> i32 {
    let mut out: i32 = 0;
    for b in 0..4 {
        let mut ones: i32 = 0;
        for &v in data {
            ones += v >> b & 1;
        }
        let r = ones % 3;
        out += r << b;
    }
    out
}
```

```csharp
static int SingleNumber(List<int> data)
{
    int @out = 0;
    for (int b = 0; b < 4; b++)
    {
        int ones = 0;
        foreach (int v in data)
        {
            ones += v >> b & 1;
        }
        int r = ones % 3;
        @out += r << b;
    }
    return @out;
}
```
