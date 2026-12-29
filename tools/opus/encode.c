// cc -O2 encode.c -lopus -lm -o encode; ./encode EARS BITS TOP < samples (floats at 48 kHz, one ear beside the other) > take       a take as src/audio/opus.js reads it
// BITS: a second, on an average. TOP: what is highest in it, in Hz: more than that is not kept
#include <math.h>
#include <opus/opus.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define F 960
int main(int c, char **v) {
  int ears = atoi(v[1]), bits = atoi(v[2]), top = atoi(v[3]), err, skip = 0;
  size_t cap = 1 << 20, n = 0, g;
  float *x = malloc(cap * 4);
  while ((g = fread(x + n, 4, cap - n, stdin))) { n += g; if (n == cap) x = realloc(x, (cap *= 2) * 4); }
  size_t len = n / ears;
  OpusEncoder *e = opus_encoder_create(48000, ears, OPUS_APPLICATION_AUDIO, &err);
  if (err) return 1;
  opus_encoder_ctl(e, OPUS_SET_BITRATE(bits));
  opus_encoder_ctl(e, OPUS_SET_VBR(1));
  opus_encoder_ctl(e, OPUS_SET_VBR_CONSTRAINT(0));
  opus_encoder_ctl(e, OPUS_SET_COMPLEXITY(10));
  opus_encoder_ctl(e, OPUS_SET_SIGNAL(OPUS_SIGNAL_MUSIC));
  opus_encoder_ctl(e, OPUS_SET_MAX_BANDWIDTH(top > 12500 ? OPUS_BANDWIDTH_FULLBAND : top > 8200 ? OPUS_BANDWIDTH_SUPERWIDEBAND : OPUS_BANDWIDTH_WIDEBAND));
  opus_encoder_ctl(e, OPUS_GET_LOOKAHEAD(&skip));
  unsigned char h[8] = {'O', ears, len, len >> 8, len >> 16, len >> 24, skip, skip >> 8}, p[4000];
  fwrite(h, 1, 8, stdout);
  float f[F * 2];
  for (size_t at = 0; at < len + skip; at += F) {
    memset(f, 0, sizeof f);
    if (at < len) memcpy(f, x + at * ears, (len - at < F ? len - at : F) * ears * 4);
    int l = opus_encode_float(e, f, F, p, sizeof p);
    if (l < 0) return 2;
    if (l < 252) putchar(l); else { putchar(252 + (l & 3)); putchar((l - 252 - (l & 3)) >> 2); }
    fwrite(p, 1, l, stdout);
  }
  return 0;
}
