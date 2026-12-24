#!/usr/bin/env python3
"""The mouth: text in an accent -> timing -> melody -> sound.

Kokoro-82M (Apache-2.0) is cut at its joints (see setup.sh) so that we stand where a director stands: the model proposes how long each
sound lasts, how the pitch moves and how loud it is, and we bend that proposal before a single sample is made. Nothing here ships.
"""
import json, os, re, sys
import numpy as np

HOME = os.environ.get('HADAL_VOICE_HOME', '/home/claude/voice-models')
SR, HOP, HALF = 24000, 600, 300  # one step of timing is 25 ms, one step of pitch 12.5 ms
VOCAB = {';': 1, ':': 2, ',': 3, '.': 4, '!': 5, '?': 6, '—': 9, '…': 10, '"': 11, '(': 12, ')': 13, '“': 14, '”': 15, ' ': 16, '\u0303': 17, 'ʣ': 18, 'ʥ': 19, 'ʦ': 20, 'ʨ': 21, 'ᵝ': 22, 'ꭧ': 23, 'A': 24, 'I': 25, 'O': 31, 'Q': 33, 'S': 35, 'T': 36, 'W': 39, 'Y': 41, 'ᵊ': 42, 'a': 43, 'b': 44, 'c': 45, 'd': 46, 'e': 47, 'f': 48, 'h': 50, 'i': 51, 'j': 52, 'k': 53, 'l': 54, 'm': 55, 'n': 56, 'o': 57, 'p': 58, 'q': 59, 'r': 60, 's': 61, 't': 62, 'u': 63, 'v': 64, 'w': 65, 'x': 66, 'y': 67, 'z': 68, 'ɑ': 69, 'ɐ': 70, 'ɒ': 71, 'æ': 72, 'β': 75, 'ɔ': 76, 'ɕ': 77, 'ç': 78, 'ɖ': 80, 'ð': 81, 'ʤ': 82, 'ə': 83, 'ɚ': 85, 'ɛ': 86, 'ɜ': 87, 'ɟ': 90, 'ɡ': 92, 'ɥ': 99, 'ɨ': 101, 'ɪ': 102, 'ʝ': 103, 'ɯ': 110, 'ɰ': 111, 'ŋ': 112, 'ɳ': 113, 'ɲ': 114, 'ɴ': 115, 'ø': 116, 'ɸ': 118, 'θ': 119, 'œ': 120, 'ɹ': 123, 'ɾ': 125, 'ɻ': 126, 'ʁ': 128, 'ɽ': 129, 'ʂ': 130, 'ʃ': 131, 'ʈ': 132, 'ʧ': 133, 'ʊ': 135, 'ʋ': 136, 'ʌ': 138, 'ɣ': 139, 'ɤ': 140, 'χ': 142, 'ʎ': 143, 'ʒ': 147, 'ʔ': 148, 'ˈ': 156, 'ˌ': 157, 'ː': 158, 'ʰ': 162, 'ʲ': 164, '↓': 169, '→': 171, '↗': 172, '↘': 173, 'ᵻ': 177}
STOPS = set(';:,.!?—…')
VOW = set('AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻɐᵊɚoe')


class Mouth:
    def __init__(self, threads=1):
        import onnxruntime as ort
        o = ort.SessionOptions()
        o.intra_op_num_threads, o.inter_op_num_threads = threads, 1
        o.log_severity_level = 3
        self.s = {k: ort.InferenceSession(f'{HOME}/{k}.onnx', o, providers=['CPUExecutionProvider']) for k in ('front', 'tune', 'voice')}
        self.v = np.load(f'{HOME}/voices.npz')

    def style(self, mix, n):
        """mix: {'bf_emma': .6, 'af_heart': .4}; n picks the row made for lines of about that many sounds."""
        w = sum(mix.values())
        n = int(min(509, max(0, n)))
        return sum(self.v[k][n, 0] * (x / w) for k, x in mix.items()).astype(np.float32)[None]

    def front(self, ids, st):
        return self.s['front'].run(['dur', 'd', 't'], {'tokens': np.array([ids], np.int64), 'style': st})

    def tune(self, d, dur, st):
        f, n = self.s['tune'].run(['f0', 'n'], {'en': np.repeat(d, dur, axis=2), 'style': st})
        return f.reshape(-1), n.reshape(-1)

    def voice(self, t, dur, f0, n, st):
        return self.s['voice'].run(['audio'], {'asr': np.repeat(t, dur, axis=2), 'f0': f0[None].astype(np.float32), 'n': n[None].astype(np.float32), 'style': st})[0].reshape(-1)


def ids_of(ph):
    return [0] + [VOCAB[c] for c in ph if c in VOCAB] + [0]
