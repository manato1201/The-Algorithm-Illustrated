---
name: 反応拡散系(Gray–Scottモデル)
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(セル数)(1ステップあたり)
summary: 2物質の反応と拡散の競合で、斑点・縞・自己複製など多彩な模様が生まれる反応拡散系の代表模型。
---

## 概要

動物の体表の斑点や縞は、遺伝子が直接描いているのではなく、化学物質の反応と拡散の競合で自然に生まれるのではないか。チューリングはこの考えを数理模型として示し、GrayとScottは2物質の単純な反応系で、パラメータを変えるだけで斑点・縞・渦巻き・自己複製するスポットなど驚くほど多彩な模様が出ることを示した。拡散の速さの差と反応の競合が模様を作るのが核心である(Gray–Scottの模様は、古典的なチューリング不安定性だけでなく、種の自己複製のような非線形の仕組みも含む)。

## 仕組み

物質 `U` と `V` が反応 `U + 2V → 3V` をし、`U` は速度 `F` で供給され、`V` は速度 `F+k` で除去される。

- `∂U/∂t = Du·ΔU - U·V² + F(1-U)`
- `∂V/∂t = Dv·ΔV + U·V² - (F+k)V`

1. `U=1, V=0` の均一な場に、`V` の種を小さく置く
2. ラプラシアンを差分で近似し、陽的オイラー法で少しずつ進める(周期境界が定番)
3. `F` と `k` の組み合わせで、斑点が分裂を繰り返す領域、迷路状になる領域などが分かれる

`Du > Dv`、つまり活性化する物質Vより基質Uの方が速く拡散することが、模様形成の条件の一つになる。

## 特性・トレードオフ

- **計算量**: 1ステップ `O(セル数)`。模様が育つまで数千ステップ要ることが多い
- **パラメータの豊かさ**: `F` と `k` の2つだけで全く違う模様の相図が得られる
- **安定条件**: 陽的差分では拡散係数と刻みの積が上限を超えると発散する。定番の `Du=0.16, Dv=0.08, dt=1` は、実装例の9点ラプラシアンの重み付けで実効的な拡散がその約0.3倍に縮む前提の値である。通常の5点ラプラシアン(上下左右の和−4u)にそのまま使うと安定条件(`Du·dt≦0.25`)自体は満たすが、実効拡散が約3.3倍になって模様のスケールが変わる
- **使いどころ**: 生物模様の模型、テクスチャ生成、反応拡散系の教材

## 使うときの注意

- 初期の種の置き方で模様の細部は変わる。相図の境界付近では長時間走らせないと判定できない
- ラプラシアンの差分(5点か9点か)で模様の向きの偏りが変わる。等方性を重視するなら9点がよい

## 実装例(9点ラプラシアン・周期境界で1ステップ進める)

```python
def gray_scott_step(u: list[list[float]], v: list[list[float]],
                    feed: float, kill: float) -> tuple[list[list[float]], list[list[float]]]:
    rows, cols = len(u), len(u[0])

    def lap(g: list[list[float]], r: int, c: int) -> float:
        up, dn = g[(r - 1) % rows], g[(r + 1) % rows]
        l, rr = (c - 1) % cols, (c + 1) % cols
        return (0.2 * (g[r][l] + g[r][rr] + up[c] + dn[c])
                + 0.05 * (up[l] + up[rr] + dn[l] + dn[rr]) - g[r][c])

    un = [[0.0] * cols for _ in range(rows)]
    vn = [[0.0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            uvv = u[r][c] * v[r][c] * v[r][c]
            un[r][c] = u[r][c] + 0.16 * lap(u, r, c) - uvv + feed * (1.0 - u[r][c])
            vn[r][c] = v[r][c] + 0.08 * lap(v, r, c) + uvv - (feed + kill) * v[r][c]
    return un, vn
```

```typescript
function grayScottStep(
  u: number[][], v: number[][], feed: number, kill: number,
): [number[][], number[][]] {
  const rows = u.length;
  const cols = u[0].length;
  const lap = (g: number[][], r: number, c: number): number => {
    const up = g[(r - 1 + rows) % rows];
    const dn = g[(r + 1) % rows];
    const l = (c - 1 + cols) % cols;
    const rr = (c + 1) % cols;
    return 0.2 * (g[r][l] + g[r][rr] + up[c] + dn[c])
      + 0.05 * (up[l] + up[rr] + dn[l] + dn[rr]) - g[r][c];
  };
  const un: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  const vn: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const uvv = u[r][c] * v[r][c] * v[r][c];
      un[r][c] = u[r][c] + 0.16 * lap(u, r, c) - uvv + feed * (1 - u[r][c]);
      vn[r][c] = v[r][c] + 0.08 * lap(v, r, c) + uvv - (feed + kill) * v[r][c];
    }
  }
  return [un, vn];
}
```

