---
name: ハーディ・ワインベルグの検定
category: バイオインフォマティクス
subcategory: 系統樹・クラスタリング
complexity: O(1)
summary: 型の割合から、かたよりなく結ばれたときの組の人数を見込み、実際の人数とのずれがたまたまかどうかを調べる。
---

## 概要

強い型が、放っておいても広まるのではないかという疑問に、1908 年、数学者のハーディと医師のワインベルグが別々に答えた。だれとでも同じように結ばれるなら、割合は p²・2pq・q² のまま変わらない。ずれていれば、好みや移住、読み取りの間違いなど、何かが起きている印になる。

## 仕組み

1. 型 A の割合 p を数える
2. 見込みの人数 p²・2pq・q² × 全体 を出す
3. ずれの 2 乗 ÷ 見込み を足す(カイ二乗)
4. 3.84 より大きければ、たまたまとは言いにくい

## 特性・トレードオフ

- **使い道**: 遺伝子の読み取りの、品質の確かめ

## 実装例

`hardyWeinberg([[298,489,213],[380,340,280],[90,420,490]])` の結果は `[0.2215,98.0512,0]`(図と同じ入力)。

```python
def hardy_weinberg(groups: list[list[int]]) -> list[float]:
    out: list[float] = []
    for aa, ab, bb in groups:
        n = aa + ab + bb
        p = (2 * aa + ab) / (2 * n)
        q = 1 - p
        hope = [p * p * n, 2 * p * q * n, q * q * n]
        seen = [aa, ab, bb]
        chi = 0.0
        for k in range(3):
            chi += (seen[k] - hope[k]) * (seen[k] - hope[k]) / hope[k]
        out.append(chi)
    return out
```

```typescript
function hardyWeinberg(groups: number[][]): number[] {
  const out: number[] = [];
  for (const [aa, ab, bb] of groups) {
    const n = aa + ab + bb;
    const p = (2 * aa + ab) / (2 * n);
    const q = 1 - p;
    const hope = [p * p * n, 2 * p * q * n, q * q * n];
    const seen = [aa, ab, bb];
    let chi = 0.0;
    for (let k = 0; k < 3; k++) {
      chi += (seen[k] - hope[k]) * (seen[k] - hope[k]) / hope[k];
    }
    out.push(chi);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> hardyWeinberg(const std::vector<std::vector<int>>& groups) {
    std::vector<double> out;
    for (const auto& item : groups) {
        int aa = item[0], ab = item[1], bb = item[2];
        int n = aa + ab + bb;
        double p = (double)(2 * aa + ab) / (2 * n);
        double q = 1 - p;
        std::vector<double> hope = {p * p * n, 2 * p * q * n, q * q * n};
        std::vector<int> seen = {aa, ab, bb};
        double chi = 0.0;
        for (int k = 0; k < 3; k++) {
            chi += (seen[k] - hope[k]) * (seen[k] - hope[k]) / hope[k];
        }
        out.push_back(chi);
    }
    return out;
}
```

```rust
fn hardy_weinberg(groups: &[Vec<i32>]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for item in groups {
        let (aa, ab, bb) = (item[0], item[1], item[2]);
        let n = aa + ab + bb;
        let p = (2 * aa + ab) as f64 / (2 * n) as f64;
        let q = 1.0 - p;
        let hope = vec![p * p * n as f64, 2.0 * p * q * n as f64, q * q * n as f64];
        let seen = vec![aa, ab, bb];
        let mut chi: f64 = 0.0;
        for k in 0..3 {
            chi += (seen[k as usize] as f64 - hope[k as usize]) * (seen[k as usize] as f64 - hope[k as usize]) / hope[k as usize];
        }
        out.push(chi);
    }
    out
}
```

```csharp
static List<double> HardyWeinberg(List<List<int>> groups)
{
    var @out = new List<double>();
    foreach (var item in groups)
    {
        int aa = item[0], ab = item[1], bb = item[2];
        int n = aa + ab + bb;
        double p = (double)(2 * aa + ab) / (2 * n);
        double q = 1 - p;
        var hope = new List<double> { p * p * n, 2 * p * q * n, q * q * n };
        var seen = new List<int> { aa, ab, bb };
        double chi = 0.0;
        for (int k = 0; k < 3; k++)
        {
            chi += (seen[k] - hope[k]) * (seen[k] - hope[k]) / hope[k];
        }
        @out.Add(chi);
    }
    return @out;
}
```
