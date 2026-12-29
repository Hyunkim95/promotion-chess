#!/bin/sh
# Runs the rules' tests natively, without the browser-only files.
set -e
cd "$(dirname "$0")"
export BLOOD_TOOLCHAIN=local PATH="$HOME/.blood/bin:$PATH"
T="${TMPDIR:-/tmp}/body-tests"
mkdir -p "$T/src"
cp src/math.blood src/sculpt.blood src/game.blood src/bots.blood src/sound.blood src/killcam.blood src/shoulder.blood "$T/src/"
for f in "$@"; do cp "$f" "$T/src/"; done
printf 'namespace body\npub const RUBBLE: u32 = 91\npub fn main() -> u8 { 0 }\n' > "$T/src/stub.blood"
printf 'Package {\n    name: "body"\n    toolchain: "0.0.24"\n    entry: "body.main"\n}\n' > "$T/package.blood"
cd "$T"
blood test --release --show-output
