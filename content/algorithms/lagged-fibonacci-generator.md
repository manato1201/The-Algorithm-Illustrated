---
name: 遅延フィボナッチ法
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(1)(1個の乱数生成あたり。状態は55ワード)
summary: 離れた2つの過去の値の和を次の乱数とする方法。周期が長く単純だが、初期状態の作り方に品質が強く依存する。
---

## 概要

遅延フィボナッチ法は、フィボナッチ数列の漸化式を一般化し、「離れた2つの過去の値」を組み合わせて次の乱数を作る方法である。x_n = x_{n-24} + x_{n-55}(mod 2^32) のように、間隔(ラグ)を大きく取ることで相関を薄め、周期を長くする。状態が55ワードと大きく、初期状態の生成方法が品質を左右する点が特徴である。

## 仕組み

1. 状態55ワードを、別の生成器(ここでは線形合同法)で初期化する
2. 新しい値を x = 状態[現在-24] + 状態[現在-55](mod 2^32) と計算する
3. 最も古い状態を新しい値で上書きし、それを出力する

組み合わせ演算は加算の他に減算・乗算・XOR の変種がある。ラグの組 (24, 55) は、周期が最大になるよう選ばれた既知の組み合わせの1つである。

## 特性・トレードオフ

- **周期**: ラグ(24, 55)と32ビット演算の組み合わせでは、初期状態が条件を満たせば最大でおよそ 2^86 級((2^55-1)×2^31)と長く、単純な漸化式の割に大規模な生成に耐える
- **弱点**: 加算版は統計的検定で欠陥が知られる。また初期状態に偏りがあると、その影響が長く残る
- **使いどころ**: 歴史的には並列生成(状態を分割しやすい)などで使われた。現代では sfc64 や xoshiro 系の方が品質・速度とも上

## 使うときの注意

- 初期状態を全て同じ値や単純な列にしない。シードから別の生成器で十分に混ぜて作る
- 最初の何十個かは捨てる(ウォームアップ)と初期化の影響を減らせる

## 実装例(シードからn個の32ビット乱数を生成する(初期状態は線形合同法))

```python
def lagged_fibonacci_generator(seed: int, n: int) -> list[int]:
    # 初期状態55ワードは線形合同法で作る
    x = seed & 0xFFFFFFFF
    state = []
    for _ in range(55):
        x = (1664525 * x + 1013904223) & 0xFFFFFFFF
        state.append(x)
    out = []
    idx = 0
    for _ in range(n):
        # 24個前と55個前の和(mod 2^32)
        value = (state[(idx - 24) % 55] + state[(idx - 55) % 55]) & 0xFFFFFFFF
        state[idx % 55] = value
        idx += 1
        out.append(value)
    return out
```

```typescript
function laggedFibonacciGenerator(seed: number, n: number): number[] {
  // 初期状態55ワードは線形合同法で作る
  let x = seed >>> 0;
  const state: number[] = [];
  for (let i = 0; i < 55; i++) {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    state.push(x);
  }
  const out: number[] = [];
  let idx = 0;
  for (let t = 0; t < n; t++) {
    // 24個前と55個前の和(mod 2^32)
    const j = ((idx - 24) % 55 + 55) % 55;
    const k = ((idx - 55) % 55 + 55) % 55;
    const value = (state[j] + state[k]) >>> 0;
    state[idx % 55] = value;
    idx++;
    out.push(value);
  }
  return out;
}
```

```cpp
#include <cstdint>
#include <vector>

std::vector<uint32_t> laggedFibonacciGenerator(uint32_t seed, int n) {
    // 初期状態55ワードは線形合同法で作る
    uint32_t x = seed;
    std::vector<uint32_t> state;
    for (int i = 0; i < 55; i++) {
        x = 1664525u * x + 1013904223u;
        state.push_back(x);
    }
    std::vector<uint32_t> out;
    int idx = 0;
    for (int t = 0; t < n; t++) {
        // 24個前と55個前の和(mod 2^32)
        int j = ((idx - 24) % 55 + 55) % 55;
        int k = ((idx - 55) % 55 + 55) % 55;
        uint32_t value = state[j] + state[k];
        state[idx % 55] = value;
        idx++;
        out.push_back(value);
    }
    return out;
}
```

```rust
fn lagged_fibonacci_generator(seed: u32, n: usize) -> Vec<u32> {
    // 初期状態55ワードは線形合同法で作る
    let mut x = seed;
    let mut state: Vec<u32> = Vec::with_capacity(55);
    for _ in 0..55 {
        x = x.wrapping_mul(1664525).wrapping_add(1013904223);
        state.push(x);
    }
    let mut out = Vec::with_capacity(n);
    let mut idx: i64 = 0;
    for _ in 0..n {
        // 24個前と55個前の和(mod 2^32)
        let j = ((idx - 24) % 55 + 55) % 55;
        let k = ((idx - 55) % 55 + 55) % 55;
        let value = state[j as usize].wrapping_add(state[k as usize]);
        state[(idx % 55) as usize] = value;
        idx += 1;
        out.push(value);
    }
    out
}
```

```csharp
static uint[] LaggedFibonacciGenerator(uint seed, int n)
{
    // 初期状態55ワードは線形合同法で作る
    uint x = seed;
    var state = new uint[55];
    for (int i = 0; i < 55; i++)
    {
        x = unchecked(1664525u * x + 1013904223u);
        state[i] = x;
    }
    var outValues = new uint[n];
    int idx = 0;
    for (int t = 0; t < n; t++)
    {
        // 24個前と55個前の和(mod 2^32)
        int j = ((idx - 24) % 55 + 55) % 55;
        int k = ((idx - 55) % 55 + 55) % 55;
        uint value = unchecked(state[j] + state[k]);
        state[idx % 55] = value;
        idx++;
        outValues[t] = value;
    }
    return outValues;
}
```
