---
name: 予算で決める敵の編成
category: キャラクターAI・空間AI
subcategory: メタAI・ペーシング制御
complexity: O(波の数 × 敵の数)
summary: 波ごとに「予算」を決め、敵の値段の合計がちょうど収まるようにくじで買って、毎回違う編成を作る。
---

## 概要

敵の並びを全部手で作ると、2 回目には覚えられてしまう。くじだけで決めると、強すぎたり弱すぎたりする。敵に強さの値段を付け、予算の中で買わせれば、毎回違うのに難しさはそろう。波が進むほど予算を増やすだけで、長く遊べる仕組みになる。

## 仕組み

1. 波の番号から予算を決める
2. 買える敵の中からくじで選び、値段を引く
3. いちばん安い敵も買えなくなったら終わり

## 特性・トレードオフ

- **調整**: 強い敵は、後の波でだけ買えるようにする
- **検査**: 編成を何千回も作り、極端なものがないか確かめる

## 実装例

`encounters([2,3,5,9],[6,10,15,22],8)` の結果は `[[0,0,0],[0,2,1],[3,0,0,0],[3,2,1,0,0]]`(図と同じ入力)。

```python
def encounters(cost: list[int], budget: list[int], seed: int) -> list[list[int]]:
    out: list[list[int]] = []
    s = seed
    for w in range(len(budget)):
        money = budget[w]
        team: list[int] = []
        while money >= cost[0]:
            kinds = 0
            while kinds < len(cost) and cost[kinds] <= money and kinds <= w + 1:
                kinds += 1
            s = s * 16807 % 2147483647
            k = s // 64 % kinds
            money -= cost[k]
            team.append(k)
        out.append(team)
    return out
```

```typescript
function encounters(cost: number[], budget: number[], seed: number): number[][] {
  const out: number[][] = [];
  let s = seed;
  for (let w = 0; w < budget.length; w++) {
    let money = budget[w];
    const team: number[] = [];
    while (money >= cost[0]) {
      let kinds = 0;
      while (kinds < cost.length && cost[kinds] <= money && kinds <= w + 1) {
        kinds++;
      }
      s = (s * 16807) % 2147483647;
      const k = Math.floor(s / 64) % kinds;
      money -= cost[k];
      team.push(k);
    }
    out.push(team);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<long long>> encounters(const std::vector<long long>& cost, const std::vector<long long>& budget, long long seed) {
    std::vector<std::vector<long long>> out;
    long long s = seed;
    for (long long w = 0; w < (long long)budget.size(); w++) {
        long long money = budget[w];
        std::vector<long long> team;
        while (money >= cost[0]) {
            long long kinds = 0;
            while (kinds < (long long)cost.size() && cost[kinds] <= money && kinds <= w + 1) {
                kinds++;
            }
            s = s * 16807 % 2147483647;
            long long k = s / 64 % kinds;
            money -= cost[k];
            team.push_back(k);
        }
        out.push_back(team);
    }
    return out;
}
```

```rust
fn encounters(cost: &[i64], budget: &[i64], seed: i64) -> Vec<Vec<i64>> {
    let mut out: Vec<Vec<i64>> = vec![];
    let mut s = seed;
    for w in 0..budget.len() as i64 {
        let mut money = budget[w as usize];
        let mut team: Vec<i64> = vec![];
        while money >= cost[0] {
            let mut kinds: i64 = 0;
            while kinds < cost.len() as i64 && cost[kinds as usize] <= money && kinds <= w + 1 {
                kinds += 1;
            }
            s = s * 16807 % 2147483647;
            let k = s / 64 % kinds;
            money -= cost[k as usize];
            team.push(k);
        }
        out.push(team.clone());
    }
    out
}
```

```csharp
static List<List<long>> Encounters(List<long> cost, List<long> budget, long seed)
{
    var @out = new List<List<long>>();
    long s = seed;
    for (long w = 0; w < budget.Count; w++)
    {
        long money = budget[(int)w];
        var team = new List<long>();
        while (money >= cost[0])
        {
            long kinds = 0;
            while (kinds < cost.Count && cost[(int)kinds] <= money && kinds <= w + 1)
            {
                kinds++;
            }
            s = s * 16807 % 2147483647;
            long k = s / 64 % kinds;
            money -= cost[(int)k];
            team.Add(k);
        }
        @out.Add(team);
    }
    return @out;
}
```
