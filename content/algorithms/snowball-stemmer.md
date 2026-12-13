---
name: Snowballステマー(英語Porter2)
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(n)(n文字の単語1つあたり)
summary: R1・R2という領域の概念と段階的な接尾辞規則で英単語を語幹化する、Porter法の後継として設計されたステミング手法。
---

## 概要

[Porterのステミング](/algorithms/porter-stemming)は英語の語幹抽出の定番だが、規則の例外処理が場当たり的だった。Snowballは同じ作者がステミング規則を記述する言語として設計し、その英語用アルゴリズム(Porter2)は、単語内の領域R1・R2を定義して「接尾辞が領域の中にあるときだけ書き換える」という一貫した条件で規則を整理した。検索エンジンの索引作成などで、活用形の違いを吸収するために使われる。

## 仕組み

1. **領域R1・R2**: R1は「母音の直後にある最初の子音の次」から始まる部分、R2はR1の中で同様に定義される部分。短い語幹を壊さないための安全装置になる。ただしgener-、commun-、arsen-で始まる語ではR1の開始位置に例外規定がある(下の実装にも入っている)
2. **Step 0〜1**: アポストロフィの除去、複数形(-sses、-ies、-s)、過去形・進行形(-eed、-ed、-ing)の処理、語末のyのi化を行う
3. **Step 2〜4**: -ational→-ate、-fulness→-fulのような派生接尾辞の置換・削除を、R1/R2の条件付きで段階的に適用する。各ステップでは最長一致の接尾辞だけを対象にする
4. **Step 5**: 語末のeを領域と短音節の条件で、語末の二重のlをR2の条件で整理する。例外形(sky、newsなど語幹化しない語や、skies→skyのような不規則形)は最初に引く

## 特性・トレードオフ

- **計算量**: 単語長に対して線形。辞書引きが不要で高速
- **Porter法との違い**: 領域の概念により短い単語での過剰な切り詰めが抑えられ、例外も整理されている
- **言語ごとの規則**: Snowballは言語ごとに規則セットを持ち、英語以外にも多くの言語版がある
- **使いどころ**: 全文検索の索引・クエリ双方への適用、文書分類の前処理

## 使うときの注意

- 語幹は実在する単語とは限らない(relational→relat)。表示用ではなく照合用に使うこと
- 索引側とクエリ側で同じステマーを使うこと。片側だけだと一致しなくなる

## 実装例

英語Snowball(Porter2)の規則を実装し、caresses→caress、relational→relat、generously→generousのような変換を行う。

