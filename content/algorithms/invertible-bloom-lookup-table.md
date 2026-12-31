---
name: 取り出せるブルームフィルタ(IBLT)
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(違いの数)
summary: "2 つの大きな集合の違いだけを、違いの数に比例する小さな表を 1 回送るだけで見つけ出す。"
---

## 概要

2 台の機械が持つ 100 万件のうち、違うのは数件だけ。全部を送るのはむだだ。2011 年、グッドリッチとミッツェンマッハーは、足したり引いたりできる表を考えた。片方の表からもう片方を引くと、同じ物は消えて、違いだけが残る。1 つだけ残ったマスから、順にほどいていく。

## 仕組み

1. マスごとに「個数」と「番号の XOR」を持つ
2. 番号ごとに 3 つのマスへ入れる
3. 相手の表を引くと、同じ番号は打ち消し合う
4. 個数が ±1 のマスから番号を取り出し、ほかの 2 マスからも消す。くり返す

## 特性・トレードオフ

- **大きさ**: 違いの数の 1.5 倍ほどのマスで足りる
- **失敗**: 1 つだけのマスがなくなると、途中で止まる

## 実装例

`decode([12,25,31,47,58,63],[12,25,36,47,58,70],12)` の結果は `[31,-70,-36,63]`(図と同じ入力)。

```python
import math

def decode(a: list[int], b: list[int], m: int) -> list[int]:
    many = [0] * m
    mix = [0] * m
    out: list[int] = []
    third = m // 3
    for k in range(len(a) + len(b)):
        mine = k < len(a)
        v = a[k] if mine else b[k - len(a)]
        h = v * 16807 % 2147483647 * 16807 % 2147483647
        for t in range(3):
            c = t * third + math.floor(h / math.pow(7, t + 1)) % third
            many[c] += 1 if mine else -1
            mix[c] ^= v
    moved = True
    while moved:
        moved = False
        for c in range(m):
            if many[c] != 1 and many[c] != -1:
                continue
            sign = many[c]
            v = mix[c]
            h = v * 16807 % 2147483647 * 16807 % 2147483647
            mine = False
            for t in range(3):
                if t * third + math.floor(h / math.pow(7, t + 1)) % third == c:
                    mine = True
            if not mine:
                continue
            for t in range(3):
                q = t * third + math.floor(h / math.pow(7, t + 1)) % third
                many[q] -= sign
                mix[q] ^= v
            out.append(sign * v)
            moved = True
    return out
```

```typescript
function decode(a: number[], b: number[], m: number): number[] {
  const many = Array<number>(m).fill(0);
  const mix = Array<number>(m).fill(0);
  const out: number[] = [];
  const third = Math.floor(m / 3);
  for (let k = 0; k < a.length + b.length; k++) {
    const mine = k < a.length;
    const v = mine ? a[k] : b[k - a.length];
    const h = ((v * 16807) % 2147483647 * 16807) % 2147483647;
    for (let t = 0; t < 3; t++) {
      const c = t * third + Math.floor(h / Math.pow(7, t + 1)) % third;
      many[c] += mine ? 1 : -1;
      mix[c] ^= v;
    }
  }
  let moved = true;
  while (moved) {
    moved = false;
    for (let c = 0; c < m; c++) {
      if (many[c] !== 1 && many[c] !== -1) {
        continue;
      }
      const sign = many[c];
      const v = mix[c];
      const h = ((v * 16807) % 2147483647 * 16807) % 2147483647;
      let mine = false;
      for (let t = 0; t < 3; t++) {
        if (t * third + Math.floor(h / Math.pow(7, t + 1)) % third === c) {
          mine = true;
        }
      }
      if (!mine) {
        continue;
      }
      for (let t = 0; t < 3; t++) {
        const q = t * third + Math.floor(h / Math.pow(7, t + 1)) % third;
        many[q] -= sign;
        mix[q] ^= v;
      }
      out.push(sign * v);
      moved = true;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<long long> decode(const std::vector<long long>& a, const std::vector<long long>& b, long long m) {
    std::vector<long long> many(m, 0);
    std::vector<long long> mix(m, 0);
    std::vector<long long> out;
    long long third = m / 3;
    for (long long k = 0; k < (long long)a.size() + (long long)b.size(); k++) {
        bool mine = k < (long long)a.size();
        long long v = mine ? a[k] : b[k - (long long)a.size()];
        long long h = v * 16807 % 2147483647 * 16807 % 2147483647;
        for (long long t = 0; t < 3; t++) {
            long long c = t * third + (long long)std::floor(h / std::pow(7, t + 1)) % third;
            many[c] += mine ? 1 : -1;
            mix[c] ^= v;
        }
    }
    bool moved = true;
    while (moved) {
        moved = false;
        for (long long c = 0; c < m; c++) {
            if (many[c] != 1 && many[c] != -1) {
                continue;
            }
            long long sign = many[c];
            long long v = mix[c];
            long long h = v * 16807 % 2147483647 * 16807 % 2147483647;
            bool mine = false;
            for (long long t = 0; t < 3; t++) {
                if (t * third + (long long)std::floor(h / std::pow(7, t + 1)) % third == c) {
                    mine = true;
                }
            }
            if (!mine) {
                continue;
            }
            for (long long t = 0; t < 3; t++) {
                long long q = t * third + (long long)std::floor(h / std::pow(7, t + 1)) % third;
                many[q] -= sign;
                mix[q] ^= v;
            }
            out.push_back(sign * v);
            moved = true;
        }
    }
    return out;
}
```

