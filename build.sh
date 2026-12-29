#!/bin/sh
# Blood to WebAssembly. Needs Blood 0.0.24, Clang and wasm-ld.
set -e
cd "$(dirname "$0")"
mkdir -p out
export BLOOD_TOOLCHAIN=local PATH="$HOME/.blood/bin:$PATH"
blood build body.root --emit cdylib --target wasm32-unknown-unknown -o out/game.wasm
