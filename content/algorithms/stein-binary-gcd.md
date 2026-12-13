---
name: Steinの二進GCD
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(log max(a,b))回の基本操作
summary: 除算を使わず、2で割る・引く・入れ替えるだけで最大公約数を求める。割り算が高価な多倍長整数やハードウェアで有利。
---

## 概要

ユークリッドの互除法は剰余(割り算)を繰り返すが、割り算は多倍長整数では高価な演算である。Stein の二進GCDは、偶奇の判定と右シフト(2で割る)、引き算だけで最大公約数を求める。1960年代に Josef Stein が発表した。ビット演算が安い環境では互除法より速くなることがある。

## 仕組み

1. 両方偶数なら、両方を2で割り、共通因子として 2 を数えておく(shift)
2. 片方だけ偶数なら、その方だけ2で割る(GCDは変わらない)
3. 両方奇数なら、大きい方から小さい方を引く。差は偶数になるので、次はまた2で割れる
4. 片方が 0 になったら、残った方に共通因子 2^shift を掛けたものが GCD

正しさの根拠は「gcd(a, b) = gcd(a, b-a)」「奇数 b に対して gcd(a, b) = gcd(a/2, b)(a が偶数のとき)」という2つの等式である。

## 特性・トレードオフ

- **計算量**: ステップ数は O(log max(a, b)) 程度で、各ステップはシフトと引き算だけ
- **使いどころ**: 多倍長整数ライブラリや、除算器を持たないハードウェア。暗号ライブラリの定数時間実装の土台にもなるが、実装例そのものは分岐やループ回数が入力に依存するため定数時間ではない
- **弱点**: 通常の64ビット整数では、ハードウェアの除算が速いため互除法と大差ないか、むしろ遅いこともある

## 使うときの注意

- 入力が 0 の場合の扱いを決めておく(gcd(0, b) = b、gcd(0, 0) は通常 0 と定義)
- 負の入力は絶対値を取ってから処理する(実装例は非負前提で、絶対値は取っていない)。TypeScript版はビット演算が32ビット符号付きに変換されるため、2^31以上の入力では壊れる

## 実装例(非負整数a, bの最大公約数を求める)

```python
def stein_binary_gcd(a: int, b: int) -> int:
    if a == 0:
        return b
    if b == 0:
        return a
    shift = 0
    while (a | b) & 1 == 0:
        # 両方偶数: 共通因子2を記録して両方割る
        a >>= 1
        b >>= 1
        shift += 1
    while a & 1 == 0:
        a >>= 1
    while b != 0:
        while b & 1 == 0:
            b >>= 1
        if a > b:
            a, b = b, a
        b -= a  # 奇数同士の差は偶数
    return a << shift
```

```typescript
function steinBinaryGcd(a: number, b: number): number {
  if (a === 0) return b;
  if (b === 0) return a;
  let shift = 0;
  while (((a | b) & 1) === 0) {
    // 両方偶数: 共通因子2を記録して両方割る
    a >>= 1;
    b >>= 1;
    shift++;
  }
  while ((a & 1) === 0) a >>= 1;
  while (b !== 0) {
    while ((b & 1) === 0) b >>= 1;
    if (a > b) [a, b] = [b, a];
    b -= a; // 奇数同士の差は偶数
  }
  return a << shift;
}
```

```cpp
#include <utility>

long long steinBinaryGcd(long long a, long long b) {
    if (a == 0) return b;
    if (b == 0) return a;
    int shift = 0;
    while (((a | b) & 1) == 0) {
        // 両方偶数: 共通因子2を記録して両方割る
        a >>= 1;
        b >>= 1;
        shift++;
    }
    while ((a & 1) == 0) a >>= 1;
    while (b != 0) {
        while ((b & 1) == 0) b >>= 1;
        if (a > b) std::swap(a, b);
        b -= a; // 奇数同士の差は偶数
    }
    return a << shift;
}
```

```rust
fn stein_binary_gcd(mut a: u64, mut b: u64) -> u64 {
    if a == 0 {
        return b;
    }
    if b == 0 {
        return a;
    }
    let mut shift = 0;
    while (a | b) & 1 == 0 {
        // 両方偶数: 共通因子2を記録して両方割る
        a >>= 1;
        b >>= 1;
        shift += 1;
    }
    while a & 1 == 0 {
        a >>= 1;
    }
    while b != 0 {
        while b & 1 == 0 {
            b >>= 1;
        }
        if a > b {
            std::mem::swap(&mut a, &mut b);
        }
        b -= a; // 奇数同士の差は偶数
    }
    a << shift
}
```

```csharp
static long SteinBinaryGcd(long a, long b)
{
    if (a == 0) return b;
    if (b == 0) return a;
    int shift = 0;
    while (((a | b) & 1) == 0)
    {
        // 両方偶数: 共通因子2を記録して両方割る
        a >>= 1;
        b >>= 1;
        shift++;
    }
    while ((a & 1) == 0) a >>= 1;
    while (b != 0)
    {
        while ((b & 1) == 0) b >>= 1;
        if (a > b) (a, b) = (b, a);
        b -= a; // 奇数同士の差は偶数
    }
    return a << shift;
}
```
