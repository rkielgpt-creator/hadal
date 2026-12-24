#!/usr/bin/env python3
"""The tongue: spelling -> sounds, in somebody's accent.

Misaki (Apache-2.0) gives British sounds. Its American dictionary tells us where the lost r's are, so a West Country speaker can have them back.
A word is [text, sounds, stop after it, stress weight]. Names nobody's dictionary holds are in NAMES.
"""
import re
from functools import lru_cache

NAMES = {
    'isaude': 'ɪzˈOd', 'marrable': 'mˈaɹəbᵊl', 'ondrel': 'ˈɒndɹəl', 'corrow': 'kˈɒɹQ', 'sennen': 'sˈɛnən', 'kit': 'kˈɪt', 'vael': 'vˈAl', 'vesper': 'vˈɛspə', 'tamsin': 'tˈamzɪn',
    'loveday': 'lˈʌvdA', 'hadal': 'hˈAdᵊl', 'ebb': 'ˈɛb', 'ambrose': 'ˈambɹQz', 'wick': 'wˈɪk', 'nacre': 'nˈAkə', 'fathom': 'fˈaðəm', 'fathoms': 'fˈaðəmz', 'fathomer': 'fˈaðəmə', 'fathomers': 'fˈaðəməz',
    'nought': 'nˈɔːt', 'whelk': 'wˈɛlk', 'whelks': 'wˈɛlks', 'tibb': 'tˈɪb', 'ooh': 'ˈuː', 'ow': 'ˈW', 'ah': 'ˈɑː', 'oh': 'ˈQ', 'mm': 'mˈm', 'hm': 'hˈm', 'aye': 'ˈI', 'nacreous': 'nˈAkɹɪəs', 'gunwale': 'ɡˈʌnᵊl', 'gunwales': 'ɡˈʌnᵊlz',
    'pollack': 'pˈɒlək', 'oilskin': 'ˈYlskˌɪn', 'bosun': 'bˈQsᵊn', 'forecastle': 'fˈQksᵊl', 'sextant': 'sˈɛkstᵊnt', 'winch': 'wˈɪnʧ', 'slipway': 'slˈɪpwˌA', 'hauled': 'hˈɔːld', 'unsounded': 'ʌnsˈWndɪd', 'undecided': 'ˌʌndɪsˈIdɪd',
}
# little words that a reader stresses and a speaker does not
WEAK = {'the', 'a', 'an', 'of', 'to', 'and', 'but', 'or', 'in', 'on', 'at', 'it', 'its', "it's", 'is', 'was', 'be', 'been', 'are', 'were', 'am', "i'm", 'as', 'than', 'that', 'them', 'they', "they're", 'he', "he's", 'she', "she's", 'you', "you're", 'your', 'we', "we're", "we've",
        'me', 'my', 'his', 'her', 'him', 'us', 'our', 'for', 'from', 'with', 'by', 'if', 'so', 'can', 'could', 'would', 'should', 'will', 'shall', 'had', 'has', 'have', "i've", "you've", "i'd", "i'll", "you'll", "you'd", 'do', 'does', 'did', 'there', "there's", 'some', 'any', 'what', "what's", 'who', 'which', 'when', 'where', 'i', 'this', 'these', 'those', 'till', 'just', 'out', 'up', 'down', 'off', 'into', 'over'}
VOW = 'AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻɐᵊ'
_g = {}


def lex(british=True):
    if british not in _g:
        from misaki import en
        if british: _g[True] = en.G2P(trf=False, british=True, fallback=_spell)
        else: _g[False] = en.Lexicon(False)
    return _g[british]


def _spell(tok):
    """a word in no dictionary: ask espeak-ng, and say so, because it should get a line in NAMES"""
    import espeakng_loader, phonemizer
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    p = phonemizer.phonemize(tok.text, language='en-gb', backend='espeak', with_stress=True, strip=True)
    for a, b in (('eɪ', 'A'), ('aɪ', 'I'), ('əʊ', 'Q'), ('aʊ', 'W'), ('ɔɪ', 'Y'), ('tʃ', 'ʧ'), ('dʒ', 'ʤ'), ('g', 'ɡ'), ('r', 'ɹ'), ('ɐ', 'ə'), ('æ', 'a'), ('e', 'ɛ'), ('əl', 'ᵊl')): p = p.replace(a, b)
    print('  not in the dictionary:', tok.text, p, flush=True)
    return p, 2


@lru_cache(20000)
def american(word):
    from misaki import en
    try: p, _ = lex(False).get_word(word if word == 'I' else word.lower(), 'NN', None, en.TokenContext())
    except Exception: p = None
    return p


