---
name: アクターモデル(郵便受けで話す)
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: "1 通ずつ"
summary: それぞれが自分だけの状態と郵便受けを持ち、手紙を 1 通ずつ処理する。物を共有しないので、鍵が要らない。
---

## 概要

同じ物を何人もで書きかえると、鍵のかけ忘れや、にらみ合いが起きる。1973 年、ヒューイットは、何も共有せず、手紙だけでやりとりする「アクター」という考えを示した。電話の交換機を止めずに動かすための言葉 Erlang などに受け継がれ、ゲームの部屋や会話の仕組みにも使われている。

## 仕組み

1. 手紙は、相手の郵便受けの後ろに入る
2. アクターは、先頭の 1 通を取り出して処理する
3. その間に、自分の状態を変え、ほかへ手紙を出せる
4. 次の 1 通に進む

## 特性・トレードオフ

- **順番**: 同じ 2 人の間では、出した順に届く
- **落ちたとき**: 見張りのアクターが、作り直して続ける

## 実装例

`actors([100,40],[[0,1,30],[1,0,50],[0,1,80],[1,0,20]])` の結果は `[90,50]`(図と同じ入力)。

```python
def actors(money: list[int], orders: list[list[int]]) -> list[int]:
    have = money[:]
    box: list[list[int]] = []
    # 手紙 = [宛先, 種類(0 = 送れ、1 = 受け取れ), 相手, 金額]
    for a, b, m in orders:
        box.append([a, 0, b, m])
    turn = 0
    while len(box) > 0:
        # 交代で、先頭の 1 通を処理する
        at = -1
        for i in range(len(box)):
            if box[i][0] == turn:
                at = i
                break
        if at < 0:
            turn = 1 - turn
            continue
        who = box[at][0]
        kind = box[at][1]
        to = box[at][2]
        m = box[at][3]
        box.pop(at)
        if kind == 1:
            have[who] += m
        elif have[who] >= m:
            have[who] -= m
            box.append([to, 1, who, m])
        turn = 1 - turn
    return have
```

```typescript
function actors(money: number[], orders: number[][]): number[] {
  const have = [...money];
  const box: number[][] = [];
  // 手紙 = [宛先, 種類(0 = 送れ、1 = 受け取れ), 相手, 金額]
  for (const [a, b, m] of orders) {
    box.push([a, 0, b, m]);
  }
  let turn = 0;
  while (box.length > 0) {
    // 交代で、先頭の 1 通を処理する
    let at = -1;
    for (let i = 0; i < box.length; i++) {
      if (box[i][0] === turn) {
        at = i;
        break;
      }
    }
    if (at < 0) {
      turn = 1 - turn;
      continue;
    }
    const who = box[at][0];
    const kind = box[at][1];
    const to = box[at][2];
    const m = box[at][3];
    box.splice(at, 1);
    if (kind === 1) {
      have[who] += m;
    } else if (have[who] >= m) {
      have[who] -= m;
      box.push([to, 1, who, m]);
    }
    turn = 1 - turn;
  }
  return have;
}
```

```cpp
#include <vector>

std::vector<int> actors(const std::vector<int>& money, const std::vector<std::vector<int>>& orders) {
    std::vector<int> have = money;
    std::vector<std::vector<int>> box;
    // 手紙 = [宛先, 種類(0 = 送れ、1 = 受け取れ), 相手, 金額]
    for (const auto& item : orders) {
        int a = item[0], b = item[1], m = item[2];
        box.push_back(std::vector<int>{a, 0, b, m});
    }
    int turn = 0;
    while ((int)box.size() > 0) {
        // 交代で、先頭の 1 通を処理する
        int at = -1;
        for (int i = 0; i < (int)box.size(); i++) {
            if (box[i][0] == turn) {
                at = i;
                break;
            }
        }
        if (at < 0) {
            turn = 1 - turn;
            continue;
        }
        int who = box[at][0];
        int kind = box[at][1];
        int to = box[at][2];
        int m = box[at][3];
        box.erase(box.begin() + at);
        if (kind == 1) {
            have[who] += m;
        } else if (have[who] >= m) {
            have[who] -= m;
            box.push_back(std::vector<int>{to, 1, who, m});
        }
        turn = 1 - turn;
    }
    return have;
}
```

```rust
fn actors(money: &[i32], orders: &[Vec<i32>]) -> Vec<i32> {
    let mut have = money.to_vec();
    let mut box_: Vec<Vec<i32>> = vec![];
    // 手紙 = [宛先, 種類(0 = 送れ、1 = 受け取れ), 相手, 金額]
    for item in orders {
        let (a, b, m) = (item[0], item[1], item[2]);
        box_.push(vec![a, 0, b, m]);
    }
    let mut turn: i32 = 0;
    while box_.len() as i32 > 0 {
        // 交代で、先頭の 1 通を処理する
        let mut at: i32 = -1;
        for i in 0..box_.len() as i32 {
            if box_[i as usize][0] == turn {
                at = i;
                break;
            }
        }
        if at < 0 {
            turn = 1 - turn;
            continue;
        }
        let who = box_[at as usize][0];
        let kind = box_[at as usize][1];
        let to = box_[at as usize][2];
        let m = box_[at as usize][3];
        box_.remove(at as usize);
        if kind == 1 {
            have[who as usize] += m;
        } else if have[who as usize] >= m {
            have[who as usize] -= m;
            box_.push(vec![to, 1, who, m]);
        }
        turn = 1 - turn;
    }
    have
}
```

```csharp
static List<int> Actors(List<int> money, List<List<int>> orders)
{
    var have = new List<int>(money);
    var box = new List<List<int>>();
    // 手紙 = [宛先, 種類(0 = 送れ、1 = 受け取れ), 相手, 金額]
    foreach (var item in orders)
    {
        int a = item[0], b = item[1], m = item[2];
        box.Add(new List<int> { a, 0, b, m });
    }
    int turn = 0;
    while (box.Count > 0)
    {
        // 交代で、先頭の 1 通を処理する
        int at = -1;
        for (int i = 0; i < box.Count; i++)
        {
            if (box[i][0] == turn)
            {
                at = i;
                break;
            }
        }
        if (at < 0)
        {
            turn = 1 - turn;
            continue;
        }
        int who = box[at][0];
        int kind = box[at][1];
        int to = box[at][2];
        int m = box[at][3];
        box.RemoveAt((int)(at));
        if (kind == 1)
        {
            have[who] += m;
        }
        else if (have[who] >= m)
        {
            have[who] -= m;
            box.Add(new List<int> { to, 1, who, m });
        }
        turn = 1 - turn;
    }
    return have;
}
```
