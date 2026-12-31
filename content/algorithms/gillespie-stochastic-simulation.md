---
name: ギレスピー法(反応を 1 回ずつ起こす)
category: バイオインフォマティクス
subcategory: 構造予測
complexity: O(反応の回数)
summary: 分子の数が少ない反応を、「次に起こるまでの時間」と「どの反応か」の 2 つのくじで、1 回ずつ正確に進める。
---

## 概要

濃度の式は、分子がたくさんあるときの平均でしかない。細胞の中では、ある分子が数個しかないこともあり、偶然の揺れが結果を変える。1977 年、ギレスピーは、短い時間に刻まず、次の反応へ直接とぶことで、偶然も含めて正しく計算する方法を示した。

## 仕組み

1. 反応ごとの起こりやすさ(速さ)を、いまの個数から出す
2. 合計から、次に起こるまでの時間をくじで決める
3. 速さに比例して、どの反応かをくじで選ぶ
4. 個数を変えてくり返す

## 特性・トレードオフ

- **多いとき**: 1 回ずつでは遅い。まとめて進める近似を使う

## 実装例

`gillespie(10,1,0.1,5)` の結果は `8.6241`(図と同じ入力)。

```python
import math

def gillespie(steps: int, make: float, lose: float, seed: int) -> float:
    s = seed
    t = 0.0
    n = 0
    area = 0.0
    for k in range(steps * 10):
        a = make
        b = lose * n
        all = a + b
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        wait = -math.log(s / 2147483647) / all
        s = s * 16807 % 2147483647
        born = s / 2147483647 * all < a
        area += n * wait
        t += wait
        n += 1 if born else -1
    return area / t
```

```typescript
function gillespie(steps: number, make: number, lose: number, seed: number): number {
  let s = seed;
  let t = 0.0;
  let n = 0;
  let area = 0.0;
  for (let k = 0; k < steps * 10; k++) {
    const a = make;
    const b = lose * n;
    const all = a + b;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const wait = -Math.log(s / 2147483647) / all;
    s = (s * 16807) % 2147483647;
    const born = s / 2147483647 * all < a;
    area += n * wait;
    t += wait;
    n += born ? 1 : -1;
  }
  return area / t;
}
```

```cpp
#include <cmath>

double gillespie(long long steps, double make, double lose, long long seed) {
    long long s = seed;
    double t = 0.0;
    long long n = 0;
    double area = 0.0;
    for (long long k = 0; k < steps * 10; k++) {
        double a = make;
        double b = lose * n;
        double all = a + b;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double wait = -std::log(s / 2147483647.0) / all;
        s = s * 16807 % 2147483647;
        bool born = s / 2147483647.0 * all < a;
        area += n * wait;
        t += wait;
        n += born ? 1 : -1;
    }
    return area / t;
}
```

```rust
fn gillespie(steps: i64, make: f64, lose: f64, seed: i64) -> f64 {
    let mut s = seed;
    let mut t: f64 = 0.0;
    let mut n: i64 = 0;
    let mut area: f64 = 0.0;
    for k in 0..steps * 10 {
        let a = make;
        let b = lose * n as f64;
        let all = a + b;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let wait = -(s as f64 / 2147483647.0).ln() / all;
        s = s * 16807 % 2147483647;
        let born = s as f64 / 2147483647.0 * all < a;
        area += n as f64 * wait;
        t += wait;
        n += if born { 1 } else { -1 };
    }
    area / t
}
```

```csharp
static double Gillespie(long steps, double make, double lose, long seed)
{
    long s = seed;
    double t = 0.0;
    long n = 0;
    double area = 0.0;
    for (long k = 0; k < steps * 10; k++)
    {
        double a = make;
        double b = lose * n;
        double all = a + b;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double wait = -Math.Log(s / 2147483647.0) / all;
        s = s * 16807 % 2147483647;
        bool born = s / 2147483647.0 * all < a;
        area += n * wait;
        t += wait;
        n += born ? 1 : -1;
    }
    return area / t;
}
```
