---
name: くり返しの並びを見つける
category: バイオインフォマティクス
subcategory: ゲノムアセンブリ
complexity: O(n × 周期の種類)
summary: DNA を自分自身とずらして重ね、同じ文字が続く所を探して、短い並びのくり返しを見つける。
---

## 概要

短い並びが何回もくり返す所は、人によって回数が違う。親子の判定や犯人の割り出しに使われ、回数が増えすぎると起こる病気もある。並びも長さも分からないまま探すために、「周期の分だけずらすと、くり返しの所だけが重なる」という性質を使う。

## 仕組み

1. ずらす幅(周期)を 1 つ決める
2. その幅だけ離れた文字が同じ間、数える
3. 続いた長さ + 周期 が、くり返しの範囲
4. 範囲 ÷ 周期 が、くり返しの回数

## 特性・トレードオフ

- **本物では**: 少し違う文字が混ざることも許して探す

## 実装例

`tandem("GATTCAGCAGCAGCAGCATTACCGG")` の結果は `[4,14,3]`(図と同じ入力)。

```python
def tandem(s: str) -> list[int]:
    best = [0, 0, 1]
    for p in range(2, 8):
        run = 0
        far = 0
        start = 0
        i = 0
        while i + p <= len(s):
            if i + p < len(s) and s[i] == s[i + p]:
                run += 1
                i += 1
                continue
            # 2 回分以上の長さなら、くり返しと数える
            if run >= p and run + p > far:
                far = run + p
                start = i - run
            run = 0
            i += 1
        # 同じ範囲なら、短い周期を取る
        if far > best[1]:
            best = [start, far, p]
    return best
```

```typescript
function tandem(s: string): number[] {
  let best = [0, 0, 1];
  for (let p = 2; p <= 7; p++) {
    let run = 0;
    let far = 0;
    let start = 0;
    for (let i = 0; i + p <= s.length; i++) {
      if (i + p < s.length && s[i] === s[i + p]) {
        run++;
        continue;
      }
      // 2 回分以上の長さなら、くり返しと数える
      if (run >= p && run + p > far) {
        far = run + p;
        start = i - run;
      }
      run = 0;
    }
    // 同じ範囲なら、短い周期を取る
    if (far > best[1]) {
      best = [start, far, p];
    }
  }
  return best;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> tandem(const std::string& s) {
    std::vector<int> best = {0, 0, 1};
    for (int p = 2; p <= 7; p++) {
        int run = 0;
        int far_ = 0;
        int start = 0;
        for (int i = 0; i + p <= (int)s.size(); i++) {
            if (i + p < (int)s.size() && s[i] == s[i + p]) {
                run++;
                continue;
            }
            // 2 回分以上の長さなら、くり返しと数える
            if (run >= p && run + p > far_) {
                far_ = run + p;
                start = i - run;
            }
            run = 0;
        }
        // 同じ範囲なら、短い周期を取る
        if (far_ > best[1]) {
            best = std::vector<int>{start, far_, p};
        }
    }
    return best;
}
```

```rust
fn tandem(s: &str) -> Vec<i32> {
    let mut best = vec![0, 0, 1];
    for p in 2..=7 {
        let mut run: i32 = 0;
        let mut far: i32 = 0;
        let mut start: i32 = 0;
        let mut i: i32 = 0;
        while i + p <= s.len() as i32 {
            if i + p < s.len() as i32 && s.as_bytes()[i as usize] as char == s.as_bytes()[(i + p) as usize] as char {
                run += 1;
                i += 1;
                continue;
            }
            // 2 回分以上の長さなら、くり返しと数える
            if run >= p && run + p > far {
                far = run + p;
                start = i - run;
            }
            run = 0;
            i += 1;
        }
        // 同じ範囲なら、短い周期を取る
        if far > best[1] {
            best = vec![start, far, p];
        }
    }
    best
}
```

```csharp
static List<int> Tandem(string s)
{
    var best = new List<int> { 0, 0, 1 };
    for (int p = 2; p <= 7; p++)
    {
        int run = 0;
        int far = 0;
        int start = 0;
        for (int i = 0; i + p <= s.Length; i++)
        {
            if (i + p < s.Length && s[i] == s[i + p])
            {
                run++;
                continue;
            }
            // 2 回分以上の長さなら、くり返しと数える
            if (run >= p && run + p > far)
            {
                far = run + p;
                start = i - run;
            }
            run = 0;
        }
        // 同じ範囲なら、短い周期を取る
        if (far > best[1])
        {
            best = new List<int> { start, far, p };
        }
    }
    return best;
}
```
