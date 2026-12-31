---
name: 友愛数を探す
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n log n)
summary: 自分以外の約数を足すと、互いに相手の数になる 2 つの数の組を、約数の和の表から見つける。
---

## 概要

220 と 284 は、ピタゴラスの時代から「友情の数」として知られていた。9 世紀にサービト・イブン・クッラが作り方の式を見つけ、18 世紀のオイラーは 60 組以上も見つけた。ところが 2 番目に小さい 1184 と 1210 は長い間見落とされ、1866 年に 16 歳の少年パガニーニが見つけた。

## 仕組み

1. 約数の数 d ごとに、その倍数へ d を足していく(ふるいと同じ)
2. 数 a の約数の和を b とする
3. b の約数の和が a に戻り、a と b が違えば友愛数

## 特性・トレードオフ

- **自分に戻るとき**: 完全数(6、28、496 など)
- **もっと長い輪**: 何回かたどって戻る「社交数」もある

## 実装例

`amicable(1300)` の結果は `[[220,284],[1184,1210]]`(図と同じ入力)。

```python
def amicable(n: int) -> list[list[int]]:
    s = [0] * (n + 1)
    out: list[list[int]] = []
    for d in range(1, n + 1):
        for m in range(2 * d, n + 1, d):
            s[m] += d
    for a in range(2, n + 1):
        b = s[a]
        if b > a and b <= n and s[b] == a:
            out.append([a, b])
    return out
```

```typescript
function amicable(n: number): number[][] {
  const s = Array<number>(n + 1).fill(0);
  const out: number[][] = [];
  for (let d = 1; d <= n; d++) {
    for (let m = 2 * d; m <= n; m += d) {
      s[m] += d;
    }
  }
  for (let a = 2; a <= n; a++) {
    const b = s[a];
    if (b > a && b <= n && s[b] === a) {
      out.push([a, b]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> amicable(int n) {
    std::vector<int> s(n + 1, 0);
    std::vector<std::vector<int>> out;
    for (int d = 1; d <= n; d++) {
        for (int m = 2 * d; m <= n; m += d) {
            s[m] += d;
        }
    }
    for (int a = 2; a <= n; a++) {
        int b = s[a];
        if (b > a && b <= n && s[b] == a) {
            out.push_back(std::vector<int>{a, b});
        }
    }
    return out;
}
```

```rust
fn amicable(n: i32) -> Vec<Vec<i32>> {
    let mut s = vec![0; (n + 1) as usize];
    let mut out: Vec<Vec<i32>> = vec![];
    for d in 1..=n {
        for m in (2 * d..=n).step_by(d as usize) {
            s[m as usize] += d;
        }
    }
    for a in 2..=n {
        let b = s[a as usize];
        if b > a && b <= n && s[b as usize] == a {
            out.push(vec![a, b]);
        }
    }
    out
}
```

```csharp
static List<List<int>> Amicable(int n)
{
    List<int> s = Enumerable.Repeat(0, n + 1).ToList();
    var @out = new List<List<int>>();
    for (int d = 1; d <= n; d++)
    {
        for (int m = 2 * d; m <= n; m += d)
        {
            s[m] += d;
        }
    }
    for (int a = 2; a <= n; a++)
    {
        int b = s[a];
        if (b > a && b <= n && s[b] == a)
        {
            @out.Add(new List<int> { a, b });
        }
    }
    return @out;
}
```
