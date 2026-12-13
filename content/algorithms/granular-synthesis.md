---
name: グラニュラー音響合成(Granular Synthesis)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(n・g)(nは出力サンプル数、gは同時に鳴っているグレイン数)
summary: 音声を数ミリ秒〜数十ミリ秒の微小な粒(グレイン)に分割し、各粒の再生タイミング・ピッチ・音量を独立に操作して重ね合わせることで、時間伸縮やテクスチャ的な音響効果を作る合成技法。
---

## 概要

音を数ミリ秒〜数十ミリ秒という極めて短い断片(**グレイン**、粒)の集まりとして捉え、その粒それぞれの再生位置・再生速度(ピッチ)・音量・出現タイミングを独立に制御しながら大量に重ね合わせることで新しい音を作り出すのがグラニュラー音響合成である。1粒だけでは意味のある音として聞こえないほど短いが、数百〜数千のグレインを密に重ねると、元の音声とは全く異なる質感(雲のような、あるいは霧のようなテクスチャ)を持つ音や、ピッチはそのままに時間だけを伸縮させた音を作れる。理論的な起源はDennis Gaborの量子音響理論(1940年代)に遡り、1970年代以降Iannis XenakisやCurtis Roadsらによって音楽的な合成技法として発展した。時間伸縮・ピッチシフト・音響テクスチャ生成のいずれにも使える汎用性の高さから、現代のDAWのタイムストレッチ機能やアンビエント/実験音楽のサウンドデザインで広く使われている。

## 仕組み

1. **グレインの切り出し**: 元の音声データから、開始位置`position`・長さ`grain_size`(典型的には10〜100ms)の短い断片を切り出す
2. **窓関数の適用**: 切り出したグレインの両端をそのまま繋ぐと不連続点でクリックノイズが発生するため、グレインの振幅にハン窓のような**窓関数**を掛けて、始まりと終わりをなめらかにフェードイン・フェードアウトさせる:`w(t) = 0.5・(1 - cos(2π・t / grain_size))`
3. **グレインのパラメータ制御**: 各グレインごとに次のようなパラメータを(固定値または確率的なランダム性を持たせて)決める
   - **再生ピッチ**: グレイン内部を読み出す速度を変えることで、元の音声よりも高い/低いピッチで再生する
   - **出現タイミング(密度)**: 次のグレインを何ミリ秒後に出すか。密度を高くするほど連続的な音になり、疎にするとリズミックな粒の感触が残る
   - **読み出し位置のジッタ**: 元音声内のどこからグレインを切り出すかにランダムな揺らぎを加えることで、単調な繰り返し感を避ける
4. **重ね合わせ(オーバーラップ&アド)**: 生成した複数のグレインを、それぞれの出現タイミングに合わせて出力バッファに加算していく。窓関数によって滑らかに重なるため、グレイン同士の境界が聞こえにくい連続的な音になる
5. **時間伸縮の実現**: 元の音声を読み出す位置の進む速度と、グレインが出力される速度を独立に制御できるのがグラニュラー合成の核心である。例えば元音声内の読み出し位置をゆっくり進めながらグレインを高い密度で出力し続ければ、ピッチはほぼそのままに再生時間だけを引き伸ばせる(逆に読み出し位置を速く進めれば時間短縮になる)

## 特性・トレードオフ

- **時間とピッチの独立制御**: [PSOLAによるピッチシフト](/algorithms/pitch-shifting-psola)がピッチ周期を基準に波形を伸縮するのに対し、グラニュラー合成はグレイン単位で読み出し位置とピッチを別々に操作できるため、周期性のない音(打楽器・環境音・ノイズ的な音)にも適用できる汎用性がある
- **グレインサイズが音質を左右する**: グレインを短くしすぎると各グレインの周波数成分がぼやけ(短い窓ほど周波数分解能が落ちる)、ノイズ的・粒立った質感が強くなる。長くしすぎると元の音の時間的な特徴(アタックなど)がグレインの中に紛れ込み、ぼやけた印象になる。目的の音色に応じてグレインサイズ・密度・ジッタのバランスを調整する必要がある
- **計算コストはグレイン密度に比例**: 同時に鳴っているグレインの数だけ、切り出し・窓関数適用・加算の処理が必要になるため、高密度なグラニュラー処理はリアルタイム性とのトレードオフになる。ただし1グレインあたりの処理自体は単純な配列操作なので、[短時間フーリエ変換](/algorithms/short-time-fourier-transform)ベースの手法に比べて実装は軽量に済むことが多い
- **テクスチャ生成としての側面**: 元音声の断片をランダムな順序・ピッチで大量に重ねることで、原音の面影を残しつつ全く異なる質感の音響テクスチャ(パッド、アンビエントドローン、グリッチ的な効果音)を作れる。これは時間伸縮のような「元の音を保った変形」とは異なる、グラニュラー合成ならではの創作的な使い方である
- **使いどころ**: DAWのタイムストレッチ/ピッチシフト機能、アンビエント・実験音楽のサウンドテクスチャ生成、ゲームオーディオでの環境音の有機的なバリエーション生成、音声のグリッチ/スタッター効果

