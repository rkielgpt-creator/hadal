#!/bin/bash
# far -t 12 -a emscripten -g src/audio "bash tools/opus/build.sh"     libopus (Debian's source of it, BSD) as WebAssembly with the decoder alone, into src/audio/opus_code.js
# Not one instruction that a phone of 2021 would not know: no SIMD, no threads. Prints how fast it is here.
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp -d); cd "$T"
sudo sed -i 's/^Types: deb$/Types: deb deb-src/' /etc/apt/sources.list.d/*.sources; sudo apt-get update -qq > /dev/null 2>&1 || true
apt-get source -qq opus > /dev/null 2>&1; cd opus-*/; V=$(basename "$PWD")
list() { sed -e ':a' -e '/\\$/N; s/\\\n//; ta' "$1" | sed -n "s/^$2 *= *//p"; }
C="$(list opus_sources.mk OPUS_SOURCES) $(list opus_sources.mk OPUS_SOURCES_FLOAT) $(list celt_sources.mk CELT_SOURCES) $(list silk_sources.mk SILK_SOURCES) $(list silk_sources.mk SILK_SOURCES_FLOAT)"
emcc -O3 -flto -fno-math-errno -DNDEBUG -DOPUS_BUILD -DVAR_ARRAYS -DHAVE_LRINTF -DHAVE_LRINT -DPACKAGE_VERSION='"'"$V"'"' -Iinclude -Icelt -Isilk -Isilk/float -Isrc -I. \
  $C "$R/tools/opus/decode.c" -o "$T/opus.wasm" -sSTANDALONE_WASM=1 --no-entry -sFILESYSTEM=0 -sALLOW_MEMORY_GROWTH=0 -sINITIAL_MEMORY=1048576 -sSTACK_SIZE=262144 -sSUPPORT_LONGJMP=0 -Wl,--strip-all 2> "$T/log.txt" || { tail -30 "$T/log.txt"; exit 1; }
node - "$T/opus.wasm" "$R/src/audio/opus_code.js" "$V" <<'J'
const fs = require('fs'), [, , from, to, v] = process.argv, b = fs.readFileSync(from), m = new WebAssembly.Module(b);
console.log(b.length + ' bytes; asks for ' + JSON.stringify(WebAssembly.Module.imports(m).map(i => i.module + '.' + i.name)) + '; has ' + WebAssembly.Module.exports(m).map(e => e.name).join(' '));
fs.writeFileSync(to, `// ${v}, the decoder alone, as WebAssembly (tools/opus/build.sh). Copyright Xiph.Org, Skype Limited, Octasic, Jean-Marc Valin, Timothy B. Terriberry, CSIRO, Gregory Maxwell,\n// Mark Borgerding, Erik de Castro Lopo, Mozilla, Amazon; BSD licence, its text is in docs/CREDITS.md\nconst OPUS_CODE = '${b.toString('base64')}';\n`);
J
cp COPYING "$R/build/opus_copying.txt" 2>/dev/null || true; ls -la "$R/src/audio/opus_code.js"
