---
name: BIO タグ付け
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: O(単語の数)
summary: 単語ごとに「始まり・続き・外」の印を付け、まとまりを探す問題を印付けに変える。
---

## 概要

文の中から人名や地名を取り出したいが、何語のまとまりかは決まっていない。1995 年、ラムショーとマーカスは、単語 1 つずつに B(始まり)・I(続き)・O(外)の印を付ければ、ふつうの分類の問題として解けることを示した。

## 仕組み

1. 単語ごとに B・I・O の印を付ける(モデルが予測する)
2. B が来たら、新しいまとまりを始める
3. I が続く間は伸ばし、O か次の B で閉じる

## 特性・トレードオフ

- **直し方**: O の次にいきなり I が来たら、B とみなす
- **利点**: となり合う 2 つの名前も、B で区切れる

## 実装例

`decodeBio(["東京","都","の","松","子","竹","男","が","来た"],["B","I","O","B","I","B","I","O","O"])` の結果は `["東京都","松子","竹男"]`(図と同じ入力)。

```python
def decode_bio(word: list[str], tag: list[str]) -> list[str]:
    out: list[str] = []
    now = ""
    for i in range(len(word) + 1):
        t = tag[i] if i < len(word) else "O"
        if t != "I" and now != "":
            out.append(now)
            now = ""
        if i == len(word):
            break
        if t == "B" or t == "I" and now == "":
            now = word[i]
        elif t == "I":
            now = now + word[i]
    return out
```

```typescript
function decodeBio(word: string[], tag: string[]): string[] {
  const out: string[] = [];
  let now: string = "";
  for (let i = 0; i <= word.length; i++) {
    const t = i < word.length ? tag[i] : "O";
    if (t !== "I" && now !== "") {
      out.push(now);
      now = "";
    }
    if (i === word.length) {
      break;
    }
    if (t === "B" || t === "I" && now === "") {
      now = word[i];
    } else if (t === "I") {
      now = now + word[i];
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> decodeBio(const std::vector<std::string>& word, const std::vector<std::string>& tag) {
    std::vector<std::string> out;
    std::string now = "";
    for (int i = 0; i <= (int)word.size(); i++) {
        std::string t = i < (int)word.size() ? tag[i] : "O";
        if (t != "I" && now != "") {
            out.push_back(now);
            now = "";
        }
        if (i == (int)word.size()) {
            break;
        }
        if (t == "B" || t == "I" && now == "") {
            now = word[i];
        } else if (t == "I") {
            now = now + word[i];
        }
    }
    return out;
}
```

```rust
fn decode_bio(word: &[String], tag: &[String]) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    let mut now = "".to_string();
    for i in 0..=word.len() as i32 {
        let t = if i < word.len() as i32 { tag[i as usize].clone() } else { "O".to_string() };
        if t != "I" && now != "" {
            out.push(now.clone());
            now = "".to_string();
        }
        if i == word.len() as i32 {
            break;
        }
        if t == "B" || t == "I" && now == "" {
            now = word[i as usize].clone();
        } else if t == "I" {
            now = format!("{}{}", now, word[i as usize]);
        }
    }
    out
}
```

```csharp
static List<string> DecodeBio(List<string> word, List<string> tag)
{
    var @out = new List<string>();
    string now = "";
    for (int i = 0; i <= word.Count; i++)
    {
        string t = i < word.Count ? tag[i] : "O";
        if (t != "I" && now != "")
        {
            @out.Add(now);
            now = "";
        }
        if (i == word.Count)
        {
            break;
        }
        if (t == "B" || t == "I" && now == "")
        {
            now = word[i];
        }
        else if (t == "I")
        {
            now = now + word[i];
        }
    }
    return @out;
}
```
