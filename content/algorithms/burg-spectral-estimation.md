---
name: バーグ法(Burg Method)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(N・p)(pはAR次数)
summary: 前向き・後向き両方向の予測誤差を最小化してAR係数を推定するスペクトル推定法。短いデータでも鋭いスペクトルピークが得られ、通常は安定なARモデルが得られる。
---

## 概要

短い観測データからスペクトルを推定すると、ピリオドグラム系の手法では周波数分解能が不足し、近接したピークが分離できない。自己回帰(AR)モデルに基づく推定は、信号を「過去の値の線形結合+雑音」としてモデル化し、モデルの周波数応答をスペクトルとするため、短いデータでも鋭いピークが得られる。バーグ法はそのAR係数の推定法の一つで、自己相関を経由せず、前向き予測と後向き予測の誤差エネルギーの和を直接最小化する。反射係数の大きさが1以下に収まり(退化した場合を除き1未満)、得られるARモデルが安定になる点が大きな利点である。

## 仕組み

次数mのAR係数は、反射係数k_mを1つずつ決めながら漸化的に更新する(レビンソンの漸化式と同型)。

1. 前向き予測誤差e_fと後向き予測誤差e_bを、初期値として信号そのものから始める
2. 次数mでは、k_m = −2·Σ e_f[i]·e_b[i−1] / Σ (e_f[i]² + e_b[i−1]²) として、前後両方向の誤差エネルギーの和を最小にするk_mを選ぶ
3. AR係数を a_i ← a_i + k_m·a_{m−i}、a_m = k_m と更新する
4. 誤差列も e_f ← e_f + k_m·e_b(遅延)、e_b ← e_b(遅延) + k_m·e_f と更新し、次の次数へ進む
5. 予測誤差分散は σ² ← σ²(1 − k_m²) と減少していく
6. 最終的なスペクトルは σ²/|A(e^{jω})|² で与えられる。AはAR係数の多項式

k_mの式は |2Σab| ≤ Σ(a²+b²) という構造のため |k_m| ≤ 1 が成り立つ。前後誤差が完全に比例する退化した場合には |k_m| = 1 になり得るし、信号が全て0なら分母が0で定義できない。通常の信号では |k_m| < 1 で、これがARモデルの安定条件に対応する。

## 特性・トレードオフ

- **高分解能**: 短いデータでもピークが鋭く現れ、正弦波成分の分離に強い。自己相関法(Yule-Walker法)で起こりがちなスペクトルの鈍りが少ない
- **安定性**: 反射係数の性質により、通常は推定されたモデルが発散しない。線形予測符号化など、モデルを合成側で使う用途で重要
- **次数の選択が要る**: 次数が低すぎるとピークが潰れ、高すぎると雑音に起因する偽ピークが現れる。AICなどの基準で選ぶのが一般的
- **線スペクトル分裂**: 高いSNRの正弦波では、1つのピークが2つに割れて見える現象が知られている
- **使いどころ**: 短時間データのスペクトル推定、音声の線形予測分析、レーダー・ソナーの方位推定の前段

## 使うときの注意

ARスペクトルは「モデルが正しい」前提の推定であり、ピークの高さや形はピリオドグラムと直接比較できない。ピーク位置の推定には強いが、パワーの絶対量を測りたい場合はウェルチ法などの方が素直である。

## 実装例

バーグ法でAR係数と予測誤差分散を求める。

```python
def burg(x: list[float], order: int) -> tuple[list[float], float]:
    ef = x[:]
    eb = x[:]
    a = [1.0]
    error = sum(v * v for v in x) / len(x)
    for m in range(1, order + 1):
        num = -2 * sum(ef[i] * eb[i - 1] for i in range(m, len(x)))
        den = sum(ef[i] ** 2 + eb[i - 1] ** 2 for i in range(m, len(x)))
        k = num / den
        nxt = a + [0.0]
        for i in range(1, m):
            nxt[i] = a[i] + k * a[m - i]
        nxt[m] = k
        a = nxt
        ef_next = ef[:]
        eb_next = eb[:]
        for i in range(m, len(x)):
            ef_next[i] = ef[i] + k * eb[i - 1]
            eb_next[i] = eb[i - 1] + k * ef[i]
        ef, eb = ef_next, eb_next
        error *= 1 - k * k
    return a, error
```

