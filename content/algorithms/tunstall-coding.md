---
name: タンストール符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(2ᵏ log 2ᵏ)
summary: 長さの違う並びを、同じ長さの符号に対応させる、ハフマン符号と逆の考えの圧縮。
---

## 概要

ハフマン符号は「1 文字 → 違う長さの符号」。逆に「違う長さの並び → 同じ長さの符号」にすると、読む側は決まった数のビットずつ切ればよいので、とても速い。1 ビット壊れても、ずれが後ろに広がらない。

## 仕組み

1. 1 文字ずつの並びから始める
2. 最も出やすい並びを、1 文字のばした並びに分ける
3. 符号の数がいっぱいになるまで続け、番号を付ける

## 特性・トレードオフ

- **長所**: 表を引くだけで戻せる。誤りが広がらない
- **短所**: 縮み方はハフマン符号に少し負けることが多い

## 実装例

`tunstall([7,3],8)` の結果は `["aaaaa","baa","ab","aab","aaab","bb","aaaab","bab"]`(図と同じ入力)。

```python
def tunstall(rate: list[int], limit: int) -> list[str]:
    word = ["a", "b"]
    p = [rate[0] / 10, rate[1] / 10]
    while len(word) < limit:
        top = 0
        for i in range(1, len(p)):
            if p[i] > p[top]:
                top = i
        w = word[top]
        q = p[top]
        word[top] = w + "a"
        p[top] = q * rate[0] / 10
        word.append(w + "b")
        p.append(q * rate[1] / 10)
    return word
```

```typescript
function tunstall(rate: number[], limit: number): string[] {
  const word: string[] = ["a", "b"];
  const p: number[] = [rate[0] / 10, rate[1] / 10];
  while (word.length < limit) {
    let top = 0;
    for (let i = 1; i < p.length; i++) {
      if (p[i] > p[top]) {
        top = i;
      }
    }
    const w = word[top];
    const q = p[top];
    word[top] = w + "a";
    p[top] = q * rate[0] / 10;
    word.push(w + "b");
    p.push(q * rate[1] / 10);
  }
  return word;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> tunstall(const std::vector<int>& rate, int limit) {
    std::vector<std::string> word = {"a", "b"};
    std::vector<double> p = {rate[0] / 10.0, rate[1] / 10.0};
    while ((int)word.size() < limit) {
        int top = 0;
        for (int i = 1; i < (int)p.size(); i++) {
            if (p[i] > p[top]) {
                top = i;
            }
        }
        std::string w = word[top];
        double q = p[top];
        word[top] = w + "a";
        p[top] = q * rate[0] / 10;
        word.push_back(w + "b");
        p.push_back(q * rate[1] / 10);
    }
    return word;
}
```

```rust
fn tunstall(rate: &[i32], limit: i32) -> Vec<String> {
    let mut word = vec!["a".to_string(), "b".to_string()];
    let mut p = vec![rate[0] as f64 / 10.0, rate[1] as f64 / 10.0];
    while (word.len() as i32) < limit {
        let mut top: i32 = 0;
        for i in 1..p.len() as i32 {
            if p[i as usize] > p[top as usize] {
                top = i;
            }
        }
        let w = word[top as usize].clone();
        let q = p[top as usize];
        word[top as usize] = format!("{}a", w);
        p[top as usize] = q * rate[0] as f64 / 10.0;
        word.push(format!("{}b", w));
        p.push(q * rate[1] as f64 / 10.0);
    }
    word
}
```

```csharp
static List<string> Tunstall(List<int> rate, int limit)
{
    var word = new List<string> { "a", "b" };
    var p = new List<double> { rate[0] / 10.0, rate[1] / 10.0 };
    while (word.Count < limit)
    {
        int top = 0;
        for (int i = 1; i < p.Count; i++)
        {
            if (p[i] > p[top])
            {
                top = i;
            }
        }
        string w = word[top];
        double q = p[top];
        word[top] = w + "a";
        p[top] = q * rate[0] / 10;
        word.Add(w + "b");
        p.Add(q * rate[1] / 10);
    }
    return word;
}
```
