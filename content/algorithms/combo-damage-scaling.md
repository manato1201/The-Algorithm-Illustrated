---
name: コンボ補正
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 発が O(1)"
summary: つながった攻撃ほど 1 発の重さを減らし、長いコンボが気持ちよくても、試合が一瞬で終わらないようにする。
---

## 概要

格闘ゲームでは、つながる攻撃を見つけるのが楽しい。しかし、つながった分がそのまま加わると、最初の 1 発で試合が決まってしまう。1990 年代の後半から、つながるほど軽くする「補正」が広まった。割合を掛けていくので合計には上限ができ、長くつなぐほど得が小さくなる。

## 仕組み

1. いまの割合を攻撃の重さに掛けて、体力から引く
2. 割合に決まった倍率を掛けて下げる(下限あり)
3. つながりが切れたら、割合を元に戻す

## 特性・トレードオフ

- **合計の上限**: 重さが同じなら、重さ ÷ (1 − 倍率)
- **調整**: 下限があると、最後まで少しは減る

## 実装例

`comboDamage([30,30,40,40,50,50,60,60],80,20)` の結果は `162`(図と同じ入力)。

```python
def combo_damage(hits: list[int], rate: int, least: int) -> int:
    scale = 100
    total = 0
    for i in range(len(hits)):
        d = hits[i] * scale // 100
        total += d
        scale = max(least, scale * rate // 100)
    return total
```

```typescript
function comboDamage(hits: number[], rate: number, least: number): number {
  let scale = 100;
  let total = 0;
  for (let i = 0; i < hits.length; i++) {
    const d = Math.floor(hits[i] * scale / 100);
    total += d;
    scale = Math.max(least, Math.floor(scale * rate / 100));
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

int comboDamage(const std::vector<int>& hits, int rate, int least) {
    int scale = 100;
    int total = 0;
    for (int i = 0; i < (int)hits.size(); i++) {
        int d = hits[i] * scale / 100;
        total += d;
        scale = std::max(least, scale * rate / 100);
    }
    return total;
}
```

```rust
fn combo_damage(hits: &[i32], rate: i32, least: i32) -> i32 {
    let mut scale: i32 = 100;
    let mut total: i32 = 0;
    for i in 0..hits.len() as i32 {
        let d = hits[i as usize] * scale / 100;
        total += d;
        scale = least.max(scale * rate / 100);
    }
    total
}
```

```csharp
static int ComboDamage(List<int> hits, int rate, int least)
{
    int scale = 100;
    int total = 0;
    for (int i = 0; i < hits.Count; i++)
    {
        int d = hits[i] * scale / 100;
        total += d;
        scale = Math.Max(least, scale * rate / 100);
    }
    return total;
}
```
