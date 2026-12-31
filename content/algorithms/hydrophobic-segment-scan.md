---
name: 疎水性区間の探索
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(n)
summary: 性質の点数を足していき、負になったら 0 に戻すことで、膜を貫く部分などの目立つ区間を見つける。
---

## 概要

たんぱく質の中で、水を嫌うアミノ酸が続く所は、細胞の膜を貫いている部分のことが多い。アミノ酸ごとに点数を決め、「合計が最も大きい区間」を探せばよい。1990 年、カーリンとアルチュルは、その点数が偶然でどのくらい出るかも計算できることを示した。

## 仕組み

1. アミノ酸ごとに、水を嫌うなら +、好むなら − の点を付ける
2. 左から足し、負になったら 0 に戻して数え直す
3. 最も高くなった区間を取り出す

## 特性・トレードオフ

- **計算量**: 長さに比例
- **つながり**: 1 本の並びだけで行うスミス・ウォーターマン法と同じ考え

## 実装例

`bestSegment("KDSLLVAIFLLVWRKQAGLSEN")` の結果は `[3,13]`(図と同じ入力)。

```python
def best_segment(s: str) -> list[int]:
    a = list(s)
    now = 0
    best = 0
    from_ = 0
    out = [0, 0]
    for i in range(len(a)):
        c = a[i]
        p = -1
        if c == "I" or c == "V" or c == "L" or c == "F":
            p = 3
        elif c == "A" or c == "W" or c == "M":
            p = 1
        elif c == "K" or c == "R" or c == "D" or c == "E" or c == "N" or c == "Q":
            p = -4
        now += p
        zero = now <= 0
        if zero:
            now = 0
            from_ = i + 1
        if now > best:
            best = now
            out = [from_, i + 1]
    return out
```

```typescript
function bestSegment(s: string): number[] {
  const a = [...s];
  let now = 0;
  let best = 0;
  let from = 0;
  let out: number[] = [0, 0];
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    let p = -1;
    if (c === "I" || c === "V" || c === "L" || c === "F") {
      p = 3;
    } else if (c === "A" || c === "W" || c === "M") {
      p = 1;
    } else if (c === "K" || c === "R" || c === "D" || c === "E" || c === "N" || c === "Q") {
      p = -4;
    }
    now += p;
    const zero = now <= 0;
    if (zero) {
      now = 0;
      from = i + 1;
    }
    if (now > best) {
      best = now;
      out = [from, i + 1];
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> bestSegment(const std::string& s) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    int now = 0;
    int best = 0;
    int from = 0;
    std::vector<int> out = {0, 0};
    for (int i = 0; i < (int)a.size(); i++) {
        char c = a[i];
        int p = -1;
        if (c == 'I' || c == 'V' || c == 'L' || c == 'F') {
            p = 3;
        } else if (c == 'A' || c == 'W' || c == 'M') {
            p = 1;
        } else if (c == 'K' || c == 'R' || c == 'D' || c == 'E' || c == 'N' || c == 'Q') {
            p = -4;
        }
        now += p;
        bool zero = now <= 0;
        if (zero) {
            now = 0;
            from = i + 1;
        }
        if (now > best) {
            best = now;
            out = std::vector<int>{from, i + 1};
        }
    }
    return out;
}
```

```rust
fn best_segment(s: &str) -> Vec<i32> {
    let a = s.chars().collect::<Vec<char>>();
    let mut now: i32 = 0;
    let mut best: i32 = 0;
    let mut from: i32 = 0;
    let mut out = vec![0, 0];
    for i in 0..a.len() as i32 {
        let c = a[i as usize];
        let mut p: i32 = -1;
        if c == 'I' || c == 'V' || c == 'L' || c == 'F' {
            p = 3;
        } else if c == 'A' || c == 'W' || c == 'M' {
            p = 1;
        } else if c == 'K' || c == 'R' || c == 'D' || c == 'E' || c == 'N' || c == 'Q' {
            p = -4;
        }
        now += p;
        let zero = now <= 0;
        if zero {
            now = 0;
            from = i + 1;
        }
        if now > best {
            best = now;
            out = vec![from, i + 1];
        }
    }
    out
}
```

```csharp
static List<int> BestSegment(string s)
{
    List<char> a = s.ToList();
    int now = 0;
    int best = 0;
    int from = 0;
    var @out = new List<int> { 0, 0 };
    for (int i = 0; i < a.Count; i++)
    {
        char c = a[i];
        int p = -1;
        if (c == 'I' || c == 'V' || c == 'L' || c == 'F')
        {
            p = 3;
        }
        else if (c == 'A' || c == 'W' || c == 'M')
        {
            p = 1;
        }
        else if (c == 'K' || c == 'R' || c == 'D' || c == 'E' || c == 'N' || c == 'Q')
        {
            p = -4;
        }
        now += p;
        bool zero = now <= 0;
        if (zero)
        {
            now = 0;
            from = i + 1;
        }
        if (now > best)
        {
            best = now;
            @out = new List<int> { from, i + 1 };
        }
    }
    return @out;
}
```