```python
EXCEPTIONS = {
    "skis": "ski", "skies": "sky", "dying": "die", "lying": "lie",
    "tying": "tie", "idly": "idl", "gently": "gentl", "ugly": "ugli",
    "early": "earli", "only": "onli", "singly": "singl", "sky": "sky",
    "news": "news", "howe": "howe", "atlas": "atlas", "cosmos": "cosmos",
    "bias": "bias", "andes": "andes",
}


def snowball_stem(word: str) -> str:
    if word in EXCEPTIONS:
        return EXCEPTIONS[word]
    if len(word) <= 2:
        return word
    # 子音として扱う y を Y に印付けする
    w = "".join(
        "Y" if ch == "y" and (i == 0 or word[i - 1] in "aeiouy") else ch
        for i, ch in enumerate(word)
    )
    is_vowel = lambda s, i: s[i] in "aeiouy"

    def region_start(s, frm):
        for i in range(max(1, frm + 1), len(s)):
            if not is_vowel(s, i) and is_vowel(s, i - 1):
                return i + 1
        return len(s)

    if w.startswith(("gener", "arsen")):
        r1 = 5
    elif w.startswith("commun"):
        r1 = 6
    else:
        r1 = region_start(w, 0)
    r2 = region_start(w, r1)

    def short_syllable(s, end):
        if end >= 3:
            a = end - 3
            return (not is_vowel(s, a) and is_vowel(s, a + 1)
                    and not is_vowel(s, a + 2) and s[a + 2] not in "wxY")
        return end == 2 and is_vowel(s, 0) and not is_vowel(s, 1)

    # Step 0
    for suf in ("'s'", "'s", "'"):
        if w.endswith(suf):
            w = w[:-len(suf)]
            break
    # Step 1a
    if w.endswith("sses"):
        w = w[:-4] + "ss"
    elif w.endswith(("ied", "ies")):
        stem = w[:-3]
        w = stem + ("i" if len(stem) > 1 else "ie")
    elif w.endswith(("us", "ss")):
        pass
    elif w.endswith("s"):
        if any(is_vowel(w, i) for i in range(len(w) - 2)):
            w = w[:-1]
    # Step 1b
    handled = False
    for suf in ("eedly", "eed"):
        if w.endswith(suf):
            if len(w) - len(suf) >= r1:
                w = w[:-len(suf)] + "ee"
            handled = True
            break
    if not handled:
        for suf in ("ingly", "edly", "ing", "ed"):
            if w.endswith(suf):
                stem = w[:-len(suf)]
                if any(is_vowel(stem, i) for i in range(len(stem))):
                    w = stem
                    if w.endswith(("at", "bl", "iz")):
                        w += "e"
                    elif w.endswith(("bb", "dd", "ff", "gg", "mm",
                                     "nn", "pp", "rr", "tt")):
                        w = w[:-1]
                    elif r1 >= len(w) and short_syllable(w, len(w)):
                        w += "e"
                break
    # Step 1c
    if w.endswith(("y", "Y")) and len(w) > 2 and not is_vowel(w, len(w) - 2):
        w = w[:-1] + "i"

    def table_step(table, region, cond=None):
        nonlocal w
        for suf, repl in sorted(table, key=lambda p: -len(p[0])):
            if w.endswith(suf):
                if len(w) - len(suf) >= region and (cond is None or cond(suf, w)):
                    w = w[:-len(suf)] + repl
                return

    table_step(
        [("ational", "ate"), ("tional", "tion"), ("enci", "ence"),
         ("anci", "ance"), ("abli", "able"), ("entli", "ent"),
         ("izer", "ize"), ("ization", "ize"), ("alli", "al"),
         ("fulness", "ful"), ("ousli", "ous"), ("ousness", "ous"),
         ("alness", "al"), ("iviti", "ive"), ("biliti", "ble"),
         ("fulli", "ful"), ("lessli", "less"), ("logi", "log")],
        r1, lambda suf, s: suf != "logi" or s[-5] == "l")
    table_step(
        [("ational", "ate"), ("tional", "tion"), ("alize", "al"),
         ("icate", "ic"), ("iciti", "ic"), ("ical", "ic"),
         ("ness", ""), ("ful", "")], r1)
    if w.endswith("ative") and len(w) - 5 >= r2:
        w = w[:-5]
    table_step(
        [(s, "") for s in ("al", "ance", "ence", "er", "ic", "able",
                           "ible", "ant", "ement", "ment", "ent", "ion",
                           "ism", "ate", "iti", "ous", "ive", "ize")],
        r2, lambda suf, s: suf != "ion" or s[-4] in "st")
    # Step 5
    if w.endswith("e"):
        e_pos = len(w) - 1
        if e_pos >= r2 or (e_pos >= r1 and not short_syllable(w, e_pos)):
            w = w[:-1]
    elif w.endswith("ll") and len(w) - 1 >= r2:
        w = w[:-1]
    return w.replace("Y", "y")
```

