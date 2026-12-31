---
name: 反射法(行きすぎない道の数)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(1)(二項係数)
summary: 線を越えてしまう道を、越えた所から先だけ折り返すと「別の終点への全部の道」になり、引き算で数えられる。
---

## 概要

選挙で A 候補がずっと負けずに開票が終わる並びは何通りか。1887 年、ベルトランがこの問題を出し、アンドレが短い証明を与えた。越えてしまう道を鏡に映すと、必ず別の終点に着く。悪い道の数が、条件のない数え上げに変わるのが美しい。

## 仕組み

1. 条件なしの道の数を、二項係数で求める
2. 線を越える道を、初めて越えた所から先で折り返す
3. 折り返した終点への道の数を引く

## 特性・トレードオフ

- **答え**: C(a+b, b) − C(a+b, b−1)
- **特別な場合**: a = b なら、カタラン数になる

## 実装例

`ballot(4,3)` の結果は `14`(図と同じ入力)。

```python
def choose(n: int, k: int) -> int:
    c = 1
    for i in range(1, k + 1):
        c = c * (n - k + i) // i
    return c


def ballot(a: int, b: int) -> int:
    n = a + b
    all = choose(n, b)
    bad = choose(n, b - 1)
    return all - bad
```

```typescript
function choose(n: number, k: number): number {
  let c = 1;
  for (let i = 1; i <= k; i++) {
    c = Math.floor(c * (n - k + i) / i);
  }
  return c;
}

function ballot(a: number, b: number): number {
  const n = a + b;
  const all = choose(n, b);
  const bad = choose(n, b - 1);
  return all - bad;
}
```

```cpp
int choose(int n, int k) {
    int c = 1;
    for (int i = 1; i <= k; i++) {
        c = c * (n - k + i) / i;
    }
    return c;
}

int ballot(int a, int b) {
    int n = a + b;
    int all = choose(n, b);
    int bad = choose(n, b - 1);
    return all - bad;
}
```

```rust
fn choose(n: i32, k: i32) -> i32 {
    let mut c: i32 = 1;
    for i in 1..=k {
        c = c * (n - k + i) / i;
    }
    c
}

fn ballot(a: i32, b: i32) -> i32 {
    let n = a + b;
    let all = choose(n, b);
    let bad = choose(n, b - 1);
    all - bad
}
```

```csharp
static int Choose(int n, int k)
{
    int c = 1;
    for (int i = 1; i <= k; i++)
    {
        c = c * (n - k + i) / i;
    }
    return c;
}

static int Ballot(int a, int b)
{
    int n = a + b;
    int all = Choose(n, b);
    int bad = Choose(n, b - 1);
    return all - bad;
}
```
