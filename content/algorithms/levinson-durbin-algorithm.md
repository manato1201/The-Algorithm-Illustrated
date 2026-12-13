---
name: レビンソン・ダービン法(Levinson-Durbin)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(p²)(pはAR次数。一般の連立一次方程式はO(p³))
summary: 自己相関のテプリッツ行列を持つ連立一次方程式を、次数を1つずつ上げながら解く高速算法。線形予測係数の計算の標準手法。
---

## 概要

線形予測では、信号の自己相関から作られる連立一次方程式(Yule-Walker方程式)を解いて予測係数を求める。次数pの方程式を一般のガウス消去で解くとO(p³)かかるが、係数行列は対角方向に同じ値が並ぶテプリッツ行列という特殊な構造を持つ。レビンソン・ダービン法はこの構造を利用し、次数1、2、3、…と解を育てていくことで全体をO(p²)で解く算法である。音声の線形予測符号化(LPC)の中核として長く使われてきた。なお、一般の(非対称な)テプリッツ系を解くレビンソン法とは対象が異なり、こちらは自己相関の対称正定値な系に特化した形である。

## 仕組み

自己相関r[0..p]に対して、AR係数a[1..p]は次の方程式を満たす。

`Σ_j a[j]·r[|m−j|] = 0` (m=1..p、a[0]=1)

1. 次数m−1の解aと予測誤差分散Eが得られているとする
2. 次数をmに上げたときの残差 acc = r[m] + Σ_{i=1}^{m−1} a[i]·r[m−i] を計算する
3. 反射係数 k = −acc/E を求める。自己相関が正定値なら|k|<1になる
4. 係数を a_i ← a_i + k·a_{m−i}(i=1..m−1)、a_m = k と更新する。前次数の解がそのまま再利用されるのが高速化の核心
5. 誤差分散を E ← E(1 − k²) と更新し、次の次数へ進む

各次数の処理はO(m)で、全体はO(p²)。途中の全次数の解と誤差分散が副産物として得られるため、次数選択の基準(AICなど)の評価にも使える。

## 特性・トレードオフ

- **高速で安定**: テプリッツ構造の利用でO(p²)になり、反射係数|k|<1により得られるARモデルは安定である
- **自己相関法の性質を引き継ぐ**: 入力は自己相関であり、その推定方法(バイアス付き推定など)によって結果が変わる。窓を掛けた自己相関を使うのが一般的
- **数値的な注意**: 自己相関行列の条件が悪い場合(強い正弦波成分など)、反射係数が±1に近づき精度が落ちる。帯域幅拡張などの正則化が使われる
- **使いどころ**: 音声LPC分析、ARスペクトル推定(Yule-Walker法)など、自己相関から作る対称なテプリッツ系の求解

## よくある誤解

レビンソン・ダービン法はスペクトル推定法そのものではなく、方程式の解法である。バーグ法とは反射係数の求め方が異なり、こちらは自己相関を経由する。同じ漸化式の骨格を共有するため混同されやすいが、入力と統計的性質は別である。

## 実装例

自己相関r[0..p]からAR係数と予測誤差分散を求める。

```python
def levinson(r: list[float], order: int) -> tuple[list[float], float]:
    a = [1.0]
    error = r[0]
    for m in range(1, order + 1):
        acc = r[m] + sum(a[i] * r[m - i] for i in range(1, m))
        k = -acc / error
        nxt = a + [0.0]
        for i in range(1, m):
            nxt[i] = a[i] + k * a[m - i]
        nxt[m] = k
        a = nxt
        error *= 1 - k * k
    return a, error
```

```typescript
function levinson(r: number[], order: number): { coeffs: number[]; error: number } {
  let a = [1];
  let error = r[0];
  for (let m = 1; m <= order; m++) {
    let acc = r[m];
    for (let i = 1; i < m; i++) acc += a[i] * r[m - i];
    const k = -acc / error;
    const next = [...a, 0];
    for (let i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
    next[m] = k;
    a = next;
    error *= 1 - k * k;
  }
  return { coeffs: a, error };
}
```

```cpp
#include <vector>
#include <utility>

std::pair<std::vector<double>, double> levinson(const std::vector<double>& r, int order) {
    std::vector<double> a = {1.0};
    double error = r[0];
    for (int m = 1; m <= order; m++) {
        double acc = r[m];
        for (int i = 1; i < m; i++) acc += a[i] * r[m - i];
        double k = -acc / error;
        std::vector<double> next = a;
        next.push_back(0.0);
        for (int i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
        next[m] = k;
        a = next;
        error *= 1 - k * k;
    }
    return {a, error};
}
```

```rust
fn levinson(r: &[f64], order: usize) -> (Vec<f64>, f64) {
    let mut a = vec![1.0];
    let mut error = r[0];
    for m in 1..=order {
        let mut acc = r[m];
        for i in 1..m {
            acc += a[i] * r[m - i];
        }
        let k = -acc / error;
        let mut next = a.clone();
        next.push(0.0);
        for i in 1..m {
            next[i] = a[i] + k * a[m - i];
        }
        next[m] = k;
        a = next;
        error *= 1.0 - k * k;
    }
    (a, error)
}
```

```csharp
static (double[] Coeffs, double Error) Levinson(double[] r, int order)
{
    var a = new System.Collections.Generic.List<double> { 1.0 };
    double error = r[0];
    for (int m = 1; m <= order; m++)
    {
        double acc = r[m];
        for (int i = 1; i < m; i++) acc += a[i] * r[m - i];
        double k = -acc / error;
        var next = new System.Collections.Generic.List<double>(a) { 0.0 };
        for (int i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
        next[m] = k;
        a = next;
        error *= 1 - k * k;
    }
    return (a.ToArray(), error);
}
```
