---
name: HMAC(鍵つきの改ざん検査)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(文の長さ)
summary: 合い言葉と文を混ぜてハッシュを取る。外側でもう一度混ぜることで、文の後ろに足されるごまかしを防ぐ。
---

## 概要

「鍵 + 文」のハッシュを付けるだけでは、よくあるハッシュは続きから計算できるので、鍵を知らない人が文の後ろに書き足せてしまう。1996 年、ベラーレたちは、鍵を 2 通りに変えて内側と外側で 2 回混ぜる形を考え、もとのハッシュが丈夫なら安全だと証明した。ウェブの通信や合い言葉の仕組みで広く使われている。

## 仕組み

1. 鍵を、内側用(0x36 と XOR)と外側用(0x5c と XOR)に変える
2. 内側: 内側の鍵 + 文 のハッシュを取る
3. 外側: 外側の鍵 + 内側の結果 のハッシュを取る
4. 受け取る側も同じ計算をして比べる

## 特性・トレードオフ

- **比べ方**: 途中で止めず最後まで比べる。時間の差から漏れるのを防ぐ

## 実装例

`hmac([83,101,99],[112,97,121,49,48],[112,97,121,57,48])` の結果は `[60972,25983]`(図と同じ入力)。

```python
def mix(data: list[int]) -> int:
    h = 40389
    for b in data:
        h = (h ^ b) * 403 % 65536
    return h


def hmac(key: list[int], msg: list[int], fake: list[int]) -> list[int]:
    out: list[int] = []
    for k in range(2):
        m = msg if k == 0 else fake
        inner: list[int] = []
        outer: list[int] = []
        for b in key:
            inner.append(b ^ 54)
            outer.append(b ^ 92)
        for b in m:
            inner.append(b)
        h = mix(inner)
        outer.append(h // 256)
        outer.append(h % 256)
        out.append(mix(outer))
    return out
```

```typescript
function mix(data: number[]): number {
  let h = 40389;
  for (const b of data) {
    h = (h ^ b) * 403 % 65536;
  }
  return h;
}

function hmac(key: number[], msg: number[], fake: number[]): number[] {
  const out: number[] = [];
  for (let k = 0; k < 2; k++) {
    const m = k === 0 ? msg : fake;
    const inner: number[] = [];
    const outer: number[] = [];
    for (const b of key) {
      inner.push(b ^ 54);
      outer.push(b ^ 92);
    }
    for (const b of m) {
      inner.push(b);
    }
    const h = mix(inner);
    outer.push(Math.floor(h / 256));
    outer.push(h % 256);
    out.push(mix(outer));
  }
  return out;
}
```

```cpp
#include <vector>

int mix(const std::vector<int>& data) {
    int h = 40389;
    for (int b : data) {
        h = (h ^ b) * 403 % 65536;
    }
    return h;
}

std::vector<int> hmac(const std::vector<int>& key, const std::vector<int>& msg, const std::vector<int>& fake) {
    std::vector<int> out;
    for (int k = 0; k < 2; k++) {
        std::vector<int> m = k == 0 ? msg : fake;
        std::vector<int> inner;
        std::vector<int> outer;
        for (int b : key) {
            inner.push_back(b ^ 54);
            outer.push_back(b ^ 92);
        }
        for (int b : m) {
            inner.push_back(b);
        }
        int h = mix(inner);
        outer.push_back(h / 256);
        outer.push_back(h % 256);
        out.push_back(mix(outer));
    }
    return out;
}
```

```rust
fn mix(data: &[i32]) -> i32 {
    let mut h: i32 = 40389;
    for &b in data {
        h = (h ^ b) * 403 % 65536;
    }
    h
}

fn hmac(key: &[i32], msg: &[i32], fake: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for k in 0..2 {
        let m = if k == 0 { msg.to_vec() } else { fake.to_vec() };
        let mut inner: Vec<i32> = vec![];
        let mut outer: Vec<i32> = vec![];
        for &b in key {
            inner.push(b ^ 54);
            outer.push(b ^ 92);
        }
        for &b in &m {
            inner.push(b);
        }
        let h = mix(&inner);
        outer.push(h / 256);
        outer.push(h % 256);
        out.push(mix(&outer));
    }
    out
}
```

```csharp
static int Mix(List<int> data)
{
    int h = 40389;
    foreach (int b in data)
    {
        h = (h ^ b) * 403 % 65536;
    }
    return h;
}

static List<int> Hmac(List<int> key, List<int> msg, List<int> fake)
{
    var @out = new List<int>();
    for (int k = 0; k < 2; k++)
    {
        List<int> m = k == 0 ? msg : fake;
        var inner = new List<int>();
        var outer = new List<int>();
        foreach (int b in key)
        {
            inner.Add(b ^ 54);
            outer.Add(b ^ 92);
        }
        foreach (int b in m)
        {
            inner.Add(b);
        }
        int h = Mix(inner);
        outer.Add(h / 256);
        outer.Add(h % 256);
        @out.Add(Mix(outer));
    }
    return @out;
}
```
