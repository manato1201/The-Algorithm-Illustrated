---
name: アルファ合成(over)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 画素が O(重なりの数)"
summary: 透ける割合を色に掛けておき、「手前 + 奥 × (1 − 手前の濃さ)」をくり返して、透けた絵を正しく重ねる。
---

## 概要

1984 年、ポーターとダフは、映画の合成のために、絵の重ね方を 12 種類の式にまとめた。いちばん使う「上に重ねる」式は、色にあらかじめ濃さを掛けておくと、どこから先に計算しても同じ答えになる。いまの画面の窓や影の重なりは、全部この式で描かれている。

## 仕組み

1. 色に濃さを掛けておく(掛け済みの色)
2. 手前 + 奥 × (1 − 手前の濃さ) を計算する
3. 奥から順にくり返す

## 特性・トレードオフ

- **順番**: 前後を入れ替えると、結果が変わる
- **掛け済みの利点**: ぼかしても、縁に黒い色がにじまない

## 実装例

`over([[0.9,1],[0.2,0.5],[0.8,0.25],[0.1,0.6],[1,0.3]])` の結果は `[0.5135,1]`(図と同じ入力)。

```python
def over(layers: list[list[float]]) -> list[float]:
    color = 0.0
    alpha = 0.0
    for i in range(len(layers)):
        v = layers[i][0]
        a = layers[i][1]
        pre = v * a
        color = pre + color * (1 - a)
        alpha = a + alpha * (1 - a)
    return [color, alpha]
```

```typescript
function over(layers: number[][]): number[] {
  let color = 0.0;
  let alpha = 0.0;
  for (let i = 0; i < layers.length; i++) {
    const v = layers[i][0];
    const a = layers[i][1];
    const pre = v * a;
    color = pre + color * (1 - a);
    alpha = a + alpha * (1 - a);
  }
  return [color, alpha];
}
```

```cpp
#include <vector>

std::vector<double> over(const std::vector<std::vector<double>>& layers) {
    double color = 0.0;
    double alpha = 0.0;
    for (int i = 0; i < (int)layers.size(); i++) {
        double v = layers[i][0];
        double a = layers[i][1];
        double pre = v * a;
        color = pre + color * (1 - a);
        alpha = a + alpha * (1 - a);
    }
    return std::vector<double>{color, alpha};
}
```

```rust
fn over(layers: &[Vec<f64>]) -> Vec<f64> {
    let mut color: f64 = 0.0;
    let mut alpha: f64 = 0.0;
    for i in 0..layers.len() as i32 {
        let v = layers[i as usize][0];
        let a = layers[i as usize][1];
        let pre = v * a;
        color = pre + color * (1.0 - a);
        alpha = a + alpha * (1.0 - a);
    }
    vec![color, alpha]
}
```

```csharp
static List<double> Over(List<List<double>> layers)
{
    double color = 0.0;
    double alpha = 0.0;
    for (int i = 0; i < layers.Count; i++)
    {
        double v = layers[i][0];
        double a = layers[i][1];
        double pre = v * a;
        color = pre + color * (1 - a);
        alpha = a + alpha * (1 - a);
    }
    return new List<double> { color, alpha };
}
```