## 実装例

```python
import math
import random

def hann_window(n: int) -> list[float]:
    return [0.5 * (1 - math.cos(2 * math.pi * i / (n - 1))) for i in range(n)]

def extract_grain(source: list[float], position: int, grain_size: int, window: list[float]) -> list[float]:
    grain = []
    for i in range(grain_size):
        idx = position + i
        sample = source[idx] if 0 <= idx < len(source) else 0.0
        grain.append(sample * window[i])
    return grain

def granular_synthesize(
    source: list[float],
    output_len: int,
    grain_size: int = 1024,
    grain_spacing: int = 256,   # 出力側でグレインを重ねる間隔(小さいほど密度が高い)
    read_speed: float = 1.0,    # 元音声内の読み出し位置が進む速度(<1で時間伸長、>1で時間短縮)
    jitter: int = 0,            # 読み出し位置のランダムな揺らぎ(サンプル数)
) -> list[float]:
    window = hann_window(grain_size)
    output = [0.0] * (output_len + grain_size)

    read_pos = 0.0
    out_pos = 0
    while out_pos < output_len:
        jittered_pos = int(read_pos) + random.randint(-jitter, jitter) if jitter else int(read_pos)
        grain = extract_grain(source, jittered_pos, grain_size, window)
        for i, s in enumerate(grain):
            output[out_pos + i] += s
        out_pos += grain_spacing
        read_pos += grain_spacing * read_speed

    return output[:output_len]
```

```typescript
function hannWindow(n: number): Float64Array {
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++)
    w[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
  return w;
}

function extractGrain(
  source: Float64Array,
  position: number,
  grainSize: number,
  window: Float64Array,
): Float64Array {
  const grain = new Float64Array(grainSize);
  for (let i = 0; i < grainSize; i++) {
    const idx = position + i;
    const sample = idx >= 0 && idx < source.length ? source[idx] : 0;
    grain[i] = sample * window[i];
  }
  return grain;
}

function granularSynthesize(
  source: Float64Array,
  outputLen: number,
  grainSize = 1024,
  grainSpacing = 256, // 出力側でグレインを重ねる間隔(小さいほど密度が高い)
  readSpeed = 1.0, // 元音声内の読み出し位置が進む速度(<1で時間伸長、>1で時間短縮)
  jitter = 0, // 読み出し位置のランダムな揺らぎ(サンプル数)
): Float64Array {
  const window = hannWindow(grainSize);
  const output = new Float64Array(outputLen + grainSize);

  let readPos = 0;
  let outPos = 0;
  while (outPos < outputLen) {
    const offset = jitter ? Math.floor((Math.random() * 2 - 1) * jitter) : 0;
    const jitteredPos = Math.floor(readPos) + offset;
    const grain = extractGrain(source, jitteredPos, grainSize, window);
    for (let i = 0; i < grain.length; i++) output[outPos + i] += grain[i];
    outPos += grainSpacing;
    readPos += grainSpacing * readSpeed;
  }

  return output.slice(0, outputLen);
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <vector>

std::vector<double> hannWindow(int n) {
    std::vector<double> w(n);
    for (int i = 0; i < n; i++)
        w[i] = 0.5 * (1 - std::cos(2 * 3.141592653589793 * i / (n - 1)));
    return w;
}

std::vector<double> extractGrain(const std::vector<double>& source, int position,
                                 int grainSize, const std::vector<double>& window) {
    std::vector<double> grain(grainSize);
    for (int i = 0; i < grainSize; i++) {
        int idx = position + i;
        double sample = (0 <= idx && idx < (int)source.size()) ? source[idx] : 0.0;
        grain[i] = sample * window[i];
    }
    return grain;
}

std::vector<double> granularSynthesize(
    const std::vector<double>& source, int outputLen, int grainSize = 1024,
    int grainSpacing = 256,  // 出力側でグレインを重ねる間隔(小さいほど密度が高い)
    double readSpeed = 1.0,  // 読み出し位置が進む速度(<1で時間伸長、>1で時間短縮)
    int jitter = 0,          // 読み出し位置のランダムな揺らぎ(サンプル数)
    uint32_t seed = 12345) { // 再現できるよう固定シードの自前乱数を使う
    auto window = hannWindow(grainSize);
    std::vector<double> output(outputLen + grainSize, 0.0);
    uint32_t state = seed;
    double readPos = 0.0;
    for (int outPos = 0; outPos < outputLen; outPos += grainSpacing) {
        int offset = 0;
        if (jitter) {
            state = state * 1664525u + 1013904223u;
            offset = (int)(state % (2 * jitter + 1)) - jitter;
        }
        auto grain = extractGrain(source, (int)readPos + offset, grainSize, window);
        for (int i = 0; i < grainSize; i++) output[outPos + i] += grain[i];
        readPos += grainSpacing * readSpeed;
    }
    output.resize(outputLen);
    return output;
}
```

