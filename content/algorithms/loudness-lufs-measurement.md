---
name: ラウドネス測定(LUFS)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(N)(ブロックごとの平均とゲート判定)
summary: 聴感に合わせた周波数重み付けと、静かな部分を除くゲート処理を組み合わせた音量測定。放送・配信の音量統一の基準として使われる。
---

## 概要

テレビ番組や配信動画の音量がコンテンツごとにばらばらだと、視聴者はそのたびにボリュームを調整しなければならない。ピーク値(最大振幅)を揃えても、聞こえる大きさは揃わない。そこで生まれたのが、知覚的な音の大きさ(ラウドネス)を測るLUFS(Loudness Units Full Scale)で、ITU-R BS.1770として標準化され、放送や音楽配信の音量統一(ラウドネスノーマライゼーション)の基準になっている。鍵は、周波数重み付けだけでなく、無音や静かな部分が全体の数値を不当に下げないよう除外する「ゲート」処理にある。

## 仕組み

1. 入力信号にK特性フィルタ(高域を持ち上げるシェルビングと高域通過の組み合わせ)を掛け、聴感に寄せる
2. 400msの窓を100msずつずらしながら、各ブロックの二乗平均z_iを求める。チャンネルごとに重みを付けて合算する
3. ブロックのラウドネスは l_i = −0.691 + 10·log₁₀(z_i) [LUFS]。定数−0.691は基準信号で値が合うよう定められている
4. 絶対ゲート: −70LUFS以下のブロック(ほぼ無音)を除外する
5. 相対ゲート: 残ったブロックで一度積分値を求め、それより10LU以上小さいブロックをさらに除外して、最終の積分値を計算する

`統合ラウドネス = −0.691 + 10·log₁₀(ゲート通過ブロックのz_iの平均)`

冒頭の静かなイントロや曲間の無音があっても、相対ゲートにより全体の数値が引き下げられにくくなる。

## 特性・トレードオフ

- **聞こえる大きさに近い**: ピークや単純なRMSと違い、周波数特性と時間方向の分布の両方を考慮するため、コンテンツ間の音量感を揃えやすい
- **ダイナミクスとの関係**: 音量統一では、LUFSを目標値(配信では−14LUFS前後が多い)に合わせるため、過度に圧縮してピークを稼ぐ手法の利点が薄れる
- **瞬時値ではない**: 統合ラウドネスは全体の代表値であり、短時間の音量変化はモメンタリ/ショートタームラウドネスで別に測る
- **実装の正確さ**: K特性フィルタの係数はサンプリング周波数に依存し、規格に沿った係数設計が必要になる
- **使いどころ**: 放送・配信の音量統一、マスタリングの音量管理、ポッドキャストの音量調整

## 使うときの注意

LUFSの数値だけを目標に合わせても、ピークが0dBFSを超えてクリッピングすれば音は歪む。トゥルーピーク(サンプル間のピーク)の上限とセットで管理するのが実務の標準である。

## 実装例

K特性フィルタ適用後のブロック二乗平均z_i列から、絶対・相対ゲート付きの統合ラウドネスを求める部分を示す。

```python
import math

def integrated_loudness(block_z: list[float]) -> float:
    # 絶対ゲート(-70LUFS)で無音ブロックを除く
    kept = [z for z in block_z if z > 0 and -0.691 + 10 * math.log10(z) > -70]
    if not kept:
        return float("-inf")
    def integrate(zs: list[float]) -> float:
        return -0.691 + 10 * math.log10(sum(zs) / len(zs))
    # 相対ゲート: 全体より10LU小さいブロックを除いて再計算
    threshold = integrate(kept) - 10
    gated = [z for z in kept if -0.691 + 10 * math.log10(z) > threshold]
    return integrate(gated)
```

```typescript
function integratedLoudness(blockZ: number[]): number {
  const loudness = (z: number): number => -0.691 + 10 * Math.log10(z);
  const kept = blockZ.filter((z) => z > 0 && loudness(z) > -70);
  if (kept.length === 0) return -Infinity;
  const integrate = (zs: number[]): number =>
    -0.691 + 10 * Math.log10(zs.reduce((s, v) => s + v, 0) / zs.length);
  const threshold = integrate(kept) - 10;
  const gated = kept.filter((z) => loudness(z) > threshold);
  return integrate(gated);
}
```

```cpp
#include <vector>
#include <cmath>
#include <limits>

double integratedLoudness(const std::vector<double>& blockZ) {
    auto loudness = [](double z) { return -0.691 + 10 * std::log10(z); };
    std::vector<double> kept;
    for (double z : blockZ)
        if (z > 0 && loudness(z) > -70) kept.push_back(z);
    if (kept.empty()) return -std::numeric_limits<double>::infinity();
    auto integrate = [](const std::vector<double>& zs) {
        double sum = 0;
        for (double z : zs) sum += z;
        return -0.691 + 10 * std::log10(sum / zs.size());
    };
    double threshold = integrate(kept) - 10;
    std::vector<double> gated;
    for (double z : kept)
        if (loudness(z) > threshold) gated.push_back(z);
    return integrate(gated);
}
```

```rust
fn integrated_loudness(block_z: &[f64]) -> f64 {
    let loudness = |z: f64| -0.691 + 10.0 * z.log10();
    let kept: Vec<f64> = block_z
        .iter()
        .copied()
        .filter(|&z| z > 0.0 && loudness(z) > -70.0)
        .collect();
    if kept.is_empty() {
        return f64::NEG_INFINITY;
    }
    let integrate = |zs: &[f64]| {
        -0.691 + 10.0 * (zs.iter().sum::<f64>() / zs.len() as f64).log10()
    };
    let threshold = integrate(&kept) - 10.0;
    let gated: Vec<f64> = kept.into_iter().filter(|&z| loudness(z) > threshold).collect();
    integrate(&gated)
}
```

```csharp
static double IntegratedLoudness(double[] blockZ)
{
    double Loudness(double z) => -0.691 + 10 * Math.Log10(z);
    var kept = new System.Collections.Generic.List<double>();
    foreach (double z in blockZ)
        if (z > 0 && Loudness(z) > -70) kept.Add(z);
    if (kept.Count == 0) return double.NegativeInfinity;
    double Integrate(System.Collections.Generic.List<double> zs)
    {
        double sum = 0;
        foreach (double z in zs) sum += z;
        return -0.691 + 10 * Math.Log10(sum / zs.Count);
    }
    double threshold = Integrate(kept) - 10;
    var gated = new System.Collections.Generic.List<double>();
    foreach (double z in kept)
        if (Loudness(z) > threshold) gated.Add(z);
    return Integrate(gated);
}
```
