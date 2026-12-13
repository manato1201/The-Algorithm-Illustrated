---
name: 線形合同法(LCG)
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(1)(1個の乱数生成あたり)
summary: x=(ax+c) mod m という一次式だけで乱数を生成する古典的な方法。単純で速いが、下位ビットの品質が悪く現代の用途では上位ビットだけを使うのが定石。
---

## 概要

線形合同法(LCG)は、1940年代末に Lehmer が提案した最も古典的な擬似乱数生成法である。「掛けて、足して、余りを取る」だけという単純さから、C 言語の rand() をはじめ無数の実装に使われてきた。品質には限界があるが、仕組みの理解と再現性が要る場面では今も現役である。ここでは法を 2^32 とし、乗数・増分に Numerical Recipes の定数を使う版を示す。

## 仕組み

1. 状態 x をシードで初期化する
2. x = (1664525x + 1013904223) mod 2^32 と更新し、x を出力する
3. 0〜1 の実数が要る場合は x / 2^32 とする

法が2の冪だと剰余は下位ビットを取るだけになり高速である。乗数と増分の選び方で周期が決まり、適切な定数では周期は法そのもの(2^32)になる。

## 特性・トレードオフ

- **速度と単純さ**: 状態は32ビット1個、生成は乗算と加算だけ
- **弱点**: 下位ビットの周期が短い(最下位ビットは2周期で交互に変わる)。連続する出力を座標としてプロットすると格子状の構造が見える(スペクトル検定で知られる欠陥)
- **使いどころ**: ゲームの演出、テストデータ生成、再現性重視のシミュレーション。統計的な厳密さや暗号用途には使わない

## 使うときの注意

- 出力の下位ビットをそのまま剰余で使う(rand() % n など)と偏りが出る。上位ビットを使うか、範囲変換を工夫する
- 周期 2^32 は現代の基準では短い。大量の乱数を使う場合は周期の長い生成器を選ぶ

## 実装例(シードからn個の32ビット乱数を生成する)

```python
def linear_congruential_generator(seed: int, n: int) -> list[int]:
    x = seed & 0xFFFFFFFF
    out = []
    for _ in range(n):
        # Numerical Recipes の定数。法は2^32
        x = (1664525 * x + 1013904223) & 0xFFFFFFFF
        out.append(x)
    return out
```

```typescript
function linearCongruentialGenerator(seed: number, n: number): number[] {
  let x = seed >>> 0;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    // Numerical Recipes の定数。法は2^32
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    out.push(x);
  }
  return out;
}
```

```cpp
#include <cstdint>
#include <vector>

std::vector<uint32_t> linearCongruentialGenerator(uint32_t seed, int n) {
    uint32_t x = seed;
    std::vector<uint32_t> out;
    for (int i = 0; i < n; i++) {
        // Numerical Recipes の定数。法は2^32(自然に溢れる)
        x = 1664525u * x + 1013904223u;
        out.push_back(x);
    }
    return out;
}
```

```rust
fn linear_congruential_generator(seed: u32, n: usize) -> Vec<u32> {
    let mut x = seed;
    let mut out = Vec::with_capacity(n);
    for _ in 0..n {
        // Numerical Recipes の定数。法は2^32
        x = x.wrapping_mul(1664525).wrapping_add(1013904223);
        out.push(x);
    }
    out
}
```

```csharp
static uint[] LinearCongruentialGenerator(uint seed, int n)
{
    uint x = seed;
    var outValues = new uint[n];
    for (int i = 0; i < n; i++)
    {
        // Numerical Recipes の定数。法は2^32
        x = unchecked(1664525u * x + 1013904223u);
        outValues[i] = x;
    }
    return outValues;
}
```
