"""The tongue: spelling to sounds, in somebody's accent.

Misaki (Apache-2.0) knows how words are said in British English. Its American dictionary knows where the r's went, so somebody from the West Country
can have them back. A word that neither knows stops the program, because a guess would be heard: give it a line in NAMES.
"""

import re
from functools import lru_cache
from typing import NamedTuple

VOWELS = set('AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻɐᵊɚoe')

NAMES = {
    'isaude': 'ɪzˈOd', 'kit': 'kˈɪt', 'ambrose': 'ˈambɹQz', 'corrow': 'kˈɒɹQ', 'ondrel': 'ˈɒndɹəl', 'tamsin': 'tˈamzɪn', 'vael': 'vˈAl', 'vesper': 'vˈɛspə',
    'ebb': 'ˈɛb', 'wick': 'wˈɪk', 'hester': 'hˈɛstə', 'tobias': 'təbˈIəs', 'maud': 'mˈɔːd', 'aldith': 'ˈɔːldɪθ', 'brannock': 'bɹˈanək', 'edric': 'ˈɛdɹɪk',
    'ilse': 'ˈɪlsə', 'jory': 'ʤˈɔːɹi', 'osmund': 'ˈɒzmʌnd', 'rafe': 'ɹˈAf', 'sennen': 'sˈɛnən', 'wilmot': 'wˈɪlmɒt', 'marrow': 'mˈaɹQ', 'marrable': 'mˈaɹəbᵊl',
    'loveday': 'lˈʌvdA', 'tibb': 'tˈɪb', 'hadal': 'hˈAdᵊl', 'nacre': 'nˈAkə', 'fathom': 'fˈaðəm', 'fathoms': 'fˈaðəmz', 'fathomer': 'fˈaðəmə', 'fathomers': 'fˈaðəməz',
    'flenser': 'flˈɛnsə', 'abbess': 'ˈabɛs', 'gunwale': 'ɡˈʌnᵊl', 'gunwales': 'ɡˈʌnᵊlz', 'forecastle': 'fˈQksᵊl', 'bosun': 'bˈQsᵊn', 'pollack': 'pˈɒlək', 'whelk': 'wˈɛlk',
    'whelks': 'wˈɛlks', 'ropewalk': 'ɹˈQpwɔːk', 'oilskin': 'ˈYlskˌɪn', 'oilskins': 'ˈYlskˌɪnz', 'slipway': 'slˈɪpwˌA', 'winch': 'wˈɪnʧ', 'nought': 'nˈɔːt',
    'grandchildren': 'ɡɹˈandʧɪldɹən', 'heavier': 'hˈɛviə', 'sturdier': 'stˈɜːdiə', "that'll": 'ðˈatᵊl', 'hauled': 'hˈɔːld', 'asking': 'ˈɑːskɪŋ',
    'drawer': 'dɹˈɔː', 'graves': 'ɡɹˈAvz', 'prayer': 'pɹˈɛː', 'prayers': 'pɹˈɛːz', 'ooh': 'ˈuː', 'ow': 'ˈW', 'ah': 'ˈɑː', 'oh': 'ˈQ', 'mm': 'mˈm', 'hm': 'hˈm', 'aye': 'ˈI',
    'clerk': 'klˈɜːk',  # an American would hear the British one as the name Clark
}  # fmt: skip

# two words that change when they stand together: 'used' is said differently in 'used to' and in 'used it', and the 'Saint' of a name is said in full, but not leaned on
TOGETHER = {('used', 'to'): 'jˈuːst', ('saint', 'ebb'): 'sˌAnt'}

# little words that somebody reading aloud would stress and somebody talking would not
SMALL = set(
    "the a an of to and but or in on at it its it's is was be been are were am i'm as than that them they they're he he's she she's you you're your we we're we've "
    "me my his her him us our for from with by if so can could would should will shall had has have i've you've i'd i'll you'll you'd do does did there there's some any "
    "what what's who which when where i this these those till just out up down off into over".split()
)


class Word(NamedTuple):
    text: str
    sounds: str
    after: str  # the stop and the space behind it
    weight: int  # 1 carries the point of the line, -1 gives it up
    asks: bool = False  # the last word of a question that wants a yes or a no, so the voice goes up


OPEN = re.compile(r"(?:and |but |so |then |now )?(?:what|who|whose|which|when|where|why|how|or)\b")


def asks(sentence):
    """Whether one can say yes or no to a question. The voice goes down when it asks who or why, or only for a nod: 'He's cheerful, isn't he?'"""
    s = tidy(sentence).lower()
    return s.endswith('?') and not any(map(OPEN.match, s.split(', '))) and not re.search(r"n't \w+\?$", s)


def _named(word):
    """How a word in NAMES is said, with an 's at the end of it if need be."""
    word = word.lower()
    if word in NAMES or not word.endswith("'s") or word[:-2] not in NAMES:
        return NAMES.get(word)
    sounds = NAMES[word[:-2]]
    return sounds + ('s' if sounds[-1] in 'ptkfθ' else 'ɪz' if sounds[-1] in 'szʃʒʧʤ' else 'z')


