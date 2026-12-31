---
name: ラジオシティ(はね返る光を解く)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: O(面² × 回数)
summary: 面どうしが光をやりとりする割合を先に求め、つり合うまで光を配り続けて、間接の光まで明るさを決める。
---

## 概要

光は壁ではね返って、影の中まで届く。1984 年、コーネル大学の人たちは、熱の伝わり方の計算を借りて、ざらざらした面の間の光のやりとりを連立方程式にした。赤い壁のとなりの白い床がほんのり赤くなる様子が、初めて計算で描かれた。その実験に使った箱は、いまも見本として使われている。

## 仕組み

1. 面と面の間の、光の届く割合(形態係数)を求める
2. 明るさ = 自分の光 + 反射率 × 届いた光の合計
3. 配っていない光が最も多い面から、全部へ配る
4. 配る光がなくなったら終わり

## 特性・トレードオフ

- **長所**: 見る場所が変わっても、計算し直さなくてよい
- **限界**: 鏡のような反射は表せない

## 実装例

`radiosity([100,0,0,0,0],[0,0.7,0.5,0.7,0.8],[[0,0.2,0.3,0.2,0.3],[0.2,0,0.25,0.3,0.25],[0.3,0.25,0,0.25,0.2],[0.2,0.3,0.25,0,0.25],[0.3,0.25,0.2,0.25,0]],14)` の結果は `[100,32.6795,27.1045,32.6074,41.1416]`(図と同じ入力)。

```python
def radiosity(light: list[float], back: list[float], share: list[list[float]], steps: int) -> list[float]:
    n = len(light)
    bright = light[:]
    left = light[:]
    for t in range(steps):
        k = 0
        for i in range(1, n):
            if left[i] > left[k]:
                k = i
        give = left[k]
        left[k] = 0
        for i in range(n):
            add = back[i] * share[i][k] * give
            bright[i] += add
            left[i] += add
    return bright
```

```typescript
function radiosity(light: number[], back: number[], share: number[][], steps: number): number[] {
  const n = light.length;
  const bright = [...light];
  const left = [...light];
  for (let t = 0; t < steps; t++) {
    let k = 0;
    for (let i = 1; i < n; i++) {
      if (left[i] > left[k]) {
        k = i;
      }
    }
    const give = left[k];
    left[k] = 0;
    for (let i = 0; i < n; i++) {
      const add = back[i] * share[i][k] * give;
      bright[i] += add;
      left[i] += add;
    }
  }
  return bright;
}
```

```cpp
#include <vector>

std::vector<double> radiosity(const std::vector<double>& light, const std::vector<double>& back, const std::vector<std::vector<double>>& share, int steps) {
    int n = (int)light.size();
    std::vector<double> bright = light;
    std::vector<double> left = light;
    for (int t = 0; t < steps; t++) {
        int k = 0;
        for (int i = 1; i < n; i++) {
            if (left[i] > left[k]) {
                k = i;
            }
        }
        double give = left[k];
        left[k] = 0.0;
        for (int i = 0; i < n; i++) {
            double add = back[i] * share[i][k] * give;
            bright[i] += add;
            left[i] += add;
        }
    }
    return bright;
}
```

```rust
fn radiosity(light: &[f64], back: &[f64], share: &[Vec<f64>], steps: i32) -> Vec<f64> {
    let n = light.len() as i32;
    let mut bright = light.to_vec();
    let mut left = light.to_vec();
    for t in 0..steps {
        let mut k: i32 = 0;
        for i in 1..n {
            if left[i as usize] > left[k as usize] {
                k = i;
            }
        }
        let give = left[k as usize];
        left[k as usize] = 0.0;
        for i in 0..n {
            let add = back[i as usize] * share[i as usize][k as usize] * give;
            bright[i as usize] += add;
            left[i as usize] += add;
        }
    }
    bright
}
```

```csharp
static List<double> Radiosity(List<double> light, List<double> back, List<List<double>> share, int steps)
{
    int n = light.Count;
    var bright = new List<double>(light);
    var left = new List<double>(light);
    for (int t = 0; t < steps; t++)
    {
        int k = 0;
        for (int i = 1; i < n; i++)
        {
            if (left[i] > left[k])
            {
                k = i;
            }
        }
        double give = left[k];
        left[k] = 0.0;
        for (int i = 0; i < n; i++)
        {
            double add = back[i] * share[i][k] * give;
            bright[i] += add;
            left[i] += add;
        }
    }
    return bright;
}
```
