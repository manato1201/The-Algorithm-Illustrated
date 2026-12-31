---
name: ガンマ補正
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 明るさを決まった累乗で変え、暗い所のちがいを人の目に合うように見せる。
---

## 概要

人の目は、暗い所の違いには敏感で、明るい所の違いには鈍い。昔のブラウン管は、電圧と明るさが比例しなかったので、逆向きの補正をしてから送る必要があった。偶然にもこの補正が目の性質に近く、今の画像も同じ形で保存されている。

## 仕組み

1. 明るさを 0〜1 にそろえる
2. 1 ÷ γ 乗する(γ は 2.2 がよく使われる)
3. もとの範囲に戻す

## 特性・トレードオフ

- **速くする**: 256 通りを先に計算した表を引くだけにする
- **注意**: ぼかしや合成は、補正を戻してから計算すると正しい

## 実装例

`gammaCorrect([0,1,2,4,8,16,32,64,128,255],2.2)` の結果は `[0,21,28,39,53,72,99,136,186,255]`(図と同じ入力)。

```python
import math

def gamma_correct(level: list[int], gamma: float) -> list[int]:
    out: list[int] = []
    for v in level:
        x = v / 255
        out.append(math.floor(255 * math.pow(x, 1 / gamma) + 0.5))
    return out
```

```typescript
function gammaCorrect(level: number[], gamma: number): number[] {
  const out: number[] = [];
  for (const v of level) {
    const x = v / 255;
    out.push(Math.floor(255 * Math.pow(x, 1 / gamma) + 0.5));
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> gammaCorrect(const std::vector<int>& level, double gamma) {
    std::vector<int> out;
    for (int v : level) {
        double x = v / 255.0;
        out.push_back((int)std::floor(255 * std::pow(x, 1 / gamma) + 0.5));
    }
    return out;
}
```

```rust
fn gamma_correct(level: &[i32], gamma: f64) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for &v in level {
        let x = v as f64 / 255.0;
        out.push((255.0 * x.powf(1.0 / gamma) + 0.5).floor() as i32);
    }
    out
}
```

```csharp
static List<int> GammaCorrect(List<int> level, double gamma)
{
    var @out = new List<int>();
    foreach (int v in level)
    {
        double x = v / 255.0;
        @out.Add((int)Math.Floor(255 * Math.Pow(x, 1 / gamma) + 0.5));
    }
    return @out;
}
```