```typescript
const EXCEPTIONS: Record<string, string> = {
  skis: "ski", skies: "sky", dying: "die", lying: "lie", tying: "tie",
  idly: "idl", gently: "gentl", ugly: "ugli", early: "earli", only: "onli",
  singly: "singl", sky: "sky", news: "news", howe: "howe", atlas: "atlas",
  cosmos: "cosmos", bias: "bias", andes: "andes",
};
function snowballStem(word: string): string {
  if (EXCEPTIONS[word]) return EXCEPTIONS[word];
  if (word.length <= 2) return word;
  // 子音として扱う y を Y に印付けする
  let w = "";
  for (let i = 0; i < word.length; i++) {
    w += word[i] === "y" && (i === 0 || "aeiouy".includes(word[i - 1])) ? "Y" : word[i];
  }
  const isVowel = (s: string, i: number): boolean => "aeiouy".includes(s[i]);
  const regionStart = (s: string, from: number): number => {
    for (let i = Math.max(1, from + 1); i < s.length; i++) {
      if (!isVowel(s, i) && isVowel(s, i - 1)) return i + 1;
    }
    return s.length;
  };
  let r1: number;
  if (w.startsWith("gener") || w.startsWith("arsen")) r1 = 5;
  else if (w.startsWith("commun")) r1 = 6;
  else r1 = regionStart(w, 0);
  const r2 = regionStart(w, r1);
  const shortSyllable = (s: string, end: number): boolean => {
    if (end >= 3) {
      const a = end - 3;
      return !isVowel(s, a) && isVowel(s, a + 1) && !isVowel(s, a + 2) && !"wxY".includes(s[a + 2]);
    }
    return end === 2 && isVowel(s, 0) && !isVowel(s, 1);
  };
  // Step 0
  for (const suf of ["'s'", "'s", "'"]) {
    if (w.endsWith(suf)) {
      w = w.slice(0, -suf.length);
      break; } }
  // Step 1a
  if (w.endsWith("sses")) w = `${w.slice(0, -4)}ss`;
  else if (w.endsWith("ied") || w.endsWith("ies")) {
    const stem = w.slice(0, -3);
    w = stem + (stem.length > 1 ? "i" : "ie");
  } else if (w.endsWith("us") || w.endsWith("ss")) {
    // 何もしない
  } else if (w.endsWith("s")) {
    let hasVowel = false;
    for (let i = 0; i < w.length - 2; i++) if (isVowel(w, i)) hasVowel = true;
    if (hasVowel) w = w.slice(0, -1);
  }
  // Step 1b
  let handled = false;
  for (const suf of ["eedly", "eed"]) {
    if (w.endsWith(suf)) {
      if (w.length - suf.length >= r1) w = `${w.slice(0, -suf.length)}ee`;
      handled = true;
      break; } }
  if (!handled) {
    for (const suf of ["ingly", "edly", "ing", "ed"]) {
      if (w.endsWith(suf)) {
        const stem = w.slice(0, -suf.length);
        if ([...stem].some((_, i) => isVowel(stem, i))) {
          w = stem;
          if (/(at|bl|iz)$/.test(w)) w += "e";
          else if (/(bb|dd|ff|gg|mm|nn|pp|rr|tt)$/.test(w)) w = w.slice(0, -1);
          else if (r1 >= w.length && shortSyllable(w, w.length)) w += "e";
        } break;
      } } }
  // Step 1c
  if ((w.endsWith("y") || w.endsWith("Y")) && w.length > 2 && !isVowel(w, w.length - 2)) {
    w = `${w.slice(0, -1)}i`;
  }
  const tableStep = (
    table: [string, string][],
    region: number,
    cond?: (suf: string, s: string) => boolean,
  ): void => {
    const sorted = [...table].sort((a, b) => b[0].length - a[0].length);
    for (const [suf, repl] of sorted) {
      if (w.endsWith(suf)) {
        if (w.length - suf.length >= region && (cond === undefined || cond(suf, w))) {
          w = w.slice(0, -suf.length) + repl;
        } return;
      } } };
  tableStep(
    [["ational", "ate"], ["tional", "tion"], ["enci", "ence"], ["anci", "ance"],
     ["abli", "able"], ["entli", "ent"], ["izer", "ize"], ["ization", "ize"],
     ["alli", "al"], ["fulness", "ful"], ["ousli", "ous"], ["ousness", "ous"],
     ["alness", "al"], ["iviti", "ive"], ["biliti", "ble"], ["fulli", "ful"],
     ["lessli", "less"], ["logi", "log"]],
    r1, (suf, s) => suf !== "logi" || s[s.length - 5] === "l",
  ); tableStep(
    [["ational", "ate"], ["tional", "tion"], ["alize", "al"], ["icate", "ic"],
     ["iciti", "ic"], ["ical", "ic"], ["ness", ""], ["ful", ""]],
    r1, );
  if (w.endsWith("ative") && w.length - 5 >= r2) w = w.slice(0, -5);
  tableStep(
    ["al", "ance", "ence", "er", "ic", "able", "ible", "ant", "ement", "ment",
     "ent", "ion", "ism", "ate", "iti", "ous", "ive", "ize"].map(
      (s): [string, string] => [s, ""],
    ),
    r2, (suf, s) => suf !== "ion" || "st".includes(s[s.length - 4]),
  );
  // Step 5
  if (w.endsWith("e")) {
    const ePos = w.length - 1;
    if (ePos >= r2 || (ePos >= r1 && !shortSyllable(w, ePos))) w = w.slice(0, -1);
  } else if (w.endsWith("ll") && w.length - 1 >= r2) {
    w = w.slice(0, -1);
  }
  return w.replace(/Y/g, "y");
}
```

