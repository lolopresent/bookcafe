#!/bin/sh
# cafe.js is the screen itself; chip.js and book.js are the two looks. SillyTavern downloads cafe.js and the chosen look.
cd "$(dirname "$0")/.." || exit 1
B="${ESBUILD:-npx esbuild@0}"
for f in panel:cafe chip:chip book:book; do
  $B "src/${f%%:*}.js" --bundle --format=esm --minify --charset=utf8 --target=es2022 --loader:.css=text --outfile="${f##*:}.js" || exit 1
done
