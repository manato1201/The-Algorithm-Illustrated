---
name: 窓関数法によるFIRフィルタ設計
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(L)(Lはタップ数。設計は1回だけ)
summary: 理想特性の逆フーリエ変換であるsinc関数を有限長で切り取り、窓関数で端をなだらかにしてFIR係数を得る、最も基本的なフィルタ設計法。
---

## 概要

「遮断周波数以下はそのまま通し、それ以上は完全に止める」理想低域通過フィルタのインパルス応答は、無限に続くsinc関数である。無限長のフィルタは実装できないため、どこかで打ち切る必要があるが、単純に切り取ると周波数応答に大きなリップル(ギブズ現象)が現れる。窓関数法は、sinc関数に窓関数を掛けて端をなだらかに減衰させることで、リップルを抑えた実用的なFIR係数を得る設計法である。計算が閉形式で済み、直線位相が保証されるため、FIR設計の出発点として広く使われる。

## 仕組み

遮断周波数fc(正規化周波数で表す)の理想低域通過フィルタのインパルス応答は次の形になる。

`h_ideal[n] = sin(2πfc·(n−M)) / (π(n−M))` (n=Mでは2fc)

1. タップ数Lを決め、中心M=(L−1)/2の周りにsinc関数を配置する。Lを奇数にすると中心がサンプル位置に一致し、対称な係数になる
2. ハミング窓などの窓関数w[n]を掛ける。窓の種類で、遷移帯域の幅と阻止域の減衰量のトレードオフが決まる
3. 係数の和が1になるよう正規化し、直流利得を0dBに合わせる
4. 係数が左右対称になるため、位相は周波数に対して直線になり、全周波数で同じ遅延(Mサンプル)になる。波形の形を崩さない
5. 遮断周波数では応答が約−6dBになるのが窓関数法の目安で、遷移帯域はその前後に広がる

窓の選択は代表的には、矩形窓(遷移が最も狭いが減衰約−21dB)、ハニング窓(約−44dB)、ハミング窓(約−53dB)、ブラックマン窓(約−74dB)という具合に、減衰を深くするほど遷移帯域が広がる。タップ数を増やすと遷移帯域は狭くなるが、減衰量の上限は窓の種類で決まる。

## 特性・トレードオフ

- **設計が簡単で確実**: 閉形式で係数が得られ、安定性(FIRは常に安定)と直線位相が保証される
- **仕様の自由度は低い**: 通過帯域と阻止域のリップルを独立に指定できない。厳しい仕様では等リップル設計(Parks-McClellan法)が向く
- **遅延とタップ数**: 遷移を急にするほどタップ数が増え、遅延(Mサンプル)と計算量が増える。低遅延が要る用途では注意が要る
- **使いどころ**: 間引き・補間の折り返し防止フィルタ、オーディオのクロスオーバー、計測信号の平滑化

## 使うときの注意

遮断周波数は「−6dB点」であり、通過帯域の端ではない。仕様として「f1まで平坦、f2から減衰」と決まっている場合は、遮断周波数をその中間に置き、遷移帯域が窓とタップ数で足りるかを確認する必要がある。

## 実装例

ハミング窓による低域通過FIRの係数設計を示す。

```python
import math

def fir_lowpass(taps: int, cutoff_hz: float, fs: float) -> list[float]:
    fc = cutoff_hz / fs
    mid = (taps - 1) / 2
    h = []
    for i in range(taps):
        d = i - mid
        sinc = 2 * fc if d == 0 else math.sin(2 * math.pi * fc * d) / (math.pi * d)
        window = 0.54 - 0.46 * math.cos(2 * math.pi * i / (taps - 1))
        h.append(sinc * window)
    total = sum(h)
    return [v / total for v in h]
```

```typescript
function firLowpass(taps: number, cutoffHz: number, fs: number): number[] {
  const fc = cutoffHz / fs;
  const mid = (taps - 1) / 2;
  const h = Array.from({ length: taps }, (_, i) => {
    const d = i - mid;
    const sinc = d === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * d) / (Math.PI * d);
    const window = 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (taps - 1));
    return sinc * window;
  });
  const total = h.reduce((s, v) => s + v, 0);
  return h.map((v) => v / total);
}
```

```cpp
#include <vector>
#include <cmath>
#include <numbers>

std::vector<double> firLowpass(int taps, double cutoffHz, double fs) {
    double fc = cutoffHz / fs;
    double mid = (taps - 1) / 2.0;
    std::vector<double> h(taps);
    double total = 0;
    for (int i = 0; i < taps; i++) {
        double d = i - mid;
        double sinc = (d == 0) ? 2 * fc : std::sin(2 * std::numbers::pi * fc * d) / (std::numbers::pi * d);
        double window = 0.54 - 0.46 * std::cos(2 * std::numbers::pi * i / (taps - 1));
        h[i] = sinc * window;
        total += h[i];
    }
    for (double& v : h) v /= total;
    return h;
}
```

```rust
fn fir_lowpass(taps: usize, cutoff_hz: f64, fs: f64) -> Vec<f64> {
    let fc = cutoff_hz / fs;
    let mid = (taps - 1) as f64 / 2.0;
    let h: Vec<f64> = (0..taps)
        .map(|i| {
            let d = i as f64 - mid;
            let sinc = if d == 0.0 {
                2.0 * fc
            } else {
                (2.0 * std::f64::consts::PI * fc * d).sin() / (std::f64::consts::PI * d)
            };
            let window =
                0.54 - 0.46 * (2.0 * std::f64::consts::PI * i as f64 / (taps - 1) as f64).cos();
            sinc * window
        })
        .collect();
    let total: f64 = h.iter().sum();
    h.iter().map(|v| v / total).collect()
}
```

```csharp
static double[] FirLowpass(int taps, double cutoffHz, double fs)
{
    double fc = cutoffHz / fs;
    double mid = (taps - 1) / 2.0;
    var h = new double[taps];
    double total = 0;
    for (int i = 0; i < taps; i++)
    {
        double d = i - mid;
        double sinc = d == 0 ? 2 * fc : Math.Sin(2 * Math.PI * fc * d) / (Math.PI * d);
        double window = 0.54 - 0.46 * Math.Cos(2 * Math.PI * i / (taps - 1));
        h[i] = sinc * window;
        total += h[i];
    }
    for (int i = 0; i < taps; i++) h[i] /= total;
    return h;
}
```
