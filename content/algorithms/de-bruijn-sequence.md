---
name: ド・ブラウン列
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(種類^長さ)
summary: 長さ n の 0 と 1 の並びが、どれもちょうど 1 回ずつ現れる最短の輪を、まだ出ていない並びになる方を選んで作る。
---

## 概要

4 桁の暗証番号の錠を、区切りなしに押し続けて全部試すには、何回押せばよいか。古くはインドの詩のリズムの覚え方にも現れ、1946 年にド・ブラウンが個数を数えた。必ず作れる理由は、並びを矢印とみなした図に、全部の矢印を 1 回ずつ通る道があるからだ。

## 仕組み

1. 0 を n 個並べて始める
2. 次に 1 を付けて、まだ出ていない並びになるなら 1 を付ける
3. そうでなければ 0 を付ける
4. 全部の並びが出たら終わり

## 特性・トレードオフ

- **長さ**: 2 の n 乗。1 つずつ区切って書くより、n 倍短い
- **使い道**: 位置を読み取る模様、カードの手品、遺伝子の組み立て

## 実装例

`deBruijn(4)` の結果は `[0,0,0,0,1,1,1,1,0,1,1,0,0,1,0,1]`(図と同じ入力)。

```python
def de_bruijn(n: int) -> list[int]:
    seen = [0] * (1 << n)
    out: list[int] = []
    for i in range(n):
        out.append(0)
    seen[0] = 1
    v = 0
    while True:
        base = v << 1 & (1 << n) - 1
        bit = 1
        if seen[base | 1] == 1:
            bit = 0
        if seen[base | bit] == 1:
            break
        v = base | bit
        seen[v] = 1
        out.append(bit)
    # 輪にするので、重なる後ろの n − 1 個を外す
    for i in range(n - 1):
        out.pop()
    return out
```

```typescript
function deBruijn(n: number): number[] {
  const seen = Array<number>(1 << n).fill(0);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(0);
  }
  seen[0] = 1;
  let v = 0;
  while (true) {
    const base = v << 1 & (1 << n) - 1;
    let bit = 1;
    if (seen[base | 1] === 1) {
      bit = 0;
    }
    if (seen[base | bit] === 1) {
      break;
    }
    v = base | bit;
    seen[v] = 1;
    out.push(bit);
  }
  // 輪にするので、重なる後ろの n − 1 個を外す
  for (let i = 0; i < n - 1; i++) {
    out.pop()!;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> deBruijn(int n) {
    std::vector<int> seen(1 << n, 0);
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        out.push_back(0);
    }
    seen[0] = 1;
    int v = 0;
    while (true) {
        int base = v << 1 & (1 << n) - 1;
        int bit = 1;
        if (seen[base | 1] == 1) {
            bit = 0;
        }
        if (seen[base | bit] == 1) {
            break;
        }
        v = base | bit;
        seen[v] = 1;
        out.push_back(bit);
    }
    // 輪にするので、重なる後ろの n − 1 個を外す
    for (int i = 0; i < n - 1; i++) {
        out.pop_back();
    }
    return out;
}
```

```rust
fn de_bruijn(n: i32) -> Vec<i32> {
    let mut seen = vec![0; (1 << n) as usize];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        out.push(0);
    }
    seen[0] = 1;
    let mut v: i32 = 0;
    loop {
        let base = v << 1 & (1 << n) - 1;
        let mut bit: i32 = 1;
        if seen[(base | 1) as usize] == 1 {
            bit = 0;
        }
        if seen[(base | bit) as usize] == 1 {
            break;
        }
        v = base | bit;
        seen[v as usize] = 1;
        out.push(bit);
    }
    // 輪にするので、重なる後ろの n − 1 個を外す
    for i in 0..n - 1 {
        out.pop().unwrap();
    }
    out
}
```

```csharp
static List<int> DeBruijn(int n)
{
    List<int> seen = Enumerable.Repeat(0, 1 << n).ToList();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(0);
    }
    seen[0] = 1;
    int v = 0;
    while (true)
    {
        int @base = v << 1 & (1 << n) - 1;
        int bit = 1;
        if (seen[@base | 1] == 1)
        {
            bit = 0;
        }
        if (seen[@base | bit] == 1)
        {
            break;
        }
        v = @base | bit;
        seen[v] = 1;
        @out.Add(bit);
    }
    // 輪にするので、重なる後ろの n − 1 個を外す
    for (int i = 0; i < n - 1; i++)
    {
        @out.RemoveAt(@out.Count - 1);
    }
    return @out;
}
```
