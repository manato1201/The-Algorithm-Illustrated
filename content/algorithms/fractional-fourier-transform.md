---
name: 分数次フーリエ変換(Fractional Fourier Transform)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(N log N)(高速算法。定義式の離散化はO(N²))
summary: フーリエ変換を「時間-周波数平面の90度回転」とみなし、任意の角度への回転に一般化した変換。チャープ信号の分離や光学系の解析に使われる。
---

## 概要

通常のフーリエ変換は、信号を時間軸の表現から周波数軸の表現へ移す。これは時間-周波数平面(Wigner分布の平面)で見ると、分布を90度回転させる操作に相当する。では45度だけ回転させたら何が得られるのか。この一般化が分数次フーリエ変換(FrFT)で、次数a=0で恒等変換、a=1で通常のフーリエ変換、a=0.5でその中間の表現を与える。

生まれた背景には光学がある。レンズを通る光の伝搬は、条件によって分数次フーリエ変換として記述できる。また、周波数が時間とともに直線的に変化するチャープ信号は、時間-周波数平面で斜めの直線になるため、回転角を合わせたFrFTでは一点に集中する。この性質は、チャープ性ノイズの除去や信号分離に利用される。

## 仕組み

次数aに対応する回転角をα=a·π/2とすると、FrFTは次の積分核で定義される(αがπの倍数でない場合)。

`F^a(u) = √((1−j·cotα)/(2π)) · ∫ x(t) · exp(j[(u²+t²)cotα/2 − u·t·cscα]) dt`

1. 核の中身は「チャープの乗算 → フーリエ変換 → チャープの乗算」の3段に分解できるため、FFTを使ったO(N log N)の高速算法が存在する
2. 次数は加算的で、F^aの後にF^bを適用するとF^(a+b)になる。逆変換は次数を負にするだけである
3. 時間-周波数平面の回転として、成分の位置は回転して移る。中心角周波数ω0の波束(exp(jω0t)型)は、次数aの変換で u = ω0·sinα の位置にピークを持つ
4. チャープ率が回転角と合う信号は、変換後にデルタ的に集中する。逆に合わない成分は広がるため、集中した成分だけを取り出して逆変換すれば分離できる
5. α→0では核がデルタ関数に近づき恒等変換、α=π/2ではcotα=0・cscα=1となって通常のフーリエ変換の核に戻る

## 特性・トレードオフ

- **斜めの構造を捉えられる**: STFTのような軸平行のタイル分割では捉えにくい、時間と周波数が相関した成分(チャープ)を1つの変換で集中させられる
- **次数の選択が要る**: どの角度で集中するかは信号次第で、次数を探索するコストがかかる。最適次数の探索自体が処理の中心になることも多い
- **離散化の難しさ**: 連続定義を離散信号へ移す方法は複数あり、加算性や逆変換の厳密さを保つ離散FrFTの構成は自明ではない。用途に応じて近似の性質を確認する必要がある
- **使いどころ**: チャープ信号の検出・分離、光学系(フレネル回折)の解析、時間-周波数フィルタリング

## 使うときの注意

実装例のような核の直接離散化は、格子の取り方によってエネルギー保存や逆変換の精度が変わる。次数が0や2の近くではcotαが発散するため、その近傍では恒等変換・反転として扱う分岐が必要になる。

## 実装例

定義核を台形則に近い単純な和で離散化し、変換後の大きさ|F^a(u)|を返す。入力は複素信号を実部・虚部に分けて渡す。

```python
import cmath
import math

def frft_magnitude(re: list[float], im: list[float], t: list[float],
                   u: list[float], alpha: float) -> list[float]:
    cot = 1 / math.tan(alpha)
    csc = 1 / math.sin(alpha)
    dt = t[1] - t[0]
    pref = abs(cmath.sqrt((1 - 1j * cot) / (2 * math.pi)))
    out = []
    for uu in u:
        s = 0j
        for j in range(len(t)):
            phase = ((uu * uu + t[j] * t[j]) * cot) / 2 - uu * t[j] * csc
            s += complex(re[j], im[j]) * cmath.exp(1j * phase)
        out.append(pref * abs(s) * dt)
    return out
```

