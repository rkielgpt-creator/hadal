// A decoder of Opus for the game, and nothing else of it (tools/opus/build.sh makes src/audio/opus_code.js of this). One take after the other: open, then packet by packet
#include <opus.h>

static unsigned char room[64 * 1024] __attribute__((aligned(16))), in_[4096];
static float out_[2 * 5760];

__attribute__((export_name("into"))) unsigned char *into(void) { return in_; }
__attribute__((export_name("from"))) float *from(void) { return out_; }
// rate: 48000, 24000, 16000, 12000 or 8000. 0: ready
__attribute__((export_name("open"))) int open_(int rate, int ears) {
  if (opus_decoder_get_size(ears) > (int)sizeof room) return -99;
  return opus_decoder_init((OpusDecoder *)room, rate, ears);
}
// n bytes lie in into(): how many samples of each ear lie in from() then, one ear beside the other
__attribute__((export_name("next"))) int next_(int n) { return opus_decode_float((OpusDecoder *)room, in_, n, out_, 5760, 0); }
