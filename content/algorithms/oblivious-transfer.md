---
name: 紛失通信(どちらを受け取ったか分からない)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: べき乗を数回
summary: 送る人は 2 つの文を用意し、受け取る人は片方だけを読める。しかも送る人には、どちらが読まれたか分からない。
---

## 概要

1981 年にラビンが考え、1985 年にエヴェンたちが今の形にした。「2 つのうち 1 つだけ教えるが、どちらを選んだかは知りたくない」という不思議な約束が、実は、秘密を見せずに一緒に計算する技術の土台になることが、のちに証明された。

## 仕組み

1. 送る人が、RSA の鍵と 2 つのでたらめな数 x0, x1 を出す
2. 受け取る人は、欲しい方の x に、自分の秘密 k を暗号化して足して返す
3. 送る人は、両方の x を引いて、それぞれ秘密の鍵で解く
4. 2 つの文に、それぞれの答えを足して送る。k を知る方だけが読める

## 特性・トレードオフ

- **送る人から見ると**: どちらの k も、もっともらしい
- **受け取る人から見ると**: もう片方は、でたらめにしか見えない

## 実装例

`transfer([33,3,7],[12,25],[5,19],1,4)` の結果は `25`(図と同じ入力)。

```python
def transfer(key: list[int], msg: list[int], x: list[int], want: int, k: int) -> int:
    n = key[0]
    e = key[1]
    d = key[2]
    v = 1
    for i in range(e):
        v = v * k % n
    v = (v + x[want]) % n
    sent: list[int] = []
    for b in range(2):
        c = (v - x[b] + n) % n
        kk = 1
        for i in range(d):
            kk = kk * c % n
        sent.append((msg[b] + kk) % n)
    got = (sent[want] - k + n) % n
    return got
```

```typescript
function transfer(key: number[], msg: number[], x: number[], want: number, k: number): number {
  const n = key[0];
  const e = key[1];
  const d = key[2];
  let v = 1;
  for (let i = 0; i < e; i++) {
    v = v * k % n;
  }
  v = (v + x[want]) % n;
  const sent: number[] = [];
  for (let b = 0; b < 2; b++) {
    const c = (v - x[b] + n) % n;
    let kk = 1;
    for (let i = 0; i < d; i++) {
      kk = kk * c % n;
    }
    sent.push((msg[b] + kk) % n);
  }
  const got = (sent[want] - k + n) % n;
  return got;
}
```

```cpp
#include <vector>

int transfer(const std::vector<int>& key, const std::vector<int>& msg, const std::vector<int>& x, int want, int k) {
    int n = key[0];
    int e = key[1];
    int d = key[2];
    int v = 1;
    for (int i = 0; i < e; i++) {
        v = v * k % n;
    }
    v = (v + x[want]) % n;
    std::vector<int> sent;
    for (int b = 0; b < 2; b++) {
        int c = (v - x[b] + n) % n;
        int kk = 1;
        for (int i = 0; i < d; i++) {
            kk = kk * c % n;
        }
        sent.push_back((msg[b] + kk) % n);
    }
    int got = (sent[want] - k + n) % n;
    return got;
}
```

```rust
fn transfer(key: &[i32], msg: &[i32], x: &[i32], want: i32, k: i32) -> i32 {
    let n = key[0];
    let e = key[1];
    let d = key[2];
    let mut v: i32 = 1;
    for i in 0..e {
        v = v * k % n;
    }
    v = (v + x[want as usize]) % n;
    let mut sent: Vec<i32> = vec![];
    for b in 0..2 {
        let c = (v - x[b as usize] + n) % n;
        let mut kk: i32 = 1;
        for i in 0..d {
            kk = kk * c % n;
        }
        sent.push((msg[b as usize] + kk) % n);
    }
    let got = (sent[want as usize] - k + n) % n;
    got
}
```

```csharp
static int Transfer(List<int> key, List<int> msg, List<int> x, int want, int k)
{
    int n = key[0];
    int e = key[1];
    int d = key[2];
    int v = 1;
    for (int i = 0; i < e; i++)
    {
        v = v * k % n;
    }
    v = (v + x[want]) % n;
    var sent = new List<int>();
    for (int b = 0; b < 2; b++)
    {
        int c = (v - x[b] + n) % n;
        int kk = 1;
        for (int i = 0; i < d; i++)
        {
            kk = kk * c % n;
        }
        sent.Add((msg[b] + kk) % n);
    }
    int got = (sent[want] - k + n) % n;
    return got;
}
```
