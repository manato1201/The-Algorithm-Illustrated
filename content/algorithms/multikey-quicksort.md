---
name: 多キークイックソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n + 文字の総数)
summary: 文字列を 1 文字ずつ見ながら 3 つに分ける、文字列のためのクイックソート。
---

## 概要

文字列をまるごと比べると、同じ先頭を何度も読み直す。1 文字だけを基準にして「小さい・同じ・大きい」に分け、同じ組だけが次の文字へ進めば、読む文字が減る。3 分探索木と同じ形の仕事をしている。

## 仕組み

1. いまの桁の文字で、基準より小さい・同じ・大きいに分ける
2. 小さい組と大きい組は、同じ桁のままもう一度分ける
3. 同じ組は、次の桁へ進める(文字が尽きた組はそのまま)

## 特性・トレードオフ

- **計算量**: 比べる文字の数は O(n log n + 先頭の一致の長さの合計)
- **使いどころ**: 単語や接尾辞の並べかえ。接尾辞配列を作るときにも使う
- **関係**: 分け方の木をそのまま残すと、3 分探索木になる

## 実装例

`sortWords(["sea","she","by","see","sells","buy","shell"])` の結果は `["buy","by","sea","see","sells","she","shell"]`(図と同じ入力)。

```python
def at(w: str, d: int) -> int:
    return ord(w[d]) if d < len(w) else -1


def multikey(words: list[str], lo: int, hi: int, d: int) -> None:
    if lo >= hi:
        return
    pivot = at(words[lo], d)
    lt = lo
    i = lo
    gt = hi
    while i <= gt:
        c = at(words[i], d)
        if c < pivot:
            words[lt], words[i] = words[i], words[lt]
            lt += 1
            i += 1
        elif c > pivot:
            words[i], words[gt] = words[gt], words[i]
            gt -= 1
        else:
            i += 1
    multikey(words, lo, lt - 1, d)
    if pivot >= 0:
        multikey(words, lt, gt, d + 1)
    multikey(words, gt + 1, hi, d)


def sort_words(words: list[str]) -> list[str]:
    w = words[:]
    multikey(w, 0, len(w) - 1, 0)
    return w
```

```typescript
function at(w: string, d: number): number {
  return d < w.length ? w[d].charCodeAt(0) : -1;
}

function multikey(words: string[], lo: number, hi: number, d: number): void {
  if (lo >= hi) {
    return;
  }
  const pivot = at(words[lo], d);
  let lt = lo;
  let i = lo;
  let gt = hi;
  while (i <= gt) {
    const c = at(words[i], d);
    if (c < pivot) {
      [words[lt], words[i]] = [words[i], words[lt]];
      lt++;
      i++;
    } else if (c > pivot) {
      [words[i], words[gt]] = [words[gt], words[i]];
      gt--;
    } else {
      i++;
    }
  }
  multikey(words, lo, lt - 1, d);
  if (pivot >= 0) {
    multikey(words, lt, gt, d + 1);
  }
  multikey(words, gt + 1, hi, d);
}

function sortWords(words: string[]): string[] {
  const w = [...words];
  multikey(w, 0, w.length - 1, 0);
  return w;
}
```

```cpp
#include <string>
#include <utility>
#include <vector>

int at(const std::string& w, int d) {
    return d < (int)w.size() ? (int)w[d] : -1;
}

void multikey(std::vector<std::string>& words, int lo, int hi, int d) {
    if (lo >= hi) {
        return;
    }
    int pivot = at(words[lo], d);
    int lt = lo;
    int i = lo;
    int gt = hi;
    while (i <= gt) {
        int c = at(words[i], d);
        if (c < pivot) {
            std::swap(words[lt], words[i]);
            lt++;
            i++;
        } else if (c > pivot) {
            std::swap(words[i], words[gt]);
            gt--;
        } else {
            i++;
        }
    }
    multikey(words, lo, lt - 1, d);
    if (pivot >= 0) {
        multikey(words, lt, gt, d + 1);
    }
    multikey(words, gt + 1, hi, d);
}

std::vector<std::string> sortWords(const std::vector<std::string>& words) {
    std::vector<std::string> w = words;
    multikey(w, 0, (int)w.size() - 1, 0);
    return w;
}
```

```rust
fn at(w: &str, d: i32) -> i32 {
    if d < w.len() as i32 { (w.as_bytes()[d as usize] as char) as i32 } else { -1 }
}

fn multikey(words: &mut Vec<String>, lo: i32, hi: i32, d: i32) {
    if lo >= hi {
        return;
    }
    let pivot = at(&words[lo as usize], d);
    let mut lt = lo;
    let mut i = lo;
    let mut gt = hi;
    while i <= gt {
        let c = at(&words[i as usize], d);
        if c < pivot {
            words.swap(lt as usize, i as usize);
            lt += 1;
            i += 1;
        } else if c > pivot {
            words.swap(i as usize, gt as usize);
            gt -= 1;
        } else {
            i += 1;
        }
    }
    multikey(words, lo, lt - 1, d);
    if pivot >= 0 {
        multikey(words, lt, gt, d + 1);
    }
    multikey(words, gt + 1, hi, d);
}

fn sort_words(words: &[String]) -> Vec<String> {
    let mut w = words.to_vec();
    let hi = w.len() as i32 - 1;
    multikey(&mut w, 0, hi, 0);
    w
}
```

```csharp
static int At(string w, int d)
{
    return d < w.Length ? (int)w[d] : -1;
}

static void Multikey(List<string> words, int lo, int hi, int d)
{
    if (lo >= hi)
    {
        return;
    }
    int pivot = At(words[lo], d);
    int lt = lo;
    int i = lo;
    int gt = hi;
    while (i <= gt)
    {
        int c = At(words[i], d);
        if (c < pivot)
        {
            (words[lt], words[i]) = (words[i], words[lt]);
            lt++;
            i++;
        }
        else if (c > pivot)
        {
            (words[i], words[gt]) = (words[gt], words[i]);
            gt--;
        }
        else
        {
            i++;
        }
    }
    Multikey(words, lo, lt - 1, d);
    if (pivot >= 0)
    {
        Multikey(words, lt, gt, d + 1);
    }
    Multikey(words, gt + 1, hi, d);
}

static List<string> SortWords(List<string> words)
{
    var w = new List<string>(words);
    Multikey(w, 0, w.Count - 1, 0);
    return w;
}
```
