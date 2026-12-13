---
name: 弾道堆積
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(粒子数)
summary: 落下粒子が上面か側面に触れた場所で止まる堆積模型。蒸着膜のように、空洞を含んだ粗い表面が育つ。
---

## 概要

真空蒸着で薄膜を作るとき、飛んできた原子は表面に届いた場所にそのまま付着し、表面は粗くなっていく。弾道堆積はこの過程の最小模型で、粒子がまっすぐ落ちてきて、真下か左右の隣に既存の粒子があればその場で止まる。側面に引っかかるため下に空洞ができ、単に積み上げるより粗く疎な堆積物になる。表面成長の普遍性クラスを調べる代表的な模型のひとつである。

## 仕組み

1. 幅 `W` の底を用意し、各列の高さを管理する
2. ランダムな列を選んで粒子を落とす
3. 粒子は、その列の現在の高さ、または左右の列の高さから1つ下、のうち最も高い位置で止まる(側面付着)
4. 列の高さを更新して繰り返す

止まる位置の行番号(0=底)は `max(h[c], h[c-1]-1, h[c+1]-1)` で決まり、列の高さはその+1と現在の高さの大きい方になる(高さで書けば新しい高さは `max(h[c]+1, h[c-1], h[c+1])`)。側面に付いた粒子の下は空洞になり、後から来た粒子でも埋められない。

## 特性・トレードオフ

- **計算量**: 粒子1個の処理が定数時間で全体 `O(粒子数)`。高さ配列だけでも表面の粗さは追える
- **粗さの成長**: 表面の粗さ(高さの標準偏差)は時間とともにべき乗で育ち、やがて系の幅で飽和する
- **空洞**: 側面付着により内部に空洞が残り、堆積物の密度は詰め込みより低くなる
- **使いどころ**: 蒸着膜・堆積物の成長模型、表面粗さの理論、手続き型の地形生成

## 使うときの注意

- 列の高さだけを管理する実装では空洞の位置は分からない。内部構造が要る場合は格子全体を持つ
- 端の列の扱い(壁か周期境界か)で表面の統計が少し変わる

## 実装例(列の高さ配列で堆積を進め、高さを返す)

```python
def ballistic_deposition(particles: int, width: int, seed: int) -> list[int]:
    state = seed & 0xFFFFFFFF

    def rand() -> float:  # 言語間で同じ列になる線形合同法
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296

    height = [0] * width
    for _ in range(particles):
        c = int(rand() * width)
        left = height[c - 1] if c > 0 else 0
        right = height[c + 1] if c < width - 1 else 0
        y = max(height[c], left - 1, right - 1)  # 止まる高さ(0=底)
        height[c] = max(height[c], y + 1)
    return height
```

```typescript
function ballisticDeposition(particles: number, width: number, seed: number): number[] {
  let state = seed >>> 0;
  const rand = (): number => { // 言語間で同じ列になる線形合同法
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const height = new Array<number>(width).fill(0);
  for (let i = 0; i < particles; i++) {
    const c = Math.floor(rand() * width);
    const left = c > 0 ? height[c - 1] : 0;
    const right = c < width - 1 ? height[c + 1] : 0;
    const y = Math.max(height[c], left - 1, right - 1); // 止まる高さ(0=底)
    height[c] = Math.max(height[c], y + 1);
  }
  return height;
}
```

```cpp
#include <algorithm>
#include <cstdint>
#include <vector>
using namespace std;

vector<int> ballisticDeposition(int particles, int width, uint32_t seed) {
    uint32_t state = seed;
    auto rand = [&]() {  // 言語間で同じ列になる線形合同法
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    };
    vector<int> height(width, 0);
    for (int i = 0; i < particles; i++) {
        int c = (int)(rand() * width);
        int left = c > 0 ? height[c - 1] : 0;
        int right = c < width - 1 ? height[c + 1] : 0;
        int y = max({height[c], left - 1, right - 1});  // 止まる高さ(0=底)
        height[c] = max(height[c], y + 1);
    }
    return height;
}
```

```rust
fn ballistic_deposition(particles: usize, width: usize, seed: u32) -> Vec<i32> {
    let mut state = seed;
    let mut rand = move || { // 言語間で同じ列になる線形合同法
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    let mut height = vec![0; width];
    for _ in 0..particles {
        let c = (rand() * width as f64) as usize;
        let left = if c > 0 { height[c - 1] } else { 0 };
        let right = if c < width - 1 { height[c + 1] } else { 0 };
        let y = height[c].max(left - 1).max(right - 1); // 止まる高さ(0=底)
        height[c] = height[c].max(y + 1);
    }
    height
}
```

```csharp
using System;

static int[] BallisticDeposition(int particles, int width, uint seed)
{
    uint state = seed;
    double Rand() // 言語間で同じ列になる線形合同法
    {
        state = unchecked(1664525u * state + 1013904223u);
        return state / 4294967296.0;
    }
    var height = new int[width];
    for (int i = 0; i < particles; i++)
    {
        int c = (int)(Rand() * width);
        int left = c > 0 ? height[c - 1] : 0;
        int right = c < width - 1 ? height[c + 1] : 0;
        int y = Math.Max(height[c], Math.Max(left - 1, right - 1)); // 止まる高さ(0=底)
        height[c] = Math.Max(height[c], y + 1);
    }
    return height;
}
```
