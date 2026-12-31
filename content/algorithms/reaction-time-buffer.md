---
name: 反応の遅れ(人らしい敵)
category: キャラクターAI・空間AI
subcategory: ビヘイビア制御
complexity: "1 回が O(1)"
summary: 見えたことをすぐに使わず、何コマか前の情報をもとに動かして、人のような反応の遅れを作る。
---

## 概要

計算機の敵は、こちらが動いた瞬間に反応できてしまう。それでは避けようがなく、ずるいと感じる。人の反応には 0.2 秒ほどかかるので、その分だけ古い情報を渡せばよい。輪の形の入れ物に最近の情報をためるだけで、急な切り返しに引っかかる敵になる。

## 仕組み

1. いまの相手の位置を、輪の形の入れ物に書く
2. 「遅れ」の分だけ前の位置を読み出す
3. その位置へ向かって動く

## 特性・トレードオフ

- **計算量**: 書いて読むだけ
- **調整**: 難しいほど遅れを短くする。0 にはしない

## 実装例

`reaction([0,0,1,2,3,4,5,6,5,4,3,2,1,0,0,0,0,0],3)` の結果は `[0,0,0,0,0,1,2,3,4,5,6,5,4,3,2,1,0,0]`(図と同じ入力)。

```python
def reaction(player: list[int], delay: int) -> list[float]:
    ring = [player[0]] * (delay + 1)
    out: list[float] = []
    x = 0.0
    for t in range(len(player)):
        ring[t % (delay + 1)] = player[t]
        seen = ring[(t + 1) % (delay + 1)]
        x += max(-1.2, min(1.2, seen - x))
        out.append(x)
    return out
```

```typescript
function reaction(player: number[], delay: number): number[] {
  const ring = Array<number>(delay + 1).fill(player[0]);
  const out: number[] = [];
  let x = 0.0;
  for (let t = 0; t < player.length; t++) {
    ring[t % (delay + 1)] = player[t];
    const seen = ring[(t + 1) % (delay + 1)];
    x += Math.max(-1.2, Math.min(1.2, seen - x));
    out.push(x);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> reaction(const std::vector<int>& player, int delay) {
    std::vector<int> ring(delay + 1, player[0]);
    std::vector<double> out;
    double x = 0.0;
    for (int t = 0; t < (int)player.size(); t++) {
        ring[t % (delay + 1)] = player[t];
        int seen = ring[(t + 1) % (delay + 1)];
        x += std::max(-1.2, std::min(1.2, seen - x));
        out.push_back(x);
    }
    return out;
}
```

```rust
fn reaction(player: &[i32], delay: i32) -> Vec<f64> {
    let mut ring = vec![player[0]; (delay + 1) as usize];
    let mut out: Vec<f64> = vec![];
    let mut x: f64 = 0.0;
    for t in 0..player.len() as i32 {
        ring[(t % (delay + 1)) as usize] = player[t as usize];
        let seen = ring[((t + 1) % (delay + 1)) as usize];
        x += (-1.2_f64).max(1.2_f64.min(seen as f64 - x));
        out.push(x);
    }
    out
}
```

```csharp
static List<double> Reaction(List<int> player, int delay)
{
    List<int> ring = Enumerable.Repeat(player[0], delay + 1).ToList();
    var @out = new List<double>();
    double x = 0.0;
    for (int t = 0; t < player.Count; t++)
    {
        ring[t % (delay + 1)] = player[t];
        int seen = ring[(t + 1) % (delay + 1)];
        x += Math.Max(-1.2, Math.Min(1.2, seen - x));
        @out.Add(x);
    }
    return @out;
}
```
