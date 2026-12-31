---
name: リング署名(仲間のだれかの署名)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(人数)
summary: 仲間のだれか 1 人が署名したことは確かめられるが、だれかは分からない署名。輪のように計算をつなぎ、秘密を持つ人だけが輪を閉じられる。
---

## 概要

2001 年、リベスト、シャミア、タウマンは「秘密をどうやって漏らすか」という題の論文で、内閣のだれかからの情報だと証明しつつ、名前は明かさない方法を示した。手品のように 1 か所だけ秘密の計算で帳尻を合わせると、外からはどこで合わせたのかが見えない。匿名の投票や、支払いの仕組みにも使われる。

## 仕組み

1. 自分の番に、でたらめな数で「約束」を作る
2. 次の人から順に、でたらめな答えと、その人の公開の鍵で、輪をつないでいく
3. 自分に戻ったら、秘密の数で答えを合わせて輪を閉じる
4. 確かめる人は、1 周して初めの値に戻るかを見る

## 特性・トレードオフ

- **仲間の許し**: 要らない。公開の鍵さえあれば、だれでも輪に入れられる
- **仲間**: 2 度使うと分かる形にすると、匿名の支払いに使える

## 実装例

`ringSign([57,101,23,160],2,12)` の結果は `[81,81]`(図と同じ入力)。

```python
def power(b: int, x: int) -> int:
    r = 1
    v = b % 467
    k = x
    while k > 0:
        if k % 2 == 1:
            r = r * v % 467
        v = v * v % 467
        k = k // 2
    return r


def digest(msg: int, r: int) -> int:
    return (msg * 31 + r) * 7919 % 104729 % 233


def ring_sign(secrets: list[int], me: int, seed: int) -> list[int]:
    # 467 = 2 × 233 + 1。4 は 233 回掛けると 1 に戻る
    n = len(secrets)
    msg = 77
    open: list[int] = []
    e = [0] * n
    s = [0] * n
    r = seed * 16807 % 2147483647 * 16807 % 2147483647
    for x in secrets:
        open.append(power(4, x))
    k = r % 232 + 1
    at = (me + 1) % n
    e[at] = digest(msg, power(4, k))
    while at != me:
        r = r * 16807 % 2147483647 * 16807 % 2147483647
        s[at] = r % 233
        next_ = (at + 1) % n
        e[next_] = digest(msg, power(4, s[at]) * power(open[at], e[at]) % 467)
        at = next_
    s[me] = (k + 233 * 233 - secrets[me] * e[me]) % 233
    v = e[0]
    for i in range(n):
        v = digest(msg, power(4, s[i]) * power(open[i], v) % 467)
    return [e[0], v]
```

```typescript
function power(b: number, x: number): number {
  let r = 1;
  let v = b % 467;
  let k = x;
  while (k > 0) {
    if (k % 2 === 1) {
      r = r * v % 467;
    }
    v = v * v % 467;
    k = Math.floor(k / 2);
  }
  return r;
}

function digest(msg: number, r: number): number {
  return (msg * 31 + r) * 7919 % 104729 % 233;
}

function ringSign(secrets: number[], me: number, seed: number): number[] {
  // 467 = 2 × 233 + 1。4 は 233 回掛けると 1 に戻る
  const n = secrets.length;
  const msg = 77;
  const open: number[] = [];
  const e = Array<number>(n).fill(0);
  const s = Array<number>(n).fill(0);
  let r = ((seed * 16807) % 2147483647 * 16807) % 2147483647;
  for (const x of secrets) {
    open.push(power(4, x));
  }
  const k = r % 232 + 1;
  let at = (me + 1) % n;
  e[at] = digest(msg, power(4, k));
  while (at !== me) {
    r = ((r * 16807) % 2147483647 * 16807) % 2147483647;
    s[at] = r % 233;
    const next = (at + 1) % n;
    e[next] = digest(msg, power(4, s[at]) * power(open[at], e[at]) % 467);
    at = next;
  }
  s[me] = (k + 233 * 233 - secrets[me] * e[me]) % 233;
  let v = e[0];
  for (let i = 0; i < n; i++) {
    v = digest(msg, power(4, s[i]) * power(open[i], v) % 467);
  }
  return [e[0], v];
}
```

