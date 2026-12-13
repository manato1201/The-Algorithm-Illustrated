---
name: CICフィルタ(Cascaded Integrator-Comb)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(N)(1サンプルあたり段数に比例する加減算のみ)
summary: 積分器と櫛形フィルタの縦列だけで間引き・補間を行うフィルタ。乗算を一切使わないため、高速な前段の間引きに適している。
---

## 概要

ソフトウェア無線やΣΔ変調の復調では、非常に高いサンプリングレートから一気にレートを下げる必要があり、通常のFIRフィルタでは乗算回数が膨大になる。CICフィルタ(Cascaded Integrator-Comb)は、積分器(累積和)と櫛形フィルタ(差分)の縦列だけで構成され、乗算を一切使わず加減算だけで間引き・補間ができる。等価的には箱型移動平均を段数回畳み込んだFIRフィルタであり、係数が単純な整数になる。性能は本格的なFIRに劣るが、計算の軽さから「最初の粗い間引き」を担う部品として定番になっている。

## 仕組み

間引き率R、段数N、櫛形の差分遅延1(一般形ではMと置くこともある)のCICは次の順序で処理する。

1. 積分器をN段縦列に接続する。各段は y[n] = y[n−1] + x[n] という累積和で、入力レートで動く
2. 出力をR点に1点へ間引く
3. 櫛形フィルタをN段接続する。各段は y[m] = x[m] − x[m−1] という差分で、間引き後のレートで動く
4. 全体の伝達関数は ((1 − z^(−R))/(1 − z^(−1)))^N で、分子の零点が折り返し帯域に並び、エイリアシングを抑える
5. 等価FIRは長さRの箱型係数をN回畳み込んだもので、直流利得はR^Nになる。出力はこの値で割って正規化する

積分器は入力レートで動くが加算1回だけ、櫛形は低いレートで動くため、全体の演算量は入力レートに対して段数分の加減算で済む。

## 特性・トレードオフ

- **乗算なし**: 係数メモリも不要で、ハードウェア実装が極めて小さい。高い入力レートでも回路・演算が追いつく
- **通過帯域の垂れ下がり**: 周波数応答はsinc関数のN乗型で、通過帯域の端ほど利得が下がる。後段のFIRで補正するのが一般的
- **阻止域は浅い**: サイドローブの減衰は段数を増やすと改善するが、本格的なFIRほどの急峻さは得られない。多段間引きの初段向き
- **ビット幅の増大**: 積分器の内部値は大きく育つため、固定小数点では段数と間引き率に応じたビット幅の確保が必要になる(2の補数演算では最終結果が正しく戻る性質が利用される)
- **使いどころ**: ΣΔADCのデシメーション、ソフトウェア無線の前段間引き、補間DACの前段

## 使うときの注意

積分器は不安定な極を持つため、浮動小数点で長時間回すと内部値が際限なく大きくなり、精度が落ちる。実務では、十分なビット幅を確保した固定小数点の剰余演算の性質を利用するのが定石で、状態のリセットは連続処理の途中で行うと出力に不連続を生む。

## 実装例

積分器3段→間引き→櫛形3段の処理と、直流利得による正規化を示す。

```python
def cic_decimate(x: list[float], ratio: int, stages: int) -> list[float]:
    stage = x[:]
    for _ in range(stages):
        acc = 0.0
        nxt = []
        for v in stage:
            acc += v
            nxt.append(acc)
        stage = nxt
    decimated = [stage[i] for i in range(ratio - 1, len(stage), ratio)]
    for _ in range(stages):
        decimated = [v - (decimated[i - 1] if i > 0 else 0.0)
                     for i, v in enumerate(decimated)]
    gain = ratio ** stages
    return [v / gain for v in decimated]
```

```typescript
function cicDecimate(x: number[], ratio: number, stages: number): number[] {
  let stage = [...x];
  for (let s = 0; s < stages; s++) {
    let acc = 0;
    stage = stage.map((v) => (acc += v));
  }
  let decimated = stage.filter((_, i) => i % ratio === ratio - 1);
  for (let s = 0; s < stages; s++) {
    const prev = decimated;
    decimated = prev.map((v, i) => v - (i > 0 ? prev[i - 1] : 0));
  }
  const gain = ratio ** stages;
  return decimated.map((v) => v / gain);
}
```

```cpp
#include <vector>
#include <cmath>

std::vector<double> cicDecimate(const std::vector<double>& x, int ratio, int stages) {
    std::vector<double> stage = x;
    for (int s = 0; s < stages; s++) {
        double acc = 0;
        for (double& v : stage) {
            acc += v;
            v = acc;
        }
    }
    std::vector<double> decimated;
    for (int i = ratio - 1; i < (int)stage.size(); i += ratio)
        decimated.push_back(stage[i]);
    for (int s = 0; s < stages; s++) {
        std::vector<double> prev = decimated;
        for (int i = 0; i < (int)decimated.size(); i++)
            decimated[i] = prev[i] - (i > 0 ? prev[i - 1] : 0.0);
    }
    double gain = std::pow((double)ratio, stages);
    for (double& v : decimated) v /= gain;
    return decimated;
}
```

```rust
fn cic_decimate(x: &[f64], ratio: usize, stages: usize) -> Vec<f64> {
    let mut stage = x.to_vec();
    for _ in 0..stages {
        let mut acc = 0.0;
        for v in &mut stage {
            acc += *v;
            *v = acc;
        }
    }
    let mut decimated: Vec<f64> = stage
        .iter()
        .enumerate()
        .filter(|(i, _)| i % ratio == ratio - 1)
        .map(|(_, &v)| v)
        .collect();
    for _ in 0..stages {
        let prev = decimated.clone();
        for i in 0..decimated.len() {
            decimated[i] = prev[i] - if i > 0 { prev[i - 1] } else { 0.0 };
        }
    }
    let gain = (ratio as f64).powi(stages as i32);
    decimated.iter().map(|v| v / gain).collect()
}
```

```csharp
static double[] CicDecimate(double[] x, int ratio, int stages)
{
    var stage = (double[])x.Clone();
    for (int s = 0; s < stages; s++)
    {
        double acc = 0;
        for (int i = 0; i < stage.Length; i++)
        {
            acc += stage[i];
            stage[i] = acc;
        }
    }
    var decimated = new System.Collections.Generic.List<double>();
    for (int i = ratio - 1; i < stage.Length; i += ratio)
        decimated.Add(stage[i]);
    for (int s = 0; s < stages; s++)
    {
        var prev = decimated.ToArray();
        for (int i = 0; i < decimated.Count; i++)
            decimated[i] = prev[i] - (i > 0 ? prev[i - 1] : 0.0);
    }
    double gain = Math.Pow(ratio, stages);
    return decimated.ConvertAll(v => v / gain).ToArray();
}
```
