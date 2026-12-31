---
name: 基本ブロックへの分割
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(命令の数)
summary: 命令の列を、途中で出入りのないまとまりに切り分け、流れのグラフを作る。
---

## 概要

プログラムを良くするには、どの命令が必ず続けて実行されるかを知る必要がある。飛んでくる先と飛ぶ命令の直後で切れば、各まとまりの中は必ず上から下へ進む。1970 年にフランシス・アレンがまとめた流れの解析は、ここから始まる。

## 仕組み

1. 最初の命令、飛び先、飛ぶ命令の次を「先頭」とする
2. 先頭から次の先頭の前までを、1 つのまとまりにする
3. まとまりどうしを、飛び先と続きでつなぐ

## 特性・トレードオフ

- **計算量**: 命令の数に比例
- **使いどころ**: ほとんどすべての最適化の前準備

## 実装例

`basicBlocks(["a = 0","if a > 9 goto 5","b = a * 2","a = a + 1","goto 1","print b","return"],[-1,5,-1,-1,1,-1,-1])` の結果は `[0,1,2,5]`(図と同じ入力)。

```python
def basic_blocks(code: list[str], jump: list[int]) -> list[int]:
    n = len(code)
    lead = [False] * n
    out: list[int] = []
    lead[0] = True
    for i in range(n):
        if jump[i] < 0:
            continue
        lead[jump[i]] = True
        if i + 1 < n:
            lead[i + 1] = True
    for i in range(n):
        if lead[i]:
            out.append(i)
    return out
```

```typescript
function basicBlocks(code: string[], jump: number[]): number[] {
  const n = code.length;
  const lead = Array<boolean>(n).fill(false);
  const out: number[] = [];
  lead[0] = true;
  for (let i = 0; i < n; i++) {
    if (jump[i] < 0) {
      continue;
    }
    lead[jump[i]] = true;
    if (i + 1 < n) {
      lead[i + 1] = true;
    }
  }
  for (let i = 0; i < n; i++) {
    if (lead[i]) {
      out.push(i);
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> basicBlocks(const std::vector<std::string>& code, const std::vector<int>& jump) {
    int n = (int)code.size();
    std::vector<bool> lead(n, false);
    std::vector<int> out;
    lead[0] = true;
    for (int i = 0; i < n; i++) {
        if (jump[i] < 0) {
            continue;
        }
        lead[jump[i]] = true;
        if (i + 1 < n) {
            lead[i + 1] = true;
        }
    }
    for (int i = 0; i < n; i++) {
        if (lead[i]) {
            out.push_back(i);
        }
    }
    return out;
}
```

```rust
fn basic_blocks(code: &[String], jump: &[i32]) -> Vec<i32> {
    let n = code.len() as i32;
    let mut lead = vec![false; n as usize];
    let mut out: Vec<i32> = vec![];
    lead[0] = true;
    for i in 0..n {
        if jump[i as usize] < 0 {
            continue;
        }
        lead[jump[i as usize] as usize] = true;
        if i + 1 < n {
            lead[(i + 1) as usize] = true;
        }
    }
    for i in 0..n {
        if lead[i as usize] {
            out.push(i);
        }
    }
    out
}
```

```csharp
static List<int> BasicBlocks(List<string> code, List<int> jump)
{
    int n = code.Count;
    List<bool> lead = Enumerable.Repeat(false, n).ToList();
    var @out = new List<int>();
    lead[0] = true;
    for (int i = 0; i < n; i++)
    {
        if (jump[i] < 0)
        {
            continue;
        }
        lead[jump[i]] = true;
        if (i + 1 < n)
        {
            lead[i + 1] = true;
        }
    }
    for (int i = 0; i < n; i++)
    {
        if (lead[i])
        {
            @out.Add(i);
        }
    }
    return @out;
}
```