```rust
fn hann_window(n: usize) -> Vec<f64> {
    (0..n)
        .map(|i| 0.5 * (1.0 - (2.0 * std::f64::consts::PI * i as f64 / (n - 1) as f64).cos()))
        .collect()
}

fn extract_grain(source: &[f64], position: i64, grain_size: usize, window: &[f64]) -> Vec<f64> {
    (0..grain_size)
        .map(|i| {
            let idx = position + i as i64;
            let sample = if 0 <= idx && (idx as usize) < source.len() {
                source[idx as usize]
            } else {
                0.0
            };
            sample * window[i]
        })
        .collect()
}

// grain_spacing: 出力側でグレインを重ねる間隔(小さいほど密度が高い)
// read_speed: 読み出し位置が進む速度(<1で時間伸長、>1で時間短縮)
// jitter: 読み出し位置のランダムな揺らぎ(サンプル数)。固定シードの自前乱数を使う
fn granular_synthesize(
    source: &[f64],
    output_len: usize,
    grain_size: usize,
    grain_spacing: usize,
    read_speed: f64,
    jitter: i64,
    seed: u32,
) -> Vec<f64> {
    let window = hann_window(grain_size);
    let mut output = vec![0.0; output_len + grain_size];
    let mut state = seed;
    let mut read_pos = 0.0f64;
    let mut out_pos = 0usize;
    while out_pos < output_len {
        let mut offset = 0i64;
        if jitter != 0 {
            state = state.wrapping_mul(1664525).wrapping_add(1013904223);
            offset = (state % (2 * jitter + 1) as u32) as i64 - jitter;
        }
        let grain = extract_grain(source, read_pos as i64 + offset, grain_size, &window);
        for (i, s) in grain.iter().enumerate() {
            output[out_pos + i] += s;
        }
        out_pos += grain_spacing;
        read_pos += grain_spacing as f64 * read_speed;
    }
    output.truncate(output_len);
    output
}
```

```csharp
using System;

static double[] HannWindow(int n)
{
    var w = new double[n];
    for (int i = 0; i < n; i++)
        w[i] = 0.5 * (1 - Math.Cos(2 * Math.PI * i / (n - 1)));
    return w;
}

static double[] ExtractGrain(double[] source, int position, int grainSize, double[] window)
{
    var grain = new double[grainSize];
    for (int i = 0; i < grainSize; i++)
    {
        int idx = position + i;
        double sample = 0 <= idx && idx < source.Length ? source[idx] : 0.0;
        grain[i] = sample * window[i];
    }
    return grain;
}

static double[] GranularSynthesize(
    double[] source, int outputLen, int grainSize = 1024,
    int grainSpacing = 256, // 出力側でグレインを重ねる間隔(小さいほど密度が高い)
    double readSpeed = 1.0, // 読み出し位置が進む速度(<1で時間伸長、>1で時間短縮)
    int jitter = 0,         // 読み出し位置のランダムな揺らぎ(サンプル数)
    uint seed = 12345)      // 再現できるよう固定シードの自前乱数を使う
{
    var window = HannWindow(grainSize);
    var output = new double[outputLen + grainSize];
    uint state = seed;
    double readPos = 0.0;
    for (int outPos = 0; outPos < outputLen; outPos += grainSpacing)
    {
        int offset = 0;
        if (jitter != 0)
        {
            state = state * 1664525u + 1013904223u;
            offset = (int)(state % (2 * jitter + 1)) - jitter;
        }
        var grain = ExtractGrain(source, (int)readPos + offset, grainSize, window);
        for (int i = 0; i < grainSize; i++) output[outPos + i] += grain[i];
        readPos += grainSpacing * readSpeed;
    }
    return output[..outputLen];
}
```
