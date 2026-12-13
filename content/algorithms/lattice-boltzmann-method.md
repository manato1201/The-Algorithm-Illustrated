---
name: 格子ボルツマン法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(セル数)(1ステップあたり)
summary: 流体を格子点上の粒子分布の衝突と移流で表す方法。境界条件が簡単で並列化しやすく、複雑形状の流れに向く。
---

## 概要

流体のシミュレーションでは、ナビエ–ストークス方程式を直接差分化する方法が主流だが、複雑な形状の境界条件は面倒である。格子ボルツマン法は発想を変え、各格子点で「9方向にどれだけ粒子が動いているか」という分布を持ち、衝突による平衡への緩和と、隣の格子点への移流を繰り返す。巨視的には流体の振る舞いが再現され、壁の境界条件は粒子の跳ね返りだけで済む。並列化も容易で、複雑形状まわりの流れで広く使われる。

## 仕組み

2次元の定番はD2Q9で、各格子点に9方向(静止+上下左右+斜め)の分布 `f_i` を持つ。

1. 分布から密度 `ρ = Σf_i` と流速 `u = Σe_i·f_i / ρ` を計算する
2. 衝突: 分布を平衡分布 `f_i^eq(ρ, u)` へ緩和時間 `τ` で近づける(BGK近似)。粘性は `τ` で決まる
3. 移流: 各分布をその方向の隣の格子点へ移す
4. 固体セルへ入る分布は逆向きに跳ね返す(バウンスバック)

これを繰り返すと、円柱まわりの流れや後流のような現象が現れる。

## 特性・トレードオフ

- **計算量**: 1ステップ `O(セル数)`、メモリはセルあたり9個の分布。局所計算だけなので並列化に向く
- **境界条件**: 壁や複雑形状は跳ね返りで扱え、形状の変更も容易
- **適用範囲**: 低マッハ数の非圧縮流れが得意。高速流や強い圧縮には不向き
- **使いどころ**: 多孔質内の流れ、複雑形状まわりの流れ、流体シミュレーションの教材

## 使うときの注意

- 流速が音速(格子単位で約0.577)に近づくと精度が落ちる。流速は0.1程度以下に保つのが目安
- `τ` が0.5に近いと粘性が低くなり不安定になりやすい。可視化の最大流速0.146は上記の目安0.1を超えているため、定量的な精度は割り引いて見ること
- 周期境界で駆動する場合は外力の入れ方で流量が決まる。境界条件の設計を確認すること

## 実装例(D2Q9の衝突・移流を1ステップ進める(上下壁と円柱はバウンスバック))

```python
E = [(0, 0), (1, 0), (0, 1), (-1, 0), (0, -1), (1, 1), (-1, 1), (-1, -1), (1, -1)]
W = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36]
OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6]


def lbm_step(f: list[list[list[float]]], solid: list[list[bool]],
             tau: float, force: float) -> list[list[list[float]]]:
    rows, cols = len(f), len(f[0])
    nxt = [[[0.0] * 9 for _ in range(cols)] for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if solid[r][c]:
                continue
            rho = sum(f[r][c])
            ux = sum(E[i][0] * f[r][c][i] for i in range(9)) / rho + tau * force / rho
            uy = sum(E[i][1] * f[r][c][i] for i in range(9)) / rho
            for i in range(9):
                eu = E[i][0] * ux + E[i][1] * uy
                feq = W[i] * rho * (1 + 3 * eu + 4.5 * eu * eu - 1.5 * (ux * ux + uy * uy))
                post = f[r][c][i] - (f[r][c][i] - feq) / tau  # 衝突
                nr, nc = r + E[i][1], (c + E[i][0]) % cols  # 移流(左右は周期境界)
                if nr < 0 or nr >= rows or solid[nr][nc]:
                    nxt[r][c][OPP[i]] += post  # バウンスバック
                else:
                    nxt[nr][nc][i] += post
    return nxt
```

```typescript
const LBM_E: [number, number][] = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
const LBM_W = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36];
const LBM_OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6];

function lbmStep(f: number[][][], solid: boolean[][], tau: number, force: number): number[][][] {
  const rows = f.length;
  const cols = f[0].length;
  const nxt: number[][][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => new Array<number>(9).fill(0)));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (solid[r][c]) continue;
      let rho = 0;
      let mx = 0;
      let my = 0;
      for (let i = 0; i < 9; i++) {
        rho += f[r][c][i];
        mx += LBM_E[i][0] * f[r][c][i];
        my += LBM_E[i][1] * f[r][c][i];
      }
      const ux = mx / rho + (tau * force) / rho;
      const uy = my / rho;
      for (let i = 0; i < 9; i++) {
        const eu = LBM_E[i][0] * ux + LBM_E[i][1] * uy;
        const feq = LBM_W[i] * rho * (1 + 3 * eu + 4.5 * eu * eu - 1.5 * (ux * ux + uy * uy));
        const post = f[r][c][i] - (f[r][c][i] - feq) / tau; // 衝突
        const nr = r + LBM_E[i][1];
        const nc = (c + LBM_E[i][0] + cols) % cols; // 移流(左右は周期境界)
        if (nr < 0 || nr >= rows || solid[nr][nc]) nxt[r][c][LBM_OPP[i]] += post;
        else nxt[nr][nc][i] += post;
      }
    }
  }
  return nxt;
}
```

