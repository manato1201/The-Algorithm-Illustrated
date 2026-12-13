---
name: マルチグリッド法
category: 数値計算
subcategory: 線形代数計算
complexity: O(N)(1サイクル、Nは未知数の総数)
summary: 細かい格子で消えにくい滑らかな誤差を粗い格子で直すことで、ポアソン方程式などを格子サイズによらない反復回数で解く。
---

## 概要

ポアソン方程式を差分化して得られる連立一次方程式は、格子を細かくするほど未知数が増え、ガウス–ザイデル法のような単純な反復では滑らかな誤差成分がなかなか消えず、反復回数が爆発する。マルチグリッド法は、誤差の滑らかな成分は粗い格子では「粗い」成分として速く消せることに注目し、格子の階層を行き来して誤差を直す。格子を細かくしても反復回数がほぼ増えず、全体で未知数に比例する計算量で解ける。

## 仕組み

Vサイクルと呼ばれる手順を繰り返す。

1. 細かい格子で数回だけ反復(平滑化)し、高周波の誤差を消す
2. 残差を計算し、粗い格子へ移す(制限)
3. 粗い格子で誤差の方程式を解く(さらに粗い格子へ再帰する)
4. 得られた誤差を細かい格子へ補間して解を補正する(延長)
5. 再度数回平滑化する

最も粗い格子では直接解法や十分な反復で解く。1サイクルごとに残差が一定の割合で減るため、必要なサイクル数は格子サイズによらない。

## 特性・トレードオフ

- **計算量**: 1サイクル `O(N)`、サイクル数がほぼ一定なので全体も `O(N)`。最適な解法に近い
- **前提**: 格子の階層が作れる問題(構造格子の楕円型方程式など)で最も効く
- **部品の選択**: 平滑化・制限・延長の組み合わせで収束率が変わる。代数的に階層を作るAMGという発展形もある
- **使いどころ**: 流体・構造・電磁界シミュレーションのポアソン方程式、前処理としての利用

## 使うときの注意

- 係数が大きく変化する問題や非構造格子では、単純な幾何マルチグリッドは効きにくい
- 平滑化を省くと高周波誤差が残り、粗い格子への移行で誤差が増えることがある

可視化は2次元ポアソン方程式、実装例は同じ考え方の1次元版である。

## 実装例(1次元ポアソン方程式のVサイクル(平滑化はガウス–ザイデル法))

```python
def multigrid_solve(f: list[float], cycles: int) -> list[float]:
    n = len(f)  # 格子点数(2^k+1 を想定)、境界は0
    u = [0.0] * n

    def smooth(u: list[float], f: list[float], iters: int) -> None:
        m = len(u)
        h = 1.0 / (m - 1)
        for _ in range(iters):
            for i in range(1, m - 1):
                u[i] = (u[i - 1] + u[i + 1] + h * h * f[i]) / 2.0

    def vcycle(u: list[float], f: list[float]) -> None:
        m = len(u)
        if m <= 3:
            smooth(u, f, 50)
            return
        h = 1.0 / (m - 1)
        smooth(u, f, 2)
        # 残差を粗い格子へ制限(重み付き平均)
        coarse_f = [0.0] * ((m + 1) // 2)
        for i in range(1, len(coarse_f) - 1):
            r = [f[j] - (2.0 * u[j] - u[j - 1] - u[j + 1]) / (h * h)
                 for j in (2 * i - 1, 2 * i, 2 * i + 1)]
            coarse_f[i] = (r[0] + 2.0 * r[1] + r[2]) / 4.0
        e = [0.0] * len(coarse_f)
        vcycle(e, coarse_f)
        for i in range(m):  # 誤差を補間して補正
            u[i] += e[i // 2] if i % 2 == 0 else (e[i // 2] + e[i // 2 + 1]) / 2.0
        smooth(u, f, 2)

    for _ in range(cycles):
        vcycle(u, f)
    return u
```

```typescript
function multigridSolve(f: number[], cycles: number): number[] {
  const u = new Array<number>(f.length).fill(0); // 格子点数(2^k+1)、境界は0
  const smooth = (u: number[], f: number[], iters: number): void => {
    const m = u.length;
    const h = 1 / (m - 1);
    for (let k = 0; k < iters; k++) {
      for (let i = 1; i < m - 1; i++) {
        u[i] = (u[i - 1] + u[i + 1] + h * h * f[i]) / 2;
      }
    }
  };
  const vcycle = (u: number[], f: number[]): void => {
    const m = u.length;
    if (m <= 3) {
      smooth(u, f, 50);
      return;
    }
    const h = 1 / (m - 1);
    smooth(u, f, 2);
    const coarseF = new Array<number>((m + 1) / 2).fill(0);
    for (let i = 1; i < coarseF.length - 1; i++) {
      const res = [2 * i - 1, 2 * i, 2 * i + 1].map(
        (j) => f[j] - (2 * u[j] - u[j - 1] - u[j + 1]) / (h * h));
      coarseF[i] = (res[0] + 2 * res[1] + res[2]) / 4; // 制限
    }
    const e = new Array<number>(coarseF.length).fill(0);
    vcycle(e, coarseF);
    for (let i = 0; i < m; i++) { // 誤差を補間して補正
      u[i] += i % 2 === 0 ? e[i / 2] : (e[Math.floor(i / 2)] + e[Math.floor(i / 2) + 1]) / 2;
    }
    smooth(u, f, 2);
  };
  for (let i = 0; i < cycles; i++) vcycle(u, f);
  return u;
}
```

