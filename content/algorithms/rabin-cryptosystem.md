---
name: ラビン暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(log n) 回のかけ算
summary: "2 乗して n で割った余りを暗号文にする。解くには素因数が要ることが証明されていて、答えが 4 つ出るのが特徴。"
---

## 概要

RSA 暗号は、破るのが素因数分解と同じ難しさかどうか、まだ証明されていない。1979 年、ラビンは、2 乗だけを使えば「破れるなら素因数分解もできる」と証明できる暗号を作った。その代わり、平方根が 4 つ出るので、どれが本物かを見分ける印が要る。

## 仕組み

1. 4 で割って 3 余る素数 p と q を選び、n = pq を公開する
2. 暗号文 = m² を n で割った余り
3. p と q のそれぞれで、(n + 1) ÷ 4 乗を使って平方根を求める
4. 中国の余りの定理で合わせると、4 つの候補になる

## 特性・トレードオフ

- **見分け方**: 決まった形の印を、元の文に付けておく
- **弱点**: 好きな暗号文を解いてもらえると、鍵が破られる

## 実装例

`rabin(7,11,20)` の結果は `[64,57,20,13]`(図と同じ入力)。

```python
def rabin(p: int, q: int, m: int) -> list[int]:
    n = p * q
    c = m * m % n
    out: list[int] = []
    rp = 1
    rq = 1
    for i in range((p + 1) // 4):
        rp = rp * c % p
    for i in range((q + 1) // 4):
        rq = rq * c % q
    for a in [rp, p - rp]:
        for b in [rq, q - rq]:
            x = a
            while x % q != b:
                x += p
            out.append(x)
    return out
```

```typescript
function rabin(p: number, q: number, m: number): number[] {
  const n = p * q;
  const c = m * m % n;
  const out: number[] = [];
  let rp = 1;
  let rq = 1;
  for (let i = 0; i < Math.floor((p + 1) / 4); i++) {
    rp = rp * c % p;
  }
  for (let i = 0; i < Math.floor((q + 1) / 4); i++) {
    rq = rq * c % q;
  }
  for (const a of [rp, p - rp]) {
    for (const b of [rq, q - rq]) {
      let x = a;
      while (x % q !== b) {
        x += p;
      }
      out.push(x);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> rabin(int p, int q, int m) {
    int n = p * q;
    int c = m * m % n;
    std::vector<int> out;
    int rp = 1;
    int rq = 1;
    for (int i = 0; i < (p + 1) / 4; i++) {
        rp = rp * c % p;
    }
    for (int i = 0; i < (q + 1) / 4; i++) {
        rq = rq * c % q;
    }
    for (int a : std::vector<int>{rp, p - rp}) {
        for (int b : std::vector<int>{rq, q - rq}) {
            int x = a;
            while (x % q != b) {
                x += p;
            }
            out.push_back(x);
        }
    }
    return out;
}
```

```rust
fn rabin(p: i32, q: i32, m: i32) -> Vec<i32> {
    let n = p * q;
    let c = m * m % n;
    let mut out: Vec<i32> = vec![];
    let mut rp: i32 = 1;
    let mut rq: i32 = 1;
    for i in 0..(p + 1) / 4 {
        rp = rp * c % p;
    }
    for i in 0..(q + 1) / 4 {
        rq = rq * c % q;
    }
    for a in vec![rp, p - rp] {
        for b in vec![rq, q - rq] {
            let mut x = a;
            while x % q != b {
                x += p;
            }
            out.push(x);
        }
    }
    out
}
```

```csharp
static List<int> Rabin(int p, int q, int m)
{
    int n = p * q;
    int c = m * m % n;
    var @out = new List<int>();
    int rp = 1;
    int rq = 1;
    for (int i = 0; i < (p + 1) / 4; i++)
    {
        rp = rp * c % p;
    }
    for (int i = 0; i < (q + 1) / 4; i++)
    {
        rq = rq * c % q;
    }
    foreach (int a in new List<int> { rp, p - rp }) {
        foreach (int b in new List<int> { rq, q - rq }) {
            int x = a;
            while (x % q != b)
            {
                x += p;
            }
            @out.Add(x);
        }
    }
    return @out;
}
```
