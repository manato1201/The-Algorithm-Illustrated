---
name: ヘイト表(敵視の管理)
category: キャラクターAI・空間AI
subcategory: ビヘイビア制御
complexity: "1 回が O(人数)"
summary: 受けた攻撃や回復を人ごとの点にして足し、いまの相手より 1 割以上高い人が出たときだけ狙いを変える。
---

## 概要

たくさんの仲間で 1 体の敵と戦うゲームでは、敵がいちばん近い人を狙うだけだと、守り役の意味がなくなる。だれがどれだけ目立ったかを点にすれば、守り役がわざと点をかせいで仲間を守れる。すぐに狙いを変えないための「1 割の差」が、敵の首振りを防ぐ。

## 仕組み

1. 攻撃や回復のたびに、その人の点を増やす
2. いまの相手の点 × 1.1 を超えた人がいるか調べる
3. いれば狙いを変え、いなければそのまま

## 特性・トレードオフ

- **大切な点**: 差をつけて変えると、細かく行き来しない
- **調整**: 守り役の技には大きな倍率を付ける

## 実装例

`aggro(3,[[0,50],[1,40],[2,30],[1,14],[1,8],[0,20],[2,45],[0,40],[2,50]],110)` の結果は `[0,0,0,0,1,0,0,0,2]`(図と同じ入力)。

```python
def aggro(n: int, acts: list[list[int]], rate: int) -> list[int]:
    score = [0] * n
    out: list[int] = []
    target = 0
    for who, v in acts:
        score[who] += v
        for i in range(n):
            if score[i] * 100 > score[target] * rate:
                target = i
        out.append(target)
    return out
```

```typescript
function aggro(n: number, acts: number[][], rate: number): number[] {
  const score = Array<number>(n).fill(0);
  const out: number[] = [];
  let target = 0;
  for (const [who, v] of acts) {
    score[who] += v;
    for (let i = 0; i < n; i++) {
      if (score[i] * 100 > score[target] * rate) {
        target = i;
      }
    }
    out.push(target);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> aggro(int n, const std::vector<std::vector<int>>& acts, int rate) {
    std::vector<int> score(n, 0);
    std::vector<int> out;
    int target = 0;
    for (const auto& item : acts) {
        int who = item[0], v = item[1];
        score[who] += v;
        for (int i = 0; i < n; i++) {
            if (score[i] * 100 > score[target] * rate) {
                target = i;
            }
        }
        out.push_back(target);
    }
    return out;
}
```

```rust
fn aggro(n: i32, acts: &[Vec<i32>], rate: i32) -> Vec<i32> {
    let mut score = vec![0; n as usize];
    let mut out: Vec<i32> = vec![];
    let mut target: i32 = 0;
    for item in acts {
        let (who, v) = (item[0], item[1]);
        score[who as usize] += v;
        for i in 0..n {
            if score[i as usize] * 100 > score[target as usize] * rate {
                target = i;
            }
        }
        out.push(target);
    }
    out
}
```

```csharp
static List<int> Aggro(int n, List<List<int>> acts, int rate)
{
    List<int> score = Enumerable.Repeat(0, n).ToList();
    var @out = new List<int>();
    int target = 0;
    foreach (var item in acts)
    {
        int who = item[0], v = item[1];
        score[who] += v;
        for (int i = 0; i < n; i++)
        {
            if (score[i] * 100 > score[target] * rate)
            {
                target = i;
            }
        }
        @out.Add(target);
    }
    return @out;
}
```
