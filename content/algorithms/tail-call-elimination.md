---
name: 末尾呼び出しの除去
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(1) の場所
summary: 最後に自分を呼ぶだけの関数を、先頭へ戻るくり返しに変え、積み重なりをなくす。
---

## 概要

再帰は分かりやすいが、呼ぶたびに戻り先を積むので、深くなるとあふれてしまう。呼んだ後に何もしないなら、戻り先を覚えておく必要はない。1977 年にスティールは、手続きの呼び出しを「引数を持った飛び先」とみなせると示し、Scheme の約束になった。

## 仕組み

1. 関数の最後の仕事が、自分を呼ぶことだけか確かめる
2. 引数の値を新しいものに書きかえる
3. 呼ぶかわりに、関数の先頭へ戻る

## 特性・トレードオフ

- **場所**: 深さによらず一定
- **なる・ならない**: 「呼んでから足す」形は対象外。足した値を引数で渡せば対象になる

## 実装例

`gcdTail(252,105)` の結果は `21`(図と同じ入力)。

```python
def gcd_tail(a: int, b: int) -> int:
    x = a
    y = b
    while y != 0:
        r = x % y
        x = y
        y = r
    return x
```

```typescript
function gcdTail(a: number, b: number): number {
  let x = a;
  let y = b;
  while (y !== 0) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x;
}
```

```cpp
int gcdTail(int a, int b) {
    int x = a;
    int y = b;
    while (y != 0) {
        int r = x % y;
        x = y;
        y = r;
    }
    return x;
}
```

```rust
fn gcd_tail(a: i32, b: i32) -> i32 {
    let mut x = a;
    let mut y = b;
    while y != 0 {
        let r = x % y;
        x = y;
        y = r;
    }
    x
}
```

```csharp
static int GcdTail(int a, int b)
{
    int x = a;
    int y = b;
    while (y != 0)
    {
        int r = x % y;
        x = y;
        y = r;
    }
    return x;
}
```
