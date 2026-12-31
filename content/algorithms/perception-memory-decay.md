---
name: 見失った相手の記憶
category: キャラクターAI・空間AI
subcategory: 空間認識・知覚
complexity: "1 回が O(1)"
summary: 相手が見えている間は確かさを上げ、見えなくなったら少しずつ下げて、「気づく・探す・あきらめる」を自然につなぐ。
---

## 概要

見えた瞬間に追いかけ、隠れた瞬間に忘れる敵は、機械のように見える。確かさを 0〜100 の数で持てば、ちらっと見えただけなら「気のせいか」と首をかしげ、長く見えたら追いかけ、見失ったら最後に見た場所を探す。隠れる遊びのゲームの多くが、この考えを使っている。

## 仕組み

1. 見えていれば確かさを上げ、最後に見た場所を覚える
2. 見えなければ、確かさを少しずつ下げる
3. 確かさの大きさで、行動を「見回り・疑う・追う」に分ける

## 特性・トレードオフ

- **調整**: 近いほど早く、暗いほど遅く上がるようにする
- **大切な点**: 上がる線と下がる線を別にすると、行動がちらつかない

## 実装例

`memory([0,1,0,0,1,1,1,1,0,0,0,1,0,0,0,0,0,0,0,0],25,15)` の結果は `[0,1,1,0,1,1,2,2,2,2,2,2,2,2,1,1,1,0,0,0]`(図と同じ入力)。

```python
def memory(seen: list[int], up: int, down: int) -> list[int]:
    sure = 0
    state = 0
    out: list[int] = []
    for s in seen:
        if s == 1:
            sure = min(100, sure + up)
        else:
            sure = max(0, sure - down)
        if sure >= 70:
            state = 2
        elif sure == 0:
            state = 0
        elif state == 0 or sure < 40:
            state = 1
        out.append(state)
    return out
```

```typescript
function memory(seen: number[], up: number, down: number): number[] {
  let sure = 0;
  let state = 0;
  const out: number[] = [];
  for (const s of seen) {
    if (s === 1) {
      sure = Math.min(100, sure + up);
    } else {
      sure = Math.max(0, sure - down);
    }
    if (sure >= 70) {
      state = 2;
    } else if (sure === 0) {
      state = 0;
    } else if (state === 0 || sure < 40) {
      state = 1;
    }
    out.push(state);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> memory(const std::vector<int>& seen, int up, int down) {
    int sure = 0;
    int state = 0;
    std::vector<int> out;
    for (int s : seen) {
        if (s == 1) {
            sure = std::min(100, sure + up);
        } else {
            sure = std::max(0, sure - down);
        }
        if (sure >= 70) {
            state = 2;
        } else if (sure == 0) {
            state = 0;
        } else if (state == 0 || sure < 40) {
            state = 1;
        }
        out.push_back(state);
    }
    return out;
}
```

```rust
fn memory(seen: &[i32], up: i32, down: i32) -> Vec<i32> {
    let mut sure: i32 = 0;
    let mut state: i32 = 0;
    let mut out: Vec<i32> = vec![];
    for &s in seen {
        if s == 1 {
            sure = 100_i32.min(sure + up);
        } else {
            sure = 0_i32.max(sure - down);
        }
        if sure >= 70 {
            state = 2;
        } else if sure == 0 {
            state = 0;
        } else if state == 0 || sure < 40 {
            state = 1;
        }
        out.push(state);
    }
    out
}
```

```csharp
static List<int> Memory(List<int> seen, int up, int down)
{
    int sure = 0;
    int state = 0;
    var @out = new List<int>();
    foreach (int s in seen)
    {
        if (s == 1)
        {
            sure = Math.Min(100, sure + up);
        }
        else
        {
            sure = Math.Max(0, sure - down);
        }
        if (sure >= 70)
        {
            state = 2;
        }
        else if (sure == 0)
        {
            state = 0;
        }
        else if (state == 0 || sure < 40)
        {
            state = 1;
        }
        @out.Add(state);
    }
    return @out;
}
```