```cpp
#include <algorithm>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
static bool endsWith(const std::string& s, const std::string& suf) {
    return s.size() >= suf.size() &&
           s.compare(s.size() - suf.size(), suf.size(), suf) == 0;
} std::string snowballStem(const std::string& word) {
    static const std::unordered_map<std::string, std::string> exceptions = {
        {"skis", "ski"}, {"skies", "sky"}, {"dying", "die"}, {"lying", "lie"},
        {"tying", "tie"}, {"idly", "idl"}, {"gently", "gentl"}, {"ugly", "ugli"},
        {"early", "earli"}, {"only", "onli"}, {"singly", "singl"}, {"sky", "sky"},
        {"news", "news"}, {"howe", "howe"}, {"atlas", "atlas"},
        {"cosmos", "cosmos"}, {"bias", "bias"}, {"andes", "andes"},
    }; auto ex = exceptions.find(word);
    if (ex != exceptions.end()) return ex->second;
    if (word.size() <= 2) return word;
    // 子音として扱う y を Y に印付けする
    std::string w = word;
    for (size_t i = 0; i < w.size(); i++) { if (w[i] == 'y' &&
            (i == 0 || std::string("aeiouy").find(word[i - 1]) != std::string::npos))
            w[i] = 'Y'; } auto isVowel = [](const std::string& s, int i) {
        return std::string("aeiouy").find(s[i]) != std::string::npos;
    }; auto regionStart = [&](const std::string& s, int from) {
        for (int i = std::max(1, from + 1); i < (int)s.size(); i++) {
            if (!isVowel(s, i) && isVowel(s, i - 1)) return i + 1;
        } return (int)s.size(); }; int r1;
    if (w.rfind("gener", 0) == 0 || w.rfind("arsen", 0) == 0) r1 = 5;
    else if (w.rfind("commun", 0) == 0) r1 = 6;
    else r1 = regionStart(w, 0); int r2 = regionStart(w, r1);
    auto shortSyllable = [&](const std::string& s, int end) {
        if (end >= 3) { int a = end - 3;
            return !isVowel(s, a) && isVowel(s, a + 1) && !isVowel(s, a + 2) &&
                   std::string("wxY").find(s[a + 2]) == std::string::npos;
        } return end == 2 && isVowel(s, 0) && !isVowel(s, 1); };
    // Step 0
    for (const char* suf : {"'s'", "'s", "'"}) {
        if (endsWith(w, suf)) {
            w = w.substr(0, w.size() - std::string(suf).size());
            break; } }
    // Step 1a
    if (endsWith(w, "sses")) w = w.substr(0, w.size() - 4) + "ss";
    else if (endsWith(w, "ied") || endsWith(w, "ies")) {
        std::string stem = w.substr(0, w.size() - 3);
        w = stem + (stem.size() > 1 ? "i" : "ie");
    } else if (endsWith(w, "us") || endsWith(w, "ss")) {
        // 何もしない
    } else if (endsWith(w, "s")) { bool hasVowel = false;
        for (int i = 0; i < (int)w.size() - 2; i++)
            if (isVowel(w, i)) hasVowel = true;
        if (hasVowel) w.pop_back(); }
    // Step 1b
    bool handled = false;
    for (const char* suf : {"eedly", "eed"}) {
        if (endsWith(w, suf)) {
            if ((int)w.size() - (int)std::string(suf).size() >= r1)
                w = w.substr(0, w.size() - std::string(suf).size()) + "ee";
            handled = true; break; } } if (!handled) {
        for (const char* suf : {"ingly", "edly", "ing", "ed"}) {
            if (endsWith(w, suf)) {
                std::string stem = w.substr(0, w.size() - std::string(suf).size());
                bool hasVowel = false;
                for (int i = 0; i < (int)stem.size(); i++)
                    if (isVowel(stem, i)) hasVowel = true;
                if (hasVowel) { w = stem;
                    if (endsWith(w, "at") || endsWith(w, "bl") || endsWith(w, "iz"))
                        w += "e";
                    else if (w.size() >= 2 && w.back() == w[w.size() - 2] &&
                             std::string("bdfgmnprt").find(w.back()) !=
                                 std::string::npos) w.pop_back();
                    else if (r1 >= (int)w.size() && shortSyllable(w, (int)w.size()))
                        w += "e"; } break; } } }
    // Step 1c
    if ((endsWith(w, "y") || endsWith(w, "Y")) && w.size() > 2 &&
        !isVowel(w, (int)w.size() - 2)) { w.back() = 'i'; }
    auto tableStep = [&](std::vector<std::pair<std::string, std::string>> table,
                         int region, int condKind) {
        std::sort(table.begin(), table.end(),
                  [](const auto& a, const auto& b) {
                      return a.first.size() > b.first.size(); });
        for (const auto& [suf, repl] : table) {
            if (endsWith(w, suf)) { bool cond = true;
                if (condKind == 1 && suf == "logi")
                    cond = w[w.size() - 5] == 'l';
                if (condKind == 2 && suf == "ion")
                    cond = w[w.size() - 4] == 's' || w[w.size() - 4] == 't';
                if ((int)w.size() - (int)suf.size() >= region && cond)
                    w = w.substr(0, w.size() - suf.size()) + repl; return; } } };
    tableStep({{"ational", "ate"}, {"tional", "tion"}, {"enci", "ence"},
               {"anci", "ance"}, {"abli", "able"}, {"entli", "ent"},
               {"izer", "ize"}, {"ization", "ize"}, {"alli", "al"},
               {"fulness", "ful"}, {"ousli", "ous"}, {"ousness", "ous"},
               {"alness", "al"}, {"iviti", "ive"}, {"biliti", "ble"},
               {"fulli", "ful"}, {"lessli", "less"}, {"logi", "log"}},
              r1, 1);
    tableStep({{"ational", "ate"}, {"tional", "tion"}, {"alize", "al"},
               {"icate", "ic"}, {"iciti", "ic"}, {"ical", "ic"},
               {"ness", ""}, {"ful", ""}}, r1, 0);
    if (endsWith(w, "ative") && (int)w.size() - 5 >= r2)
        w = w.substr(0, w.size() - 5);
    std::vector<std::pair<std::string, std::string>> step4;
    for (const char* suf : {"al", "ance", "ence", "er", "ic", "able", "ible",
                            "ant", "ement", "ment", "ent", "ion", "ism", "ate",
                            "iti", "ous", "ive", "ize"})
        step4.push_back({suf, ""}); tableStep(step4, r2, 2);
    // Step 5
    if (endsWith(w, "e")) { int ePos = (int)w.size() - 1;
        if (ePos >= r2 || (ePos >= r1 && !shortSyllable(w, ePos))) w.pop_back();
    } else if (endsWith(w, "ll") && (int)w.size() - 1 >= r2) {
        w.pop_back(); } for (char& ch : w)
        if (ch == 'Y') ch = 'y'; return w; }
```