```cpp
#include <vector>

long long power(long long b, long long x) {
    long long r = 1;
    long long v = b % 467;
    long long k = x;
    while (k > 0) {
        if (k % 2 == 1) {
            r = r * v % 467;
        }
        v = v * v % 467;
        k = k / 2;
    }
    return r;
}

long long digest(long long msg, long long r) {
    return (msg * 31 + r) * 7919 % 104729 % 233;
}

std::vector<long long> ringSign(const std::vector<long long>& secrets, long long me, long long seed) {
    // 467 = 2 × 233 + 1。4 は 233 回掛けると 1 に戻る
    long long n = (long long)secrets.size();
    long long msg = 77;
    std::vector<long long> open;
    std::vector<long long> e(n, 0);
    std::vector<long long> s(n, 0);
    long long r = seed * 16807 % 2147483647 * 16807 % 2147483647;
    for (long long x : secrets) {
        open.push_back(power(4, x));
    }
    long long k = r % 232 + 1;
    long long at = (me + 1) % n;
    e[at] = digest(msg, power(4, k));
    while (at != me) {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        s[at] = r % 233;
        long long next = (at + 1) % n;
        e[next] = digest(msg, power(4, s[at]) * power(open[at], e[at]) % 467);
        at = next;
    }
    s[me] = (k + 233 * 233 - secrets[me] * e[me]) % 233;
    long long v = e[0];
    for (long long i = 0; i < n; i++) {
        v = digest(msg, power(4, s[i]) * power(open[i], v) % 467);
    }
    return std::vector<long long>{e[0], v};
}
```

```rust
fn power(b: i64, x: i64) -> i64 {
    let mut r: i64 = 1;
    let mut v = b % 467;
    let mut k = x;
    while k > 0 {
        if k % 2 == 1 {
            r = r * v % 467;
        }
        v = v * v % 467;
        k = k / 2;
    }
    r
}

fn digest(msg: i64, r: i64) -> i64 {
    (msg * 31 + r) * 7919 % 104729 % 233
}

fn ring_sign(secrets: &[i64], me: i64, seed: i64) -> Vec<i64> {
    // 467 = 2 × 233 + 1。4 は 233 回掛けると 1 に戻る
    let n = secrets.len() as i64;
    let msg = 77;
    let mut open: Vec<i64> = vec![];
    let mut e = vec![0; n as usize];
    let mut s = vec![0; n as usize];
    let mut r = seed * 16807 % 2147483647 * 16807 % 2147483647;
    for &x in secrets {
        open.push(power(4, x));
    }
    let k = r % 232 + 1;
    let mut at = (me + 1) % n;
    e[at as usize] = digest(msg, power(4, k));
    while at != me {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        s[at as usize] = r % 233;
        let next = (at + 1) % n;
        e[next as usize] = digest(msg, power(4, s[at as usize]) * power(open[at as usize], e[at as usize]) % 467);
        at = next;
    }
    s[me as usize] = (k + 233 * 233 - secrets[me as usize] * e[me as usize]) % 233;
    let mut v = e[0];
    for i in 0..n {
        v = digest(msg, power(4, s[i as usize]) * power(open[i as usize], v) % 467);
    }
    vec![e[0], v]
}
```

```csharp
static long Power(long b, long x)
{
    long r = 1;
    long v = b % 467;
    long k = x;
    while (k > 0)
    {
        if (k % 2 == 1)
        {
            r = r * v % 467;
        }
        v = v * v % 467;
        k = k / 2;
    }
    return r;
}

static long Digest(long msg, long r)
{
    return (msg * 31 + r) * 7919 % 104729 % 233;
}

static List<long> RingSign(List<long> secrets, long me, long seed)
{
    // 467 = 2 × 233 + 1。4 は 233 回掛けると 1 に戻る
    long n = secrets.Count;
    long msg = 77;
    var open = new List<long>();
    List<long> e = Enumerable.Repeat((long)0, (int)n).ToList();
    List<long> s = Enumerable.Repeat((long)0, (int)n).ToList();
    long r = seed * 16807 % 2147483647 * 16807 % 2147483647;
    foreach (long x in secrets)
    {
        open.Add(Power(4, x));
    }
    long k = r % 232 + 1;
    long at = (me + 1) % n;
    e[(int)at] = Digest(msg, Power(4, k));
    while (at != me)
    {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        s[(int)at] = r % 233;
        long next = (at + 1) % n;
        e[(int)next] = Digest(msg, Power(4, s[(int)at]) * Power(open[(int)at], e[(int)at]) % 467);
        at = next;
    }
    s[(int)me] = (k + 233 * 233 - secrets[(int)me] * e[(int)me]) % 233;
    long v = e[0];
    for (long i = 0; i < n; i++)
    {
        v = Digest(msg, Power(4, s[(int)i]) * Power(open[(int)i], v) % 467);
    }
    return new List<long> { e[0], v };
}
```
