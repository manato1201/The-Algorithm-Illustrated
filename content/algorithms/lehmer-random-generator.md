---
name: Lehmer乱数生成器(乗算合同法)
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(1)(1個の乱数生成あたり)
summary: 素数の法2^31-1と乗数48271だけの乗算合同法。増分がなく構造が単純で、理論的な裏付けが明確な古典的生成器。
---

## 概要

Lehmer 乱数生成器(乗算合同法)は、線形合同法から増分を取り除き、法に素数を選んだものである。法 2^31-1(メルセンヌ素数)と乗数 48271 の組み合わせは、Park と Miller が「最小標準(minimal standard)」として提案した 16807 の改良版として知られる。構造が単純で周期の理論が明確なため、教育や検証の基準として長く使われてきた。

## 仕組み

1. 状態 x を 1 以上 2^31-2 以下のシードで初期化する
2. x = 48271x mod (2^31-1) と更新し、x を出力する
3. 0〜1 の実数が要る場合は x / (2^31-1) とする

48271 は法 2^31-1 の原始根であるため、状態は 0 を除く全ての値をちょうど1回ずつ巡り、周期は 2^31-2 になる。法が 2^31-1 であることを使うと、剰余計算をビット演算で高速化できる(シュラーゲ法など)。

## 特性・トレードオフ

- **理論的裏付け**: 周期と分布の性質がよく研究されており、定数の選び方に根拠がある
- **弱点**: 周期が約21億と短く、現代のシミュレーションではすぐに使い切る。格子構造の欠陥も線形合同法と共通する
- **使いどころ**: 再現性が最優先の場面、乱数生成の仕組みの学習、他生成器の比較基準

## 使うときの注意

- シードに 0 を使うと永遠に 0 のままになる。必ず 1 以上にする
- 法以上のシードは法で割った余りに直してから使う

## 実装例(シードからn個の乱数(1〜2^31-2)を生成する)

```python
def lehmer_random_generator(seed: int, n: int) -> list[int]:
    modulus = 2147483647  # 2^31 - 1
    x = seed % modulus
    if x == 0:
        x = 1  # 0は禁止(永遠に0のまま)
    out = []
    for _ in range(n):
        x = (48271 * x) % modulus
        out.append(x)
    return out
```

```typescript
function lehmerRandomGenerator(seed: number, n: number): number[] {
  const modulus = 2147483647; // 2^31 - 1
  let x = seed % modulus;
  if (x === 0) x = 1; // 0は禁止(永遠に0のまま)
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    // 48271 * x は 2^47 未満で、倍精度整数の範囲に収まる
    x = (48271 * x) % modulus;
    out.push(x);
  }
  return out;
}
```

```cpp
#include <cstdint>
#include <vector>

std::vector<int64_t> lehmerRandomGenerator(int64_t seed, int n) {
    const int64_t modulus = 2147483647; // 2^31 - 1
    int64_t x = seed % modulus;
    if (x == 0) x = 1; // 0は禁止(永遠に0のまま)
    std::vector<int64_t> out;
    for (int i = 0; i < n; i++) {
        x = (48271 * x) % modulus;
        out.push_back(x);
    }
    return out;
}
```

```rust
fn lehmer_random_generator(seed: i64, n: usize) -> Vec<i64> {
    let modulus: i64 = 2147483647; // 2^31 - 1
    let mut x = seed % modulus;
    if x == 0 {
        x = 1; // 0は禁止(永遠に0のまま)
    }
    let mut out = Vec::with_capacity(n);
    for _ in 0..n {
        x = (48271 * x) % modulus;
        out.push(x);
    }
    out
}
```

```csharp
static long[] LehmerRandomGenerator(long seed, int n)
{
    const long modulus = 2147483647; // 2^31 - 1
    long x = seed % modulus;
    if (x == 0) x = 1; // 0は禁止(永遠に0のまま)
    var outValues = new long[n];
    for (int i = 0; i < n; i++)
    {
        x = (48271 * x) % modulus;
        outValues[i] = x;
    }
    return outValues;
}
```
