---
name: 遷移型の句まとめ
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: O(単語の数)
summary: 品詞の並びを左から見て、規則に合ったらまとめる。文の骨組みをすばやく取り出す。
---

## 概要

文の構造を完全に調べるのは重い。検索や質問に答えるだけなら「赤い 大きな 車」が 1 つのまとまりだと分かれば足りることも多い。積んでは規則に合うかを見るだけの軽い方法が、1990 年代から浅い構文解析として使われている。

## 仕組み

1. 単語を 1 つ積む
2. 積んだ上の方が規則に合えば、1 つのまとまりに置きかえる
3. 合わなくなったら次の単語を積む

## 特性・トレードオフ

- **計算量**: 単語の数に比例
- **弱点**: 先を見ないので、後で間違いに気づいても戻れない

## 実装例

`chunk(["D","A","A","N","V","D","N","P","D","N"])` の結果は `["S"]`(図と同じ入力)。

```python
def chunk(tag: list[str]) -> list[str]:
    rule = [["A", "N", "N"], ["D", "N", "NP"], ["P", "NP", "PP"], ["NP", "PP", "NP"], ["V", "NP", "VP"], ["NP", "VP", "S"]]
    st: list[str] = []
    for i in range(len(tag)):
        st.append(tag[i])
        again = True
        while again and len(st) >= 2:
            again = False
            for r in rule:
                m = len(st)
                if m < 2 or st[m - 2] != r[0] or st[m - 1] != r[1]:
                    continue
                # 後ろに前置詞が続くなら、動詞と名詞句はまだまとめない
                if r[2] == "VP" and i + 1 < len(tag) and tag[i + 1] == "P":
                    continue
                st.pop()
                st.pop()
                st.append(r[2])
                again = True
                break
    return st
```

```typescript
function chunk(tag: string[]): string[] {
  const rule: string[][] = [["A", "N", "N"], ["D", "N", "NP"], ["P", "NP", "PP"], ["NP", "PP", "NP"], ["V", "NP", "VP"], ["NP", "VP", "S"]];
  const st: string[] = [];
  for (let i = 0; i < tag.length; i++) {
    st.push(tag[i]);
    let again = true;
    while (again && st.length >= 2) {
      again = false;
      for (const r of rule) {
        const m = st.length;
        if (m < 2 || st[m - 2] !== r[0] || st[m - 1] !== r[1]) {
          continue;
        }
        // 後ろに前置詞が続くなら、動詞と名詞句はまだまとめない
        if (r[2] === "VP" && i + 1 < tag.length && tag[i + 1] === "P") {
          continue;
        }
        st.pop()!;
        st.pop()!;
        st.push(r[2]);
        again = true;
        break;
      }
    }
  }
  return st;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> chunk(const std::vector<std::string>& tag) {
    std::vector<std::vector<std::string>> rule = {std::vector<std::string>{"A", "N", "N"}, std::vector<std::string>{"D", "N", "NP"}, std::vector<std::string>{"P", "NP", "PP"}, std::vector<std::string>{"NP", "PP", "NP"}, std::vector<std::string>{"V", "NP", "VP"}, std::vector<std::string>{"NP", "VP", "S"}};
    std::vector<std::string> st;
    for (int i = 0; i < (int)tag.size(); i++) {
        st.push_back(tag[i]);
        bool again = true;
        while (again && (int)st.size() >= 2) {
            again = false;
            for (const std::vector<std::string>& r : rule) {
                int m = (int)st.size();
                if (m < 2 || st[m - 2] != r[0] || st[m - 1] != r[1]) {
                    continue;
                }
                // 後ろに前置詞が続くなら、動詞と名詞句はまだまとめない
                if (r[2] == "VP" && i + 1 < (int)tag.size() && tag[i + 1] == "P") {
                    continue;
                }
                st.pop_back();
                st.pop_back();
                st.push_back(r[2]);
                again = true;
                break;
            }
        }
    }
    return st;
}
```

```rust
fn chunk(tag: &[String]) -> Vec<String> {
    let rule = vec![vec!["A".to_string(), "N".to_string(), "N".to_string()], vec!["D".to_string(), "N".to_string(), "NP".to_string()], vec!["P".to_string(), "NP".to_string(), "PP".to_string()], vec!["NP".to_string(), "PP".to_string(), "NP".to_string()], vec!["V".to_string(), "NP".to_string(), "VP".to_string()], vec!["NP".to_string(), "VP".to_string(), "S".to_string()]];
    let mut st: Vec<String> = vec![];
    for i in 0..tag.len() as i32 {
        st.push(tag[i as usize].clone());
        let mut again = true;
        while again && st.len() as i32 >= 2 {
            again = false;
            for r in &rule {
                let m = st.len() as i32;
                if m < 2 || st[(m - 2) as usize][..] != r[0][..] || st[(m - 1) as usize][..] != r[1][..] {
                    continue;
                }
                // 後ろに前置詞が続くなら、動詞と名詞句はまだまとめない
                if r[2] == "VP" && i + 1 < tag.len() as i32 && tag[(i + 1) as usize] == "P" {
                    continue;
                }
                st.pop().unwrap();
                st.pop().unwrap();
                st.push(r[2].clone());
                again = true;
                break;
            }
        }
    }
    st
}
```

```csharp
static List<string> Chunk(List<string> tag)
{
    var rule = new List<List<string>> { new List<string> { "A", "N", "N" }, new List<string> { "D", "N", "NP" }, new List<string> { "P", "NP", "PP" }, new List<string> { "NP", "PP", "NP" }, new List<string> { "V", "NP", "VP" }, new List<string> { "NP", "VP", "S" } };
    var st = new List<string>();
    for (int i = 0; i < tag.Count; i++)
    {
        st.Add(tag[i]);
        bool again = true;
        while (again && st.Count >= 2)
        {
            again = false;
            foreach (List<string> r in rule)
            {
                int m = st.Count;
                if (m < 2 || st[m - 2] != r[0] || st[m - 1] != r[1])
                {
                    continue;
                }
                // 後ろに前置詞が続くなら、動詞と名詞句はまだまとめない
                if (r[2] == "VP" && i + 1 < tag.Count && tag[i + 1] == "P")
                {
                    continue;
                }
                st.RemoveAt(st.Count - 1);
                st.RemoveAt(st.Count - 1);
                st.Add(r[2]);
                again = true;
                break;
            }
        }
    }
    return st;
}
```
