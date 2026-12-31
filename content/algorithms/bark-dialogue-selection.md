---
name: 条件の多いものを選ぶ会話の選択
category: キャラクターAI・空間AI
subcategory: メタAI・ペーシング制御
complexity: O(台詞の数 × 条件の数)
summary: いまの状況に合う台詞のうち、条件がいちばん多く書かれたものを選び、場面にぴったりの一言を言わせる。
---

## 概要

「敵だ」としか言わない仲間は、すぐに飽きられる。2012 年、ある開発会社が、台詞に条件を好きなだけ書き、当てはまる中で最も条件の多いものを選ぶ仕組みを発表した。台詞を足すほど自然に細かくなり、順番や優先度を手で書く必要がない。

## 仕組み

1. いまの状況を、印の集まりとして持つ
2. 条件が全部当てはまる台詞だけを残す
3. 条件の数が最も多いものを選び、しばらく使わない

## 特性・トレードオフ

- **計算量**: 前もって条件の数の多い順に並べると、最初の当たりで止められる
- **長所**: 台詞を書く人が、仕組みを知らなくても足せる

## 実装例

`pickBark([1,3,5,9,17,20],[7,21,7,25],5)` の結果は `[2,5,1,4]`(図と同じ入力)。

```python
def pick_bark(need: list[int], scene: list[int], bits: int) -> list[int]:
    last = [-9] * len(need)
    out: list[int] = []
    for t in range(len(scene)):
        best = -1
        for i in range(len(need)):
            if need[i] & scene[t] != need[i] or t - last[i] < 3:
                continue
            if best < 0 or bin(need[i]).count("1") >= bin(need[best]).count("1"):
                best = i
        last[best] = t
        out.append(best)
    return out
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function pickBark(need: number[], scene: number[], bits: number): number[] {
  const last = Array<number>(need.length).fill(-9);
  const out: number[] = [];
  for (let t = 0; t < scene.length; t++) {
    let best = -1;
    for (let i = 0; i < need.length; i++) {
      if ((need[i] & scene[t]) !== need[i] || t - last[i] < 3) {
        continue;
      }
      if (best < 0 || popcount(need[i]) >= popcount(need[best])) {
        best = i;
      }
    }
    last[best] = t;
    out.push(best);
  }
  return out;
}
```

```cpp
#include <bit>
#include <vector>

std::vector<int> pickBark(const std::vector<int>& need, const std::vector<int>& scene, int bits) {
    std::vector<int> last((int)need.size(), -9);
    std::vector<int> out;
    for (int t = 0; t < (int)scene.size(); t++) {
        int best = -1;
        for (int i = 0; i < (int)need.size(); i++) {
            if ((need[i] & scene[t]) != need[i] || t - last[i] < 3) {
                continue;
            }
            if (best < 0 || std::popcount((unsigned long long)need[i]) >= std::popcount((unsigned long long)need[best])) {
                best = i;
            }
        }
        last[best] = t;
        out.push_back(best);
    }
    return out;
}
```

```rust
fn pick_bark(need: &[i32], scene: &[i32], bits: i32) -> Vec<i32> {
    let mut last = vec![-9; (need.len() as i32) as usize];
    let mut out: Vec<i32> = vec![];
    for t in 0..scene.len() as i32 {
        let mut best: i32 = -1;
        for i in 0..need.len() as i32 {
            if need[i as usize] & scene[t as usize] != need[i as usize] || t - last[i as usize] < 3 {
                continue;
            }
            if best < 0 || (need[i as usize] as u32).count_ones() as i32 >= (need[best as usize] as u32).count_ones() as i32 {
                best = i;
            }
        }
        last[best as usize] = t;
        out.push(best);
    }
    out
}
```

```csharp
static List<int> PickBark(List<int> need, List<int> scene, int bits)
{
    List<int> last = Enumerable.Repeat(-9, need.Count).ToList();
    var @out = new List<int>();
    for (int t = 0; t < scene.Count; t++)
    {
        int best = -1;
        for (int i = 0; i < need.Count; i++)
        {
            if ((need[i] & scene[t]) != need[i] || t - last[i] < 3)
            {
                continue;
            }
            if (best < 0 || System.Numerics.BitOperations.PopCount((ulong)need[i]) >= System.Numerics.BitOperations.PopCount((ulong)need[best]))
            {
                best = i;
            }
        }
        last[best] = t;
        @out.Add(best);
    }
    return @out;
}
```
