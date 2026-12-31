---
name: ペダーセンの約束(コミットメント)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(log q) 回のかけ算
summary: 値を封筒に入れて先に渡し、後で開けて見せる仕組み。中身は見えず、後から変えることもできない。
---

## 概要

電話でじゃんけんをすると、後から言う方が有利になる。先に手を決めた証拠を、中身を見せずに渡せればよい。1991 年、ペダーセンは、でたらめの数を混ぜて、相手がどれだけ計算しても中身が分からない約束の作り方を示した。封筒どうしをかけると、中身の足し算になるのも便利。

## 仕組み

1. 2 つの数 g と h を公開する(h が g の何乗かは、だれも知らない)
2. 値 m と、でたらめの r を選ぶ
3. C = g^m × h^r を渡す
4. 後で m と r を見せ、相手が計算し直して確かめる

## 特性・トレードオフ

- **隠せる理由**: どの m にも、つじつまの合う r がある
- **変えられない理由**: 別の m と r を探すのは、離散対数を解くのと同じ難しさ

## 実装例

`pedersen(23,4,9,11,[3,5],[7,2])` の結果は `1`(図と同じ入力)。

```python
def pedersen(p: int, g: int, h: int, order: int, m: list[int], r: list[int]) -> int:
    seal: list[int] = []
    for i in range(2):
        c = 1
        for k in range(m[i]):
            c = c * g % p
        for k in range(r[i]):
            c = c * h % p
        seal.append(c)
    both = seal[0] * seal[1] % p
    ms = (m[0] + m[1]) % order
    rs = (r[0] + r[1]) % order
    c = 1
    for k in range(ms):
        c = c * g % p
    for k in range(rs):
        c = c * h % p
    return 1 if c == both else 0
```

```typescript
function pedersen(p: number, g: number, h: number, order: number, m: number[], r: number[]): number {
  const seal: number[] = [];
  for (let i = 0; i < 2; i++) {
    let c = 1;
    for (let k = 0; k < m[i]; k++) {
      c = c * g % p;
    }
    for (let k = 0; k < r[i]; k++) {
      c = c * h % p;
    }
    seal.push(c);
  }
  const both = seal[0] * seal[1] % p;
  const ms = (m[0] + m[1]) % order;
  const rs = (r[0] + r[1]) % order;
  let c = 1;
  for (let k = 0; k < ms; k++) {
    c = c * g % p;
  }
  for (let k = 0; k < rs; k++) {
    c = c * h % p;
  }
  return c === both ? 1 : 0;
}
```

```cpp
#include <vector>

int pedersen(int p, int g, int h, int order, const std::vector<int>& m, const std::vector<int>& r) {
    std::vector<int> seal;
    for (int i = 0; i < 2; i++) {
        int c = 1;
        for (int k = 0; k < m[i]; k++) {
            c = c * g % p;
        }
        for (int k = 0; k < r[i]; k++) {
            c = c * h % p;
        }
        seal.push_back(c);
    }
    int both = seal[0] * seal[1] % p;
    int ms = (m[0] + m[1]) % order;
    int rs = (r[0] + r[1]) % order;
    int c = 1;
    for (int k = 0; k < ms; k++) {
        c = c * g % p;
    }
    for (int k = 0; k < rs; k++) {
        c = c * h % p;
    }
    return c == both ? 1 : 0;
}
```

```rust
fn pedersen(p: i32, g: i32, h: i32, order: i32, m: &[i32], r: &[i32]) -> i32 {
    let mut seal: Vec<i32> = vec![];
    for i in 0..2 {
        let mut c: i32 = 1;
        for k in 0..m[i as usize] {
            c = c * g % p;
        }
        for k in 0..r[i as usize] {
            c = c * h % p;
        }
        seal.push(c);
    }
    let both = seal[0] * seal[1] % p;
    let ms = (m[0] + m[1]) % order;
    let rs = (r[0] + r[1]) % order;
    let mut c: i32 = 1;
    for k in 0..ms {
        c = c * g % p;
    }
    for k in 0..rs {
        c = c * h % p;
    }
    if c == both { 1 } else { 0 }
}
```

```csharp
static int Pedersen(int p, int g, int h, int order, List<int> m, List<int> r)
{
    var seal = new List<int>();
    for (int i = 0; i < 2; i++)
    {
        int c2 = 1;
        for (int k = 0; k < m[i]; k++)
        {
            c2 = c2 * g % p;
        }
        for (int k = 0; k < r[i]; k++)
        {
            c2 = c2 * h % p;
        }
        seal.Add(c2);
    }
    int both = seal[0] * seal[1] % p;
    int ms = (m[0] + m[1]) % order;
    int rs = (r[0] + r[1]) % order;
    int c = 1;
    for (int k = 0; k < ms; k++)
    {
        c = c * g % p;
    }
    for (int k = 0; k < rs; k++)
    {
        c = c * h % p;
    }
    return c == both ? 1 : 0;
}
```
