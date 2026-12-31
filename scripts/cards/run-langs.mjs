// 記事に載せる 5 言語の実装例を実際に動かし、図の処理(TypeScript)と同じ答えになるかを確かめる。
//   node --experimental-strip-types scripts/cards/run-langs.mjs <作業フォルダ> [id か分類のフォルダ…] [--lang=python,rust]
// 必要なもの: Python 3・Rust(rustc)・.NET SDK・Visual C++(vcvars64.bat の場所は環境変数 VCVARS)
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { cardFiles, loadCard, listing } from "./build.mjs";
import { runCard } from "../../src/cards/kit.ts";

const [dirArg, ...rest] = process.argv.slice(2);
const dir = path.resolve(dirArg), want = rest.find((a) => a.startsWith("--lang="))?.slice(7).split(","), only = rest.filter((a) => !a.startsWith("--"));
fs.mkdirSync(dir, { recursive: true });
const VCVARS = process.env.VCVARS ?? "C:\\Program Files\\Microsoft Visual Studio\\18\\Community\\VC\\Auxiliary\\Build\\vcvars64.bat";

const sh = (cmd, args, opt = {}) => new Promise((done) => {
  const p = spawn(cmd, args, { cwd: dir, windowsHide: true, ...opt });
  let out = "", err = "";
  p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
  p.on("error", (e) => done({ code: -1, out, err: String(e) })); p.on("close", (code) => done({ code, out, err }));
});

const lit = (v, t, L) => {
  if (t.k === "arr") return L.arr(v.map((x) => lit(x, t.e, L)), t);
  if (t.k === "str") return L.str(v);
  if (t.k === "ch") return L.ch(v);
  if (t.k === "bool") return L.bool(v);
  if (t.k === "float") return Number.isInteger(v) ? `${v}.0` : String(v);
  return String(v);
};

const cards = [];
for (const f of cardFiles()) {
  if (only.length && !only.includes(f.id) && !only.includes(f.folder)) continue;
  const card = await loadCard(f);
  try { const { langs, main } = listing(f, card); cards.push({ f, card, langs, main, out: runCard(card).out, args: card.input() }); } catch (e) { console.log(`[NG] ${f.id}: ${e.message}`); process.exitCode = 1; }
}
const call = (c, L, em) => `${em.fnName(c.main.name)}(${c.args.map((a, i) => (L.arg ?? ((s) => s))(lit(a, c.main.params[i].type, L), c.main.params[i].type)).join(", ")})`;

