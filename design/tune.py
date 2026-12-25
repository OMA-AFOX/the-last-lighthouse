"""The tune, a sea shanty in D minor, played by the band behind Tailwind's soundtrack: https://github.com/OMA-AFOX/tailwind
Needs that repo beside this one. Run python3 design/tune.py, then put the length it prints into LENGTH in sound.js."""
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, '../../tailwind/soundtrack'))
import make as M
from games import O, check
T = dict(bpm=104, steps=6, beat_steps=3, lead='reed', comp='pizz', style='roll', last='Dm', room=1.7, bass_vol=0.5, comp_vol=0.17, strum=0.01, crash=False,
  bassline=dict(roll=[(0, 0, 2), (3, 2, 2)], row=[(0, 0, 3), (3, 0, 2), (5, 'to', 1)]), stabs=dict(roll=[(1, 1), (2, 1), (4, 1), (5, 1)], row=[(2, 1), (5, 1)]),
  drums=dict(main=dict(shaker='xooxoo', low='x.....', snap='...x..'), stomp=dict(boom='x.....', clap='...x..', tamb='x.xx.x', shaker='xooxoo')), fill=(['low', 'tom'], [3, 4, 5]),
  tunes=dict(
    A=('D5*2 A4 D5*2 E5 | F5*2 E5 D5*3 | C5*2 G4 C5*2 D5 | E5*2 D5 C5*2 A4 | D5*2 A4 D5*2 E5 | F5*2 G5 A5*3 | Bb5*2 A5 G5*2 F5 | E5*2 C#5 A4*3', ['Dm', 'Dm', 'C', 'C', 'Dm', 'F', 'Gm', 'A7']),
    E=('D5*2 A4 D5*2 E5 | F5*2 E5 D5*3 | C5*2 G4 C5*2 D5 | E5*2 D5 C5*2 A4 | D5*2 E5 F5*2 G5 | A5*2 D6 A5*3 | Bb5 A5 G5 E5*2 C#5 | D5*4 r*2', ['Dm', 'Dm', 'C', 'C', 'Dm', 'F', 'A7', 'Dm']),
    B=('A5*3 F5*2 A5 | C6*3 A5*3 | G5*3 E5*2 G5 | A5*5 r | Bb5*3 G5*2 Bb5 | A5*2 G5 F5*3 | G5*2 F5 E5*2 D5 | E5*3 C#5*3', ['F', 'F', 'C', 'F', 'Gm', 'Dm', 'Gm', 'A7']),
    C=('D6*3 C6*2 Bb5 | A5*3 F5*3 | Bb5*3 A5*2 G5 | F5*2 E5 D5*3 | D5*2 F5 A5*2 D6 | C6*2 A5 F5*3 | E5*2 F5 G5*2 E5 | A5*5 r', ['Bb', 'F', 'Gm', 'Dm', 'Dm', 'F', 'C', 'A7'])),
  loop=['A', O('E', answer='marimba'), O('B', lead='whistle', style='row', drums='stomp', answer='pluck'), O('E', lead='reed', drums='stomp', **{'with': 'flute'}),
        O('C', lead='flute', style='row', pad=1), O('A', lead='pluck', answer='flute'), O('B', lead='reed', drums='stomp', style='row', **{'with': 'whistle', 'with_octave': 1}), O('E', lead='whistle', drums='stomp', octave=0, **{'with': 'reed'})])
check('the-last-lighthouse', T); mix, length = M.perform(T, True); M.save(os.path.join(here, '../tune.mp3'), mix, '96k'); print('LENGTH', round(length, 4))
