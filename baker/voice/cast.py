#!/usr/bin/env python3
"""The cast. sound = whose throat (a blend of the model's voices, never one of them alone), manner = whose way of talking, hz = resting pitch, rate = syllables a second."""

ACTORS = {
    'isaude': dict(accent='west', hz=172, rate=4.35, rng=.95, sound={'af_heart': .42, 'bf_emma': .33, 'af_kore': .25}, manner={'af_heart': .45, 'bf_emma': .3, 'af_kore': .25}, moods={
        'plain': dict(manner={'bf_emma': .5, 'af_kore': .5}, rng=.95, fall=-1),
        'dry': dict(manner={'af_river': .5, 'bf_emma': .3, 'af_kore': .2}, rate=.97, rng=.9, fall=-1.5, st=-.4),
        'warm': dict(manner={'af_heart': .6, 'bf_lily': .4}, rate=.93, air=.08, fall=-.5),
        'quick': dict(manner={'af_sarah': .6, 'af_jessica': .4}, rate=1.16, st=.8, rng=1.05),
        'low': dict(manner={'af_nicole': .3, 'af_kore': .7}, rate=.92, st=-1.6, rng=.85, db=-3, air=.12),
        'fright': dict(manner={'af_sarah': .5, 'af_kore': .5}, rate=1.06, st=1.4, shake=.7, air=.14, rng=.95),
        'wonder': dict(manner={'af_nicole': .35, 'af_heart': .65}, rate=.84, st=.5, air=.1, tail=1.12),
    }),
}
