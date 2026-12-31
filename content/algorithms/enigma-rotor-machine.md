---
name: エニグマ(回る円盤の暗号機)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(文字数)
summary: 円盤の配線で文字を入れ替え、1 文字ごとに円盤を回すので、同じ文字でも毎回違う文字になる。反射板のおかげで、同じ設定で打つと元に戻る。
---

## 概要

1918 年にシェルビウスが発明し、第二次大戦でドイツ軍が使った。設定の数はとても多かったが、反射板のせいで「文字が自分自身になることはない」という弱点があった。ポーランドのレイェフスキや、イギリスのチューリングたちがそこを突いて破り、戦争を縮めたと言われる。

## 仕組み

1. 文字を打つたびに、右の円盤を 1 つ回す
2. 円盤を右から左へ通り、反射板で折り返す
3. 同じ円盤を、左から右へ戻る
4. 出た文字を書く。同じ設定で打ち直すと元に戻る

## 特性・トレードオフ

- **弱点**: 文字は、決して自分自身にならない

## 実装例

`enigma([0,0,0,1,2,3,7,0],[[3,5,0,6,1,7,2,4],[6,2,5,0,7,4,1,3]],[4,6,5,7,0,2,1,3])` の結果は `[1,4,7,0,7,0,0,2]`(図と同じ入力)。

```python
def enigma(msg: list[int], rotor: list[list[int]], mirror: list[int]) -> list[int]:
    out: list[int] = []
    turn = [0, 0]
    for x in msg:
        turn[0] = (turn[0] + 1) % 8
        if turn[0] == 0:
            turn[1] = (turn[1] + 1) % 8
        v = x
        for r in range(2):
            v = (rotor[r][(v + turn[r]) % 8] - turn[r] + 8) % 8
        v = mirror[v]
        for r in range(1, -1, -1):
            k = 0
            while rotor[r][k] != (v + turn[r]) % 8:
                k += 1
            v = (k - turn[r] + 8) % 8
        out.append(v)
    return out
```

```typescript
function enigma(msg: number[], rotor: number[][], mirror: number[]): number[] {
  const out: number[] = [];
  const turn = [0, 0];
  for (const x of msg) {
    turn[0] = (turn[0] + 1) % 8;
    if (turn[0] === 0) {
      turn[1] = (turn[1] + 1) % 8;
    }
    let v = x;
    for (let r = 0; r < 2; r++) {
      v = (rotor[r][(v + turn[r]) % 8] - turn[r] + 8) % 8;
    }
    v = mirror[v];
    for (let r = 1; r >= 0; r--) {
      let k = 0;
      while (rotor[r][k] !== (v + turn[r]) % 8) {
        k++;
      }
      v = (k - turn[r] + 8) % 8;
    }
    out.push(v);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> enigma(const std::vector<int>& msg, const std::vector<std::vector<int>>& rotor, const std::vector<int>& mirror) {
    std::vector<int> out;
    std::vector<int> turn = {0, 0};
    for (int x : msg) {
        turn[0] = (turn[0] + 1) % 8;
        if (turn[0] == 0) {
            turn[1] = (turn[1] + 1) % 8;
        }
        int v = x;
        for (int r = 0; r < 2; r++) {
            v = (rotor[r][(v + turn[r]) % 8] - turn[r] + 8) % 8;
        }
        v = mirror[v];
        for (int r = 1; r >= 0; r--) {
            int k = 0;
            while (rotor[r][k] != (v + turn[r]) % 8) {
                k++;
            }
            v = (k - turn[r] + 8) % 8;
        }
        out.push_back(v);
    }
    return out;
}
```

```rust
fn enigma(msg: &[i32], rotor: &[Vec<i32>], mirror: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut turn = vec![0, 0];
    for &x in msg {
        turn[0] = (turn[0] + 1) % 8;
        if turn[0] == 0 {
            turn[1] = (turn[1] + 1) % 8;
        }
        let mut v = x;
        for r in 0..2 {
            v = (rotor[r as usize][((v + turn[r as usize]) % 8) as usize] - turn[r as usize] + 8) % 8;
        }
        v = mirror[v as usize];
        for r in (0..=1).rev() {
            let mut k: i32 = 0;
            while rotor[r as usize][k as usize] != (v + turn[r as usize]) % 8 {
                k += 1;
            }
            v = (k - turn[r as usize] + 8) % 8;
        }
        out.push(v);
    }
    out
}
```

```csharp
static List<int> Enigma(List<int> msg, List<List<int>> rotor, List<int> mirror)
{
    var @out = new List<int>();
    var turn = new List<int> { 0, 0 };
    foreach (int x in msg)
    {
        turn[0] = (turn[0] + 1) % 8;
        if (turn[0] == 0)
        {
            turn[1] = (turn[1] + 1) % 8;
        }
        int v = x;
        for (int r = 0; r < 2; r++)
        {
            v = (rotor[r][(v + turn[r]) % 8] - turn[r] + 8) % 8;
        }
        v = mirror[v];
        for (int r = 1; r >= 0; r--)
        {
            int k = 0;
            while (rotor[r][k] != (v + turn[r]) % 8)
            {
                k++;
            }
            v = (k - turn[r] + 8) % 8;
        }
        @out.Add(v);
    }
    return @out;
}
```
