---
name: ルートモーションの取り出し
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: O(コマ数)
summary: 歩く動きのデータから、体全体の進みだけを取り出し、キャラクターの位置に渡して、足がすべるのを防ぐ。
---

## 概要

キャラクターを一定の速さで動かしながら歩く動きを再生すると、足が地面をすべって見える。人の体は、1 歩の中でも速くなったり遅くなったりするからだ。動きのデータの方に入っている進み方をそのまま使えば、足が地面に付いて見える。

## 仕組み

1. 腰の位置の、コマごとの差を取る
2. その差を、キャラクターの位置に足す
3. 動きの方からは、進みを引いて、その場の動きにする
4. くり返しの継ぎ目では、位置を戻さず差だけを足す

## 特性・トレードオフ

- **選び方**: 操作の軽さが大事なら一定の速さ、重みが大事ならこの方法

## 実装例

`rootMotion([0,0.1,0.35,0.75,1.05,1.2,1.3],13)` の結果は `[0,0.1,0.35,0.75,1.05,1.2,1.3,1.4,1.65,2.05,2.35,2.5,2.6]`(図と同じ入力)。

```python
def root_motion(hip: list[float], frames: int) -> list[float]:
    out = [0.0]
    n = len(hip) - 1
    for k in range(1, frames):
        i = (k - 1) % n
        step = hip[i + 1] - hip[i]
        out.append(out[k - 1] + step)
    return out
```

```typescript
function rootMotion(hip: number[], frames: number): number[] {
  const out = [0.0];
  const n = hip.length - 1;
  for (let k = 1; k < frames; k++) {
    const i = (k - 1) % n;
    const step = hip[i + 1] - hip[i];
    out.push(out[k - 1] + step);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> rootMotion(const std::vector<double>& hip, int frames) {
    std::vector<double> out = {0.0};
    int n = (int)hip.size() - 1;
    for (int k = 1; k < frames; k++) {
        int i = (k - 1) % n;
        double step = hip[i + 1] - hip[i];
        out.push_back(out[k - 1] + step);
    }
    return out;
}
```

```rust
fn root_motion(hip: &[f64], frames: i32) -> Vec<f64> {
    let mut out = vec![0.0];
    let n = hip.len() as i32 - 1;
    for k in 1..frames {
        let i = (k - 1) % n;
        let step = hip[(i + 1) as usize] - hip[i as usize];
        out.push(out[(k - 1) as usize] + step);
    }
    out
}
```

```csharp
static List<double> RootMotion(List<double> hip, int frames)
{
    var @out = new List<double> { 0.0 };
    int n = hip.Count - 1;
    for (int k = 1; k < frames; k++)
    {
        int i = (k - 1) % n;
        double step = hip[i + 1] - hip[i];
        @out.Add(@out[k - 1] + step);
    }
    return @out;
}
```
