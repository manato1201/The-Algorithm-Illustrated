---
name: グッド＝チューリング推定
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: 確率分布の計算 O(V)(語彙サイズ V)
summary: 頻度クラスごとの種類数から調整カウントを作り、未出現の総質量を「1回だけ現れた語の割合」で見積もる古典的な推定法。
---

## 概要

標本から「まだ見ていないものが次に現れる確率」を見積もる問題は、言語モデルに限らない。生態学の種数推定でも、暗号解読でも同じ問いが現れる。グッド＝チューリング推定は、**1回だけ現れたものの多さが、未出現のものの出やすさを示す**という洞察に基づく。

直感はこうである。標本の中で1回だけ現れた語が多いということは、まだ見ていない語もたくさん残っているはずで、次の1語が未知語である確率は高い。逆に、どの語も何度も現れているなら、未知語はもうほとんど残っていない。

## 仕組み

頻度 `r` の語が `N_r` 種類あるとする(頻度クラス)。総トークン数を `N` とする。

- **調整カウント**: `r* = (r + 1) · N_(r+1) / N_r`。頻度 `r` の語の確率は `r* / N` と見積もる
- **未出現の総質量**: `N_1 / N`。1回だけ現れた語の種類数の割合が、そのまま未知語全体の確率になる
- 実装例では、未出現質量を未出現語へ均等に分け、全体を正規化して分布にする

`N_r` は大きな `r` で粗くなり `r*` が単調でなくなるため、実務では `N_r` の平滑化(対数線形回帰など)と併用するのが標準的である。

## 特性・トレードオフ

- **原理が深い**: 未知質量の見積もり `N_1/N` は、後続の多くの平滑化手法の基礎になっている
- **背景分布が要らない**: 頻度クラスの表だけで完結する
- **粗さに弱い**: `N_r` が小さいクラスでは推定が跳ねる。平滑化なしでは使いにくい場面が多い
- **使いどころ**: 未知種・未知語の総質量の推定、n-gram平滑化の古典として。現代の言語モデルでは直接使われることは減った

## 使うときの注意

- 語彙に未出現語を含めない入力では、未知質量の行き先がない。実装例のように正規化するか、未知語の枠を明示する
- `N_(r+1) = 0` のクラスでは式の上では調整カウントが0になってしまう。実装例では元の頻度にフォールバックしている(合計が1からずれる分は正規化で全体に配分される)

## 実装例

```python
from collections import Counter


def good_turing(counts: list[int]) -> list[float]:
    # 調整カウント r* = (r+1) * N_{r+1} / N_r、未出現質量は N_1 / N
    total = sum(counts)
    freq_of_freq = Counter(counts)
    raw = []
    for c in counts:
        if c == 0:
            raw.append(freq_of_freq[1] / total / freq_of_freq[0])
        elif freq_of_freq[c + 1] > 0:
            adjusted = (c + 1) * freq_of_freq[c + 1] / freq_of_freq[c]
            raw.append(adjusted / total)
        else:
            raw.append(c / total)
    norm = sum(raw)
    return [p / norm for p in raw]
```

```typescript
function goodTuring(counts: number[]): number[] {
  // 調整カウント r* = (r+1) * N_{r+1} / N_r、未出現質量は N_1 / N
  const total = counts.reduce((s, v) => s + v, 0);
  const freqOfFreq = new Map<number, number>();
  for (const c of counts) freqOfFreq.set(c, (freqOfFreq.get(c) ?? 0) + 1);
  const raw = counts.map((c) => {
    if (c === 0) {
      return (freqOfFreq.get(1) ?? 0) / total / (freqOfFreq.get(0) ?? 1);
    }
    const next = freqOfFreq.get(c + 1) ?? 0;
    if (next > 0) {
      const adjusted = ((c + 1) * next) / (freqOfFreq.get(c) as number);
      return adjusted / total;
    }
    return c / total;
  });
  const norm = raw.reduce((s, v) => s + v, 0);
  return raw.map((p) => p / norm);
}
```

```cpp
#include <map>
#include <numeric>
#include <vector>
using namespace std;

vector<double> goodTuring(const vector<int>& counts) {
    // 調整カウント r* = (r+1) * N_{r+1} / N_r、未出現質量は N_1 / N
    double total = accumulate(counts.begin(), counts.end(), 0.0);
    map<int, int> freqOfFreq;
    for (int c : counts) freqOfFreq[c]++;
    vector<double> raw(counts.size());
    for (size_t i = 0; i < counts.size(); i++) {
        int c = counts[i];
        if (c == 0) {
            raw[i] = freqOfFreq[1] / total / freqOfFreq[0];
        } else if (freqOfFreq[c + 1] > 0) {
            double adjusted = (c + 1.0) * freqOfFreq[c + 1] / freqOfFreq[c];
            raw[i] = adjusted / total;
        } else {
            raw[i] = c / total;
        }
    }
    double norm = accumulate(raw.begin(), raw.end(), 0.0);
    for (double& p : raw) p /= norm;
    return raw;
}
```

```rust
use std::collections::HashMap;

fn good_turing(counts: &[i64]) -> Vec<f64> {
    // 調整カウント r* = (r+1) * N_{r+1} / N_r、未出現質量は N_1 / N
    let total: i64 = counts.iter().sum();
    let mut freq_of_freq: HashMap<i64, i64> = HashMap::new();
    for &c in counts {
        *freq_of_freq.entry(c).or_insert(0) += 1;
    }
    let get = |r: i64| *freq_of_freq.get(&r).unwrap_or(&0) as f64;
    let raw: Vec<f64> = counts
        .iter()
        .map(|&c| {
            if c == 0 {
                get(1) / total as f64 / get(0)
            } else if get(c + 1) > 0.0 {
                let adjusted = (c + 1) as f64 * get(c + 1) / get(c);
                adjusted / total as f64
            } else {
                c as f64 / total as f64
            }
        })
        .collect();
    let norm: f64 = raw.iter().sum();
    raw.iter().map(|p| p / norm).collect()
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static List<double> GoodTuring(List<int> counts)
{
    // 調整カウント r* = (r+1) * N_{r+1} / N_r、未出現質量は N_1 / N
    double total = counts.Sum();
    var freqOfFreq = new Dictionary<int, int>();
    foreach (int c in counts)
        freqOfFreq[c] = freqOfFreq.GetValueOrDefault(c) + 1;
    double Get(int r) => freqOfFreq.GetValueOrDefault(r);
    var raw = counts.Select(c =>
    {
        if (c == 0) return Get(1) / total / Get(0);
        if (Get(c + 1) > 0)
        {
            double adjusted = (c + 1) * Get(c + 1) / Get(c);
            return adjusted / total;
        }
        return c / total;
    }).ToList();
    double norm = raw.Sum();
    return raw.Select(p => p / norm).ToList();
}
```