```cpp
#include <functional>
#include <vector>
using namespace std;

vector<double> multigridSolve(const vector<double>& f, int cycles) {
    vector<double> u(f.size(), 0.0);  // 格子点数(2^k+1)、境界は0
    function<void(vector<double>&, const vector<double>&, int)> smooth =
        [](vector<double>& u, const vector<double>& f, int iters) {
            int m = (int)u.size();
            double h = 1.0 / (m - 1);
            for (int k = 0; k < iters; k++) {
                for (int i = 1; i < m - 1; i++) {
                    u[i] = (u[i - 1] + u[i + 1] + h * h * f[i]) / 2.0;
                }
            }
        };
    function<void(vector<double>&, const vector<double>&)> vcycle =
        [&](vector<double>& u, const vector<double>& f) {
            int m = (int)u.size();
            if (m <= 3) {
                smooth(u, f, 50);
                return;
            }
            double h = 1.0 / (m - 1);
            smooth(u, f, 2);
            vector<double> coarseF((m + 1) / 2, 0.0);
            for (int i = 1; i < (int)coarseF.size() - 1; i++) {
                double r[3];
                for (int t = 0; t < 3; t++) {
                    int j = 2 * i - 1 + t;
                    r[t] = f[j] - (2.0 * u[j] - u[j - 1] - u[j + 1]) / (h * h);
                }
                coarseF[i] = (r[0] + 2.0 * r[1] + r[2]) / 4.0;  // 制限
            }
            vector<double> e(coarseF.size(), 0.0);
            vcycle(e, coarseF);
            for (int i = 0; i < m; i++) {  // 誤差を補間して補正
                u[i] += (i % 2 == 0) ? e[i / 2] : (e[i / 2] + e[i / 2 + 1]) / 2.0;
            }
            smooth(u, f, 2);
        };
    for (int i = 0; i < cycles; i++) vcycle(u, f);
    return u;
}
```

```rust
fn multigrid_solve(f: &[f64], cycles: usize) -> Vec<f64> {
    fn smooth(u: &mut [f64], f: &[f64], iters: usize) {
        let m = u.len();
        let h = 1.0 / (m - 1) as f64;
        for _ in 0..iters {
            for i in 1..m - 1 {
                u[i] = (u[i - 1] + u[i + 1] + h * h * f[i]) / 2.0;
            }
        }
    }
    fn vcycle(u: &mut [f64], f: &[f64]) {
        let m = u.len();
        if m <= 3 {
            smooth(u, f, 50);
            return;
        }
        let h = 1.0 / (m - 1) as f64;
        smooth(u, f, 2);
        let mut coarse_f = vec![0.0; (m + 1) / 2];
        for i in 1..coarse_f.len() - 1 {
            let res: Vec<f64> = [2 * i - 1, 2 * i, 2 * i + 1]
                .iter()
                .map(|&j| f[j] - (2.0 * u[j] - u[j - 1] - u[j + 1]) / (h * h))
                .collect();
            coarse_f[i] = (res[0] + 2.0 * res[1] + res[2]) / 4.0; // 制限
        }
        let mut e = vec![0.0; coarse_f.len()];
        vcycle(&mut e, &coarse_f);
        for i in 0..m { // 誤差を補間して補正
            u[i] += if i % 2 == 0 { e[i / 2] } else { (e[i / 2] + e[i / 2 + 1]) / 2.0 };
        }
        smooth(u, f, 2);
    }
    let mut u = vec![0.0; f.len()]; // 格子点数(2^k+1)、境界は0
    for _ in 0..cycles {
        vcycle(&mut u, f);
    }
    u
}
```

```csharp
using System;

static double[] MultigridSolve(double[] f, int cycles)
{
    var u = new double[f.Length]; // 格子点数(2^k+1)、境界は0
    void Smooth(double[] u, double[] f, int iters)
    {
        int m = u.Length;
        double h = 1.0 / (m - 1);
        for (int k = 0; k < iters; k++)
        {
            for (int i = 1; i < m - 1; i++)
            {
                u[i] = (u[i - 1] + u[i + 1] + h * h * f[i]) / 2.0;
            }
        }
    }
    void Vcycle(double[] u, double[] f)
    {
        int m = u.Length;
        if (m <= 3)
        {
            Smooth(u, f, 50);
            return;
        }
        double h = 1.0 / (m - 1);
        Smooth(u, f, 2);
        var coarseF = new double[(m + 1) / 2];
        for (int i = 1; i < coarseF.Length - 1; i++)
        {
            double[] r = new double[3];
            for (int t = 0; t < 3; t++)
            {
                int j = 2 * i - 1 + t;
                r[t] = f[j] - (2.0 * u[j] - u[j - 1] - u[j + 1]) / (h * h);
            }
            coarseF[i] = (r[0] + 2.0 * r[1] + r[2]) / 4.0; // 制限
        }
        var e = new double[coarseF.Length];
        Vcycle(e, coarseF);
        for (int i = 0; i < m; i++) // 誤差を補間して補正
        {
            u[i] += i % 2 == 0 ? e[i / 2] : (e[i / 2] + e[i / 2 + 1]) / 2.0;
        }
        Smooth(u, f, 2);
    }
    for (int i = 0; i < cycles; i++) Vcycle(u, f);
    return u;
}
```
