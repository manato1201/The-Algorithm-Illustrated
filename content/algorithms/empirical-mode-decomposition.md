---
name: 経験的モード分解(EMD)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(M・S・N)(MはIMF個数、SはIMFあたりのふるい分け回数。線形補間の包絡線の場合)
summary: 基底を固定せず、信号自身の極大・極小から作る包絡線で振動成分(IMF)を1つずつ剥がす適応的な分解。非定常・非線形信号の解析に使われる。
---

## 概要

フーリエ変換やウェーブレット変換は、あらかじめ決めた基底(正弦波やウェーブレット)へ信号を射影する。しかし現実の信号、特に生体信号や機械振動のような非定常・非線形な信号では、周波数成分そのものが時間とともに姿を変え、固定基底では素直に表せないことがある。経験的モード分解(EMD、Empirical Mode Decomposition)は、基底を外部から与える代わりに、信号自身の極大値・極小値から包絡線を作り、速い振動成分から順に「剥がしていく」適応的な分解法である。得られる各成分は固有モード関数(IMF)と呼ばれ、残差は単調なトレンドになるまで分解を繰り返す。

## 仕組み

1つのIMFを取り出す手続きを「ふるい分け(sifting)」と呼ぶ。

1. 現在の信号hの極大値を補間して上側包絡線、極小値を補間して下側包絡線を作る(本来は3次スプライン補間が標準)
2. 上下包絡線の平均m(t)をhから引く。h ← h − m(t)
3. 包絡線の平均が十分小さく、極値の数とゼロ交差の数がほぼ一致するまで1〜2を繰り返す。得られたhがIMF1
4. 元信号からIMF1を引いた残差に対して同じ手続きを行い、IMF2、IMF3、…を取り出す
5. 残差が単調、または極値をほとんど持たなくなったら終了する。全IMFと最終残差の和は元の信号に一致する

IMFは「包絡線の平均がゼロで、局所的に上下対称な振動」と定義され、瞬時周波数をヒルベルト変換で意味のある形に定義できる成分だけが切り出される、というのが設計思想である。

## 特性・トレードオフ

- **適応的で基底不要**: 分解結果が信号自身の構造から決まるため、非定常信号でも成分の時間変化を追いやすい。周波数分解能を事前に固定しない
- **理論的保証が弱い**: 収束や直交性、分解の一意性について厳密な理論が整っておらず、停止条件や補間方法の選び方で結果が変わる。経験的手法であることを理解して使う必要がある
- **モード混合**: 1つのIMFに大きく異なるスケールの振動が混ざったり、同じ成分が複数のIMFに分かれたりすることがある。雑音を加えて平均するEEMDなどの改良版が提案されている
- **端点効果**: 包絡線の補間は信号の端で不安定になりやすく、端付近の成分が歪むことがある
- **使いどころ**: 生体信号・地震波・機械振動など非定常信号の解析、トレンド除去、ヒルベルト・ファン変換の前段

## 使うときの注意

ふるい分けを繰り返しすぎると、IMFの振幅変調まで削れて純粋な正弦波に近づき、かえって意味のある成分を壊す。停止条件(包絡線平均の小ささや反復上限)は、目的に応じて控えめに設定するのが一般的である。

## 実装例

線形補間の包絡線でふるい分けを行い、最初のIMFを取り出す簡易版を示す。実務では包絡線に3次スプラインを使うことが多い。

```python
def _envelope(x: list[float], maxima: bool) -> list[float]:
    idx = [0]
    for i in range(1, len(x) - 1):
        if maxima and x[i] >= x[i - 1] and x[i] > x[i + 1]:
            idx.append(i)
        if not maxima and x[i] <= x[i - 1] and x[i] < x[i + 1]:
            idx.append(i)
    idx.append(len(x) - 1)
    out = []
    j = 0
    for i in range(len(x)):
        while j < len(idx) - 2 and idx[j + 1] < i:
            j += 1
        a, b = idx[j], idx[j + 1]
        out.append(x[a] + (x[b] - x[a]) * (i - a) / max(1, b - a))
    return out

def emd_first_imf(x: list[float], iterations: int) -> list[float]:
    h = x[:]
    for _ in range(iterations):
        up = _envelope(h, True)
        lo = _envelope(h, False)
        h = [v - (up[i] + lo[i]) / 2 for i, v in enumerate(h)]
    return h
```

