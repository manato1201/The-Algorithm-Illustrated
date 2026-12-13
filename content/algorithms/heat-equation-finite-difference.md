---
name: 熱方程式の差分法(陽的解法)
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(セル数)(1ステップあたり)
summary: 温度の拡散を、隣との平均へ少し近づける更新で解く最も素朴な偏微分方程式の数値解法。安定条件が刻みを縛る。
---

## 概要

熱は高温部から低温部へ流れ、温度分布は時間とともに滑らかになっていく。この拡散を表す熱方程式 `∂u/∂t = αΔu` をコンピュータで解く最も素朴な方法が、格子点の温度を「隣の平均へ少し近づける」更新を繰り返す陽的差分法である。実装は簡単だが、刻み幅を大きくしすぎると解が振動して発散するという安定条件があり、数値解法の基本的な教訓が詰まっている。

## 仕組み

格子間隔を `h`、時間刻みを `dt` として `r = α·dt/h²` と置く。

1. 各格子点で、上下左右の温度との差からラプラシアンを近似する
2. `u ← u + r(上+下+左+右-4u)` と更新する(全点同時)
3. 境界条件(温度固定、断熱など)を適用する
4. 目標時刻まで繰り返す

2次元では `r ≦ 0.25` が安定条件で、これを超えると誤差が増幅して発散する。格子を細かくするほど `dt` を小さくせざるを得ないのが弱点で、陰的解法(クランク–ニコルソン法など)がその対策になる。

## 特性・トレードオフ

- **計算量**: 1ステップ `O(セル数)`。ただし安定条件のため、同じ物理時間を解くのに必要なステップ数は格子間隔hに対して1/h²に比例して増える
- **最大値原理**: 安定な範囲では温度の最大値は増えず、物理的に妥当な解が得られる
- **並列化**: 全点が独立に更新できるため、GPUなどでの並列計算に向く
- **使いどころ**: 熱伝導・拡散の入門、画像のぼかし、偏微分方程式の数値解法の教材

## 使うときの注意

- 安定条件 `r ≦ 0.25`(2次元)を破ると、見た目にはっきりした振動・発散が起きる
- 境界条件の扱いで解が大きく変わる。固定温度か断熱かを確認すること
- 同時更新が前提。更新済みの値を混ぜると別のスキームになる

## 実装例(境界温度0で1ステップ進める)

```python
def heat_step(u: list[list[float]], r: float) -> list[list[float]]:
    rows, cols = len(u), len(u[0])
    nxt = [[0.0] * cols for _ in range(rows)]
    for i in range(1, rows - 1):
        for j in range(1, cols - 1):
            lap = u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4.0 * u[i][j]
            nxt[i][j] = u[i][j] + r * lap
    return nxt
```

```typescript
function heatStep(u: number[][], r: number): number[][] {
  const rows = u.length;
  const cols = u[0].length;
  const nxt: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 1; i < rows - 1; i++) {
    for (let j = 1; j < cols - 1; j++) {
      const lap = u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4 * u[i][j];
      nxt[i][j] = u[i][j] + r * lap;
    }
  }
  return nxt;
}
```

```cpp
#include <vector>
using namespace std;

vector<vector<double>> heatStep(const vector<vector<double>>& u, double r) {
    int rows = (int)u.size(), cols = (int)u[0].size();
    vector<vector<double>> nxt(rows, vector<double>(cols, 0.0));
    for (int i = 1; i < rows - 1; i++) {
        for (int j = 1; j < cols - 1; j++) {
            double lap = u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4.0 * u[i][j];
            nxt[i][j] = u[i][j] + r * lap;
        }
    }
    return nxt;
}
```

```rust
fn heat_step(u: &[Vec<f64>], r: f64) -> Vec<Vec<f64>> {
    let rows = u.len();
    let cols = u[0].len();
    let mut nxt = vec![vec![0.0; cols]; rows];
    for i in 1..rows - 1 {
        for j in 1..cols - 1 {
            let lap = u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4.0 * u[i][j];
            nxt[i][j] = u[i][j] + r * lap;
        }
    }
    nxt
}
```

```csharp
using System;

static double[][] HeatStep(double[][] u, double r)
{
    int rows = u.Length, cols = u[0].Length;
    var nxt = new double[rows][];
    for (int i = 0; i < rows; i++) nxt[i] = new double[cols];
    for (int i = 1; i < rows - 1; i++)
    {
        for (int j = 1; j < cols - 1; j++)
        {
            double lap = u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4.0 * u[i][j];
            nxt[i][j] = u[i][j] + r * lap;
        }
    }
    return nxt;
}
```
