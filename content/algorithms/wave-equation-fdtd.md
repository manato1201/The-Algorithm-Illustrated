---
name: 波動方程式のFDTD法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(セル数)(1ステップあたり)
summary: 波の伝播を時間領域の差分で追う方法。過去2ステップの変位から次を決め、反射や干渉をそのまま再現する。
---

## 概要

音や電磁波、膜の振動は、熱拡散と違って形を保って伝わり、境界で反射し、重なり合って干渉する。波動方程式 `∂²u/∂t² = c²Δu` を時間領域で差分化するFDTD(Finite-Difference Time-Domain)法は、過去2ステップの変位から次の変位を決める単純な更新でこれを再現する。電磁界解析の標準手法として広く使われ、音響シミュレーションでも定番である。

## 仕組み

格子間隔 `h`、時間刻み `dt` に対して `C = c·dt/h`(クーラン数)と置く。

1. 現在と1つ前の変位分布 `u`、`u_prev` を持つ
2. `u_next = 2u - u_prev + C²(上+下+左+右-4u)` で次を計算する
3. 境界条件(固定端は0、吸収境界など)を適用し、分布をずらして繰り返す

2次元では安定条件は `C ≦ 1/√2`。これは「1ステップで波が進む距離が格子間隔を超えてはいけない」という直感に対応する。初期条件として変位と初速(最初の2ステップ)を与える。

## 特性・トレードオフ

- **計算量**: 1ステップ `O(セル数)`、メモリは分布2〜3枚分(前・現在・次。古い分布を上書きすれば2枚で済む)。並列化に向く
- **エネルギー保存**: 熱拡散と違い、振幅はほぼ保存され反射を繰り返す
- **分散誤差**: 波長が格子間隔に近いと、波の速さが方向や波長でずれる数値分散が目立つ
- **使いどころ**: 電磁界・音響のシミュレーション、波の伝播の教材、リバーブなどの音響効果

## 使うときの注意

- クーラン数の安定条件を破ると発散する。次元が上がるほど上限は厳しくなる
- 固定境界では波が反射して戻ってくる。無限領域のつもりなら吸収境界が必要
- 初速の与え方(最初の1ステップの作り方)で初期の波形が変わる

## 実装例(固定境界で次の変位分布を計算する)

```python
def wave_step(prev: list[list[float]], curr: list[list[float]], c: float) -> list[list[float]]:
    rows, cols = len(curr), len(curr[0])
    nxt = [[0.0] * cols for _ in range(rows)]
    for i in range(1, rows - 1):
        for j in range(1, cols - 1):
            lap = curr[i - 1][j] + curr[i + 1][j] + curr[i][j - 1] + curr[i][j + 1] - 4.0 * curr[i][j]
            nxt[i][j] = 2.0 * curr[i][j] - prev[i][j] + c * c * lap
    return nxt
```

```typescript
function waveStep(prev: number[][], curr: number[][], c: number): number[][] {
  const rows = curr.length;
  const cols = curr[0].length;
  const nxt: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 1; i < rows - 1; i++) {
    for (let j = 1; j < cols - 1; j++) {
      const lap = curr[i - 1][j] + curr[i + 1][j] + curr[i][j - 1] + curr[i][j + 1] - 4 * curr[i][j];
      nxt[i][j] = 2 * curr[i][j] - prev[i][j] + c * c * lap;
    }
  }
  return nxt;
}
```

```cpp
#include <vector>
using namespace std;

vector<vector<double>> waveStep(const vector<vector<double>>& prev,
                                const vector<vector<double>>& curr, double c) {
    int rows = (int)curr.size(), cols = (int)curr[0].size();
    vector<vector<double>> nxt(rows, vector<double>(cols, 0.0));
    for (int i = 1; i < rows - 1; i++) {
        for (int j = 1; j < cols - 1; j++) {
            double lap = curr[i - 1][j] + curr[i + 1][j] + curr[i][j - 1] + curr[i][j + 1]
                       - 4.0 * curr[i][j];
            nxt[i][j] = 2.0 * curr[i][j] - prev[i][j] + c * c * lap;
        }
    }
    return nxt;
}
```

```rust
fn wave_step(prev: &[Vec<f64>], curr: &[Vec<f64>], c: f64) -> Vec<Vec<f64>> {
    let rows = curr.len();
    let cols = curr[0].len();
    let mut nxt = vec![vec![0.0; cols]; rows];
    for i in 1..rows - 1 {
        for j in 1..cols - 1 {
            let lap = curr[i - 1][j] + curr[i + 1][j] + curr[i][j - 1] + curr[i][j + 1]
                - 4.0 * curr[i][j];
            nxt[i][j] = 2.0 * curr[i][j] - prev[i][j] + c * c * lap;
        }
    }
    nxt
}
```

```csharp
using System;

static double[][] WaveStep(double[][] prev, double[][] curr, double c)
{
    int rows = curr.Length, cols = curr[0].Length;
    var nxt = new double[rows][];
    for (int i = 0; i < rows; i++) nxt[i] = new double[cols];
    for (int i = 1; i < rows - 1; i++)
    {
        for (int j = 1; j < cols - 1; j++)
        {
            double lap = curr[i - 1][j] + curr[i + 1][j] + curr[i][j - 1] + curr[i][j + 1]
                       - 4.0 * curr[i][j];
            nxt[i][j] = 2.0 * curr[i][j] - prev[i][j] + c * c * lap;
        }
    }
    return nxt;
}
```
