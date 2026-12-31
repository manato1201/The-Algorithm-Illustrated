---
name: バーレカンプ・マッシー法
category: 数論・暗号
subcategory: 高速演算
complexity: O(n²)
summary: 数の列から、それを作る最も短い漸化式を見つけ出す。
---

## 概要

「この列はどんな規則でできているか」を、余りの世界で自動で見つける。誤り訂正符号の復号のために 1960 年代に作られた。予想が外れるたびに、前に外れたときの式を足して直すと、いつも最短の式が保たれる。

## 仕組み

1. いまの漸化式で次の数を予想する
2. 合えばそのまま進む
3. 外れたら、前に外れたときの式をずらして足し、ずれを打ち消す

## 特性・トレードオフ

- **計算量**: 列の長さの 2 乗
- **必要な長さ**: 漸化式の長さの 2 倍あれば、決まる
- **使いどころ**: リード・ソロモン符号の復号、列の続きの予想

## 実装例

`berlekampMassey([1,1,2,4,7,13,24,44],97)` の結果は `[1,1,1]`(図と同じ入力)。

```python
def inverse(a: int, p: int) -> int:
    r = 1
    b = a % p
    e = p - 2
    while e > 0:
        if e % 2 == 1:
            r = r * b % p
        b = b * b % p
        e = e // 2
    return r


def berlekamp_massey(s: list[int], p: int) -> list[int]:
    c: list[int] = []
    old: list[int] = []
    miss = 1
    miss_at = -1
    for i in range(len(s)):
        guess = 0
        for j in range(len(c)):
            guess = (guess + c[j] * s[i - 1 - j]) % p
        d = (s[i] - guess) % p
        if d == 0:
            continue
        before = c[:]
        if miss_at < 0:
            for k in range(i + 1):
                c.append(0)
        else:
            rate = d * inverse(miss, p) % p
            shift = i - miss_at - 1
            while len(c) < shift + 1 + len(old):
                c.append(0)
            c[shift] = (c[shift] + rate) % p
            for k in range(len(old)):
                c[shift + 1 + k] = (c[shift + 1 + k] - rate * old[k]) % p
        if len(c) > len(before):
            old = before
            miss = d
            miss_at = i
    return c
```

```typescript
function inverse(a: number, p: number): number {
  let r = 1;
  let b = ((a % p) + p) % p;
  let e = p - 2;
  while (e > 0) {
    if (e % 2 === 1) {
      r = r * b % p;
    }
    b = b * b % p;
    e = Math.floor(e / 2);
  }
  return r;
}

function berlekampMassey(s: number[], p: number): number[] {
  const c: number[] = [];
  let old: number[] = [];
  let miss = 1;
  let missAt = -1;
  for (let i = 0; i < s.length; i++) {
    let guess = 0;
    for (let j = 0; j < c.length; j++) {
      guess = (guess + c[j] * s[i - 1 - j]) % p;
    }
    const d = (((s[i] - guess) % p) + p) % p;
    if (d === 0) {
      continue;
    }
    const before = [...c];
    if (missAt < 0) {
      for (let k = 0; k <= i; k++) {
        c.push(0);
      }
    } else {
      const rate = d * inverse(miss, p) % p;
      const shift = i - missAt - 1;
      while (c.length < shift + 1 + old.length) {
        c.push(0);
      }
      c[shift] = (c[shift] + rate) % p;
      for (let k = 0; k < old.length; k++) {
        c[shift + 1 + k] = (((c[shift + 1 + k] - rate * old[k]) % p) + p) % p;
      }
    }
    if (c.length > before.length) {
      old = before;
      miss = d;
      missAt = i;
    }
  }
  return c;
}
```

