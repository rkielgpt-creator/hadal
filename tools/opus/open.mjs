// The game's own Opus decoder (src/audio/opus.js), for tools and tests: await open(bytes) → [Float32Array…] at 48 kHz, one for each ear
import fs from 'node:fs';
const at = f => fs.readFileSync(new URL('../../src/audio/' + f, import.meta.url), 'utf8');
const Opus = new Function(at('opus.js') + '\nreturn Opus;')(),
  code = Buffer.from(/OPUS_CODE = '([^']+)'/.exec(at('opus_code.js'))[1], 'base64'),
  self = { postMessage: m => heard(m) };
let heard = null;
new Function('self', `(function ${Opus.thread})(${Opus.loudest})`)(self);
self.onmessage({ data: { code } });
let last = Promise.resolve();
export const is = Opus.is;
export const open = (b, rate = 48000) =>
  (last = last.catch(() => {}).then(
    () =>
      new Promise((ok, no) => {
        heard = m => (m.ears ? ok(m.ears) : no(new Error(m.why)));
        self.onmessage({ data: { id: 1, b: new Uint8Array(b), rate } });
      }),
  ));
// what ffmpeg is told so that it reads the take: its arguments up to -i, and the bytes
export async function forFfmpeg(b) {
  if (!is(b)) return [['-i', '-'], b];
  const ears = await open(b),
    x = new Float32Array(ears[0].length * ears.length);
  ears.forEach((e, k) => e.forEach((v, i) => (x[i * ears.length + k] = v)));
  return [['-f', 'f32le', '-ar', '48000', '-ac', String(ears.length), '-i', '-'], Buffer.from(x.buffer)];
}
