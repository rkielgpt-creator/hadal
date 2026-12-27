"""Who speaks with which voice, in which moods, and what has to be said otherwise than usual."""

import re
from pathlib import Path

# sound: whose throat, a blend of the model's voices and never one of them alone. manner: whose way of talking. hz: the middle of the voice.
# rate: syllables a second. wide: how far the pitch travels beside the model's own reading. place: where the voice comes from (places.py)
CAST = {
    'isaude': dict(
        accent='west',
        hz=172,
        rate=4.35,
        wide=0.95,
        sound={'af_heart': 0.42, 'bf_emma': 0.33, 'af_kore': 0.25},
        manner={'af_heart': 0.45, 'bf_emma': 0.3, 'af_kore': 0.25},
        place='rope',
    ),
}

# act.PLAIN says what each of these can be
MOODS = {
    'plain': dict(manner={'bf_emma': 0.5, 'af_kore': 0.5}, wide=0.95, fall=-1),
    'dry': dict(manner={'af_river': 0.5, 'bf_emma': 0.3, 'af_kore': 0.2}, rate=0.97, wide=0.9, fall=-1.5, up=-0.4),
    'warm': dict(manner={'af_heart': 0.6, 'bf_lily': 0.4}, rate=0.93, air=0.08, fall=-0.5),
    'glad': dict(manner={'af_heart': 0.55, 'af_sarah': 0.45}, rate=1.03, up=0.7, wide=1.08),
    'quick': dict(manner={'af_sarah': 0.6, 'af_jessica': 0.4}, rate=1.16, up=0.8, wide=1.05),
    'low': dict(manner={'af_nicole': 0.3, 'af_kore': 0.7}, rate=0.92, up=-1.6, wide=0.85, loud=-3, air=0.12),
    'fright': dict(manner={'af_sarah': 0.5, 'af_kore': 0.5}, rate=1.06, up=1.4, shake=0.7, air=0.14, wide=0.95),
    'wonder': dict(manner={'af_nicole': 0.35, 'af_heart': 0.65}, rate=0.84, up=0.5, air=0.1, tail=1.12),
    'ask': dict(manner={'af_heart': 0.6, 'af_sarah': 0.4}, rate=0.9, up=0.8, air=0.08, tail=1.15),  # one word, called into the dark
}
VOICES = {'af_nicole', *(v for c in CAST.values() for v in (*c['sound'], *c['manner'])), *(v for m in MOODS.values() for v in m['manner'])}

# A line without directions of its own: what `how` in the script says to an actor, in moods. The first that fits is taken
HOW = [
    ('fright', r'fright\w*|fear\w*|startled|panic\w*|alarm\w*|sharp\w*|urgent|begging|shaky|breathless'),
    ('quick', r'quick\w*|fast|brisk|hurry\w*|sudden\w*|warning|scold\w*|fierce'),
    ('low', r'low|quiet\w*|hush\w*|whisper\w*|small|sad|sorry|asham\w*|grief|level|hardly|tired|costs|respect\w*'),
    ('wonder', r'wonder\w*|puzzled|curious|awe\w*|surprise\w*|musing|uneasy|dawns|discover\w*|listening|asking'),
    ('glad', r'delight\w*|glad\w*|pleased|proud\w*|overjoyed|happy|bright|triumph|laugh\w*|cheerful|eager'),
    ('dry', r'dry|drily|wry|amused|rueful|flat|offhand|teasing|mock'),
    ('warm', r'warm\w*|fond\w*|kind\w*|gentle|gently|tender|comfortable|content|relie\w*|easy|neighbourly|soft|grateful'),
]

# where the usual way to say a word is the wrong one: line, then word, then sounds
SAID = {
    'isa.lead.parish': {'lead': 'lˈɛd'},
    'isa.n.rattle': {'lead': 'lˈɛd'},
    'isa.n.walk': {'lead': 'lˈɛd'},
}

# The tune she hums and always loses at the same note: (pitch in semitones above the D below middle C, beats). The rest of it is only
# heard at the end, when the voice makes up how it goes on
TUNE = [(7, 2), (5, 1), (3, 1), (5, 1), (7, 1), (0, 2), (3, 1), (2, 1.6)]
REST = [(3, 1), (2, 1), (0, 3.4)]


def directions():
    """directions.txt: line → (moods, words to lean on, words to drop)."""
    out = {}
    for row in (Path(__file__).with_name('directions.txt')).read_text().splitlines():
        if row and not row.startswith('#'):
            line, moods, *words = row.split()
            if line in out:
                raise SystemExit(f'{line} has two directions')
            words = [w.lower() for w in words]
            out[line] = moods.split(','), [w for w in words if w[0] != '-'], [w[1:] for w in words if w[0] == '-']
    return out


def moods(how, sides):
    """A mood for each side of a line, from what the script says to an actor: 'puzzled, then relieved' is two of them."""
    steps = [next((m for m, words in HOW if re.search(rf'\b(?:{words})\b', part)), 'plain') for part in re.split(r',? then |\. ', how.lower())]
    return [steps[min(i, len(steps) - 1)] for i in range(sides)]


HOME = {'hermit': 'shoal', 'abbess': 'shoal', 'ebb': 'parish', 'sisters': 'kelp', 'tamsin': 'vents'}  # where each keeper lives
PLACE = re.compile(r'(?:room|read):(shoal|parish|kelp|vents)\.|pickup:lead\.(\w+)|(?:boss:)?(hermit|abbess|ebb|sisters|tamsin):')


def pack(line):
    """The files travel in packs, one for each place, and 'line' for what she can say anywhere (Voice.NEED in src/audio/voice.js says who loads what).
    What she says on the way in is not in the pack of the place: that one is still on its way then."""
    i, needs = line['id'], line['needs'].split()
    if re.match(r'isa\.(begin|teach|shoal)\.', i) or i == 'isa.stair.signals':
        return 'shoal'
    if re.match(r'isa\.(bight|rope|cut|collar|laid)\.', i):
        return 'bight'
    if 'ossuary' in i or 'deacon' in i or i.startswith('isa.mar.'):
        return 'ossuary'
    if re.match(r'isa\.(room|end|one|two|three|enter\.unsounded)\b', i):
        return 'unsounded'
    if 'cut' in needs or i.startswith('isa.x.'):
        return 'after'
    if place := PLACE.match(line['on']):
        return place[1] or place[2] or HOME[place[3]]
    return 'line'
