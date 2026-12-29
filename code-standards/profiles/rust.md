# Profile: Rust

## Toolchain (Windows without Visual Studio)

- Pin the GNU target in `rust-toolchain.toml`: `channel = "stable-x86_64-pc-windows-gnu"`, components `clippy`, `rustfmt`.
- Put `C:/msys64/mingw64/bin` first on `PATH` in the `justfile`; `dlltool` and `as` come from there. CI needs `msys2/setup-msys2` with `mingw-w64-x86_64-binutils`.
- `link: extra operand` or `Try 'link --help'` means the MSVC target found Git's `link.exe`. Switch to the GNU target.

## Dependencies

- Write all dependencies into `Cargo.toml` at once, then run `cargo generate-lockfile`. Every `cargo add` resolves the index again.
- If resolving hangs: `CARGO_HTTP_MULTIPLEXING=false CARGO_HTTP_TIMEOUT=10 CARGO_NET_RETRY=8`.

## Lints and gates

```toml
[lints.rust]
unsafe_code = "deny"   # allow it in one Win32/FFI module only, with SAFETY comments

[lints.clippy]
all = { level = "deny", priority = -1 }
pedantic = { level = "warn", priority = -1 }
```

- `just check` = `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo check --all-targets`, `cargo test`.
- Never pipe cargo into `tail` or `grep` directly: the pipe hides the exit code. Log to `target/*.log`, print `$?`, then grep.
- `crapper` counts every `?` and match arm. Accept flat dispatch; split anything nested.

## Desktop apps

- Keep the tray or background process free of GUI libraries and open egui windows as a short child process (JSON over stdin/stdout).
- Keep time and OS state out of the logic: pass `now` and an observation struct in, so tests need no clock.
