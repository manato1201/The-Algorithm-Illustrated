---
name: オンセット検出(スペクトラルフラックス)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(F・N log N)(Fはフレーム数)
summary: 前フレームより増えた周波数成分だけを合計したスペクトラルフラックスのピークから、音の発音時刻(オンセット)を検出する方法。
---

## 概要

音楽や音声の解析では、「いつ音が鳴り始めたか」という発音時刻(オンセット)の検出が、テンポ推定・自動採譜・ビート追跡の土台になる。単純な音量の増加だけでは、減衰中の音の上に新しい音が重なった場合や、音量変化の緩やかな楽器で検出が難しい。スペクトラルフラックスは、スペクトルの変化のうち「増えた成分」だけを数えることで、新しい音の出現に敏感な検出関数を作る手法で、オンセット検出の古典的かつ標準的な方法である。

## 仕組み

1. 信号を短いフレーム(10〜30ms程度、ホップはその半分以下)に切り、各フレームの振幅スペクトルを求める
2. フレームtのフラックスを、F(t) = Σ_k max(0, |X_t[k]| − |X_{t−1}[k]|) と定義する。減った成分は数えず、増えた成分だけを合計する(半波整流)
3. 新しい音が鳴ると、その倍音列のビンが一斉に増えるためフラックスにピークが立つ。音の減衰中は成分が減るだけなのでフラックスは小さい
4. 対数圧縮したスペクトルで差分を取る変種は、小さい音の発音にも敏感になる
5. フラックス列から、適応閾値(近傍の平均や中央値に係数を掛けたもの)を超える局所ピークを拾い、オンセットとして出力する。近すぎるピークは最小間隔で間引く

## 特性・トレードオフ

- **重なった発音に強い**: 減衰中の音があっても、新しい成分の増加だけを見るため検出しやすい
- **楽器依存性**: 打楽器やピアノのような急峻な立ち上がりには強いが、弦楽器や歌声のような緩やかな立ち上がりではピークが鈍る
- **閾値設計が要る**: 固定閾値では音量の変化に弱く、適応閾値の窓幅や係数の調整が検出精度を左右する
- **時間分解能**: ホップ長が検出時刻の粒度になる。細かくすると計算量と誤検出が増える
- **使いどころ**: テンポ・ビート推定、自動採譜、音響イベント検出、音楽構造解析

## よくある誤解

フラックスのピーク位置は、そのまま発音サンプル位置ではない。フレーム窓が発音を含む時点で値が上がり始めるため、検出時刻は窓長とホップに依存して前後する。精密な時刻が必要な場合は、検出後に波形レベルで立ち上がりを探し直す後処理が使われる。

## 実装例

フレームごとの振幅スペクトル列からスペクトラルフラックスを求める。ピーク pickingは閾値との比較で別途行う。

```python
def spectral_flux(mag_frames: list[list[float]]) -> list[float]:
    out = []
    for t, frame in enumerate(mag_frames):
        if t == 0:
            out.append(0.0)
            continue
        prev = mag_frames[t - 1]
        out.append(sum(max(0.0, v - prev[k]) for k, v in enumerate(frame)))
    return out
```

```typescript
function spectralFlux(magFrames: number[][]): number[] {
  return magFrames.map((frame, t) => {
    if (t === 0) return 0;
    const prev = magFrames[t - 1];
    return frame.reduce((s, v, k) => s + Math.max(0, v - prev[k]), 0);
  });
}
```

```cpp
#include <vector>
#include <algorithm>

std::vector<double> spectralFlux(const std::vector<std::vector<double>>& magFrames) {
    std::vector<double> out(magFrames.size(), 0.0);
    for (int t = 1; t < (int)magFrames.size(); t++) {
        double sum = 0;
        for (int k = 0; k < (int)magFrames[t].size(); k++)
            sum += std::max(0.0, magFrames[t][k] - magFrames[t - 1][k]);
        out[t] = sum;
    }
    return out;
}
```

```rust
fn spectral_flux(mag_frames: &[Vec<f64>]) -> Vec<f64> {
    mag_frames
        .iter()
        .enumerate()
        .map(|(t, frame)| {
            if t == 0 {
                0.0
            } else {
                frame
                    .iter()
                    .zip(&mag_frames[t - 1])
                    .map(|(v, p)| (v - p).max(0.0))
                    .sum()
            }
        })
        .collect()
}
```

```csharp
static double[] SpectralFlux(double[][] magFrames)
{
    var outArr = new double[magFrames.Length];
    for (int t = 1; t < magFrames.Length; t++)
    {
        double sum = 0;
        for (int k = 0; k < magFrames[t].Length; k++)
            sum += Math.Max(0.0, magFrames[t][k] - magFrames[t - 1][k]);
        outArr[t] = sum;
    }
    return outArr;
}
```