```cpp
#include <vector>

int inverse(int a, int p) {
    int r = 1;
    int b = (a % p + p) % p;
    int e = p - 2;
    while (e > 0) {
        if (e % 2 == 1) {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    return r;
}

std::vector<int> berlekampMassey(const std::vector<int>& s, int p) {
    std::vector<int> c;
    std::vector<int> old;
    int miss = 1;
    int missAt = -1;
    for (int i = 0; i < (int)s.size(); i++) {
        int guess = 0;
        for (int j = 0; j < (int)c.size(); j++) {
            guess = (guess + c[j] * s[i - 1 - j]) % p;
        }
        int d = ((s[i] - guess) % p + p) % p;
        if (d == 0) {
            continue;
        }
        std::vector<int> before = c;
        if (missAt < 0) {
            for (int k = 0; k <= i; k++) {
                c.push_back(0);
            }
        } else {
            int rate = d * inverse(miss, p) % p;
            int shift = i - missAt - 1;
            while ((int)c.size() < shift + 1 + (int)old.size()) {
                c.push_back(0);
            }
            c[shift] = (c[shift] + rate) % p;
            for (int k = 0; k < (int)old.size(); k++) {
                c[shift + 1 + k] = ((c[shift + 1 + k] - rate * old[k]) % p + p) % p;
            }
        }
        if ((int)c.size() > (int)before.size()) {
            old = before;
            miss = d;
            missAt = i;
        }
    }
    return c;
}
```

```rust
fn inverse(a: i32, p: i32) -> i32 {
    let mut r: i32 = 1;
    let mut b = a.rem_euclid(p);
    let mut e = p - 2;
    while e > 0 {
        if e % 2 == 1 {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    r
}

fn berlekamp_massey(s: &[i32], p: i32) -> Vec<i32> {
    let mut c: Vec<i32> = vec![];
    let mut old: Vec<i32> = vec![];
    let mut miss: i32 = 1;
    let mut miss_at: i32 = -1;
    for i in 0..s.len() as i32 {
        let mut guess: i32 = 0;
        for j in 0..c.len() as i32 {
            guess = (guess + c[j as usize] * s[(i - 1 - j) as usize]) % p;
        }
        let d = (s[i as usize] - guess).rem_euclid(p);
        if d == 0 {
            continue;
        }
        let before = c.clone();
        if miss_at < 0 {
            for k in 0..=i {
                c.push(0);
            }
        } else {
            let rate = d * inverse(miss, p) % p;
            let shift = i - miss_at - 1;
            while (c.len() as i32) < shift + 1 + old.len() as i32 {
                c.push(0);
            }
            c[shift as usize] = (c[shift as usize] + rate) % p;
            for k in 0..old.len() as i32 {
                c[(shift + 1 + k) as usize] = (c[(shift + 1 + k) as usize] - rate * old[k as usize]).rem_euclid(p);
            }
        }
        if c.len() as i32 > before.len() as i32 {
            old = before.clone();
            miss = d;
            miss_at = i;
        }
    }
    c
}
```

```csharp
static int Inverse(int a, int p)
{
    int r = 1;
    int b = (a % p + p) % p;
    int e = p - 2;
    while (e > 0)
    {
        if (e % 2 == 1)
        {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    return r;
}

static List<int> BerlekampMassey(List<int> s, int p)
{
    var c = new List<int>();
    var old = new List<int>();
    int miss = 1;
    int missAt = -1;
    for (int i = 0; i < s.Count; i++)
    {
        int guess = 0;
        for (int j = 0; j < c.Count; j++)
        {
            guess = (guess + c[j] * s[i - 1 - j]) % p;
        }
        int d = ((s[i] - guess) % p + p) % p;
        if (d == 0)
        {
            continue;
        }
        var before = new List<int>(c);
        if (missAt < 0)
        {
            for (int k = 0; k <= i; k++)
            {
                c.Add(0);
            }
        }
        else
        {
            int rate = d * Inverse(miss, p) % p;
            int shift = i - missAt - 1;
            while (c.Count < shift + 1 + old.Count)
            {
                c.Add(0);
            }
            c[shift] = (c[shift] + rate) % p;
            for (int k = 0; k < old.Count; k++)
            {
                c[shift + 1 + k] = ((c[shift + 1 + k] - rate * old[k]) % p + p) % p;
            }
        }
        if (c.Count > before.Count)
        {
            old = before;
            miss = d;
            missAt = i;
        }
    }
    return c;
}
```