```typescript
function burg(x: number[], order: number): { coeffs: number[]; error: number } {
  let ef = [...x];
  let eb = [...x];
  let a = [1];
  let error = x.reduce((s, v) => s + v * v, 0) / x.length;
  for (let m = 1; m <= order; m++) {
    let num = 0;
    let den = 0;
    for (let i = m; i < x.length; i++) {
      num += -2 * ef[i] * eb[i - 1];
      den += ef[i] ** 2 + eb[i - 1] ** 2;
    }
    const k = num / den;
    const next = [...a, 0];
    for (let i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
    next[m] = k;
    a = next;
    const efNext = [...ef];
    const ebNext = [...eb];
    for (let i = m; i < x.length; i++) {
      efNext[i] = ef[i] + k * eb[i - 1];
      ebNext[i] = eb[i - 1] + k * ef[i];
    }
    ef = efNext;
    eb = ebNext;
    error *= 1 - k * k;
  }
  return { coeffs: a, error };
}
```

```cpp
#include <vector>
#include <utility>

std::pair<std::vector<double>, double> burg(const std::vector<double>& x, int order) {
    int n = (int)x.size();
    std::vector<double> ef = x, eb = x, a = {1.0};
    double error = 0;
    for (double v : x) error += v * v;
    error /= n;
    for (int m = 1; m <= order; m++) {
        double num = 0, den = 0;
        for (int i = m; i < n; i++) {
            num += -2 * ef[i] * eb[i - 1];
            den += ef[i] * ef[i] + eb[i - 1] * eb[i - 1];
        }
        double k = num / den;
        std::vector<double> next = a;
        next.push_back(0.0);
        for (int i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
        next[m] = k;
        a = next;
        std::vector<double> efNext = ef, ebNext = eb;
        for (int i = m; i < n; i++) {
            efNext[i] = ef[i] + k * eb[i - 1];
            ebNext[i] = eb[i - 1] + k * ef[i];
        }
        ef = efNext;
        eb = ebNext;
        error *= 1 - k * k;
    }
    return {a, error};
}
```

```rust
fn burg(x: &[f64], order: usize) -> (Vec<f64>, f64) {
    let n = x.len();
    let mut ef = x.to_vec();
    let mut eb = x.to_vec();
    let mut a = vec![1.0];
    let mut error = x.iter().map(|v| v * v).sum::<f64>() / n as f64;
    for m in 1..=order {
        let mut num = 0.0;
        let mut den = 0.0;
        for i in m..n {
            num += -2.0 * ef[i] * eb[i - 1];
            den += ef[i] * ef[i] + eb[i - 1] * eb[i - 1];
        }
        let k = num / den;
        let mut next = a.clone();
        next.push(0.0);
        for i in 1..m {
            next[i] = a[i] + k * a[m - i];
        }
        next[m] = k;
        a = next;
        let ef_next: Vec<f64> = (0..n)
            .map(|i| if i >= m { ef[i] + k * eb[i - 1] } else { ef[i] })
            .collect();
        let eb_next: Vec<f64> = (0..n)
            .map(|i| if i >= m { eb[i - 1] + k * ef[i] } else { eb[i] })
            .collect();
        ef = ef_next;
        eb = eb_next;
        error *= 1.0 - k * k;
    }
    (a, error)
}
```

```csharp
static (double[] Coeffs, double Error) Burg(double[] x, int order)
{
    int n = x.Length;
    var ef = (double[])x.Clone();
    var eb = (double[])x.Clone();
    var a = new System.Collections.Generic.List<double> { 1.0 };
    double error = 0;
    foreach (double v in x) error += v * v;
    error /= n;
    for (int m = 1; m <= order; m++)
    {
        double num = 0, den = 0;
        for (int i = m; i < n; i++)
        {
            num += -2 * ef[i] * eb[i - 1];
            den += ef[i] * ef[i] + eb[i - 1] * eb[i - 1];
        }
        double k = num / den;
        var next = new System.Collections.Generic.List<double>(a) { 0.0 };
        for (int i = 1; i < m; i++) next[i] = a[i] + k * a[m - i];
        next[m] = k;
        a = next;
        var efNext = (double[])ef.Clone();
        var ebNext = (double[])eb.Clone();
        for (int i = m; i < n; i++)
        {
            efNext[i] = ef[i] + k * eb[i - 1];
            ebNext[i] = eb[i - 1] + k * ef[i];
        }
        ef = efNext;
        eb = ebNext;
        error *= 1 - k * k;
    }
    return (a.ToArray(), error);
}
```