```cpp
#include <vector>
using namespace std;

using Dist = vector<vector<vector<double>>>;

Dist lbmStep(const Dist& f, const vector<vector<bool>>& solid, double tau, double force) {
    const int E[9][2] = {{0,0},{1,0},{0,1},{-1,0},{0,-1},{1,1},{-1,1},{-1,-1},{1,-1}};
    const double W[9] = {4.0/9, 1.0/9, 1.0/9, 1.0/9, 1.0/9, 1.0/36, 1.0/36, 1.0/36, 1.0/36};
    const int OPP[9] = {0, 3, 4, 1, 2, 7, 8, 5, 6};
    int rows = (int)f.size(), cols = (int)f[0].size();
    Dist nxt(rows, vector<vector<double>>(cols, vector<double>(9, 0.0)));
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (solid[r][c]) continue;
            double rho = 0, mx = 0, my = 0;
            for (int i = 0; i < 9; i++) {
                rho += f[r][c][i];
                mx += E[i][0] * f[r][c][i];
                my += E[i][1] * f[r][c][i];
            }
            double ux = mx / rho + tau * force / rho;
            double uy = my / rho;
            for (int i = 0; i < 9; i++) {
                double eu = E[i][0] * ux + E[i][1] * uy;
                double feq = W[i] * rho * (1 + 3 * eu + 4.5 * eu * eu - 1.5 * (ux * ux + uy * uy));
                double post = f[r][c][i] - (f[r][c][i] - feq) / tau;  // 衝突
                int nr = r + E[i][1];
                int nc = (c + E[i][0] + cols) % cols;  // 移流(左右は周期境界)
                if (nr < 0 || nr >= rows || solid[nr][nc]) nxt[r][c][OPP[i]] += post;
                else nxt[nr][nc][i] += post;
            }
        }
    }
    return nxt;
}
```

```rust
fn lbm_step(f: &[Vec<[f64; 9]>], solid: &[Vec<bool>], tau: f64, force: f64) -> Vec<Vec<[f64; 9]>> {
    const E: [(i32, i32); 9] = [(0,0),(1,0),(0,1),(-1,0),(0,-1),(1,1),(-1,1),(-1,-1),(1,-1)];
    const W: [f64; 9] = [4.0/9.0, 1.0/9.0, 1.0/9.0, 1.0/9.0, 1.0/9.0,
                         1.0/36.0, 1.0/36.0, 1.0/36.0, 1.0/36.0];
    const OPP: [usize; 9] = [0, 3, 4, 1, 2, 7, 8, 5, 6];
    let rows = f.len() as i32;
    let cols = f[0].len() as i32;
    let mut nxt = vec![vec![[0.0; 9]; cols as usize]; rows as usize];
    for r in 0..rows {
        for c in 0..cols {
            let (ru, cu) = (r as usize, c as usize);
            if solid[ru][cu] { continue; }
            let rho: f64 = f[ru][cu].iter().sum();
            let mx: f64 = (0..9).map(|i| E[i].0 as f64 * f[ru][cu][i]).sum();
            let my: f64 = (0..9).map(|i| E[i].1 as f64 * f[ru][cu][i]).sum();
            let ux = mx / rho + tau * force / rho;
            let uy = my / rho;
            for i in 0..9 {
                let eu = E[i].0 as f64 * ux + E[i].1 as f64 * uy;
                let feq = W[i] * rho * (1.0 + 3.0 * eu + 4.5 * eu * eu - 1.5 * (ux * ux + uy * uy));
                let post = f[ru][cu][i] - (f[ru][cu][i] - feq) / tau; // 衝突
                let nr = r + E[i].1;
                let nc = (c + E[i].0 + cols) % cols; // 移流(左右は周期境界)
                if nr < 0 || nr >= rows || solid[nr as usize][nc as usize] {
                    nxt[ru][cu][OPP[i]] += post; // バウンスバック
                } else {
                    nxt[nr as usize][nc as usize][i] += post;
                }
            }
        }
    }
    nxt
}
```

```csharp
using System;

static double[][][] LbmStep(double[][][] f, bool[][] solid, double tau, double force)
{
    int[,] e = { {0,0},{1,0},{0,1},{-1,0},{0,-1},{1,1},{-1,1},{-1,-1},{1,-1} };
    double[] w = { 4.0/9, 1.0/9, 1.0/9, 1.0/9, 1.0/9, 1.0/36, 1.0/36, 1.0/36, 1.0/36 };
    int[] opp = { 0, 3, 4, 1, 2, 7, 8, 5, 6 };
    int rows = f.Length, cols = f[0].Length;
    var nxt = new double[rows][][];
    for (int r = 0; r < rows; r++)
    {
        nxt[r] = new double[cols][];
        for (int c = 0; c < cols; c++) nxt[r][c] = new double[9];
    }
    for (int r = 0; r < rows; r++)
    {
        for (int c = 0; c < cols; c++)
        {
            if (solid[r][c]) continue;
            double rho = 0, mx = 0, my = 0;
            for (int i = 0; i < 9; i++)
            {
                rho += f[r][c][i];
                mx += e[i, 0] * f[r][c][i];
                my += e[i, 1] * f[r][c][i];
            }
            double ux = mx / rho + tau * force / rho;
            double uy = my / rho;
            for (int i = 0; i < 9; i++)
            {
                double eu = e[i, 0] * ux + e[i, 1] * uy;
                double feq = w[i] * rho * (1 + 3 * eu + 4.5 * eu * eu - 1.5 * (ux * ux + uy * uy));
                double post = f[r][c][i] - (f[r][c][i] - feq) / tau; // 衝突
                int nr = r + e[i, 1];
                int nc = (c + e[i, 0] + cols) % cols; // 移流(左右は周期境界)
                if (nr < 0 || nr >= rows || solid[nr][nc]) nxt[r][c][opp[i]] += post;
                else nxt[nr][nc][i] += post;
            }
        }
    }
    return nxt;
}
```
