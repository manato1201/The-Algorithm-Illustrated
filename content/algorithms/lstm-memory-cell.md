---
name: LSTM(長く覚える記憶)
category: 機械学習
subcategory: 最適化基礎
complexity: "1 歩が O(部品の数²)"
summary: 「忘れる・書きこむ・出す」の 3 つの門を付けた記憶の通り道で、ずっと前の情報を消さずに運ぶ。
---

## 概要

順番に読むネットワークは、くり返し掛け算するので、昔の情報や学習の手がかりがすぐに 0 へ薄れてしまう。1997 年、ホッホライターとシュミットフーバーは、足し算だけで先へ運ぶ記憶の道と、開け閉めする門を作った。長い間、音声認識や翻訳の主役だった。

## 仕組み

1. 忘れる門: 前の記憶をどれだけ残すか(0〜1)
2. 書きこむ門: 新しい内容をどれだけ足すか
3. 出す門: 記憶のどれだけを外へ見せるか
4. 記憶 = 残した分 + 足した分

## 特性・トレードオフ

- **効き目**: 門が開いたままなら、記憶は何歩でもそのまま運ばれる
- **後の工夫**: 門を 2 つに減らした GRU

## 実装例

`lstm([0,5,0,0,0,0,0,3,0,0,0,0],[0,1,0,0,0,0,0,1,0,0,0,0],[0,0,0,0,1,0,0,0,0,1,0,1])` の結果は `[0,0.0123,0.0123,0.0123,4.9385,0.0122,0.0122,0.0074,0.0074,2.9825,0.0074,2.9678]`(図と同じ入力)。

```python
import math

def gate(v: float) -> float:
    return 1 / (1 + math.exp(-v))


def lstm(x: list[float], write: list[int], show: list[int]) -> list[float]:
    cell = 0.0
    out: list[float] = []
    for t in range(len(x)):
        # 書きこむ合図があれば忘れる門を閉じ、書きこむ門を開く
        forget = gate(6 - 12 * write[t])
        input_ = gate(12 * write[t] - 6)
        output = gate(12 * show[t] - 6)
        cell = forget * cell + input_ * x[t]
        out.append(output * cell)
    return out
```

```typescript
function gate(v: number): number {
  return 1 / (1 + Math.exp(-v));
}

function lstm(x: number[], write: number[], show: number[]): number[] {
  let cell = 0.0;
  const out: number[] = [];
  for (let t = 0; t < x.length; t++) {
    // 書きこむ合図があれば忘れる門を閉じ、書きこむ門を開く
    const forget = gate(6 - 12 * write[t]);
    const input = gate(12 * write[t] - 6);
    const output = gate(12 * show[t] - 6);
    cell = forget * cell + input * x[t];
    out.push(output * cell);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

double gate(double v) {
    return 1 / (1 + std::exp(-v));
}

std::vector<double> lstm(const std::vector<double>& x, const std::vector<int>& write, const std::vector<int>& show) {
    double cell = 0.0;
    std::vector<double> out;
    for (int t = 0; t < (int)x.size(); t++) {
        // 書きこむ合図があれば忘れる門を閉じ、書きこむ門を開く
        double forget = gate(6 - 12 * write[t]);
        double input = gate(12 * write[t] - 6);
        double output = gate(12 * show[t] - 6);
        cell = forget * cell + input * x[t];
        out.push_back(output * cell);
    }
    return out;
}
```

```rust
fn gate(v: f64) -> f64 {
    1.0 / (1.0 + (-v).exp())
}

fn lstm(x: &[f64], write: &[i32], show: &[i32]) -> Vec<f64> {
    let mut cell: f64 = 0.0;
    let mut out: Vec<f64> = vec![];
    for t in 0..x.len() as i32 {
        // 書きこむ合図があれば忘れる門を閉じ、書きこむ門を開く
        let forget = gate((6 - 12 * write[t as usize]) as f64);
        let input = gate((12 * write[t as usize] - 6) as f64);
        let output = gate((12 * show[t as usize] - 6) as f64);
        cell = forget * cell + input * x[t as usize];
        out.push(output * cell);
    }
    out
}
```

```csharp
static double Gate(double v)
{
    return 1 / (1 + Math.Exp(-v));
}

static List<double> Lstm(List<double> x, List<int> write, List<int> show)
{
    double cell = 0.0;
    var @out = new List<double>();
    for (int t = 0; t < x.Count; t++)
    {
        // 書きこむ合図があれば忘れる門を閉じ、書きこむ門を開く
        double forget = Gate(6 - 12 * write[t]);
        double input = Gate(12 * write[t] - 6);
        double output = Gate(12 * show[t] - 6);
        cell = forget * cell + input * x[t];
        @out.Add(output * cell);
    }
    return @out;
}
```
