---
name: 時刻で変わる使い捨ての番号(TOTP)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(1)
summary: 秘密の数と、30 秒ごとに増える番号を混ぜて、6 桁の数を作る。通信しなくても、両側で同じ数になる。
---

## 概要

パスワードは、一度盗まれると何度でも使われてしまう。1980 年代から、時刻で番号が変わる小さな機械が使われ、2011 年に、だれでも作れる決まり(RFC 6238)になった。電話のアプリに出る 6 桁の番号がこれ。QR コードで渡しているのは、秘密の数そのもの。

## 仕組み

1. 時刻を 30 秒で割り、番号 T を出す
2. 秘密の数と T を、鍵つきのハッシュで混ぜる
3. 結果の最後の 4 ビットで、切り出す場所を決める
4. 100 万で割った余りを 6 桁で見せる
5. 確かめる側は、前後 1 つの番号も許す(時計のずれ)

## 特性・トレードオフ

- **長所**: 盗み見られても、30 秒ほどで使えなくなる
- **弱点**: その場で打ちこませる偽のページには、だまされる

## 実装例

`totp(190221,[59,61,75,95,130,185])` の結果は `[1,1,1,1,0,0]`(図と同じ入力)。

```python
def totp(secret: int, times: list[int]) -> list[int]:
    make: list[int] = []
    out: list[int] = []
    for t in range(8):
        h = (secret ^ t * 40503) % 2147483647
        for k in range(6):
            h = (h + 1) * 16807 % 2147483647
        make.append(h % 1000000)
    # 時刻 65 秒の番号を覚えて、いろいろな時刻に入れてみる
    mine = make[65 // 30]
    for now in times:
        t = now // 30
        ok = 0
        for k in range(max(0, t - 1), t + 1 + 1):
            if make[k] == mine:
                ok = 1
        out.append(ok)
    return out
```

```typescript
function totp(secret: number, times: number[]): number[] {
  const make: number[] = [];
  const out: number[] = [];
  for (let t = 0; t < 8; t++) {
    let h = (secret ^ t * 40503) % 2147483647;
    for (let k = 0; k < 6; k++) {
      h = ((h + 1) * 16807) % 2147483647;
    }
    make.push(h % 1000000);
  }
  // 時刻 65 秒の番号を覚えて、いろいろな時刻に入れてみる
  const mine = make[Math.floor(65 / 30)];
  for (const now of times) {
    const t = Math.floor(now / 30);
    let ok = 0;
    for (let k = Math.max(0, t - 1); k <= t + 1; k++) {
      if (make[k] === mine) {
        ok = 1;
      }
    }
    out.push(ok);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<long long> totp(long long secret, const std::vector<long long>& times) {
    std::vector<long long> make;
    std::vector<long long> out;
    for (long long t = 0; t < 8; t++) {
        long long h = (secret ^ t * 40503) % 2147483647;
        for (long long k = 0; k < 6; k++) {
            h = (h + 1) * 16807 % 2147483647;
        }
        make.push_back(h % 1000000);
    }
    // 時刻 65 秒の番号を覚えて、いろいろな時刻に入れてみる
    long long mine = make[65 / 30];
    for (long long now : times) {
        long long t = now / 30;
        long long ok = 0;
        for (long long k = std::max<long long>(0, t - 1); k <= t + 1; k++) {
            if (make[k] == mine) {
                ok = 1;
            }
        }
        out.push_back(ok);
    }
    return out;
}
```

```rust
fn totp(secret: i64, times: &[i64]) -> Vec<i64> {
    let mut make: Vec<i64> = vec![];
    let mut out: Vec<i64> = vec![];
    for t in 0..8 {
        let mut h = (secret ^ t * 40503) % 2147483647;
        for k in 0..6 {
            h = (h + 1) * 16807 % 2147483647;
        }
        make.push(h % 1000000);
    }
    // 時刻 65 秒の番号を覚えて、いろいろな時刻に入れてみる
    let mine = make[(65 / 30) as usize];
    for &now in times {
        let mut t = now / 30;
        let mut ok: i64 = 0;
        for k in 0_i64.max(t - 1)..=t + 1 {
            if make[k as usize] == mine {
                ok = 1;
            }
        }
        out.push(ok);
    }
    out
}
```

```csharp
static List<long> Totp(long secret, List<long> times)
{
    var make = new List<long>();
    var @out = new List<long>();
    for (long t = 0; t < 8; t++)
    {
        long h = (secret ^ t * 40503) % 2147483647;
        for (long k = 0; k < 6; k++)
        {
            h = (h + 1) * 16807 % 2147483647;
        }
        make.Add(h % 1000000);
    }
    // 時刻 65 秒の番号を覚えて、いろいろな時刻に入れてみる
    long mine = make[(int)(65 / 30)];
    foreach (long now in times)
    {
        long t = now / 30;
        long ok = 0;
        for (long k = Math.Max(0, t - 1); k <= t + 1; k++)
        {
            if (make[(int)k] == mine)
            {
                ok = 1;
            }
        }
        @out.Add(ok);
    }
    return @out;
}
```