```typescript
function frftMagnitude(
  re: number[], im: number[], t: number[], u: number[], alpha: number,
): number[] {
  const cot = 1 / Math.tan(alpha);
  const csc = 1 / Math.sin(alpha);
  const dt = t[1] - t[0];
  const pref = Math.hypot(1, cot) ** 0.5 / Math.sqrt(2 * Math.PI);
  return u.map((uu) => {
    let sr = 0;
    let si = 0;
    for (let j = 0; j < t.length; j++) {
      const phase = ((uu * uu + t[j] * t[j]) * cot) / 2 - uu * t[j] * csc;
      const c = Math.cos(phase);
      const s = Math.sin(phase);
      sr += re[j] * c - im[j] * s;
      si += re[j] * s + im[j] * c;
    }
    return pref * Math.hypot(sr, si) * dt;
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <numbers>

std::vector<double> frftMagnitude(const std::vector<double>& re,
                                  const std::vector<double>& im,
                                  const std::vector<double>& t,
                                  const std::vector<double>& u, double alpha) {
    double cot = 1 / std::tan(alpha);
    double csc = 1 / std::sin(alpha);
    double dt = t[1] - t[0];
    double pref = std::pow(std::hypot(1.0, cot), 0.5) / std::sqrt(2 * std::numbers::pi);
    std::vector<double> out(u.size());
    for (int i = 0; i < (int)u.size(); i++) {
        std::complex<double> s = 0;
        for (int j = 0; j < (int)t.size(); j++) {
            double phase = ((u[i] * u[i] + t[j] * t[j]) * cot) / 2 - u[i] * t[j] * csc;
            s += std::complex<double>(re[j], im[j]) * std::exp(std::complex<double>(0, phase));
        }
        out[i] = pref * std::abs(s) * dt;
    }
    return out;
}
```

```rust
fn frft_magnitude(re: &[f64], im: &[f64], t: &[f64], u: &[f64], alpha: f64) -> Vec<f64> {
    let cot = 1.0 / alpha.tan();
    let csc = 1.0 / alpha.sin();
    let dt = t[1] - t[0];
    let pref = (1.0f64).hypot(cot).sqrt() / (2.0 * std::f64::consts::PI).sqrt();
    u.iter()
        .map(|&uu| {
            let (mut sr, mut si) = (0.0, 0.0);
            for j in 0..t.len() {
                let phase = ((uu * uu + t[j] * t[j]) * cot) / 2.0 - uu * t[j] * csc;
                let (c, s) = (phase.cos(), phase.sin());
                sr += re[j] * c - im[j] * s;
                si += re[j] * s + im[j] * c;
            }
            pref * (sr * sr + si * si).sqrt() * dt
        })
        .collect()
}
```

```csharp
static double[] FrftMagnitude(double[] re, double[] im, double[] t, double[] u, double alpha)
{
    double cot = 1 / Math.Tan(alpha);
    double csc = 1 / Math.Sin(alpha);
    double dt = t[1] - t[0];
    double pref = Math.Pow(Math.Sqrt(1 + cot * cot), 0.5) / Math.Sqrt(2 * Math.PI);
    var outArr = new double[u.Length];
    for (int i = 0; i < u.Length; i++)
    {
        double sr = 0, si = 0;
        for (int j = 0; j < t.Length; j++)
        {
            double phase = ((u[i] * u[i] + t[j] * t[j]) * cot) / 2 - u[i] * t[j] * csc;
            double c = Math.Cos(phase), s = Math.Sin(phase);
            sr += re[j] * c - im[j] * s;
            si += re[j] * s + im[j] * c;
        }
        outArr[i] = pref * Math.Sqrt(sr * sr + si * si) * dt;
    }
    return outArr;
}
```