```typescript
function envelope(x: number[], maxima: boolean): number[] {
  const idx = [0];
  for (let i = 1; i < x.length - 1; i++) {
    if (maxima && x[i] >= x[i - 1] && x[i] > x[i + 1]) idx.push(i);
    if (!maxima && x[i] <= x[i - 1] && x[i] < x[i + 1]) idx.push(i);
  }
  idx.push(x.length - 1);
  let j = 0;
  return x.map((_, i) => {
    while (j < idx.length - 2 && idx[j + 1] < i) j++;
    const a = idx[j];
    const b = idx[j + 1];
    return x[a] + ((x[b] - x[a]) * (i - a)) / Math.max(1, b - a);
  });
}

function emdFirstImf(x: number[], iterations: number): number[] {
  let h = [...x];
  for (let it = 0; it < iterations; it++) {
    const up = envelope(h, true);
    const lo = envelope(h, false);
    h = h.map((v, i) => v - (up[i] + lo[i]) / 2);
  }
  return h;
}
```

```cpp
#include <vector>
#include <algorithm>

std::vector<double> envelope(const std::vector<double>& x, bool maxima) {
    int n = (int)x.size();
    std::vector<int> idx = {0};
    for (int i = 1; i < n - 1; i++) {
        if (maxima && x[i] >= x[i - 1] && x[i] > x[i + 1]) idx.push_back(i);
        if (!maxima && x[i] <= x[i - 1] && x[i] < x[i + 1]) idx.push_back(i);
    }
    idx.push_back(n - 1);
    std::vector<double> out(n);
    int j = 0;
    for (int i = 0; i < n; i++) {
        while (j < (int)idx.size() - 2 && idx[j + 1] < i) j++;
        int a = idx[j], b = idx[j + 1];
        out[i] = x[a] + (x[b] - x[a]) * (i - a) / std::max(1, b - a);
    }
    return out;
}

std::vector<double> emdFirstImf(const std::vector<double>& x, int iterations) {
    std::vector<double> h = x;
    for (int it = 0; it < iterations; it++) {
        auto up = envelope(h, true);
        auto lo = envelope(h, false);
        for (int i = 0; i < (int)h.size(); i++) h[i] -= (up[i] + lo[i]) / 2;
    }
    return h;
}
```

```rust
fn envelope(x: &[f64], maxima: bool) -> Vec<f64> {
    let n = x.len();
    let mut idx = vec![0usize];
    for i in 1..n - 1 {
        if maxima && x[i] >= x[i - 1] && x[i] > x[i + 1] {
            idx.push(i);
        }
        if !maxima && x[i] <= x[i - 1] && x[i] < x[i + 1] {
            idx.push(i);
        }
    }
    idx.push(n - 1);
    let mut j = 0;
    (0..n)
        .map(|i| {
            while j < idx.len() - 2 && idx[j + 1] < i {
                j += 1;
            }
            let (a, b) = (idx[j], idx[j + 1]);
            x[a] + (x[b] - x[a]) * (i - a) as f64 / (b - a).max(1) as f64
        })
        .collect()
}

fn emd_first_imf(x: &[f64], iterations: usize) -> Vec<f64> {
    let mut h = x.to_vec();
    for _ in 0..iterations {
        let up = envelope(&h, true);
        let lo = envelope(&h, false);
        for i in 0..h.len() {
            h[i] -= (up[i] + lo[i]) / 2.0;
        }
    }
    h
}
```

```csharp
static double[] Envelope(double[] x, bool maxima)
{
    int n = x.Length;
    var idx = new System.Collections.Generic.List<int> { 0 };
    for (int i = 1; i < n - 1; i++)
    {
        if (maxima && x[i] >= x[i - 1] && x[i] > x[i + 1]) idx.Add(i);
        if (!maxima && x[i] <= x[i - 1] && x[i] < x[i + 1]) idx.Add(i);
    }
    idx.Add(n - 1);
    var outArr = new double[n];
    int j = 0;
    for (int i = 0; i < n; i++)
    {
        while (j < idx.Count - 2 && idx[j + 1] < i) j++;
        int a = idx[j], b = idx[j + 1];
        outArr[i] = x[a] + (x[b] - x[a]) * (i - a) / Math.Max(1, b - a);
    }
    return outArr;
}

static double[] EmdFirstImf(double[] x, int iterations)
{
    var h = (double[])x.Clone();
    for (int it = 0; it < iterations; it++)
    {
        var up = Envelope(h, true);
        var lo = Envelope(h, false);
        for (int i = 0; i < h.Length; i++) h[i] -= (up[i] + lo[i]) / 2;
    }
    return h;
}
```
