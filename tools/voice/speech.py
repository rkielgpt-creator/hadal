"""Turns written words into speech, with a small neural voice that runs on an ordinary processor. docs/VOICE.md says how to set it up."""

import hashlib
import importlib
import importlib.util
import os
import re
import sys
import types
import urllib.request
import warnings
import zipfile
from pathlib import Path

import cmudict
import numpy as np
import pyworld
import torch
import yaml
from scipy import signal

warnings.filterwarnings('ignore')
RATE = 16000  # samples a second in every recording of the game
STORE = Path(os.environ.get('HADAL_VOICES', Path.home() / '.cache/hadal-voices'))
# name: where it is published, the sum of its bytes, what it owes
MODELS = {
    'ljspeech': (
        'https://zenodo.org/record/5443814/files/tts_train_vits_raw_phn_tacotron_g2p_en_no_space_train.total_count.ave.zip?download=1',
        '18522362bad1b4284b3fecfc50c4e7bd',
        'ESPnet2 pretrained model kan-bayashi/ljspeech_vits by Tomoki Hayashi, CC BY 4.0, https://doi.org/10.5281/zenodo.5443814',
    ),
}
PAUSE = re.compile(r'\s*\[([\d.]+)\]\s*')


def fetch(name):
    """The folder of a model. It is downloaded once, checked, and only its settings and its weights are taken out."""
    url, md5, _ = MODELS[name]
    home = STORE / name
    if not (home / 'weights.pth').exists():
        home.mkdir(parents=True, exist_ok=True)
        print('Fetching the voice', name, 'into', home, flush=True)
        got = home / 'model.zip'
        urllib.request.urlretrieve(url, got)
        if hashlib.md5(got.read_bytes()).hexdigest() != md5:
            raise SystemExit(f'{got} is not the file that was published')
        with zipfile.ZipFile(got) as z:
            for n in z.namelist():
                if n.endswith('/config.yaml'):
                    (home / 'config.yaml').write_bytes(z.read(n))
                elif n.endswith('.pth'):
                    (home / 'weights.pth').write_bytes(z.read(n))
        got.unlink()
    return home


def generator():
    """ESPnet is a toolkit for training. Only the part that speaks is wanted, so its packages are entered without running their front doors."""
    if 'hadal_vits' in sys.modules:
        return sys.modules['hadal_vits'].Generator
    home = Path(importlib.util.find_spec('espnet2').submodule_search_locations[0])
    for part in ('gan_tts.hifigan', 'gan_tts.wavenet', 'gan_tts.vits'):
        m = types.ModuleType('espnet2.' + part)
        m.__path__ = [str(home / part.replace('.', '/'))]
        sys.modules[m.__name__] = m
    load = importlib.import_module
    sys.modules['espnet2.gan_tts.hifigan'].HiFiGANGenerator = load('espnet2.gan_tts.hifigan.hifigan').HiFiGANGenerator
    sys.modules['espnet2.gan_tts.wavenet'].WaveNet = load('espnet2.gan_tts.wavenet.wavenet').WaveNet
    own = types.ModuleType('hadal_vits')
    own.Generator = load('espnet2.gan_tts.vits.generator').VITSGenerator
    sys.modules['hadal_vits'] = own
    return own.Generator


class Lexicon:
    """How a word is said, in the letters of the CMU dictionary. words.txt comes first: names, and small words that are said lightly."""

    def __init__(self):
        self.own, self.book = {}, cmudict.dict()
        for row in (Path(__file__).parent / 'words.txt').read_text().splitlines():
            if row.strip() and not row.startswith('#'):
                word, sounds = row.split(None, 1)
                self.own[word] = sounds.split()

    def __getitem__(self, word):
        if word in self.own:
            return self.own[word]
        if word in self.book:
            return self.book[word][0]
        if word.endswith("'s"):
            stem = self[word[:-2]]
            hiss = stem[-1] in ('S', 'Z', 'SH', 'ZH', 'CH', 'JH')
            return stem + (['AH0', 'Z'] if hiss else ['S'] if stem[-1] in ('P', 'T', 'K', 'F', 'TH') else ['Z'])
        raise KeyError(f'Nobody knows how to say "{word}". Add it to tools/voice/words.txt')

    def ways(self, word):
        """Every way it may be heard."""
        return [self[word]] + [w for w in self.book.get(word, []) if w != self[word]]


def words(text):
    """The words of a line as they are spoken: no pauses, no marks, one kind of apostrophe."""
    t = PAUSE.sub(' ', re.sub(r'<[^>]*>', '', text)).lower().replace('’', "'").replace('‘', "'")
    return [w.strip("'") for w in re.findall(r"[a-z']+", t) if w.strip("'")]