```rust
fn decode(a: &[i64], b: &[i64], m: i64) -> Vec<i64> {
    let mut many = vec![0; m as usize];
    let mut mix = vec![0; m as usize];
    let mut out: Vec<i64> = vec![];
    let third = m / 3;
    for k in 0..a.len() as i64 + b.len() as i64 {
        let mut mine = k < a.len() as i64;
        let v = if mine { a[k as usize] } else { b[(k - a.len() as i64) as usize] };
        let h = v * 16807 % 2147483647 * 16807 % 2147483647;
        for t in 0..3 {
            let mut c = t * third + (h as f64 / 7.0_f64.powf((t + 1) as f64)).floor() as i64 % third;
            many[c as usize] += if mine { 1 } else { -1 };
            mix[c as usize] ^= v;
        }
    }
    let mut moved = true;
    while moved {
        moved = false;
        for c in 0..m {
            if many[c as usize] != 1 && many[c as usize] != -1 {
                continue;
            }
            let sign = many[c as usize];
            let v = mix[c as usize];
            let h = v * 16807 % 2147483647 * 16807 % 2147483647;
            let mut mine = false;
            for t in 0..3 {
                if t * third + (h as f64 / 7.0_f64.powf((t + 1) as f64)).floor() as i64 % third == c {
                    mine = true;
                }
            }
            if !mine {
                continue;
            }
            for t in 0..3 {
                let q = t * third + (h as f64 / 7.0_f64.powf((t + 1) as f64)).floor() as i64 % third;
                many[q as usize] -= sign;
                mix[q as usize] ^= v;
            }
            out.push(sign * v);
            moved = true;
        }
    }
    out
}
```

```csharp
static List<long> Decode(List<long> a, List<long> b, long m)
{
    List<long> many = Enumerable.Repeat((long)0, (int)m).ToList();
    List<long> mix = Enumerable.Repeat((long)0, (int)m).ToList();
    var @out = new List<long>();
    long third = m / 3;
    for (long k = 0; k < a.Count + b.Count; k++)
    {
        bool mine = k < a.Count;
        long v = mine ? a[(int)k] : b[(int)(k - a.Count)];
        long h = v * 16807 % 2147483647 * 16807 % 2147483647;
        for (long t = 0; t < 3; t++)
        {
            long c = t * third + (long)Math.Floor(h / Math.Pow(7, t + 1)) % third;
            many[(int)c] += mine ? 1 : -1;
            mix[(int)c] ^= v;
        }
    }
    bool moved = true;
    while (moved)
    {
        moved = false;
        for (long c = 0; c < m; c++)
        {
            if (many[(int)c] != 1 && many[(int)c] != -1)
            {
                continue;
            }
            long sign = many[(int)c];
            long v = mix[(int)c];
            long h = v * 16807 % 2147483647 * 16807 % 2147483647;
            bool mine = false;
            for (long t = 0; t < 3; t++)
            {
                if (t * third + (long)Math.Floor(h / Math.Pow(7, t + 1)) % third == c)
                {
                    mine = true;
                }
            }
            if (!mine)
            {
                continue;
            }
            for (long t = 0; t < 3; t++)
            {
                long q = t * third + (long)Math.Floor(h / Math.Pow(7, t + 1)) % third;
                many[(int)q] -= sign;
                mix[(int)q] ^= v;
            }
            @out.Add(sign * v);
            moved = true;
        }
    }
    return @out;
}
```
