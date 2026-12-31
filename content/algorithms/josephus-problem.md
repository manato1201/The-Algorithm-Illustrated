---
name: ヨセフスの問題
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 輪になって k 人目ごとに抜けるとき、最後に残る場所を、1 人の場合からさかのぼって求める。
---

## 概要

1 世紀の歴史家ヨセフスの話にちなむ、古くからの数え遊び。日本でも「継子立て」として江戸時代の本に載っている。1 人抜けた後の輪は、番号をずらしただけの小さな同じ問題になる。この関係を逆にたどれば、実際に数えなくても答えが出る。

## 仕組み

1. 残り 1 人なら、答えは 0 番
2. 人数を 1 人ずつ増やし、答えの番号を k だけずらす
3. 人数で割った余りを取る

## 特性・トレードオフ

- **式**: J(n) = (J(n−1) + k) を n で割った余り
- **計算量**: O(n)。k が小さければ O(k log n) にもできる

## 実装例

`josephus(10,3)` の結果は `3`(図と同じ入力)。

```python
def josephus(n: int, k: int) -> int:
    ans = 0
    for m in range(2, n + 1):
        ans = (ans + k) % m
    return ans
```

```typescript
function josephus(n: number, k: number): number {
  let ans = 0;
  for (let m = 2; m <= n; m++) {
    ans = (ans + k) % m;
  }
  return ans;
}
```

```cpp
int josephus(int n, int k) {
    int ans = 0;
    for (int m = 2; m <= n; m++) {
        ans = (ans + k) % m;
    }
    return ans;
}
```

```rust
fn josephus(n: i32, k: i32) -> i32 {
    let mut ans: i32 = 0;
    for m in 2..=n {
        ans = (ans + k) % m;
    }
    ans
}
```

```csharp
static int Josephus(int n, int k)
{
    int ans = 0;
    for (int m = 2; m <= n; m++)
    {
        ans = (ans + k) % m;
    }
    return ans;
}
```
