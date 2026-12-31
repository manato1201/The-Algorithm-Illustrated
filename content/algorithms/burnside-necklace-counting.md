---
name: バーンサイドの数え方(回して同じ物は 1 つ)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n log n)
summary: 色を塗った首飾りを、回して重なる物は同じと数えるとき、「それぞれの回し方で変わらない塗り方」の平均が答えになる。
---

## 概要

回して同じになる物を、全部書き出して消していくのは大変だ。19 世紀のコーシーやフロベニウスが見つけ、バーンサイドの本で広まった定理は、動かし方ごとに「変わらない物の数」を数えて平均するだけでよいと教えてくれる。分子の形の数え上げなどにも使われる。

## 仕組み

1. 玉を k 個ずらす回し方を考える
2. ずらしても変わらない塗り方は、gcd(n, k) 個の輪ごとに同じ色なので、色^gcd 通り
3. k = 0 から n − 1 まで足す
4. n で割った平均が答え

## 特性・トレードオフ

- **裏返しても同じとするなら**: 裏返す n 通りも足して 2n で割る

## 実装例

`necklaces(6,3)` の結果は `130`(図と同じ入力)。

```python
def necklaces(n: int, colors: int) -> int:
    all = 0
    for k in range(n):
        a = n
        b = k
        while b > 0:
            t = a % b
            a = b
            b = t
        same = 1
        for i in range(a):
            same *= colors
        all += same
    out = all // n
    return out
```

```typescript
function necklaces(n: number, colors: number): number {
  let all = 0;
  for (let k = 0; k < n; k++) {
    let a = n;
    let b = k;
    while (b > 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    let same = 1;
    for (let i = 0; i < a; i++) {
      same *= colors;
    }
    all += same;
  }
  const out = Math.floor(all / n);
  return out;
}
```

```cpp
int necklaces(int n, int colors) {
    int all = 0;
    for (int k = 0; k < n; k++) {
        int a = n;
        int b = k;
        while (b > 0) {
            int t = a % b;
            a = b;
            b = t;
        }
        int same = 1;
        for (int i = 0; i < a; i++) {
            same *= colors;
        }
        all += same;
    }
    int out = all / n;
    return out;
}
```

```rust
fn necklaces(n: i32, colors: i32) -> i32 {
    let mut all: i32 = 0;
    for k in 0..n {
        let mut a = n;
        let mut b = k;
        while b > 0 {
            let t = a % b;
            a = b;
            b = t;
        }
        let mut same: i32 = 1;
        for i in 0..a {
            same *= colors;
        }
        all += same;
    }
    let out = all / n;
    out
}
```

```csharp
static int Necklaces(int n, int colors)
{
    int all = 0;
    for (int k = 0; k < n; k++)
    {
        int a = n;
        int b = k;
        while (b > 0)
        {
            int t = a % b;
            a = b;
            b = t;
        }
        int same = 1;
        for (int i = 0; i < a; i++)
        {
            same *= colors;
        }
        all += same;
    }
    int @out = all / n;
    return @out;
}
```
