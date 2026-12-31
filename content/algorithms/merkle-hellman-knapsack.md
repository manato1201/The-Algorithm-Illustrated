---
name: ナップサック暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 解きやすいナップサック問題を、掛け算で難しく見せかけた公開鍵暗号。
---

## 概要

1978 年、RSA と同じころに作られた公開鍵暗号。前の数の合計より大きい数が並ぶ列なら、部分和は大きい順に引くだけで解ける。それを掛け算と余りで隠した。しかし 1984 年に隠し方が見破られ、「難しい問題を使えば安全」とは限らない教訓になった。

## 仕組み

1. 超増加列(それまでの合計より大きい数の列)を秘密にする
2. w を掛けて m で割った余りの列を公開する
3. 送る人は、ビットが 1 の場所の数を足す
4. 受け取る人は w の逆数を掛け、大きい順に引いて解く

## 特性・トレードオフ

- **解読**: 格子の短いベクトルを探す方法で、1984 年に破られた
- **教訓**: 一般には難しい問題でも、作り方の跡が弱点になる

## 実装例

`knapsackCipher([2,7,11,21,42],97,31,[1,0,1,1,0])` の結果は `[1,0,1,1,0]`(図と同じ入力)。

```python
def knapsack_cipher(easy: list[int], m: int, w: int, bits: list[int]) -> list[int]:
    open: list[int] = []
    for x in easy:
        open.append(x * w % m)
    sent = 0
    for i in range(len(bits)):
        if bits[i] == 1:
            sent += open[i]
    inv = 1
    while inv * w % m != 1:
        inv += 1
    rest = sent * inv % m
    out = [0] * len(easy)
    for i in range(len(easy) - 1, -1, -1):
        fits = easy[i] <= rest
        if fits:
            out[i] = 1
            rest -= easy[i]
    return out
```

```typescript
function knapsackCipher(easy: number[], m: number, w: number, bits: number[]): number[] {
  const open: number[] = [];
  for (const x of easy) {
    open.push(x * w % m);
  }
  let sent = 0;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === 1) {
      sent += open[i];
    }
  }
  let inv = 1;
  while (inv * w % m !== 1) {
    inv++;
  }
  let rest = sent * inv % m;
  const out = Array<number>(easy.length).fill(0);
  for (let i = easy.length - 1; i >= 0; i--) {
    const fits = easy[i] <= rest;
    if (fits) {
      out[i] = 1;
      rest -= easy[i];
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> knapsackCipher(const std::vector<int>& easy, int m, int w, const std::vector<int>& bits) {
    std::vector<int> open;
    for (int x : easy) {
        open.push_back(x * w % m);
    }
    int sent = 0;
    for (int i = 0; i < (int)bits.size(); i++) {
        if (bits[i] == 1) {
            sent += open[i];
        }
    }
    int inv = 1;
    while (inv * w % m != 1) {
        inv++;
    }
    int rest = sent * inv % m;
    std::vector<int> out((int)easy.size(), 0);
    for (int i = (int)easy.size() - 1; i >= 0; i--) {
        bool fits = easy[i] <= rest;
        if (fits) {
            out[i] = 1;
            rest -= easy[i];
        }
    }
    return out;
}
```

```rust
fn knapsack_cipher(easy: &[i32], m: i32, w: i32, bits: &[i32]) -> Vec<i32> {
    let mut open: Vec<i32> = vec![];
    for &x in easy {
        open.push(x * w % m);
    }
    let mut sent: i32 = 0;
    for i in 0..bits.len() as i32 {
        if bits[i as usize] == 1 {
            sent += open[i as usize];
        }
    }
    let mut inv: i32 = 1;
    while inv * w % m != 1 {
        inv += 1;
    }
    let mut rest = sent * inv % m;
    let mut out = vec![0; (easy.len() as i32) as usize];
    for i in (0..=easy.len() as i32 - 1).rev() {
        let fits = easy[i as usize] <= rest;
        if fits {
            out[i as usize] = 1;
            rest -= easy[i as usize];
        }
    }
    out
}
```

```csharp
static List<int> KnapsackCipher(List<int> easy, int m, int w, List<int> bits)
{
    var open = new List<int>();
    foreach (int x in easy)
    {
        open.Add(x * w % m);
    }
    int sent = 0;
    for (int i = 0; i < bits.Count; i++)
    {
        if (bits[i] == 1)
        {
            sent += open[i];
        }
    }
    int inv = 1;
    while (inv * w % m != 1)
    {
        inv++;
    }
    int rest = sent * inv % m;
    List<int> @out = Enumerable.Repeat(0, easy.Count).ToList();
    for (int i = easy.Count - 1; i >= 0; i--)
    {
        bool fits = easy[i] <= rest;
        if (fits)
        {
            @out[i] = 1;
            rest -= easy[i];
        }
    }
    return @out;
}
```