def _unknown(token):
    if sounds := _named(token.text):
        return sounds, 4
    raise SystemExit(f'Nobody knows how to say “{token.text}”. Give it a line in NAMES in tools/voice/tongue.py.')


@lru_cache
def _british():
    from misaki import en

    return en.G2P(trf=False, british=True, fallback=_unknown)


@lru_cache(None)
def _american(word):
    from misaki import en

    global _us
    if '_us' not in globals():
        _us = en.Lexicon(False)
    parts = [_us.get_word(w if w == 'I' else w.lower(), 'NN', None, en.TokenContext())[0] for w in word.split('-')]
    return ''.join(parts) if all(parts) else None


def rhotic(sounds, word):
    """Puts back the r's that British speech has dropped, where the American dictionary has them."""
    american = _american(word)
    if not american or 'ɹ' not in american:
        return sounds
    a, b = ([(c, i) for i, c in enumerate(s) if c not in 'ˈˌː'] for s in (sounds, american))

    def cost(x, y):
        if x == y or {x, y} <= {'t', 'ɾ'} or {x, y} <= {'ɪ', 'i', 'ᵻ', 'ə'}:
            return 0
        return 0.3 if x in VOWELS and y in VOWELS else 3

    extra = [0.2 if c == 'ɹ' else 1 for c, _ in b]
    way = [[i + j for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            way[i][j] = min(way[i - 1][j] + 1, way[i][j - 1] + extra[j - 1], way[i - 1][j - 1] + cost(a[i - 1][0], b[j - 1][0]))
    i, j, places = len(a), len(b), []
    while i or j:
        if i and j and way[i][j] == way[i - 1][j - 1] + cost(a[i - 1][0], b[j - 1][0]):
            i, j = i - 1, j - 1
        elif j and way[i][j] == way[i][j - 1] + extra[j - 1]:
            if b[j - 1][0] == 'ɹ' and i:
                places.append(a[i - 1][1] + 1)
            j -= 1
        else:
            i -= 1
    for k in sorted(places, reverse=True):
        while sounds[k : k + 1] == 'ː':
            k += 1
        if sounds[k - 1] in VOWELS | {'ː'} and sounds[k : k + 1] != 'ɹ':
            sounds = sounds[:k] + 'ɹ' + sounds[k:]
    return sounds.replace('ɪəɹ', 'ɪɹ').replace('ʊəɹ', 'ʊɹ')


def west_country(sounds, word):
    """In the tune of it, never thick: the r's sounded, a long flat a, a round open o."""
    return rhotic(sounds, word).replace('ɑː', 'aː').replace('Q', 'O')


ACCENTS = {'west': west_country, '': lambda sounds, word: sounds}


def tidy(text):
    for a, b in (('’', "'"), ('‘', "'"), ('“', ''), ('”', ''), ('–', '—'), ('\n', ' ')):
        text = text.replace(a, b)
    return re.sub(r'\s+', ' ', text).strip()


def words(text, accent='', lean=(), drop=(), said=None, seen=None):
    """One side of a line, word by word. lean: the words that carry its point, drop: the ones that give it up ('it' or, for the second one in the line,
    'it#2'). said: sounds of its own for a word, in this line only. seen: how often each word has come up on the sides before this one."""
    from misaki.en import apply_stress

    tokens = _british()(tidy(text))[1]
    questions = iter([asks(q) for q in re.findall(r'[^.!?…]+[.!?…]+', tidy(text)) if q.endswith('?')])
    out, seen = [], {} if seen is None else seen
    for n, t in enumerate(tokens):
        sounds, word = t.phonemes or '', t.text.lower()
        if not any(c.isalnum() for c in t.text):
            if out:
                out[-1] = out[-1]._replace(after=out[-1].after + sounds + t.whitespace, asks=out[-1].asks or '?' in t.text and next(questions))
            continue
        seen[word] = seen.get(word, 0) + 1
        pair = (word, tokens[n + 1].text.lower().removesuffix("'s") if n + 1 < len(tokens) else '')
        if said and word in said:
            sounds = said[word]
        elif pair in TOGETHER:
            sounds = TOGETHER[pair]
        else:
            sounds = _named(word) or sounds
        chosen = lambda some: word in some or f'{word}#{seen[word]}' in some
        weight = 1 if chosen(lean) else -1 if chosen(drop) else 0
        if weight or (word in SMALL and 'ˈ' in sounds):
            sounds = apply_stress(sounds, {1: 2, -1: -2, 0: -1}[weight])
        out.append(Word(t.text, ACCENTS[accent](sounds, t.text), t.whitespace, weight))
    return out


if __name__ == '__main__':
    import sys

    for line in sys.argv[1:]:
        print(''.join(w.sounds + w.after for w in words(line, 'west')))
