"""A listener that has never seen the script: it says which words it heard, so that the clearest of several takes can be kept."""

import tempfile
from pathlib import Path

import numpy as np
import pocketsphinx

from speech import RATE

SAME = {"you're": 'your', "it's": 'its', 'no': 'know', 'eye': 'i', 'too': 'to', 'two': 'to', 'for': 'four', 'by': 'buy', 'bye': 'buy', 'one': 'won',
        "there's": 'theirs', "they're": 'there', 'their': 'there', 'here': 'hear', 'right': 'write', 'see': 'sea', 'whole': 'hole', "who's": 'whose',
        'way': 'weigh', 'made': 'maid', 'wait': 'weight', 'been': 'bin', 'some': 'sum', 'would': 'wood', 'new': 'knew', "we're": 'were',
        "i'll": 'aisle', 'our': 'hour', 'knot': 'not', 'bell': 'belle', 'threw': 'through', 'read': 'red', 'heard': 'herd', "let's": 'lets',
        "that's": 'thats', 'in': 'inn', 'a': 'uh', 'the': 'thuh', 'and': 'an', 'an': 'an'}  # fmt: skip


def missed(said, heard):
    """How many words were lost, changed or added. Words that sound alike count as the same."""
    a, b = ([SAME.get(w, w) for w in ws] for ws in (said, heard))
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


class Ear:
    """Knows the words it is given and nothing about which of them belong together."""

    def __init__(self, vocabulary, lexicon):
        vocabulary = sorted(vocabulary)
        with tempfile.TemporaryDirectory() as d:
            book, odds = Path(d) / 'words.dict', Path(d) / 'words.lm'
            book.write_text(
                ''.join(
                    f'{w}{f"({k + 1})" if k else ""} {" ".join(s.rstrip("012") for s in way)}\n'
                    for w in vocabulary
                    for k, way in enumerate(lexicon.ways(w))
                )
            )
            each = np.log10(0.8 / len(vocabulary))
            odds.write_text(
                f'\\data\\\nngram 1={len(vocabulary) + 2}\n\n\\1-grams:\n-0.7 </s>\n-99 <s>\n'
                + ''.join(f'{each:.4f} {w}\n' for w in vocabulary)
                + '\n\\end\\\n'
            )
            self.ear = pocketsphinx.Decoder(
                pocketsphinx.Config(
                    hmm=pocketsphinx.get_model_path('en-us/en-us'), dict=str(book), lm=str(odds), loglevel='FATAL', samprate=RATE
                )
            )

    def hear(self, x):
        rest = np.zeros(RATE // 5)
        x = np.concatenate([rest, x / (np.abs(x).max() + 1e-9) * 0.7, rest]) * 32767
        x = (x + np.random.RandomState(0).randn(len(x)) * 8).clip(-32767, 32767).astype(np.int16)
        self.ear.start_utt()
        self.ear.process_raw(x.tobytes(), full_utt=True)
        self.ear.end_utt()
        got = self.ear.hyp()
        return [w.split('(')[0] for w in got.hypstr.split()] if got else []
