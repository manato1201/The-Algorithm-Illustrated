---
name: プッシュダウン式の状態機械
category: キャラクターAI・空間AI
subcategory: ビヘイビア制御
complexity: "1 回が O(1)"
summary: 割りこみの行動をスタックに積み、終わったら 1 つ下の行動へ自動で戻る。
---

## 概要

ふつうの状態機械は「前に何をしていたか」を覚えていない。見回り中に扉を開けた敵が、開け終わったら見回りに戻るには、行動の組ごとに矢印を書く必要があり、数がどんどん増える。行動を積み重ねるようにすれば、「終わったら 1 つ取り除く」だけで元に戻れる。

## 仕組み

1. いちばん上の行動だけを行う
2. 割りこみが来たら、上に新しい行動を積む
3. 行動が終わったら取り除き、下の行動の続きをする

## 特性・トレードオフ

- **長所**: 戻り先の矢印を書かなくてよい
- **使いどころ**: メニューの重なり、会話、よけて戻る動き

## 実装例

`pushdown([1,1,12,1,13,1,0,1,0,14,0,1])` の結果は `[0,0,2,2,3,3,2,2,0,4,0,0]`(図と同じ入力)。

```python
def pushdown(events: list[int]) -> list[int]:
    # 0 = 終わった、1 = 続ける、10 以上 = 割りこみ
    stack = [0]
    out: list[int] = []
    for e in events:
        if e >= 10:
            stack.append(e - 10)
        if e == 0 and len(stack) > 1:
            stack.pop()
        now = stack[len(stack) - 1]
        out.append(now)
    return out
```

```typescript
function pushdown(events: number[]): number[] {
  // 0 = 終わった、1 = 続ける、10 以上 = 割りこみ
  const stack = [0];
  const out: number[] = [];
  for (const e of events) {
    if (e >= 10) {
      stack.push(e - 10);
    }
    if (e === 0 && stack.length > 1) {
      stack.pop()!;
    }
    const now = stack[stack.length - 1];
    out.push(now);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> pushdown(const std::vector<int>& events) {
    // 0 = 終わった、1 = 続ける、10 以上 = 割りこみ
    std::vector<int> stack = {0};
    std::vector<int> out;
    for (int e : events) {
        if (e >= 10) {
            stack.push_back(e - 10);
        }
        if (e == 0 && (int)stack.size() > 1) {
            stack.pop_back();
        }
        int now = stack[(int)stack.size() - 1];
        out.push_back(now);
    }
    return out;
}
```

```rust
fn pushdown(events: &[i32]) -> Vec<i32> {
    // 0 = 終わった、1 = 続ける、10 以上 = 割りこみ
    let mut stack = vec![0];
    let mut out: Vec<i32> = vec![];
    for &e in events {
        if e >= 10 {
            stack.push(e - 10);
        }
        if e == 0 && stack.len() as i32 > 1 {
            stack.pop().unwrap();
        }
        let now = stack[(stack.len() as i32 - 1) as usize];
        out.push(now);
    }
    out
}
```

```csharp
static List<int> Pushdown(List<int> events)
{
    // 0 = 終わった、1 = 続ける、10 以上 = 割りこみ
    var stack = new List<int> { 0 };
    var @out = new List<int>();
    foreach (int e in events)
    {
        if (e >= 10)
        {
            stack.Add(e - 10);
        }
        if (e == 0 && stack.Count > 1)
        {
            stack.RemoveAt(stack.Count - 1);
        }
        int now = stack[stack.Count - 1];
        @out.Add(now);
    }
    return @out;
}
```
