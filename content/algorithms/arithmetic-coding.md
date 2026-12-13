---
name: 算術符号化
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)(記号数に対して)
summary: メッセージ全体を[0,1)の小区間に対応付け、確率の積の幅を持つ区間の中の数として符号化することで、1記号あたり1ビット未満の圧縮を可能にする。
---

## 概要

[ハフマン符号](/algorithms/huffman-coding)は各記号に整数ビットの符号を割り当てるため、確率0.9の記号にも最低1ビットかかる。算術符号化はメッセージ全体を[0,1)の区間に対応付け、記号を読むごとに区間を確率比で狭めていくことで、1記号あたり平均でエントロピーに近いビット数まで圧縮できる。画像・動画圧縮のエントロピー符号化の基盤になっている。

## 仕組み

1. **区間の分割**: 現在の区間`[low, high)`を、各記号の確率に比例した小区間に分割する
2. **狭小化**: 実際に現れた記号の小区間を新しい区間として、次記号へ進む。区間の幅は確率の積になる
3. **符号の決定**: 最終区間の中の任意の数が符号になるが、実際に送るのはその数を有限ビットで表したもので、必要なビット数はおよそ-log2(区間幅)(終端処理の分を加えて数ビット以内)になる
4. **復号**: 符号がどの小区間に属するかを見て記号を1つずつ確定し、同じ狭小化を繰り返す
5. 実用実装では浮動小数点ではなく整数の範囲符号化で有限精度を扱い、区間が狭くなりすぎたら再正規化してビットを出力する

## 特性・トレードオフ

- **圧縮効率**: 適応的な確率モデルと組み合わせると、エントロピー限界に近い圧縮率が得られる
- **モデルとの分離**: 確率の予測(モデル)と符号化が分離しており、文脈モデルを差し替えられる
- **計算量**: 記号数に対して線形。ただし1記号ごとの演算はハフマン符号より重い
- **使いどころ**: 画像・動画コーデック、汎用圧縮のエントロピー符号化段

## 使うときの注意

- 浮動小数点でそのまま実装すると、長いメッセージで区間幅が精度以下になり破綻する。整数範囲符号化を使うこと
- 復号には記号数か終端記号が必要で、符号だけでは長さが分からない。確率モデルは全記号の確率の和が1になるよう用意し、符号化側と復号側で同じモデル(記号の順序を含む)を使うこと

## 実装例

確率A:0.5、B:0.25、C:0.25で「ABAC」を符号化し、区間の中央値約0.30468750を返す形で実装する。

```python
PROBS = {"A": 0.5, "B": 0.25, "C": 0.25}  # 記号 -> 確率


def arithmetic_tag(text: str) -> float:
    # 累積確率を先に求める
    cumulative = {}
    acc = 0.0
    for symbol, p in PROBS.items():
        cumulative[symbol] = acc
        acc += p
    low, high = 0.0, 1.0
    for ch in text:
        width = high - low
        low = low + width * cumulative[ch]
        high = low + width * PROBS[ch]
    return (low + high) / 2  # 区間内の任意の数が符号になる
```

```typescript
const PROBS = new Map<string, number>([
  ["A", 0.5],
  ["B", 0.25],
  ["C", 0.25],
]); // 記号 -> 確率

function arithmeticTag(text: string): number {
  // 累積確率を先に求める
  const cumulative = new Map<string, number>();
  let acc = 0;
  for (const [symbol, p] of PROBS) {
    cumulative.set(symbol, acc);
    acc += p;
  }
  let low = 0;
  let high = 1;
  for (const ch of text) {
    const width = high - low;
    low = low + width * (cumulative.get(ch) ?? 0);
    high = low + width * (PROBS.get(ch) ?? 0);
  }
  return (low + high) / 2; // 区間内の任意の数が符号になる
}
```

```cpp
#include <string>
#include <utility>
#include <vector>

double arithmeticTag(const std::string& text) {
    // 記号 -> 確率
    static const std::vector<std::pair<char, double>> probs = {
        {'A', 0.5}, {'B', 0.25}, {'C', 0.25},
    };
    double low = 0.0, high = 1.0;
    for (char ch : text) {
        double width = high - low;
        double cumulative = 0.0;
        for (const auto& [symbol, p] : probs) {
            if (symbol == ch) {
                low = low + width * cumulative;
                high = low + width * p;
                break;
            }
            cumulative += p;
        }
    }
    return (low + high) / 2;  // 区間内の任意の数が符号になる
}
```

```rust
fn arithmetic_tag(text: &str) -> f64 {
    // 記号 -> 確率
    let probs: [(char, f64); 3] = [('A', 0.5), ('B', 0.25), ('C', 0.25)];
    let mut low = 0.0;
    let mut high = 1.0;
    for ch in text.chars() {
        let width = high - low;
        let mut cumulative = 0.0;
        for (symbol, p) in probs {
            if symbol == ch {
                low += width * cumulative;
                high = low + width * p;
                break;
            }
            cumulative += p;
        }
    }
    (low + high) / 2.0 // 区間内の任意の数が符号になる
}
```

```csharp
using System.Collections.Generic;

static class ArithmeticCoding
{
    // 記号 -> 確率
    static readonly (char, double)[] Probs =
    {
        ('A', 0.5), ('B', 0.25), ('C', 0.25),
    };

    public static double Tag(string text)
    {
        double low = 0.0, high = 1.0;
        foreach (char ch in text)
        {
            double width = high - low;
            double cumulative = 0.0;
            foreach (var (symbol, p) in Probs)
            {
                if (symbol == ch)
                {
                    low += width * cumulative;
                    high = low + width * p;
                    break;
                }
                cumulative += p;
            }
        }
        return (low + high) / 2; // 区間内の任意の数が符号になる
    }
}
```