```rust
use std::collections::HashMap;
fn snowball_stem(word: &str) -> String {
    let exceptions: HashMap<&str, &str> = [
        ("skis", "ski"), ("skies", "sky"), ("dying", "die"), ("lying", "lie"),
        ("tying", "tie"), ("idly", "idl"), ("gently", "gentl"), ("ugly", "ugli"),
        ("early", "earli"), ("only", "onli"), ("singly", "singl"), ("sky", "sky"),
        ("news", "news"), ("howe", "howe"), ("atlas", "atlas"),
        ("cosmos", "cosmos"), ("bias", "bias"), ("andes", "andes"),
    ] .into_iter() .collect();
    if let Some(&stem) = exceptions.get(word) {
        return stem.to_string();
    } if word.len() <= 2 {
        return word.to_string(); }
    // 子音として扱う y を Y に印付けする
    let orig: Vec<char> = word.chars().collect();
    let mut w: String = orig
        .iter() .enumerate() .map(|(i, &ch)| {
            if ch == 'y' && (i == 0 || "aeiouy".contains(orig[i - 1])) {
                'Y' } else { ch } }) .collect();
    let is_vowel = |s: &str, i: usize| "aeiouy".contains(s.as_bytes()[i] as char);
    let region_start = |s: &str, from: usize| -> usize {
        for i in (from + 1).max(1)..s.len() {
            if !is_vowel(s, i) && is_vowel(s, i - 1) {
                return i + 1; } } s.len() };
    let r1 = if w.starts_with("gener") || w.starts_with("arsen") {
        5 } else if w.starts_with("commun") {
        6 } else { region_start(&w, 0) };
    let r2 = region_start(&w, r1);
    let short_syllable = |s: &str, end: usize| -> bool {
        if end >= 3 { let a = end - 3;
            !is_vowel(s, a) && is_vowel(s, a + 1) && !is_vowel(s, a + 2)
                && !"wxY".contains(s.as_bytes()[a + 2] as char)
        } else {
            end == 2 && is_vowel(s, 0) && !is_vowel(s, 1)
        } };
    // Step 0
    for suf in ["'s'", "'s", "'"] {
        if w.ends_with(suf) {
            w.truncate(w.len() - suf.len());
            break; } }
    // Step 1a
    if w.ends_with("sses") {
        w = format!("{}ss", &w[..w.len() - 4]);
    } else if w.ends_with("ied") || w.ends_with("ies") {
        let stem = &w[..w.len() - 3];
        w = format!("{}{}", stem, if stem.len() > 1 { "i" } else { "ie" });
    } else if w.ends_with("us") || w.ends_with("ss") {
        // 何もしない
    } else if w.ends_with('s') {
        if (0..w.len().saturating_sub(2)).any(|i| is_vowel(&w, i)) {
            w.pop(); } }
    // Step 1b
    let mut handled = false;
    for suf in ["eedly", "eed"] {
        if w.ends_with(suf) {
            if w.len() - suf.len() >= r1 {
                w = format!("{}ee", &w[..w.len() - suf.len()]);
            } handled = true;
            break; } } if !handled {
        for suf in ["ingly", "edly", "ing", "ed"] {
            if w.ends_with(suf) {
                let stem = w[..w.len() - suf.len()].to_string();
                if (0..stem.len()).any(|i| is_vowel(&stem, i)) {
                    w = stem;
                    if w.ends_with("at") || w.ends_with("bl") || w.ends_with("iz") {
                        w.push('e');
                    } else if ["bb", "dd", "ff", "gg", "mm", "nn", "pp", "rr", "tt"]
                        .iter() .any(|d| w.ends_with(d))
                    { w.pop();
                    } else if r1 >= w.len() && short_syllable(&w, w.len()) {
                        w.push('e'); } } break; } } }
    // Step 1c
    if (w.ends_with('y') || w.ends_with('Y')) && w.len() > 2
        && !is_vowel(&w, w.len() - 2)
    { w.pop(); w.push('i'); }
    fn table_step(w: &mut String, table: &[(&str, &str)], region: usize, cond: u8) {
        let mut sorted: Vec<(&str, &str)> = table.to_vec();
        sorted.sort_by_key(|(suf, _)| std::cmp::Reverse(suf.len()));
        for (suf, repl) in sorted {
            if w.ends_with(suf) {
                let ok = match cond {
                    1 if suf == "logi" => w.as_bytes()[w.len() - 5] == b'l',
                    2 if suf == "ion" => {
                        matches!(w.as_bytes()[w.len() - 4], b's' | b't')
                    } _ => true, };
                if w.len() - suf.len() >= region && ok {
                    *w = format!("{}{}", &w[..w.len() - suf.len()], repl);
                } return; } } } table_step(&mut w, &[
        ("ational", "ate"), ("tional", "tion"), ("enci", "ence"),
        ("anci", "ance"), ("abli", "able"), ("entli", "ent"),
        ("izer", "ize"), ("ization", "ize"), ("alli", "al"),
        ("fulness", "ful"), ("ousli", "ous"), ("ousness", "ous"),
        ("alness", "al"), ("iviti", "ive"), ("biliti", "ble"),
        ("fulli", "ful"), ("lessli", "less"), ("logi", "log"),
    ], r1, 1); table_step(&mut w, &[
        ("ational", "ate"), ("tional", "tion"), ("alize", "al"),
        ("icate", "ic"), ("iciti", "ic"), ("ical", "ic"),
        ("ness", ""), ("ful", ""), ], r1, 0);
    if w.ends_with("ative") && w.len() - 5 >= r2 {
        w.truncate(w.len() - 5); }
    let step4: Vec<(&str, &str)> = [
        "al", "ance", "ence", "er", "ic", "able", "ible", "ant", "ement",
        "ment", "ent", "ion", "ism", "ate", "iti", "ous", "ive", "ize",
    ] .iter() .map(|s| (*s, "")) .collect();
    table_step(&mut w, &step4, r2, 2);
    // Step 5
    if w.ends_with('e') {
        let e_pos = w.len() - 1;
        if e_pos >= r2 || (e_pos >= r1 && !short_syllable(&w, e_pos)) {
            w.pop(); }
    } else if w.ends_with("ll") && w.len() - 1 >= r2 {
        w.pop(); } w.replace('Y', "y") }
```