const runners = {
  async python() {
    const L = { arr: (v) => `[${v.join(", ")}]`, str: JSON.stringify, ch: JSON.stringify, bool: (b) => (b ? "True" : "False") };
    const body = cards.map((c) => `run(${JSON.stringify(c.f.id)}, ${JSON.stringify(c.langs.python.code)}, ${JSON.stringify(call(c, L, c.langs.python.em))})`);
    fs.writeFileSync(path.join(dir, "all.py"), `import json, sys\nsys.setrecursionlimit(20000)\ndef run(id, src, call):\n    try:\n        ns = {}\n        exec(src, ns)\n        print(id + "\\t" + json.dumps(eval(call, ns)))\n    except Exception as e:\n        print(id + "\\t!" + type(e).__name__ + ": " + str(e))\n${body.join("\n")}\n`);
    return sh("python", ["all.py"]);
  },
  async typescript() {
    const L = { arr: (v) => `[${v.join(", ")}]`, str: JSON.stringify, ch: JSON.stringify, bool: String };
    fs.writeFileSync(path.join(dir, "all.ts"), `const out: string[] = [];\n${cards.map((c) => `{\n${c.langs.typescript.code}\nout.push(${JSON.stringify(c.f.id)} + "\\t" + JSON.stringify(${call(c, L, c.langs.typescript.em)}));\n}`).join("\n")}\nconsole.log(out.join("\\n"));\n`);
    fs.writeFileSync(path.join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "esnext", strict: true, noEmit: true, lib: ["esnext", "dom"], types: [] }, files: ["all.ts"] }));
    const [t, r] = await Promise.all([sh("node", [path.resolve("node_modules/typescript/bin/tsc"), "-p", "tsconfig.json"]), sh("node", ["--no-warnings", "--experimental-strip-types", "all.ts"])]);
    return { code: t.code || r.code, out: r.out, err: t.out + r.err };
  },
  async cpp() {
    const L = { arr: (v) => `{${v.join(", ")}}`, str: JSON.stringify, ch: (c) => (c === "'" || c === "\\" ? `'\\${c}'` : `'${c}'`), bool: String };
    const inc = new Set(["cstdio", "string", "vector", "map", "set"]), ns = cards.map((c, i) => { c.langs.cpp.em.includes.forEach((x) => inc.add(x)); const em = c.langs.cpp.em; return `namespace c${i} {\n${c.langs.cpp.code.replace(/^#include.*\n/gm, "")}\nvoid go() { ${c.main.params.map((p, k) => `${em.typeName(p.type)} a${k} = ${lit(c.args[k], p.type, L)};`).join(" ")} show(${JSON.stringify(c.f.id)}, ${c.main.name}(${c.main.params.map((_, k) => `a${k}`).join(", ")})); }\n}`; });
    const head = `${[...inc].map((i) => `#include <${i}>`).join("\n")}
static void put(bool v) { std::printf(v ? "true" : "false"); }
static void put(char v) { std::printf("\\"%c\\"", v); }
static void put(int v) { std::printf("%d", v); }
static void put(long long v) { std::printf("%lld", v); }
static void put(double v) { std::printf("%.12g", v); }
static void put(const std::string& v) { std::printf("\\"%s\\"", v.c_str()); }
template <class T> static void put(const std::vector<T>& v) { std::printf("["); for (size_t i = 0; i < v.size(); i++) { if (i) std::printf(","); put(T(v[i])); } std::printf("]"); }
template <class T> static void show(const char* id, const T& v) { std::printf("%s\\t", id); put(v); std::printf("\\n"); }
`;
    fs.writeFileSync(path.join(dir, "all.cpp"), `${head}${ns.join("\n")}\nint main() { ${cards.map((_, i) => `c${i}::go();`).join(" ")} }\n`);
    fs.writeFileSync(path.join(dir, "cpp.bat"), `@call "${VCVARS}" >nul\r\n@cl /nologo /std:c++20 /utf-8 /EHsc /Od /W0 /bigobj /MP all.cpp /Fe:all_cpp.exe\r\n`);
    const b = await sh("cmd", ["/c", path.join(dir, "cpp.bat")]);
    return b.code ? { code: b.code, out: "", err: b.out + b.err } : sh(path.join(dir, "all_cpp.exe"), []);
  },
  async rust() {
    const L = { arr: (v) => `vec![${v.join(", ")}]`, str: (s) => `${JSON.stringify(s)}.to_string()`, ch: (c) => (c === "'" || c === "\\" ? `'\\${c}'` : `'${c}'`), bool: String, arg: (s, t) => (["arr", "str", "map", "set"].includes(t.k) ? `&${s}` : s) };
    const typed = (c) => { const em = c.langs.rust.em; return `${em.fnName(c.main.name)}(${c.main.params.map((p, k) => `${["arr", "str"].includes(p.type.k) ? "&" : ""}a${k}`).join(", ")})`; };
    const mods = cards.map((c, i) => `mod c${i} {\n${c.langs.rust.code}\npub fn go() { ${c.main.params.map((p, k) => `let a${k}: ${c.langs.rust.em.typeName(p.type)} = ${lit(c.args[k], p.type, L)};`).join(" ")} crate::show(${JSON.stringify(c.f.id)}, &${typed(c)}); }\n}`);
    fs.writeFileSync(path.join(dir, "all.rs"), `#![allow(warnings)]
trait Put { fn put(&self) -> String; }
impl Put for i32 { fn put(&self) -> String { self.to_string() } }
impl Put for i64 { fn put(&self) -> String { self.to_string() } }
impl Put for f64 { fn put(&self) -> String { format!("{:e}", self) } }
impl Put for bool { fn put(&self) -> String { self.to_string() } }
impl Put for char { fn put(&self) -> String { format!("\\"{}\\"", self) } }
impl Put for String { fn put(&self) -> String { format!("\\"{}\\"", self) } }
impl<T: Put> Put for Vec<T> { fn put(&self) -> String { format!("[{}]", self.iter().map(|x| x.put()).collect::<Vec<_>>().join(",")) } }
fn show<T: Put>(id: &str, v: &T) { println!("{}\\t{}", id, v.put()); }
${mods.join("\n")}
fn main() { ${cards.map((_, i) => `c${i}::go();`).join(" ")} }
`);
    const b = await sh("rustc", ["--edition", "2021", "-C", "debuginfo=0", "-C", "codegen-units=8", "all.rs", "-o", "all_rs.exe"]);
    return b.code ? { code: b.code, out: "", err: b.err } : sh(path.join(dir, "all_rs.exe"), []);
  },
  async csharp() {
    const L = (em) => ({ arr: (v, t) => `new ${em.typeName(t)} { ${v.join(", ")} }`, str: JSON.stringify, ch: (c) => (c === "'" || c === "\\" ? `'\\${c}'` : `'${c}'`), bool: String });
    const cs = path.join(dir, "cs");
    fs.mkdirSync(cs, { recursive: true });
    fs.writeFileSync(path.join(cs, "cs.csproj"), `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net11.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><NoWarn>$(NoWarn);CS0162;CS0219;CS0168</NoWarn><TreatWarningsAsErrors>false</TreatWarningsAsErrors></PropertyGroup></Project>`);
    fs.writeFileSync(path.join(cs, "Program.cs"), `Console.OutputEncoding = System.Text.Encoding.UTF8;
System.Globalization.CultureInfo.CurrentCulture = System.Globalization.CultureInfo.InvariantCulture;
${cards.map((_, i) => `C${i}.Go();`).join(" ")}
static class Out {
  public static string Put(object v) => v switch { bool b => b ? "true" : "false", char c => $"\\"{c}\\"", string s => $"\\"{s}\\"", double d => d.ToString("R"), System.Collections.IEnumerable e => "[" + string.Join(",", e.Cast<object>().Select(Put)) + "]", _ => v.ToString()! };
  public static void Show(string id, object v) => Console.Write(id + "\\t" + Put(v) + "\\n");
}
${cards.map((c, i) => `static class C${i} {\n${c.langs.csharp.code}\npublic static void Go() { Out.Show(${JSON.stringify(c.f.id)}, ${call(c, L(c.langs.csharp.em), c.langs.csharp.em)}); }\n}`).join("\n")}
`);
    const b = await sh("dotnet", ["build", "cs", "-v", "q", "--nologo", "-o", "cs/out"]);
    return b.code ? { code: b.code, out: "", err: b.out + b.err } : sh(path.join(cs, "out", "cs.exe"), []);
  },
};

const near = (a, b) => (Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => near(x, b[i])) : typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)) : a === b);
/** コンパイルの失敗を、どのカードの行かに直す。 */
const blame = (lang, err) => {
  const src = { typescript: "all.ts", cpp: "all.cpp", rust: "all.rs", csharp: "cs/Program.cs" }[lang];
  if (!src) return err.slice(0, 600);
  const L = fs.readFileSync(path.join(dir, src), "utf8").split("\n"), out = new Map(), msgs = err.split("\n");
  msgs.forEach((m, k) => {
    const at = lang === "rust" ? m.match(/--> all\.rs:(\d+)/) : /error/i.test(m) ? m.match(/\((\d+)[,)]/) : null;
    if (!at || (lang === "rust" && !msgs.slice(Math.max(0, k - 1), k).join().includes("error"))) return;
    let i = Number(at[1]) - 1; const line = L[i]?.trim();
    while (i < L.length && !/(?:show|Show|out\.push)\("?/.test(L[i])) i++;
    const id = L[i]?.match(/(?:show|Show|push)\("([^"]+)"/)?.[1] ?? "?";
    if (!out.has(id)) out.set(id, `${line}  ← ${(lang === "rust" ? msgs[k - 1] : m.replace(/^.*?error/i, "error")).trim().slice(0, 170)}`);
  });
  return [...out].map(([id, m]) => `  ${id}: ${m}`).join("\n") || err.slice(0, 900);
};
const names = Object.keys(runners).filter((l) => !want || want.includes(l));
const results = await Promise.all(names.map(async (l) => { const t = Date.now(); const r = await runners[l](); return { l, r, s: ((Date.now() - t) / 1000).toFixed(1) }; }));
let bad = 0;
for (const { l, r, s } of results) {
  if (r.code) { bad++; console.log(`[NG] ${l}: 動かない\n${blame(l, r.err)}`); if (!r.out) continue; }
  const got = new Map(r.out.replace(/\r/g, "").split("\n").filter(Boolean).map((x) => x.split("\t")));
  let ok = 0;
  for (const c of cards) {
    const g = got.get(c.f.id);
    let v; try { v = JSON.parse(g); } catch { v = undefined; }
    if (v !== undefined && near(v, JSON.parse(JSON.stringify(c.out)))) ok++;
    else { bad++; console.log(`[NG] ${c.f.id} (${l}): ${String(g).slice(0, 120)} ≠ ${JSON.stringify(c.out).slice(0, 120)}`); }
  }
  console.log(`${l}: ${ok}/${cards.length} 件が一致(${s} 秒)`);
}
process.exitCode = bad ? 1 : process.exitCode;