class Voice:
    def __init__(self, name, threads=1):
        torch.set_num_threads(threads)
        home = fetch(name)
        conf = yaml.safe_load((home / 'config.yaml').read_text())
        self.lexicon = Lexicon()
        self.token = {t: i for i, t in enumerate(conf['token_list'])}
        self.rate = conf['tts_conf'].get('sampling_rate') or conf['feats_extract_conf'].get('fs') or 22050
        self.net = generator()(**conf['tts_conf']['generator_params'])
        have = torch.load(home / 'weights.pth', map_location='cpu', weights_only=True)
        self.net.load_state_dict({k.removeprefix('tts.generator.'): v for k, v in have.items() if k.startswith('tts.generator.')})
        self.net.eval()

    def tokens(self, text):
        t = text.lower().replace('’', "'").replace('‘', "'").replace('…', '.').replace(';', ',').replace(':', ',')
        t = re.sub(r', (?=kit\b)', ' ', t)  # nobody stops before the name of somebody they are talking to, and after a pause it was swallowed
        found = [w if w in '.,?!' else w.strip("'") for w in re.findall(r"[a-z']+|[.,?!]", re.sub(r'<[^>]*>|[“”"]', '', t))]
        out = []
        for i, w in enumerate(found):
            if not w:
                continue
            if w in '.,?!':
                out.append(w)
            elif w == 'the' and i + 1 < len(found) and found[i + 1][:1] in tuple('aeiou'):
                out += ['DH', 'IY0']
            else:
                out += self.lexicon[w]
        if out and out[-1] not in '.,?!':
            out.append('.')
        return [self.token[t] for t in out]

    def speak(self, ids, seed, life, slow=1.04):
        torch.manual_seed(seed)
        ids = torch.tensor(ids)[None]
        with torch.inference_mode():
            wave, _, _ = self.net.inference(
                text=ids, text_lengths=torch.tensor([ids.size(1)]), noise_scale=life, noise_scale_dur=life * 1.2, alpha=slow
            )
        wave = wave.view(-1).numpy().astype(np.float64)
        return trim(signal.resample_poly(wave, RATE // 50, self.rate // 50))

    def say(self, text, seed, life=0.5):
        """One stretch of speech without a written pause. life is how freely it moves: 0.3 is a clerk, 0.7 is an actor who slips now and then."""
        return self.speak(self.tokens(text), seed, life)


def level(x, ms=10):
    n = max(1, int(RATE * ms / 1000))
    return np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same'))


def loudness(x):
    """Of the speech itself, not of the silences."""
    e = level(x, 50)
    return float(np.sqrt(np.mean(x[e > e.max() * 0.15] ** 2)))


def trim(x, floor=0.012, before=0.03, after=0.06):
    e = level(x)
    loud = np.where(e > e.max() * floor)[0]
    return x[max(0, loud[0] - int(before * RATE)) : loud[-1] + int(after * RATE)]


def shape(x, pitch, wide=1.0, speed=1.0):
    """The same words, with the middle of the pitch at so many Hz, its rise and fall made wider, and the whole of it faster or slower."""
    f, t = pyworld.harvest(x, RATE, f0_floor=90, f0_ceil=450, frame_period=5)
    f = pyworld.stonemask(x, f, t, RATE)
    tone, breath = pyworld.cheaptrick(x, f, t, RATE), pyworld.d4c(x, f, t, RATE)
    sung = f > 0
    if sung.any():
        height = np.log(f[sung])
        f[sung] = np.exp((height - np.median(height)) * wide) * pitch
    return pyworld.synthesize(f, tone, breath, RATE, frame_period=5 / speed)


def tighten(x, most=0.52, to=0.42):
    """A full stop is a breath, not a rest."""
    e = level(x)
    quiet, out, i = e < e.max() * 0.012, [], 0
    while i < len(x):
        j = i
        while j < len(x) and quiet[j] == quiet[i]:
            j += 1
        if quiet[i] and j - i > most * RATE and 0 < i and j < len(x):
            k = int(to * RATE / 2)
            out += [x[i : i + k], x[j - k : j]]
        else:
            out.append(x[i:j])
        i = j
    return np.concatenate(out)


def melody(x):
    """The middle of the pitch in Hz, and the breadth of nearly all of it in semitones."""
    f, t = pyworld.dio(np.asarray(x, dtype=np.float64), RATE, f0_floor=80, f0_ceil=450, frame_period=10)
    f = f[(f > 0) & (np.interp(t, np.arange(len(x)) / RATE, level(x, 40)) > level(x, 40).max() * 0.1)]
    return (float(np.median(f)), float(12 * np.log2(np.percentile(f, 90) / np.percentile(f, 10)))) if len(f) > 5 else (0.0, 0.0)
