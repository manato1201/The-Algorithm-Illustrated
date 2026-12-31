---
name: 早期終了
category: 機械学習
subcategory: 最適化基礎
complexity: "1 回が検証 1 回分"
summary: 取っておいたデータの成績が上がらなくなったら、学習をやめる。
---

## 概要

学習を続ければ、手元のデータへの成績はいつまでも上がるが、ある所から先は覚えすぎになる。取っておいたデータで毎回確かめ、しばらくよくならなければやめる。計算の節約にもなる、いちばん手軽な過学習の対策。

## 仕組み

1. 毎回の学習の後に、取っておいたデータで測る
2. いちばんよいときの重みを覚えておく
3. p 回続けてよくならなければやめ、覚えた重みに戻す

## 特性・トレードオフ

- **がまんの回数 p**: 小さいと早くやめすぎ、大きいと無駄が増える
- **注意**: 確かめ用のデータは、学習に使わない

## 実装例

`stopEarly([90,70,55,46,40,37,38,35,34,36,35,37,39,41],3)` の結果は `8`(図と同じ入力)。

```python
def stop_early(loss: list[int], patience: int) -> int:
    best = 0
    wait = 0
    for t in range(1, len(loss)):
        if loss[t] < loss[best]:
            best = t
            wait = 0
        else:
            wait += 1
        if wait == patience:
            break
    return best
```

```typescript
function stopEarly(loss: number[], patience: number): number {
  let best = 0;
  let wait = 0;
  for (let t = 1; t < loss.length; t++) {
    if (loss[t] < loss[best]) {
      best = t;
      wait = 0;
    } else {
      wait++;
    }
    if (wait === patience) {
      break;
    }
  }
  return best;
}
```

```cpp
#include <vector>

int stopEarly(const std::vector<int>& loss, int patience) {
    int best = 0;
    int wait = 0;
    for (int t = 1; t < (int)loss.size(); t++) {
        if (loss[t] < loss[best]) {
            best = t;
            wait = 0;
        } else {
            wait++;
        }
        if (wait == patience) {
            break;
        }
    }
    return best;
}
```

```rust
fn stop_early(loss: &[i32], patience: i32) -> i32 {
    let mut best: i32 = 0;
    let mut wait: i32 = 0;
    for t in 1..loss.len() as i32 {
        if loss[t as usize] < loss[best as usize] {
            best = t;
            wait = 0;
        } else {
            wait += 1;
        }
        if wait == patience {
            break;
        }
    }
    best
}
```

```csharp
static int StopEarly(List<int> loss, int patience)
{
    int best = 0;
    int wait = 0;
    for (int t = 1; t < loss.Count; t++)
    {
        if (loss[t] < loss[best])
        {
            best = t;
            wait = 0;
        }
        else
        {
            wait++;
        }
        if (wait == patience)
        {
            break;
        }
    }
    return best;
}
```
