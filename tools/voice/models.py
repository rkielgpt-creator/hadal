"""The two networks this needs, brought here once and kept in ~/.cache/hadal-voices (or HADAL_VOICE_HOME)."""

import hashlib
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

HOME = Path(os.environ.get('HADAL_VOICE_HOME', Path.home() / '.cache/hadal-voices'))
SITE = 'https://huggingface.co/'
# the big files, as they were published
SHA = {
    'kokoro-v1_0.pth': '496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4',
    'model.safetensors': 'd4dd5542fd6a1d35639e21384238f3bfe6c557c849d392b5905d33ee29e71db5',
}


def fetch(model, names):
    """Downloads what is not here yet: model is its name on Hugging Face, names are files in it."""
    folder = HOME / model.split('/')[-1]
    for name in names:
        to = folder / name
        if to.exists():
            continue
        to.parent.mkdir(parents=True, exist_ok=True)
        part = to.with_name(to.name + '.part')
        print('fetching', name, flush=True)
        for wait in (20, 60, 0):  # the site asks strangers to slow down now and then
            try:
                with urllib.request.urlopen(f'{SITE}{model}/resolve/main/{name}', timeout=120) as r, part.open('wb') as f:
                    while block := r.read(1 << 20):
                        f.write(block)
                break
            except urllib.error.HTTPError as e:
                if e.code != 429 or not wait:
                    raise
                time.sleep(wait)
        if to.name in SHA and hashlib.sha256(part.read_bytes()).hexdigest() != SHA[to.name]:
            part.unlink()
            raise SystemExit(f'{name} is not the file that was published')
        part.rename(to)
    return folder
