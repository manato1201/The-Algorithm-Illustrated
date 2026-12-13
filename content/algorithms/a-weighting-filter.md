---
name: A特性フィルタ(A-Weighting)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(1)(1周波数あたり。フィルタ実現では1サンプルあたりO(1))
summary: 人間の聴感に合わせて低音と高音の重みを下げる周波数重み付け。騒音レベル(dBA)の測定に使われる標準的な特性。
---

## 概要

同じ音圧でも、低い音や高い音は中域の音より小さく聞こえる。騒音の大きさを1つの数値で表すとき、物理的な音圧をそのまま使うと、聞こえ方とずれた評価になってしまう。A特性は、人間の聴感の周波数特性(等ラウドネス曲線のうち、比較的静かな音に対応するもの)を近似した重み付けで、1000Hzを0dBとして低域と高域を減衰させる。騒音計の表示や環境基準で使われる「dBA」は、この重み付けを施したレベルである。

## 仕組み

A特性の振幅応答は、次の有理式で定義される。

`R_A(f) = (12194²·f⁴) / ((f²+20.6²)·√((f²+107.7²)(f²+737.9²))·(f²+12194²))`

`A(f) = 20·log₁₀(R_A(f)) + 2.0` [dB]

1. 分子のf⁴により低域では急激に減衰し、100Hzで約−19dB、50Hzで約−30dBになる
2. 1000Hzで0dBになるよう定数+2.0dBで正規化されている
3. 3000〜4000Hz付近では約+1dBの小さな山があり、それより高域では再び減衰する
4. 実時間処理では、この伝達関数を双一次変換などで離散化したIIRフィルタとして実現し、信号に掛けてからRMSを取る
5. スペクトル領域では、各周波数成分のレベルにA(f)を加算するだけでよい

## 特性・トレードオフ

- **聞こえ方に近い単一指標**: 騒音評価の標準として広く使われ、規制値や製品仕様の比較がしやすい
- **大きな音では合わない**: A特性は静かな音の等ラウドネス曲線に基づくため、大音量では低音の聞こえを過小評価する。大きな音向けにはC特性など別の重み付けがある
- **低域の情報が消える**: 低周波騒音(重低音の振動など)はA特性ではほとんど数値に現れない。問題になる場合はC特性との差を見るなどの工夫が要る
- **使いどころ**: 騒音計・環境騒音評価、オーディオ機器のS/N比測定、ファンノイズなどの製品騒音表示

## よくある誤解

「dBAは人間の聞こえそのもの」ではない。A特性は1つの曲線による近似であり、音の大きさや個人差、時間変動の知覚までは含まない。ラウドネスをより正確に扱うには、LUFSのような時間方向の処理も含めた測定が使われる。

## 実装例

周波数に対するA特性の応答(dB)と、スペクトルへの適用を示す。

```python
import math

def a_weight_db(f: float) -> float:
    ra = (12194 ** 2 * f ** 4) / (
        (f * f + 20.6 ** 2)
        * math.sqrt((f * f + 107.7 ** 2) * (f * f + 737.9 ** 2))
        * (f * f + 12194 ** 2)
    )
    return 20 * math.log10(ra) + 2.0

def apply_a_weighting(levels_db: list[float], freqs: list[float]) -> list[float]:
    return [level + a_weight_db(f) for level, f in zip(levels_db, freqs)]
```

```typescript
function aWeightDb(f: number): number {
  const ra =
    (12194 ** 2 * f ** 4) /
    ((f * f + 20.6 ** 2) *
      Math.sqrt((f * f + 107.7 ** 2) * (f * f + 737.9 ** 2)) *
      (f * f + 12194 ** 2));
  return 20 * Math.log10(ra) + 2.0;
}

function applyAWeighting(levelsDb: number[], freqs: number[]): number[] {
  return levelsDb.map((level, i) => level + aWeightDb(freqs[i]));
}
```

```cpp
#include <vector>
#include <cmath>

double aWeightDb(double f) {
    double ra = (12194.0 * 12194 * std::pow(f, 4)) /
                ((f * f + 20.6 * 20.6) *
                 std::sqrt((f * f + 107.7 * 107.7) * (f * f + 737.9 * 737.9)) *
                 (f * f + 12194.0 * 12194));
    return 20 * std::log10(ra) + 2.0;
}

std::vector<double> applyAWeighting(const std::vector<double>& levelsDb,
                                    const std::vector<double>& freqs) {
    std::vector<double> out(levelsDb.size());
    for (int i = 0; i < (int)levelsDb.size(); i++)
        out[i] = levelsDb[i] + aWeightDb(freqs[i]);
    return out;
}
```

```rust
fn a_weight_db(f: f64) -> f64 {
    let ra = (12194f64.powi(2) * f.powi(4))
        / ((f * f + 20.6f64.powi(2))
            * ((f * f + 107.7f64.powi(2)) * (f * f + 737.9f64.powi(2))).sqrt()
            * (f * f + 12194f64.powi(2)));
    20.0 * ra.log10() + 2.0
}

fn apply_a_weighting(levels_db: &[f64], freqs: &[f64]) -> Vec<f64> {
    levels_db
        .iter()
        .zip(freqs)
        .map(|(level, &f)| level + a_weight_db(f))
        .collect()
}
```

```csharp
static double AWeightDb(double f)
{
    double ra = (Math.Pow(12194, 2) * Math.Pow(f, 4)) /
        ((f * f + Math.Pow(20.6, 2)) *
         Math.Sqrt((f * f + Math.Pow(107.7, 2)) * (f * f + Math.Pow(737.9, 2))) *
         (f * f + Math.Pow(12194, 2)));
    return 20 * Math.Log10(ra) + 2.0;
}

static double[] ApplyAWeighting(double[] levelsDb, double[] freqs)
{
    var outArr = new double[levelsDb.Length];
    for (int i = 0; i < levelsDb.Length; i++)
        outArr[i] = levelsDb[i] + AWeightDb(freqs[i]);
    return outArr;
}
```