def rhotic(gb, word):
    """put back the r that British speech dropped, where the American dictionary has it"""
    us = american(word)
    if not us or 'ɹ' not in us: return gb
    plain = lambda s: [(c, i) for i, c in enumerate(s) if c not in 'ˈˌː']
    a, b = plain(gb), plain(us)
    cost = lambda x, y: 0 if x == y or {x, y} <= {'t', 'ɾ'} or {x, y} <= {'ɪ', 'i', 'ᵻ', 'ə'} else (.3 if x in VOW and y in VOW else 3)
    n, m = len(a), len(b); D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): D[i][0] = i
    for j in range(m + 1): D[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1): D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + (.2 if b[j - 1][0] == 'ɹ' else 1), D[i - 1][j - 1] + cost(a[i - 1][0], b[j - 1][0]))
    i, j, put = n, m, []
    while i or j:
        if i and j and D[i][j] == D[i - 1][j - 1] + cost(a[i - 1][0], b[j - 1][0]): i -= 1; j -= 1
        elif j and D[i][j] == D[i][j - 1] + (.2 if b[j - 1][0] == 'ɹ' else 1):
            if b[j - 1][0] == 'ɹ' and i: put.append(a[i - 1][1] + 1)
            j -= 1
        else: i -= 1
    s = gb
    for k in sorted(put, reverse=True):
        while k < len(s) and s[k] == 'ː': k += 1
        if s[:k] and s[k - 1] in VOW + 'ː' and s[k:k + 1] != 'ɹ': s = s[:k] + 'ɹ' + s[k:]
    return s.replace('ɪəɹ', 'ɪɹ').replace('ʊəɹ', 'ʊɹ')


def west_country(ph, w):
    """in the tune of it, never thick: r's sounded, a long flat a, a round open o"""
    ph = rhotic(ph, w)
    return ph.replace('ɑː', 'aː').replace('Q', 'O')


def ferryman(ph, w):
    """the salesman's estuary: a caught t at the end, a dropped g, h left out of the little words"""
    lw = w.lower()
    if lw in ('he', 'him', 'his', 'her', "he's", "he'd", "he'll", 'have', 'had', 'has') and ph.startswith('h') and len(ph) > 2: ph = ph[1:]
    if lw.endswith('ing') and len(lw) > 4 and ph.endswith('ɪŋ'): ph = ph[:-1] + 'n'
    if len(ph) > 2 and ph.endswith('t') and ph[-2] in VOW + 'ː': ph = ph[:-1] + 'ʔ'
    return ph


def clerk(ph, w):
    """an old-fashioned careful speaker: nothing swallowed"""
    return ph.replace('ᵊl', 'əl') if len(w) > 6 else ph


ACCENT = {'west': west_country, 'ferry': ferryman, 'clerk': clerk, '': lambda p, w: p}


def tidy(s):
    for a, b in (('’', "'"), ('‘', "'"), ('“', ''), ('”', ''), ('–', '—'), ('\n', ' ')): s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s).strip()


def words(text, accent='', loud=(), soft=()):
    """[[text, sounds, what follows, weight]]. loud words carry the point of the line, soft ones give it up"""
    from misaki.en import apply_stress
    _, toks = lex()(tidy(text))
    out, seen = [], {}
    for t in toks:
        w, ph = t.text, t.phonemes or ''
        if not any(c.isalnum() for c in w):
            if out: out[-1][2] += ph + t.whitespace
            continue
        lw = w.lower(); seen[lw] = n = seen.get(lw, 0) + 1
        if lw in NAMES: ph = NAMES[lw]
        elif lw.endswith("'s") and lw[:-2] in NAMES: b = NAMES[lw[:-2]]; ph = b + ('s' if b[-1] in 'ptkfθ' else 'ɪz' if b[-1] in 'szʃʒʧʤ' else 'z')
        ph = ph.replace('g', 'ɡ'); hit = lambda s: lw in s or f'{lw}#{n}' in s
        k = 0
        if hit(loud): ph = apply_stress(ph, 2); k = 1
        elif hit(soft) or (lw in WEAK and (loud or n > 0) and 'ˈ' in ph): ph = apply_stress(ph, -1 if not hit(soft) else -2); k = -1 if hit(soft) else 0
        out.append([w, ACCENT[accent](ph, w), t.whitespace, k])
    return out


if __name__ == '__main__':
    import sys
    a = sys.argv[1] if len(sys.argv) > 1 else 'west'
    for s in sys.argv[2:] or ["Forty fathom. You're breathing too fast. No, I can't hear it.", 'I never can remember how that ends.', "There's your stair. She was sitting on it.", "That's the red flannel. It was a good petticoat. Forward, water, harbour, hard floor, first, weather, warm, fire, sister, tower.", "Isaude Marrable's line. Corrow's basket. Fathomer."]:
        print(''.join(w[1] + w[2] for w in words(s, a)))
