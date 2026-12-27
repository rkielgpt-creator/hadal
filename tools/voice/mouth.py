"""The mouth: sounds in, timing, then melody, then voice.

Kokoro-82M (Apache-2.0) does all of that in one go. Here it is taken apart at its joints, so that we can stand where a director stands: it proposes
how long each sound lasts, how the pitch moves and how loud it is, and act.py bends the proposal before a single sample is made.
"""

import json

import numpy as np

from models import fetch

MODEL = 'hexgrad/Kokoro-82M'
RATE = 24000
STEP = 600  # samples in one step of timing, 25 ms. The pitch moves twice as finely
LONGEST = 510  # sounds in one breath


class Mouth:
    def __init__(self, voices):
        import torch
        from kokoro.model import KModel

        self.torch = torch
        home = fetch(MODEL, self.parts(voices))
        self.model = KModel(repo_id=MODEL, config=str(home / 'config.json'), model=str(home / 'kokoro-v1_0.pth')).eval()
        self.sounds = json.loads((home / 'config.json').read_text())['vocab']
        self.voices = {v: torch.load(home / f'voices/{v}.pt', map_location='cpu', weights_only=True).numpy() for v in voices}

    @staticmethod
    def parts(voices):
        return ['config.json', 'kokoro-v1_0.pth', *(f'voices/{v}.pt' for v in sorted(voices))]

    def style(self, mix, n):
        """A blend of voices, {'bf_emma': 0.6, 'af_heart': 0.4}, as they talk in a line of about n sounds. The first half of the numbers is the sound of
        the voice, the second half its way of talking."""
        n, whole = min(max(int(n), 0), LONGEST - 1), sum(mix.values())
        return sum(self.voices[v][n, 0] * (x / whole) for v, x in mix.items()).astype(np.float32)[None]

    def read(self, tokens, style):
        """How long each sound wants to be, in steps, and what the next two need to know about the line."""
        with self.torch.inference_mode():
            m, ids, way = self.model, self.torch.tensor([tokens]), self.torch.from_numpy(style[:, 128:])
            n, hidden = self.torch.tensor([len(tokens)]), self.torch.zeros(1, len(tokens), dtype=self.torch.bool)
            line = m.bert_encoder(m.bert(ids, attention_mask=(~hidden).int())).transpose(-1, -2)
            line = m.predictor.text_encoder(line, way, n, hidden)
            steps = self.torch.sigmoid(m.predictor.duration_proj(m.predictor.lstm(line)[0])).sum(-1)
            return steps[0].numpy().astype(float), line.transpose(-1, -2).numpy(), m.text_encoder(ids, n, hidden).numpy()

    def tune(self, line, steps, style):
        """Pitch in Hz and loudness, two of each for every step."""
        with self.torch.inference_mode():
            line = self.torch.from_numpy(np.repeat(line, steps, axis=2))
            hz, loud = self.model.predictor.F0Ntrain(line, self.torch.from_numpy(style[:, 128:]))
            return hz.numpy().reshape(-1), loud.numpy().reshape(-1)

    def voice(self, sounds, steps, hz, loud, style, seed=0):
        """The sound itself. The hiss in an s is made from chance, so the same seed gives the same sound."""
        self.torch.manual_seed(seed)
        with self.torch.inference_mode():
            f = lambda x: self.torch.from_numpy(np.asarray(x, np.float32))
            x = self.model.decoder(f(np.repeat(sounds, steps, axis=2)), f(hz[None]), f(loud[None]), f(style[:, :128]))
            return x.numpy().reshape(-1)
