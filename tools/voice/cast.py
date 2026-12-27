"""Who speaks with which voice, and what the script's directions do to it."""

import re

# pitch is the middle of the voice in Hz, wide is how far it rises and falls beside the model's own reading
CAST = {
    'isaude': dict(model='ljspeech', pitch=176, wide=1.15, speed=1.0, life=0.5, place='rope'),
}

# A line's direction (`how` in the script) is written for an actor. These are the words in it that a voice can follow:
# speed, pitch in semitones, breadth of the melody, loudness in dB
MOODS = [
    (r'low|quiet|hush\w*|under|breath|small|close|whisper\w*|murmur\w*|to herself', -0.03, -0.6, -0.03, -2.0),
    (r'quick|brisk|urgent|fast|sharp|hot|hurry\w*|sudden\w*', 0.07, 0.5, 0.05, 0.8),
    (r'fright\w*|fear\w*|startled|panic\w*|alarm\w*|afraid|scold\w*|warning', 0.04, 1.0, 0.1, 0.8),
    (r'warm|fond\w*|tender|gentle|gently|kind|kindly|neighbourly|comfortable|content', -0.03, 0.0, 0.06, -0.3),
    (r'proud|delight\w*|pleased|cheerful|glad|laugh\w*|relief|relieved|bright|brave|surprised', 0.02, 0.7, 0.15, 0.3),
    (r'sorry|asham\w*|sad|rueful|reproach|embarrassed|grief|lonely|tired|costs', -0.06, -0.5, -0.03, -1.0),
    (r'dry|drily|plain\w*|level|flat|ordinary|offhand|practical|working|matter', 0.0, -0.2, -0.05, 0.0),
    (r'careful\w*|slow\w*|puzzled|uneasy|trying|settling|dawns|wonder|walking', -0.06, 0.0, 0.03, -0.5),
    (r'asking|curious|listening|shy|modest|polite', -0.01, 0.4, 0.06, -0.5),
]

# where the usual way to say a word is the wrong one: line, then word, then sounds
SAID = {
    'isa.kill.hollow': {'sew': 'S OW1'},
    'isa.lead.parish': {'lead': 'L EH1 D'},
    'isa.n.name': {'read': 'R EH1 D'},
    'isa.n.walk': {'lead': 'L EH1 D'},
    'isa.read.girl': {'wind': 'W IH1 N D'},
    'isa.see.flenser': {'close': 'K L OW1 S'},
}

# The tune she hums and always loses at the same note: (pitch in semitones above the D below middle C, beats). The rest of it is only
# heard at the end, when the voice makes up how it goes on
TUNE = [(7, 2), (5, 1), (3, 1), (5, 1), (7, 1), (0, 2), (3, 1), (2, 1.6)]
REST = [(3, 1), (2, 1), (0, 3.4)]


def manner(who, how):
    """The settings for one line."""
    v = CAST[who]
    speed, up, wide, loud = v['speed'], 0.0, v['wide'], 0.0
    how = re.sub(r"\b(not|no|never|without|n’t|n't)\s+\w+", ' ', how.lower())
    for words, *by in MOODS:
        if re.search(rf'\b(?:{words})\b', how):
            speed, up, wide, loud = (a + b for a, b in zip((speed, up, wide, loud), by))
    return dict(
        pitch=v['pitch'] * 2 ** (min(max(up, -1.5), 1.8) / 12),
        wide=min(max(wide, 0.95), 1.4),
        speed=min(max(speed, 0.88), 1.13),
        loud=min(max(loud, -4), 1.5),
    )


def pack(line):
    """The files travel in packs, one for each place (Voice.NEED in src/audio/voice.js says who loads what)."""
    i, needs = line['id'], line['needs'].split()
    if re.match(r'isa\.(begin|teach)\.', i) or i == 'isa.stair.signals':
        return 'shoal'
    if re.match(r'isa\.(bight|rope|cut|collar|laid)\.', i):
        return 'bight'
    if 'ossuary' in i or 'deacon' in i or i.startswith('isa.mar.'):
        return 'ossuary'
    if re.match(r'isa\.(room|end|one|two|three|enter\.unsounded)\b', i):
        return 'unsounded'
    return 'after' if 'cut' in needs or i.startswith('isa.x.') else 'line'
