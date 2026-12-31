---
name: 冪等キーによる重複よけ
category: 分散システム
subcategory: データ分散・整合性
complexity: "1 件が O(1)"
summary: やり直しの知らせに同じ番号を付け、受け取る側が番号を覚えておくことで、2 度届いても 1 度だけ行う。
---

## 概要

「お金を送って」の返事が来ないとき、届かなかったのか、返事だけが消えたのかは、送った側には分からない。やり直すと 2 度送るかもしれず、やめると送られていないかもしれない。番号を付けて「もう済んだか」を受け取る側に見分けてもらえば、安心して何度でもやり直せる。

## 仕組み

1. 送る側は、仕事ごとに 1 つの番号を付ける
2. 返事がなければ、同じ番号のまま送り直す
3. 受け取る側は、覚えている番号なら、前の答えだけを返す

## 特性・トレードオフ

- **考え方**: 「必ず 1 度だけ届く」は作れないが、「何度でも届く + 重複よけ」で同じ結果になる
- **注意**: 番号の記録と仕事は、まとめて 1 度に書きこむ

## 実装例

`pay([[101,30],[102,50],[103,20],[104,40]],[1,0,2,1,1,2,0,1],200)` の結果は `[60,8]`(図と同じ入力)。

```python
def pay(jobs: list[list[int]], luck: list[int], start: int) -> list[int]:
    # luck: 0 = 知らせが消える、1 = 無事、2 = 返事だけが消える
    money = start
    tries = 0
    seen: list[int] = []
    reply: list[int] = []
    for key, cost in jobs:
        ok = False
        while not ok:
            l = luck[tries] if tries < len(luck) else 1
            tries += 1
            if l == 0:
                continue
            if not key in seen:
                money -= cost
                seen.append(key)
                reply.append(money)
            answer = reply[seen.index(key)]
            if l == 2:
                continue
            ok = True
    return [money, tries]
```

```typescript
function pay(jobs: number[][], luck: number[], start: number): number[] {
  // luck: 0 = 知らせが消える、1 = 無事、2 = 返事だけが消える
  let money = start;
  let tries = 0;
  const seen: number[] = [];
  const reply: number[] = [];
  for (const [key, cost] of jobs) {
    let ok = false;
    while (!ok) {
      const l = tries < luck.length ? luck[tries] : 1;
      tries++;
      if (l === 0) {
        continue;
      }
      if (!seen.includes(key)) {
        money -= cost;
        seen.push(key);
        reply.push(money);
      }
      const answer = reply[seen.indexOf(key)];
      if (l === 2) {
        continue;
      }
      ok = true;
    }
  }
  return [money, tries];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> pay(const std::vector<std::vector<int>>& jobs, const std::vector<int>& luck, int start) {
    // luck: 0 = 知らせが消える、1 = 無事、2 = 返事だけが消える
    int money = start;
    int tries = 0;
    std::vector<int> seen;
    std::vector<int> reply;
    for (const auto& item : jobs) {
        int key = item[0], cost = item[1];
        bool ok = false;
        while (!ok) {
            int l = tries < (int)luck.size() ? luck[tries] : 1;
            tries++;
            if (l == 0) {
                continue;
            }
            if (!(std::find(seen.begin(), seen.end(), key) != seen.end())) {
                money -= cost;
                seen.push_back(key);
                reply.push_back(money);
            }
            int answer = reply[(int)(std::find(seen.begin(), seen.end(), key) - seen.begin())];
            if (l == 2) {
                continue;
            }
            ok = true;
        }
    }
    return std::vector<int>{money, tries};
}
```

```rust
fn pay(jobs: &[Vec<i32>], luck: &[i32], start: i32) -> Vec<i32> {
    // luck: 0 = 知らせが消える、1 = 無事、2 = 返事だけが消える
    let mut money = start;
    let mut tries: i32 = 0;
    let mut seen: Vec<i32> = vec![];
    let mut reply: Vec<i32> = vec![];
    for item in jobs {
        let (key, cost) = (item[0], item[1]);
        let mut ok = false;
        while !ok {
            let l = if tries < luck.len() as i32 { luck[tries as usize] } else { 1 };
            tries += 1;
            if l == 0 {
                continue;
            }
            if !seen.contains(&key) {
                money -= cost;
                seen.push(key);
                reply.push(money);
            }
            let answer = reply[(seen.iter().position(|v| *v == key).unwrap() as i32) as usize];
            if l == 2 {
                continue;
            }
            ok = true;
        }
    }
    vec![money, tries]
}
```

```csharp
static List<int> Pay(List<List<int>> jobs, List<int> luck, int start)
{
    // luck: 0 = 知らせが消える、1 = 無事、2 = 返事だけが消える
    int money = start;
    int tries = 0;
    var seen = new List<int>();
    var reply = new List<int>();
    foreach (var item in jobs)
    {
        int key = item[0], cost = item[1];
        bool ok = false;
        while (!ok)
        {
            int l = tries < luck.Count ? luck[tries] : 1;
            tries++;
            if (l == 0)
            {
                continue;
            }
            if (!seen.Contains(key))
            {
                money -= cost;
                seen.Add(key);
                reply.Add(money);
            }
            int answer = reply[seen.IndexOf(key)];
            if (l == 2)
            {
                continue;
            }
            ok = true;
        }
    }
    return new List<int> { money, tries };
}
```
