---
name: ピタゴラス数の作り方
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(見つかる数)
summary: "3・4・5 のように、直角三角形の 3 辺が全部整数になる組を、2 つの数 m と n から漏れなく作る。"
---

## 概要

3800 年前のバビロニアの粘土板に、すでに大きな組がいくつも刻まれていた。どうやって見つけたのか。紀元前 300 年ごろのユークリッドの本には、m と n から作る式が載っている。互いに素で、片方だけが奇数という条件を付ければ、同じ形の拡大版は出てこない。

## 仕組み

1. m > n で、片方だけが奇数の組を選ぶ
2. 最大公約数が 1 でなければ捨てる
3. a = m² − n²、b = 2mn、c = m² + n²
4. c が上限を超えたら終わり

## 特性・トレードオフ

- **漏れがない**: 縮められない組は、必ずこの形で 1 回だけ出てくる
- **別の作り方**: 3・4・5 から 3 つの行列で木のようにも作れる

## 実装例

`triples(50)` の結果は `[[3,4,5],[5,12,13],[15,8,17],[7,24,25],[21,20,29],[9,40,41],[35,12,37]]`(図と同じ入力)。

```python
def triples(limit: int) -> list[list[int]]:
    out: list[list[int]] = []
    m = 2
    while m * m + 1 <= limit:
        for n in range(1, m):
            if (m - n) % 2 == 0:
                continue
            x = m
            y = n
            while y > 0:
                t = x % y
                x = y
                y = t
            a = m * m - n * n
            b = 2 * m * n
            c = m * m + n * n
            good = x == 1 and c <= limit
            if good:
                out.append([a, b, c])
        m += 1
    return out
```

```typescript
function triples(limit: number): number[][] {
  const out: number[][] = [];
  for (let m = 2; m * m + 1 <= limit; m++) {
    for (let n = 1; n < m; n++) {
      if ((m - n) % 2 === 0) {
        continue;
      }
      let x = m;
      let y = n;
      while (y > 0) {
        const t = x % y;
        x = y;
        y = t;
      }
      const a = m * m - n * n;
      const b = 2 * m * n;
      const c = m * m + n * n;
      const good = x === 1 && c <= limit;
      if (good) {
        out.push([a, b, c]);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> triples(int limit) {
    std::vector<std::vector<int>> out;
    for (int m = 2; m * m + 1 <= limit; m++) {
        for (int n = 1; n < m; n++) {
            if ((m - n) % 2 == 0) {
                continue;
            }
            int x = m;
            int y = n;
            while (y > 0) {
                int t = x % y;
                x = y;
                y = t;
            }
            int a = m * m - n * n;
            int b = 2 * m * n;
            int c = m * m + n * n;
            bool good = x == 1 && c <= limit;
            if (good) {
                out.push_back(std::vector<int>{a, b, c});
            }
        }
    }
    return out;
}
```

```rust
fn triples(limit: i32) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    let mut m: i32 = 2;
    while m * m + 1 <= limit {
        for n in 1..m {
            if (m - n) % 2 == 0 {
                continue;
            }
            let mut x = m;
            let mut y = n;
            while y > 0 {
                let t = x % y;
                x = y;
                y = t;
            }
            let a = m * m - n * n;
            let b = 2 * m * n;
            let c = m * m + n * n;
            let good = x == 1 && c <= limit;
            if good {
                out.push(vec![a, b, c]);
            }
        }
        m += 1;
    }
    out
}
```

```csharp
static List<List<int>> Triples(int limit)
{
    var @out = new List<List<int>>();
    for (int m = 2; m * m + 1 <= limit; m++)
    {
        for (int n = 1; n < m; n++)
        {
            if ((m - n) % 2 == 0)
            {
                continue;
            }
            int x = m;
            int y = n;
            while (y > 0)
            {
                int t = x % y;
                x = y;
                y = t;
            }
            int a = m * m - n * n;
            int b = 2 * m * n;
            int c = m * m + n * n;
            bool good = x == 1 && c <= limit;
            if (good)
            {
                @out.Add(new List<int> { a, b, c });
            }
        }
    }
    return @out;
}
```
