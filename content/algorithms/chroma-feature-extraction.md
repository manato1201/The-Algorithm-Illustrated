---
name: クロマ特徴量(Chroma Feature)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(N log N)(FFT+折り畳み)
summary: スペクトルを12の音名クラス(C、C#、…、B)へ折り畳んだ特徴量。オクターブの違いを無視して和音の構成を表すため、コード認識や音楽構造解析に使われる。
---

## 概要

音楽では、オクターブ違いの音は「同じ音名」として扱われる。C4とC5は高さが違っても、和音の中での役割は同じである。クロマ特徴量は、スペクトルのエネルギーを周波数ではなく12の音名クラス(pitch class)ごとに集計した12次元ベクトルで、オクターブ情報を捨てる代わりに和音の構成を直接表す。コード認識、キー推定、カバー曲検出、音楽構造の反復検出など、和声に関わる音楽情報検索の基本特徴量として広く使われている。

## 仕組み

1. 信号をフレームに切り、FFTなどで振幅スペクトル(またはパワースペクトル)を求める。定Q変換を使うとビンが半音に対応し、折り畳みが単純になる
2. 各周波数ビンの周波数fをMIDIノート番号 m = 69 + 12·log₂(f/440) に換算し、最も近い整数へ丸める
3. ノート番号を12で割った剰余が音名クラス(0=C、1=C#、…、11=B)になる。同じクラスのビンのエネルギーを合計する
4. 低すぎる周波数(50Hz未満など)は、音名の判定が不安定なため除外することが多い
5. ベクトルを和や最大値で正規化し、音量の違いに依らない形にする
6. フレームごとに計算すると、横軸時間・縦軸12クラスのクロマグラムが得られる

## 特性・トレードオフ

- **和声に直結する**: CメジャーコードならC・E・Gのクラスが大きくなる、という読み方がそのままできる。テンプレートとの照合でコード推定ができる
- **オクターブと音色を捨てる**: メロディの音高そのものや楽器の区別はできない。目的が和声でない場合は不向き
- **倍音の影響**: 楽器音の倍音は、基音と異なる音名クラスにもエネルギーを作る(例: Cの第3倍音はG)。チューニングのずれもクラス境界で誤差になる
- **打楽器・雑音に弱い**: 音高を持たない成分は全クラスに広がり、ベクトルを平坦化させる。前処理で調波成分を分離することもある
- **使いどころ**: コード認識、キー推定、カバー曲検出、音楽構造解析

## 使うときの注意

基準ピッチがA4=440Hzからずれている録音では、エネルギーが隣のクラスへ漏れる。チューニング推定で補正するか、ビンの割り当てに重み付けを使うなどの対策が実務では行われる。

## 実装例

振幅スペクトルからクロマベクトル(和=1に正規化)を求める。

```python
import math

def chroma(magnitudes: list[float], fs: float, fft_size: int) -> list[float]:
    out = [0.0] * 12
    for k, v in enumerate(magnitudes):
        f = k * fs / fft_size
        if f < 50:
            continue
        midi = math.floor(69 + 12 * math.log2(f / 440) + 0.5)  # 他言語と揃えた四捨五入
        out[midi % 12] += v
    total = sum(out)
    return [v / total for v in out] if total > 0 else out
```

```typescript
function chroma(magnitudes: number[], fs: number, fftSize: number): number[] {
  const out = new Array<number>(12).fill(0);
  magnitudes.forEach((v, k) => {
    const f = (k * fs) / fftSize;
    if (f < 50) return;
    const midi = Math.round(69 + 12 * Math.log2(f / 440));
    out[((midi % 12) + 12) % 12] += v;
  });
  const total = out.reduce((s, v) => s + v, 0);
  return total > 0 ? out.map((v) => v / total) : out;
}
```

```cpp
#include <vector>
#include <cmath>

std::vector<double> chroma(const std::vector<double>& magnitudes, double fs, int fftSize) {
    std::vector<double> out(12, 0.0);
    for (int k = 0; k < (int)magnitudes.size(); k++) {
        double f = k * fs / fftSize;
        if (f < 50) continue;
        int midi = (int)std::lround(69 + 12 * std::log2(f / 440));
        out[((midi % 12) + 12) % 12] += magnitudes[k];
    }
    double total = 0;
    for (double v : out) total += v;
    if (total > 0)
        for (double& v : out) v /= total;
    return out;
}
```

```rust
fn chroma(magnitudes: &[f64], fs: f64, fft_size: usize) -> Vec<f64> {
    let mut out = vec![0.0; 12];
    for (k, &v) in magnitudes.iter().enumerate() {
        let f = k as f64 * fs / fft_size as f64;
        if f < 50.0 {
            continue;
        }
        let midi = (69.0 + 12.0 * (f / 440.0).log2()).round() as i64;
        out[midi.rem_euclid(12) as usize] += v;
    }
    let total: f64 = out.iter().sum();
    if total > 0.0 {
        out.iter().map(|v| v / total).collect()
    } else {
        out
    }
}
```

```csharp
static double[] Chroma(double[] magnitudes, double fs, int fftSize)
{
    var outArr = new double[12];
    for (int k = 0; k < magnitudes.Length; k++)
    {
        double f = k * fs / fftSize;
        if (f < 50) continue;
        int midi = (int)Math.Round(69 + 12 * Math.Log2(f / 440), MidpointRounding.AwayFromZero);
        outArr[((midi % 12) + 12) % 12] += magnitudes[k];
    }
    double total = 0;
    foreach (double v in outArr) total += v;
    if (total > 0)
        for (int i = 0; i < 12; i++) outArr[i] /= total;
    return outArr;
}
```
