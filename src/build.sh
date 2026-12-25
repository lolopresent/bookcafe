#!/bin/sh
# Joins src/ into the one file that SillyTavern downloads.
cd "$(dirname "$0")/.." && npx esbuild@0 src/panel.js --bundle --format=esm --minify --charset=utf8 --target=es2022 --loader:.css=text --outfile=cafe.js