```csharp
using System;
using System.Collections.Generic;
static class Snowball {
    static readonly Dictionary<string, string> Exceptions = new()
    {
        ["skis"] = "ski", ["skies"] = "sky", ["dying"] = "die",
        ["lying"] = "lie", ["tying"] = "tie", ["idly"] = "idl",
        ["gently"] = "gentl", ["ugly"] = "ugli", ["early"] = "earli",
        ["only"] = "onli", ["singly"] = "singl", ["sky"] = "sky",
        ["news"] = "news", ["howe"] = "howe", ["atlas"] = "atlas",
        ["cosmos"] = "cosmos", ["bias"] = "bias", ["andes"] = "andes",
    }; public static string Stem(string word) {
        if (Exceptions.TryGetValue(word, out string ex)) return ex;
        if (word.Length <= 2) return word;
        // 子音として扱う y を Y に印付けする
        var chars = word.ToCharArray();
        for (int i = 0; i < chars.Length; i++) {
            if (chars[i] == 'y' && (i == 0 || "aeiouy".Contains(word[i - 1])))
                chars[i] = 'Y'; }
        string w = new string(chars);
        bool IsVowel(string s, int i) => "aeiouy".Contains(s[i]);
        int RegionStart(string s, int from) {
            for (int i = Math.Max(1, from + 1); i < s.Length; i++)
            {
                if (!IsVowel(s, i) && IsVowel(s, i - 1)) return i + 1;
            } return s.Length; }
        int r1 = w.StartsWith("gener") || w.StartsWith("arsen") ? 5
            : w.StartsWith("commun") ? 6 : RegionStart(w, 0);
        int r2 = RegionStart(w, r1);
        bool ShortSyllable(string s, int end)
        { if (end >= 3) { int a = end - 3;
                return !IsVowel(s, a) && IsVowel(s, a + 1) && !IsVowel(s, a + 2)
                    && !"wxY".Contains(s[a + 2]); }
            return end == 2 && IsVowel(s, 0) && !IsVowel(s, 1);
        }
        // Step 0
        foreach (string suf in new[] { "'s'", "'s", "'" })
        { if (w.EndsWith(suf))
            { w = w[..^suf.Length]; break; } }
        // Step 1a
        if (w.EndsWith("sses")) w = w[..^4] + "ss";
        else if (w.EndsWith("ied") || w.EndsWith("ies"))
        { string stem = w[..^3];
            w = stem + (stem.Length > 1 ? "i" : "ie");
        }
        else if (w.EndsWith("us") || w.EndsWith("ss")) { }
        else if (w.EndsWith("s"))
        { bool hasVowel = false;
            for (int i = 0; i < w.Length - 2; i++)
                if (IsVowel(w, i)) hasVowel = true;
            if (hasVowel) w = w[..^1]; }
        // Step 1b
        bool handled = false;
        foreach (string suf in new[] { "eedly", "eed" })
        { if (w.EndsWith(suf)) {
                if (w.Length - suf.Length >= r1) w = w[..^suf.Length] + "ee";
                handled = true; break; } } if (!handled) {
            foreach (string suf in new[] { "ingly", "edly", "ing", "ed" })
            { if (!w.EndsWith(suf)) continue;
                string stem = w[..^suf.Length];
                bool hasVowel = false;
                for (int i = 0; i < stem.Length; i++)
                    if (IsVowel(stem, i)) hasVowel = true;
                if (hasVowel) { w = stem;
                    if (w.EndsWith("at") || w.EndsWith("bl") || w.EndsWith("iz"))
                        w += "e";
                    else if (w.Length >= 2 && w[^1] == w[^2] &&
                             "bdfgmnprt".Contains(w[^1])) w = w[..^1];
                    else if (r1 >= w.Length && ShortSyllable(w, w.Length))
                        w += "e"; } break; } }
        // Step 1c
        if ((w.EndsWith("y") || w.EndsWith("Y")) && w.Length > 2 &&
            !IsVowel(w, w.Length - 2))
        { w = w[..^1] + "i"; }
        void TableStep((string, string)[] table, int region, int condKind)
        {
            var sorted = ((string, string)[])table.Clone();
            Array.Sort(sorted, (a, b) => b.Item1.Length.CompareTo(a.Item1.Length));
            foreach (var (suf, repl) in sorted)
            { if (!w.EndsWith(suf)) continue;
                bool cond = true;
                if (condKind == 1 && suf == "logi") cond = w[^5] == 'l';
                if (condKind == 2 && suf == "ion")
                    cond = w[^4] == 's' || w[^4] == 't';
                if (w.Length - suf.Length >= region && cond)
                    w = w[..^suf.Length] + repl;
                return; } } TableStep(new[] {
            ("ational", "ate"), ("tional", "tion"), ("enci", "ence"),
            ("anci", "ance"), ("abli", "able"), ("entli", "ent"),
            ("izer", "ize"), ("ization", "ize"), ("alli", "al"),
            ("fulness", "ful"), ("ousli", "ous"), ("ousness", "ous"),
            ("alness", "al"), ("iviti", "ive"), ("biliti", "ble"),
            ("fulli", "ful"), ("lessli", "less"), ("logi", "log"),
        }, r1, 1); TableStep(new[] {
            ("ational", "ate"), ("tional", "tion"), ("alize", "al"),
            ("icate", "ic"), ("iciti", "ic"), ("ical", "ic"),
            ("ness", ""), ("ful", ""), }, r1, 0);
        if (w.EndsWith("ative") && w.Length - 5 >= r2) w = w[..^5];
        var step4 = new List<(string, string)>();
        foreach (string suf in new[] {
            "al", "ance", "ence", "er", "ic", "able", "ible", "ant",
            "ement", "ment", "ent", "ion", "ism", "ate", "iti", "ous",
            "ive", "ize", }) step4.Add((suf, ""));
        TableStep(step4.ToArray(), r2, 2);
        // Step 5
        if (w.EndsWith("e")) {
            int ePos = w.Length - 1;
            if (ePos >= r2 || (ePos >= r1 && !ShortSyllable(w, ePos)))
                w = w[..^1]; }
        else if (w.EndsWith("ll") && w.Length - 1 >= r2)
        { w = w[..^1]; }
        return w.Replace('Y', 'y'); } }
```
