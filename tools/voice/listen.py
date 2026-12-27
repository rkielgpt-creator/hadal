"""A listener that has never seen the script: it writes down the words it hears, so that the clearest of several takes can be kept."""

import re

import numpy as np
from num2words import num2words

from models import fetch
from places import RATE

MODEL = 'openai/whisper-base.en'  # MIT
PARTS = ('config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'vocab.json', 'merges.txt',
         'normalizer.json', 'added_tokens.json', 'special_tokens_map.json', 'model.safetensors')  # fmt: skip
# spellings of what sounds the same
SAME = {'okay': 'ok', 'colour': 'color', 'coloured': 'colored', 'harbour': 'harbor', 'mould': 'mold', 'moulds': 'molds', 'learnt': 'learned', 'burnt': 'burned',
        'practising': 'practicing', 'realised': 'realized', 'storey': 'story', 'grey': 'gray', 'nought': 'naught', "you're": 'your', "they're": 'there',
        'their': 'there', "it's": 'its', "who's": 'whose', "we're": 'were', "can't": 'can not', 'cannot': 'can not', "won't": 'will not', 'dont': 'do not'}  # fmt: skip
SHORT = (("n't", ' not'), ("'s", ' is'), ("'ll", ' will'), ("'ve", ' have'), ("'re", ' are'), ("'m", ' am'), ("'d", ' would'))


def words(text):
    text = text.lower().replace('’', "'").replace('-', ' ')
    text = re.sub(r'\d+', lambda m: ' ' + re.sub(r'[-,]| and ', ' ', num2words(int(m.group()))) + ' ', text)
    out = []
    for w in (w.strip("'") for w in re.sub(r"[^a-z' ]+", ' ', text).split()):
        w = SAME.get(w, w)
        for short, long in SHORT:
            w = w.removesuffix(short) + long if w.endswith(short) else w
        out += w.split()
    return out


def missed(said, heard, names=()):
    """How many words were lost, changed or added. A name may be written down in any way, even as two words, but it has to be there."""
    a, b = words(said), words(heard)
    if ''.join(a) == ''.join(b):
        return 0
    cost = [list(range(len(b) + 1))]
    for i, x in enumerate(a, 1):
        name, row = x in names, [i]
        for j, y in enumerate(b, 1):
            row.append(min(row[-1] + 1, cost[-1][j] + 1, cost[-1][j - 1] + (x != y and not name), *([cost[-1][j - 2]] if name and j > 1 else [])))
        cost.append(row)
    return cost[-1][-1]


class Ear:
    def __init__(self):
        import torch
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        from transformers.utils import logging

        logging.set_verbosity_error()
        logging.disable_progress_bar()
        self.torch, home = torch, fetch(MODEL, PARTS)
        self.sheet, self.ear = WhisperProcessor.from_pretrained(home), WhisperForConditionalGeneration.from_pretrained(home).eval()

    def hear(self, x):
        x = np.concatenate([np.zeros(4800), x / (np.abs(x).max() + 1e-9) * 0.7, np.zeros(8000)]).astype(np.float32)
        with self.torch.inference_mode():
            ids = self.ear.generate(**self.sheet(x, sampling_rate=RATE, return_tensors='pt'), max_new_tokens=120, num_beams=2)
        return self.sheet.batch_decode(ids, skip_special_tokens=True)[0].strip()
