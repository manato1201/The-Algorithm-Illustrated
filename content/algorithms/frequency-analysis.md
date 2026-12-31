---
name: 頻度分析
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 文字の出る回数を手がかりに、ずらした数を当てる解読法。
---

## 概要

英語では E がいちばん多く出る。文字を置きかえても、多い・少ないの形はそのまま残る。9 世紀のアラビアの学者キンディーが書き残した、暗号を解く学問の始まり。形の重なりをいちばんよくするずらし方が、鍵の候補になる。

## 仕組み

1. 暗号文の文字を数える
2. ずらし方を 26 通り試し、ふだんの出やすさとの重なりを計算する
3. 重なりが最も大きいずらし方が、鍵の候補

## 特性・トレードオフ

- **効く相手**: 1 文字ずつの置きかえ全般
- **効かない相手**: ヴィジュネル暗号や、いまの暗号
- **必要な長さ**: 文が短いと、ふだんの出やすさに近づかない

## 実装例

`crackShift("WKHHDJOHVOHHSVLQWKHWUHH",[82,15,28,43,127,22,20,61,70,2,8,40,24,67,75,19,1,60,63,91,28,10,24,2,20,1])` の結果は `3`(図と同じ入力)。

```python
def crack_shift(secret: str, usual: list[int]) -> int:
    count = [0] * 26
    for c in secret:
        count[ord(c) - ord("A")] += 1
    best = 0
    top = -1
    for shift in range(26):
        score = 0
        for i in range(26):
            score += count[(i + shift) % 26] * usual[i]
        if score > top:
            top = score
            best = shift
    return best
```

```typescript
function crackShift(secret: string, usual: number[]): number {
  const count = Array<number>(26).fill(0);
  for (const c of secret) {
    count[c.charCodeAt(0) - "A".charCodeAt(0)]++;
  }
  let best = 0;
  let top = -1;
  for (let shift = 0; shift < 26; shift++) {
    let score = 0;
    for (let i = 0; i < 26; i++) {
      score += count[(i + shift) % 26] * usual[i];
    }
    if (score > top) {
      top = score;
      best = shift;
    }
  }
  return best;
}
```

```cpp
#include <string>
#include <vector>

int crackShift(const std::string& secret, const std::vector<int>& usual) {
    std::vector<int> count(26, 0);
    for (char c : secret) {
        count[(int)c - (int)'A']++;
    }
    int best = 0;
    int top = -1;
    for (int shift = 0; shift < 26; shift++) {
        int score = 0;
        for (int i = 0; i < 26; i++) {
            score += count[(i + shift) % 26] * usual[i];
        }
        if (score > top) {
            top = score;
            best = shift;
        }
    }
    return best;
}
```

```rust
fn crack_shift(secret: &str, usual: &[i32]) -> i32 {
    let mut count = vec![0; 26];
    for c in secret.chars() {
        count[(c as i32 - 'A' as i32) as usize] += 1;
    }
    let mut best: i32 = 0;
    let mut top: i32 = -1;
    for shift in 0..26 {
        let mut score: i32 = 0;
        for i in 0..26 {
            score += count[((i + shift) % 26) as usize] * usual[i as usize];
        }
        if score > top {
            top = score;
            best = shift;
        }
    }
    best
}
```

```csharp
static int CrackShift(string secret, List<int> usual)
{
    List<int> count = Enumerable.Repeat(0, 26).ToList();
    foreach (char c in secret)
    {
        count[(int)c - (int)'A']++;
    }
    int best = 0;
    int top = -1;
    for (int shift = 0; shift < 26; shift++)
    {
        int score = 0;
        for (int i = 0; i < 26; i++)
        {
            score += count[(i + shift) % 26] * usual[i];
        }
        if (score > top)
        {
            top = score;
            best = shift;
        }
    }
    return best;
}
```
