---
name: ルーンの自動要約
category: 自然言語処理
subcategory: 要約・訂正
complexity: O(単語の数)
summary: 大事な言葉が固まっている文ほど点を高くし、上位の文を抜き出して要約にする。
---

## 概要

1950 年代、論文が増えすぎて、読むべきかを決めるだけで時間がかかった。ルーンは「大事な言葉どうしが近くに集まっている文」が内容をよく表すと考えた。集まりの長さで割ることで、長いだけの文が選ばれるのを防いでいる。

## 仕組み

1. 大事な言葉を決める
2. 文の中で、大事な言葉が離れすぎずに並ぶ範囲を見つける
3. (その中の大事な言葉の数)² ÷ 範囲の長さ を点数にし、高い文を選ぶ

## 特性・トレードオフ

- **計算量**: 単語の数に比例
- **弱点**: 言いかえを、別の言葉として扱ってしまう

## 実装例

`luhn([["cats","sleep","a","lot"],["wild","cats","hunt","fish","at","night"],["people","like","the","sea","and","fish"],["cats","hunt","and","eat","fish"]]…)` の結果は `1`(図と同じ入力)。

```python
def luhn(sentence: list[list[str]], key: list[str], gap: int) -> int:
    set_: set[str] = set()
    score: list[float] = []
    for k in key:
        set_.add(k)
    best = 0
    for i in range(len(sentence)):
        top = 0.0
        start = -1
        last = -1
        count = 0
        for j in range(len(sentence[i])):
            if not sentence[i][j] in set_:
                continue
            if start < 0 or j - last > gap:
                start = j
                count = 0
            count += 1
            last = j
            v = count * count / (j - start + 1)
            if v > top:
                top = v
        score.append(top)
        if top > score[best]:
            best = i
    return best
```

```typescript
function luhn(sentence: string[][], key: string[], gap: number): number {
  const set = new Set<string>();
  const score: number[] = [];
  for (const k of key) {
    set.add(k);
  }
  let best = 0;
  for (let i = 0; i < sentence.length; i++) {
    let top = 0.0;
    let start = -1;
    let last = -1;
    let count = 0;
    for (let j = 0; j < sentence[i].length; j++) {
      if (!set.has(sentence[i][j])) {
        continue;
      }
      if (start < 0 || j - last > gap) {
        start = j;
        count = 0;
      }
      count++;
      last = j;
      const v = count * count / (j - start + 1);
      if (v > top) {
        top = v;
      }
    }
    score.push(top);
    if (top > score[best]) {
      best = i;
    }
  }
  return best;
}
```

```cpp
#include <set>
#include <string>
#include <vector>

int luhn(const std::vector<std::vector<std::string>>& sentence, const std::vector<std::string>& key, int gap) {
    std::set<std::string> set;
    std::vector<double> score;
    for (const std::string& k : key) {
        set.insert(k);
    }
    int best = 0;
    for (int i = 0; i < (int)sentence.size(); i++) {
        double top = 0.0;
        int start = -1;
        int last = -1;
        int count = 0;
        for (int j = 0; j < (int)sentence[i].size(); j++) {
            if (!(set.count(sentence[i][j]) > 0)) {
                continue;
            }
            if (start < 0 || j - last > gap) {
                start = j;
                count = 0;
            }
            count++;
            last = j;
            double v = (double)(count * count) / (j - start + 1);
            if (v > top) {
                top = v;
            }
        }
        score.push_back(top);
        if (top > score[best]) {
            best = i;
        }
    }
    return best;
}
```

```rust
use std::collections::BTreeSet;

fn luhn(sentence: &[Vec<String>], key: &[String], gap: i32) -> i32 {
    let mut set: BTreeSet<String> = BTreeSet::new();
    let mut score: Vec<f64> = vec![];
    for k in key {
        set.insert(k.to_string());
    }
    let mut best: i32 = 0;
    for i in 0..sentence.len() as i32 {
        let mut top: f64 = 0.0;
        let mut start: i32 = -1;
        let mut last: i32 = -1;
        let mut count: i32 = 0;
        for j in 0..sentence[i as usize].len() as i32 {
            if !set.contains(&sentence[i as usize][j as usize]) {
                continue;
            }
            if start < 0 || j - last > gap {
                start = j;
                count = 0;
            }
            count += 1;
            last = j;
            let v = (count * count) as f64 / (j - start + 1) as f64;
            if v > top {
                top = v;
            }
        }
        score.push(top);
        if top > score[best as usize] {
            best = i;
        }
    }
    best
}
```

```csharp
static int Luhn(List<List<string>> sentence, List<string> key, int gap)
{
    var set = new HashSet<string>();
    var score = new List<double>();
    foreach (string k in key)
    {
        set.Add(k);
    }
    int best = 0;
    for (int i = 0; i < sentence.Count; i++)
    {
        double top = 0.0;
        int start = -1;
        int last = -1;
        int count = 0;
        for (int j = 0; j < sentence[i].Count; j++)
        {
            if (!set.Contains(sentence[i][j]))
            {
                continue;
            }
            if (start < 0 || j - last > gap)
            {
                start = j;
                count = 0;
            }
            count++;
            last = j;
            double v = (double)(count * count) / (j - start + 1);
            if (v > top)
            {
                top = v;
            }
        }
        score.Add(top);
        if (top > score[best])
        {
            best = i;
        }
    }
    return best;
}
```
