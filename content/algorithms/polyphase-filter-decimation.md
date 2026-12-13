---
name: ポリフェーズフィルタによる間引き(Polyphase Decimation)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(N・L/M)(LはFIR長、Mは間引き率)
summary: FIR係数を間引き率の本数の枝に分け、残す出力点だけを計算する間引き手法。捨てるサンプルの計算を省き、計算量を間引き率の分だけ減らす。
---

## 概要

サンプリング周波数を下げる間引き(decimation)では、折り返し(エイリアシング)を防ぐため、先に低域通過FIRフィルタを掛けてからM点に1点を残す。素直に実装すると、フィルタ出力のうち(M−1)/Mは捨てるのに全点計算することになり、無駄が大きい。ポリフェーズ分解は、FIR係数を添字の剰余ごとにM本の枝(ポリフェーズ成分)に分け、残す出力点の計算だけを行う形に書き換える手法である。結果は素直な実装と数学的に同一で、計算量だけが約1/Mになる。マルチレート信号処理の基本部品で、補間(アップサンプリング)にも対称な形で使われる。

## 仕組み

1. FIR係数h[k](k=0..L−1)を、k mod M の値ごとにM組へ分ける。各組が1本の枝に対応する
2. 出力y[m]は、残す入力位置(実装例では factor·m+L−1)を終端とする畳み込み和である。この和を枝ごとにまとめると、各枝は「入力をM点おきに読む短い畳み込み」になる
3. 枝の出力を合計すればy[m]が得られる。捨てる位置の出力は一切計算しない
4. 入力側から見ると、各入力サンプルが属する剰余クラス(枝)は1つに決まる。ただし同じ入力は複数の出力の計算で再利用される
5. 間引き率が大きい場合は、多段に分けて間引く(例: 64倍を8倍×8倍)と、各段のフィルタを短くできてさらに効率が上がる

## 特性・トレードオフ

- **結果は同一で計算だけ減る**: 近似ではなく恒等変形なので、素直な実装と数値誤差の範囲で一致する。間引き率が大きいほど削減効果が大きい
- **メモリアクセスの形が変わる**: 枝ごとにM点おきの入力を読むため、キャッシュの使い方やベクトル化のしやすさは実装に依存する
- **フィルタ設計が前提**: 折り返し防止フィルタの遮断周波数は、間引き後のナイキスト周波数以下に置く必要がある。ポリフェーズ化自体は折り返しを防がない
- **使いどころ**: サンプルレート変換、SDRの間引き段、オーバーサンプリングした音声処理のダウンサンプリング

## よくある誤解

ポリフェーズは「近似で速くする」手法ではない。同じFIR、同じ出力が得られる書き換えであり、精度を落とす代わりに速くなるわけではない。逆に、フィルタを省略して単に間引くだけでは折り返しが起きる点は、ポリフェーズ化しても変わらない。

## 実装例

枝ごとに部分和を計算して合計する間引きを示す。出力mは入力位置 factor·m + L−1 を終端とする畳み込みに対応する。

```python
def polyphase_decimate(x: list[float], h: list[float], factor: int) -> list[float]:
    out_len = len(x) // factor
    out = []
    for m in range(out_len):
        center = factor * m + len(h) - 1
        branches = [0.0] * factor
        for k, hv in enumerate(h):
            idx = center - k
            if 0 <= idx < len(x):
                branches[idx % factor] += hv * x[idx]
        out.append(sum(branches))
    return out
```

```typescript
function polyphaseDecimate(x: number[], h: number[], factor: number): number[] {
  const outLen = Math.floor(x.length / factor);
  return Array.from({ length: outLen }, (_, m) => {
    const center = factor * m + h.length - 1;
    const branches = new Array<number>(factor).fill(0);
    h.forEach((hv, k) => {
      const idx = center - k;
      if (idx >= 0 && idx < x.length) branches[idx % factor] += hv * x[idx];
    });
    return branches.reduce((s, v) => s + v, 0);
  });
}
```

```cpp
#include <vector>

std::vector<double> polyphaseDecimate(const std::vector<double>& x,
                                      const std::vector<double>& h, int factor) {
    int outLen = (int)x.size() / factor;
    std::vector<double> out(outLen);
    for (int m = 0; m < outLen; m++) {
        int center = factor * m + (int)h.size() - 1;
        std::vector<double> branches(factor, 0.0);
        for (int k = 0; k < (int)h.size(); k++) {
            int idx = center - k;
            if (idx >= 0 && idx < (int)x.size()) branches[idx % factor] += h[k] * x[idx];
        }
        double sum = 0;
        for (double b : branches) sum += b;
        out[m] = sum;
    }
    return out;
}
```

```rust
fn polyphase_decimate(x: &[f64], h: &[f64], factor: usize) -> Vec<f64> {
    let out_len = x.len() / factor;
    (0..out_len)
        .map(|m| {
            let center = factor * m + h.len() - 1;
            let mut branches = vec![0.0; factor];
            for (k, &hv) in h.iter().enumerate() {
                if center >= k {
                    let idx = center - k;
                    if idx < x.len() {
                        branches[idx % factor] += hv * x[idx];
                    }
                }
            }
            branches.iter().sum()
        })
        .collect()
}
```

```csharp
static double[] PolyphaseDecimate(double[] x, double[] h, int factor)
{
    int outLen = x.Length / factor;
    var outArr = new double[outLen];
    for (int m = 0; m < outLen; m++)
    {
        int center = factor * m + h.Length - 1;
        var branches = new double[factor];
        for (int k = 0; k < h.Length; k++)
        {
            int idx = center - k;
            if (idx >= 0 && idx < x.Length) branches[idx % factor] += h[k] * x[idx];
        }
        double sum = 0;
        foreach (double b in branches) sum += b;
        outArr[m] = sum;
    }
    return outArr;
}
```