```cpp
#include <utility>
#include <vector>
using namespace std;

pair<vector<vector<double>>, vector<vector<double>>> grayScottStep(
        const vector<vector<double>>& u, const vector<vector<double>>& v,
        double feed, double kill) {
    int rows = (int)u.size(), cols = (int)u[0].size();
    auto lap = [&](const vector<vector<double>>& g, int r, int c) {
        const auto& up = g[(r - 1 + rows) % rows];
        const auto& dn = g[(r + 1) % rows];
        int l = (c - 1 + cols) % cols, rr = (c + 1) % cols;
        return 0.2 * (g[r][l] + g[r][rr] + up[c] + dn[c])
             + 0.05 * (up[l] + up[rr] + dn[l] + dn[rr]) - g[r][c];
    };
    vector<vector<double>> un(rows, vector<double>(cols, 0));
    vector<vector<double>> vn(rows, vector<double>(cols, 0));
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            double uvv = u[r][c] * v[r][c] * v[r][c];
            un[r][c] = u[r][c] + 0.16 * lap(u, r, c) - uvv + feed * (1.0 - u[r][c]);
            vn[r][c] = v[r][c] + 0.08 * lap(v, r, c) + uvv - (feed + kill) * v[r][c];
        }
    }
    return {un, vn};
}
```

```rust
fn gray_scott_step(
    u: &[Vec<f64>], v: &[Vec<f64>], feed: f64, kill: f64,
) -> (Vec<Vec<f64>>, Vec<Vec<f64>>) {
    let rows = u.len() as i32;
    let cols = u[0].len() as i32;
    let lap = |g: &[Vec<f64>], r: i32, c: i32| -> f64 {
        let up = &g[((r - 1 + rows) % rows) as usize];
        let dn = &g[((r + 1) % rows) as usize];
        let l = ((c - 1 + cols) % cols) as usize;
        let rr = ((c + 1) % cols) as usize;
        0.2 * (g[r as usize][l] + g[r as usize][rr] + up[c as usize] + dn[c as usize])
            + 0.05 * (up[l] + up[rr] + dn[l] + dn[rr])
            - g[r as usize][c as usize]
    };
    let mut un = vec![vec![0.0; cols as usize]; rows as usize];
    let mut vn = vec![vec![0.0; cols as usize]; rows as usize];
    for r in 0..rows {
        for c in 0..cols {
            let (ru, cu) = (r as usize, c as usize);
            let uvv = u[ru][cu] * v[ru][cu] * v[ru][cu];
            un[ru][cu] = u[ru][cu] + 0.16 * lap(u, r, c) - uvv + feed * (1.0 - u[ru][cu]);
            vn[ru][cu] = v[ru][cu] + 0.08 * lap(v, r, c) + uvv - (feed + kill) * v[ru][cu];
        }
    }
    (un, vn)
}
```

```csharp
using System;

static (double[][], double[][]) GrayScottStep(double[][] u, double[][] v, double feed, double kill)
{
    int rows = u.Length, cols = u[0].Length;
    double Lap(double[][] g, int r, int c)
    {
        var up = g[(r - 1 + rows) % rows];
        var dn = g[(r + 1) % rows];
        int l = (c - 1 + cols) % cols, rr = (c + 1) % cols;
        return 0.2 * (g[r][l] + g[r][rr] + up[c] + dn[c])
             + 0.05 * (up[l] + up[rr] + dn[l] + dn[rr]) - g[r][c];
    }
    var un = new double[rows][];
    var vn = new double[rows][];
    for (int r = 0; r < rows; r++)
    {
        un[r] = new double[cols];
        vn[r] = new double[cols];
        for (int c = 0; c < cols; c++)
        {
            double uvv = u[r][c] * v[r][c] * v[r][c];
            un[r][c] = u[r][c] + 0.16 * Lap(u, r, c) - uvv + feed * (1.0 - u[r][c]);
            vn[r][c] = v[r][c] + 0.08 * Lap(v, r, c) + uvv - (feed + kill) * v[r][c];
        }
    }
    return (un, vn);
}
```
