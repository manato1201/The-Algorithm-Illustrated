---
name: RC4ストリーム暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n + 256)(nは出力バイト数)
summary: 256バイトの置換表を鍵でかき混ぜ、疑似乱数バイト列を生成して平文とXORするストリーム暗号。単純で速かったが、弱点が見つかり現在は非推奨。
---

## 概要

RC4 は 1987 年に Ron Rivest が設計したストリーム暗号で、WEP や初期の TLS など広く使われた。状態は 0〜255 の置換表1つだけという単純さが魅力だったが、鍵ストリームの初期バイトに偏りがあることなどが次々に見つかり、現在は新規利用が禁止・非推奨とされている。暗号の歴史と「単純さと安全性は別」という教訓を学ぶ題材である。

## 仕組み

1. KSA(鍵スケジューリング): 置換表 S = [0, 1, …, 255] を、鍵バイトを繰り返し加えて決めた交換相手と入れ替え、256回かき混ぜる
2. PRGA(生成): 添字 i, j を進めながら S[i] と S[j] を交換し、S[(S[i] + S[j]) mod 256] を1バイト出力する
3. 平文と鍵ストリームを XOR すると暗号文、暗号文と XOR すると平文に戻る

## 特性・トレードオフ

- **計算量**: 初期化256ステップの後、1バイトあたり定数時間。メモリは256バイト
- **弱点**: 2バイト目が 0 になる確率が約2/256と偏るなど、統計的な偏りが知られる。WEP では鍵の使い方と組み合わさって致命的になった
- **現在の位置づけ**: TLS では使用禁止。代替は ChaCha20 や AES-GCM

## 使うときの注意

- 同じ鍵で同じ鍵ストリームを再利用すると、2つの暗号文の XOR から平文同士の XOR が漏れる(ストリーム暗号共通の注意)
- 学習・互換性以外の目的で新規採用しない。実装例は空の鍵を想定していない(ゼロ除算やNaNになる。鍵は1バイト以上が前提)

## 実装例(鍵から鍵ストリームをnバイト生成する)

```python
def rc4_keystream(key: bytes, n: int) -> bytes:
    s = list(range(256))
    j = 0
    for i in range(256):
        # KSA: 鍵で置換表をかき混ぜる
        j = (j + s[i] + key[i % len(key)]) & 0xFF
        s[i], s[j] = s[j], s[i]
    out = bytearray()
    i = j = 0
    for _ in range(n):
        # PRGA: 交換しながら1バイトずつ出力
        i = (i + 1) & 0xFF
        j = (j + s[i]) & 0xFF
        s[i], s[j] = s[j], s[i]
        out.append(s[(s[i] + s[j]) & 0xFF])
    return bytes(out)
```

```typescript
function rc4Keystream(key: number[], n: number): number[] {
  const s = Array.from({ length: 256 }, (_, i) => i);
  let j = 0;
  for (let i = 0; i < 256; i++) {
    // KSA: 鍵で置換表をかき混ぜる
    j = (j + s[i] + key[i % key.length]) & 0xff;
    [s[i], s[j]] = [s[j], s[i]];
  }
  const out: number[] = [];
  let i = 0;
  j = 0;
  for (let t = 0; t < n; t++) {
    // PRGA: 交換しながら1バイトずつ出力
    i = (i + 1) & 0xff;
    j = (j + s[i]) & 0xff;
    [s[i], s[j]] = [s[j], s[i]];
    out.push(s[(s[i] + s[j]) & 0xff]);
  }
  return out;
}
```

```cpp
#include <cstdint>
#include <utility>
#include <vector>

std::vector<uint8_t> rc4Keystream(const std::vector<uint8_t>& key, int n) {
    std::vector<int> s(256);
    for (int i = 0; i < 256; i++) s[i] = i;
    int j = 0;
    for (int i = 0; i < 256; i++) {
        // KSA: 鍵で置換表をかき混ぜる
        j = (j + s[i] + key[i % (int)key.size()]) & 0xFF;
        std::swap(s[i], s[j]);
    }
    std::vector<uint8_t> out;
    int i = 0;
    j = 0;
    for (int t = 0; t < n; t++) {
        // PRGA: 交換しながら1バイトずつ出力
        i = (i + 1) & 0xFF;
        j = (j + s[i]) & 0xFF;
        std::swap(s[i], s[j]);
        out.push_back((uint8_t)s[(s[i] + s[j]) & 0xFF]);
    }
    return out;
}
```

```rust
fn rc4_keystream(key: &[u8], n: usize) -> Vec<u8> {
    let mut s: Vec<usize> = (0..256).collect();
    let mut j = 0usize;
    for i in 0..256 {
        // KSA: 鍵で置換表をかき混ぜる
        j = (j + s[i] + key[i % key.len()] as usize) & 0xFF;
        s.swap(i, j);
    }
    let mut out = Vec::with_capacity(n);
    let mut i = 0usize;
    j = 0;
    for _ in 0..n {
        // PRGA: 交換しながら1バイトずつ出力
        i = (i + 1) & 0xFF;
        j = (j + s[i]) & 0xFF;
        s.swap(i, j);
        out.push(s[(s[i] + s[j]) & 0xFF] as u8);
    }
    out
}
```

```csharp
static byte[] Rc4Keystream(byte[] key, int n)
{
    var s = new int[256];
    for (int i = 0; i < 256; i++) s[i] = i;
    int j = 0;
    for (int i = 0; i < 256; i++)
    {
        // KSA: 鍵で置換表をかき混ぜる
        j = (j + s[i] + key[i % key.Length]) & 0xFF;
        (s[i], s[j]) = (s[j], s[i]);
    }
    var outBytes = new byte[n];
    int i2 = 0;
    j = 0;
    for (int t = 0; t < n; t++)
    {
        // PRGA: 交換しながら1バイトずつ出力
        i2 = (i2 + 1) & 0xFF;
        j = (j + s[i2]) & 0xFF;
        (s[i2], s[j]) = (s[j], s[i2]);
        outBytes[t] = (byte)s[(s[i2] + s[j]) & 0xFF];
    }
    return outBytes;
}
```
