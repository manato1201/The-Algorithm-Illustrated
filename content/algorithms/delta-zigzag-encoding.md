---
name: 差分とジグザグ符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: となりとの差だけを書き、正負を交互に並べて小さい自然数に直す。
---

## 概要

温度の記録のように少しずつ変わる数は、値そのものより差の方がずっと小さい。ただし差には負の数が混じり、そのままだと 2 の補数で大きな桁になる。0, −1, 1, −2, 2 … を 0, 1, 2, 3, 4 … に対応させれば、どちら向きの小さな差も短く書ける。

## 仕組み

1. 1 つ前との差を取る
2. 差 d を、0 以上なら 2d、負なら −2d − 1 に変える
3. 小さい数になったので、可変長の符号で短く書ける

## 特性・トレードオフ

- **もとに戻す**: 逆の順に、差を足し直す
- **使いどころ**: 時系列データベース、Protocol Buffers の sint 型

## 実装例

`deltaZigzag([20,21,21,19,18,22,23])` の結果は `[40,2,0,3,1,8,2]`(図と同じ入力)。

```python
def delta_zigzag(a: list[int]) -> list[int]:
    out: list[int] = []
    prev = 0
    for v in a:
        d = v - prev
        out.append(2 * d if d >= 0 else -2 * d - 1)
        prev = v
    return out
```

```typescript
function deltaZigzag(a: number[]): number[] {
  const out: number[] = [];
  let prev = 0;
  for (const v of a) {
    const d = v - prev;
    out.push(d >= 0 ? 2 * d : -2 * d - 1);
    prev = v;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> deltaZigzag(const std::vector<int>& a) {
    std::vector<int> out;
    int prev = 0;
    for (int v : a) {
        int d = v - prev;
        out.push_back(d >= 0 ? 2 * d : -2 * d - 1);
        prev = v;
    }
    return out;
}
```

```rust
fn delta_zigzag(a: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut prev: i32 = 0;
    for &v in a {
        let d = v - prev;
        out.push(if d >= 0 { 2 * d } else { -2 * d - 1 });
        prev = v;
    }
    out
}
```

```csharp
static List<int> DeltaZigzag(List<int> a)
{
    var @out = new List<int>();
    int prev = 0;
    foreach (int v in a)
    {
        int d = v - prev;
        @out.Add(d >= 0 ? 2 * d : -2 * d - 1);
        prev = v;
    }
    return @out;
}
```
