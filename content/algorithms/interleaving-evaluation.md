---
name: インターリービング
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(k)
summary: "2 つの検索方法の結果を 1 つに混ぜて見せ、どちらが選ばれるかで優劣を決める。"
---

## 概要

利用者を 2 組に分けて比べると、人の違いによるばらつきが大きく、たくさんの人数がいる。同じ人に両方の結果を混ぜて見せれば、その人の中で比べられるので、ずっと少ない回数で差が分かる。2002 年ごろに始まった方法。

## 仕組み

1. くじで先に選ぶ側を決め、交互に自分の 1 番上の結果を出す
2. もう出ている結果は飛ばす
3. クリックされた結果を出した側に 1 点

## 特性・トレードオフ

- **チームドラフト法**: 運動の組み分けのように交互に取る
- **長所**: A/B テストの 10〜100 分の 1 の回数で済む

## 実装例

`interleave(["d1","d2","d3","d4","d5"],["d3","d1","d6","d2","d7"],["d3","d6"],6,5)` の結果は `[0,2]`(図と同じ入力)。

```python
def interleave(a: list[str], b: list[str], clicks: list[str], size: int, seed: int) -> list[int]:
    show: list[str] = []
    who: list[int] = []
    win = [0, 0]
    s = seed
    while len(show) < size:
        s = s * 16807 % 2147483647
        first = s % 2
        for t in range(2):
            side = (first + t) % 2
            list_ = a if side == 0 else b
            i = 0
            while i < len(list_) and list_[i] in show:
                i += 1
            if i == len(list_) or len(show) == size:
                continue
            show.append(list_[i])
            who.append(side)
    for i in range(len(show)):
        if show[i] in clicks:
            win[who[i]] += 1
    return win
```

```typescript
function interleave(a: string[], b: string[], clicks: string[], size: number, seed: number): number[] {
  const show: string[] = [];
  const who: number[] = [];
  const win = [0, 0];
  let s = seed;
  while (show.length < size) {
    s = (s * 16807) % 2147483647;
    const first = s % 2;
    for (let t = 0; t < 2; t++) {
      const side = (first + t) % 2;
      const list = side === 0 ? a : b;
      let i = 0;
      while (i < list.length && show.includes(list[i])) {
        i++;
      }
      if (i === list.length || show.length === size) {
        continue;
      }
      show.push(list[i]);
      who.push(side);
    }
  }
  for (let i = 0; i < show.length; i++) {
    if (clicks.includes(show[i])) {
      win[who[i]]++;
    }
  }
  return win;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<long long> interleave(const std::vector<std::string>& a, const std::vector<std::string>& b, const std::vector<std::string>& clicks, long long size, long long seed) {
    std::vector<std::string> show;
    std::vector<long long> who;
    std::vector<long long> win = {0, 0};
    long long s = seed;
    while ((long long)show.size() < size) {
        s = s * 16807 % 2147483647;
        long long first = s % 2;
        for (long long t = 0; t < 2; t++) {
            long long side = (first + t) % 2;
            std::vector<std::string> list = side == 0 ? a : b;
            long long i = 0;
            while (i < (long long)list.size() && std::find(show.begin(), show.end(), list[i]) != show.end()) {
                i++;
            }
            if (i == (long long)list.size() || (long long)show.size() == size) {
                continue;
            }
            show.push_back(list[i]);
            who.push_back(side);
        }
    }
    for (long long i = 0; i < (long long)show.size(); i++) {
        if (std::find(clicks.begin(), clicks.end(), show[i]) != clicks.end()) {
            win[who[i]]++;
        }
    }
    return win;
}
```

```rust
fn interleave(a: &[String], b: &[String], clicks: &[String], size: i64, seed: i64) -> Vec<i64> {
    let mut show: Vec<String> = vec![];
    let mut who: Vec<i64> = vec![];
    let mut win = vec![0, 0];
    let mut s = seed;
    while (show.len() as i64) < size {
        s = s * 16807 % 2147483647;
        let first = s % 2;
        for t in 0..2 {
            let side = (first + t) % 2;
            let list = if side == 0 { a.to_vec() } else { b.to_vec() };
            let mut i: i64 = 0;
            while i < list.len() as i64 && show.contains(&list[i as usize]) {
                i += 1;
            }
            if i == list.len() as i64 || show.len() as i64 == size {
                continue;
            }
            show.push(list[i as usize].clone());
            who.push(side);
        }
    }
    for i in 0..show.len() as i64 {
        if clicks.contains(&show[i as usize]) {
            win[who[i as usize] as usize] += 1;
        }
    }
    win
}
```

```csharp
static List<long> Interleave(List<string> a, List<string> b, List<string> clicks, long size, long seed)
{
    var show = new List<string>();
    var who = new List<long>();
    var win = new List<long> { 0, 0 };
    long s = seed;
    while (show.Count < size)
    {
        s = s * 16807 % 2147483647;
        long first = s % 2;
        for (long t = 0; t < 2; t++)
        {
            long side = (first + t) % 2;
            List<string> list = side == 0 ? a : b;
            long i = 0;
            while (i < list.Count && show.Contains(list[(int)i]))
            {
                i++;
            }
            if (i == list.Count || show.Count == size)
            {
                continue;
            }
            show.Add(list[(int)i]);
            who.Add(side);
        }
    }
    for (long i = 0; i < show.Count; i++)
    {
        if (clicks.Contains(show[(int)i]))
        {
            win[(int)who[(int)i]]++;
        }
    }
    return win;
}
```
