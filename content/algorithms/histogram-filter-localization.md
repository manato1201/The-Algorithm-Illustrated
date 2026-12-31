---
name: ヒストグラムフィルタによる自己位置推定
category: 制御・ロボティクス
subcategory: 状態推定
complexity: "1 回が O(マスの数)"
summary: 「どこにいそうか」をマスごとの確率で持ち、見る・動くたびに書きかえて、居場所をしぼる。
---

## 概要

ロボットは、測った値も動いた距離も少しずつ間違える。1 か所に決めつけず、全部のマスに「いそうな度合い」を持たせれば、間違いを受け止められる。1990 年代の博物館の案内ロボットで使われ、パーティクルフィルタへと発展した。

## 仕組み

1. 初めは、どのマスも同じ確率にする
2. 見えたものと合うマスの確率を上げ、合計を 1 に直す(見る)
3. 動いた分だけ全体をずらし、ずれの分だけぼかす(動く)

## 特性・トレードオフ

- **長所**: いくつかの候補を同時に持てる
- **弱点**: マスの数が多いと重い

## 実装例

`localize([1,0,0,1,0,1,0,0,0,1],[1,0,0,1])` の結果は `[0.0302,0.0021,0.0203,0.5314,0.0104,0.0899,0.0085,0.0214,0.0554,0.2304]`(図と同じ入力)。

```python
def localize(map: list[int], see: list[int]) -> list[float]:
    n = len(map)
    p = [1.0 / n] * n
    for t in range(len(see)):
        if t > 0:
            q = [0.0] * n
            for i in range(n):
                # 1 マス進むつもりでも、1 割は動けず、1 割は 2 マス進む
                q[(i + 1) % n] += p[i] * 0.8
                q[i] += p[i] * 0.1
                q[(i + 2) % n] += p[i] * 0.1
            p = q
        total = 0.0
        for i in range(n):
            p[i] *= 0.9 if map[i] == see[t] else 0.1
            total += p[i]
        for i in range(n):
            p[i] /= total
    return p
```

```typescript
function localize(map: number[], see: number[]): number[] {
  const n = map.length;
  let p = Array<number>(n).fill(1.0 / n);
  for (let t = 0; t < see.length; t++) {
    if (t > 0) {
      const q = Array<number>(n).fill(0.0);
      for (let i = 0; i < n; i++) {
        // 1 マス進むつもりでも、1 割は動けず、1 割は 2 マス進む
        q[(i + 1) % n] += p[i] * 0.8;
        q[i] += p[i] * 0.1;
        q[(i + 2) % n] += p[i] * 0.1;
      }
      p = q;
    }
    let total = 0.0;
    for (let i = 0; i < n; i++) {
      p[i] *= map[i] === see[t] ? 0.9 : 0.1;
      total += p[i];
    }
    for (let i = 0; i < n; i++) {
      p[i] /= total;
    }
  }
  return p;
}
```

```cpp
#include <vector>

std::vector<double> localize(const std::vector<int>& map, const std::vector<int>& see) {
    int n = (int)map.size();
    std::vector<double> p(n, 1.0 / n);
    for (int t = 0; t < (int)see.size(); t++) {
        if (t > 0) {
            std::vector<double> q(n, 0.0);
            for (int i = 0; i < n; i++) {
                // 1 マス進むつもりでも、1 割は動けず、1 割は 2 マス進む
                q[(i + 1) % n] += p[i] * 0.8;
                q[i] += p[i] * 0.1;
                q[(i + 2) % n] += p[i] * 0.1;
            }
            p = q;
        }
        double total = 0.0;
        for (int i = 0; i < n; i++) {
            p[i] *= map[i] == see[t] ? 0.9 : 0.1;
            total += p[i];
        }
        for (int i = 0; i < n; i++) {
            p[i] /= total;
        }
    }
    return p;
}
```

```rust
fn localize(map: &[i32], see: &[i32]) -> Vec<f64> {
    let n = map.len() as i32;
    let mut p = vec![1.0 / n as f64; n as usize];
    for t in 0..see.len() as i32 {
        if t > 0 {
            let mut q = vec![0.0_f64; n as usize];
            for i in 0..n {
                // 1 マス進むつもりでも、1 割は動けず、1 割は 2 マス進む
                q[((i + 1) % n) as usize] += p[i as usize] * 0.8;
                q[i as usize] += p[i as usize] * 0.1;
                q[((i + 2) % n) as usize] += p[i as usize] * 0.1;
            }
            p = q.clone();
        }
        let mut total: f64 = 0.0;
        for i in 0..n {
            p[i as usize] *= if map[i as usize] == see[t as usize] { 0.9 } else { 0.1 };
            total += p[i as usize];
        }
        for i in 0..n {
            p[i as usize] /= total;
        }
    }
    p
}
```

```csharp
static List<double> Localize(List<int> map, List<int> see)
{
    int n = map.Count;
    List<double> p = Enumerable.Repeat(1.0 / n, n).ToList();
    for (int t = 0; t < see.Count; t++)
    {
        if (t > 0)
        {
            List<double> q = Enumerable.Repeat(0.0, n).ToList();
            for (int i = 0; i < n; i++)
            {
                // 1 マス進むつもりでも、1 割は動けず、1 割は 2 マス進む
                q[(i + 1) % n] += p[i] * 0.8;
                q[i] += p[i] * 0.1;
                q[(i + 2) % n] += p[i] * 0.1;
            }
            p = q;
        }
        double total = 0.0;
        for (int i = 0; i < n; i++)
        {
            p[i] *= map[i] == see[t] ? 0.9 : 0.1;
            total += p[i];
        }
        for (int i = 0; i < n; i++)
        {
            p[i] /= total;
        }
    }
    return p;
}
```
