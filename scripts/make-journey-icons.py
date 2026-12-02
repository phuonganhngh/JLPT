"""Render the original miniature map icons. Requires Inkscape and Pillow.

Run from any directory: python3 scripts/make-journey-icons.py
Each category contains ten objects. Five companion objects make fifty compositions.
"""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'src/assets/journey-icons'
SIZE = 96


def rect(x, y, w, h, color='a', radius=4):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill(color)}"/>'


def dot(x, y, r, color='a'):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill(color)}"/>'


def shape(d, color='a'):
    return f'<path d="{d}" fill="{fill(color)}" stroke-linejoin="round"/>'


def line(d, color='ink', width=3):
    return f'<path d="{d}" fill="none" stroke="{fill(color)}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def fill(color):
    return f'url(#{color})' if color in ('a', 'b', 'c') else {
        'ink': '#70574f', 'paper': '#fff0d9', 'metal': '#d3aaa4', 'gold': '#e4af68',
    }[color]


def note(detail, color='a'):
    return shape('M20 16H48L61 29V58Q61 63 55 64H20Q15 64 15 58V22Q15 16 20 16Z', 'ink') + shape(
        'M22 12H48L60 25V55Q60 61 55 61H22Q17 61 17 55V18Q17 12 22 12Z', color
    ) + shape('M48 12V25H60Z', 'paper') + detail


def hardware(detail, color='a'):
    return rect(13, 20, 50, 36, 'ink', 7) + rect(13, 16, 50, 37, color, 7) + detail


def medallion(detail, color='a'):
    return dot(38, 39, 23, 'ink') + dot(38, 36, 23, color) + detail


def parcel(detail, color='a'):
    return shape('M13 25L36 13L63 23V50L39 64L13 53Z', 'ink') + shape(
        'M13 23L36 11L63 21L39 35Z', color
    ) + shape('M13 23L39 35V61L13 50Z', color) + shape('M39 35L63 21V47L39 61Z', 'b') + detail


def torso(detail, color='a'):
    return shape('M14 56Q17 39 27 37L34 35H43L51 37Q61 40 63 56Q39 67 14 56Z', color) + detail


def face(x, y, r=11):
    return dot(x, y + 2, r, 'ink') + dot(x, y, r, 'c') + line(
        f'M{x-3} {y+1}q3 4 6 0', 'ink', 1.6
    )


def charts(*heights):
    return ''.join(rect(22 + i * 11, 48 - h, 7, h, color, 2)
                   for i, (h, color) in enumerate(zip(heights, ('c', 'b', 'ink'))))


def checklist():
    return line('M25 32l3 3 4-5M25 45l3 3 4-5') + line('M37 33h14M37 46h14', 'paper', 2.7)


def coins():
    return ''.join(shape(f'M{x-12} {y}v5c0 8 24 8 24 0v-5Z', 'ink') + f'<ellipse cx="{x}" cy="{y}" rx="12" ry="6" fill="{fill("c")}"/>' for x, y in [(30, 50), (30, 44), (30, 38), (49, 51), (49, 45), (49, 39), (49, 33)])


def bloom(x, y, r=5):
    return ''.join(dot(x+u*r, y+v*r, r, 'c') for u, v in [(-1, 0), (1, 0), (0, 1), (0, -1)]) + dot(x, y, r*.65, 'gold')


def sparkle(x, y):
    return shape(f'M{x} {y-8}q2 7 8 8-6 1-8 8-2-7-8-8 6-1 8-8Z', 'c')


# The object order corresponds to the column assignments in src/journey-icons.js.
OBJECTS = {
    'finance': [
        hardware(charts(22, 15, 8) + line('M22 22l14 4 14 8m-1-6 1 6-6 1', 'paper', 2.5)),
        hardware(charts(12, 25, 18) + line('M21 48h34', 'paper', 2)),
        note(line('M24 30h23m-23 8h12m-12 8h10', 'paper') + dot(48, 47, 12, 'ink') + dot(48, 47, 8, 'c') + line('M56 56l7 7','ink',5)),
        note(line('M25 30h24m-24 8h10', 'paper') + line('M38 44l20 12M38 55l21-14', 'ink', 3) + dot(37,44,5,'b') + dot(36,56,5,'b')),
        note(charts(10, 16, 23) + line('M23 28l8 2 13-8', 'paper')),
        rect(17, 27, 44, 33, 'a', 8) + rect(24, 16, 31, 23, 'c', 5) + rect(17, 31, 44, 26, 'a', 8) + rect(46, 39, 16, 10, 'b') + dot(52, 44, 2, 'paper'),
        medallion(coins()),
        note(checklist(), 'b'),
        hardware(rect(20, 22, 36, 11, 'paper') + ''.join(dot(x, y, 2.7, 'ink') for x in (24, 33, 42, 51) for y in (39, 46))),
        shape('M20 34Q16 29 19 22Q26 20 32 27Q52 23 58 37L64 41V50H56L51 60H43L42 55H30L26 60H19L20 51Q12 44 20 34Z') + line('M32 33h12', 'ink', 2) + dot(49, 39, 2, 'ink'),
    ],
    'media': [
        hardware(rect(19, 22, 37, 25, 'paper') + line('M25 40q8-16 13-6t11-7','b',3)),
        shape('M17 31h15L57 17Q63 21 63 41T57 56L32 44H17Z') + shape('M24 43h10L39 61H29Z', 'b') + line('M57 21q-5 13 0 30','paper'),
        medallion(shape('M24 29q0-4 4-4h22q4 0 4 4v16q0 4-4 4H35L26 55l2-7q-4 0-4-4Z', 'paper') + line('M30 36h18m-18 6h12','b',2)),
        hardware(rect(22, 23, 31, 20, 'paper') + shape('M35 28l10 5-10 6Z','b') + shape('M26 59h25l5 4H21Z','c')),
        rect(25, 13, 27, 50, 'a', 6) + rect(28, 18, 21, 36, 'paper', 3) + line('M32 28h13m-13 7h13m-13 7h8','b',2) + dot(38, 58, 2, 'ink'),
        hardware(dot(38,35,13,'paper') + dot(38,35,9,'b') + dot(38,35,5,'ink') + dot(54,23,3,'c')),
        note(line('M24 29h24m-23 8h10m2 0h12m-24 8h10m2 0h12m-24 8h19','paper',2.3)),
        hardware(rect(24, 10, 16, 33, 'c', 8) + line('M21 32q0 17 11 17t11-17m-11 17v10m-7 0h14','ink')),
        medallion(dot(38,36,16,'paper') + line('M38 37l10-10m-10 10 13 1m-13-1v11','b') + dot(38,37,3,'ink')),
        parcel(shape('M13 23L37 43L63 21L39 35Z', 'paper')),
    ],
    'people': [
        torso(face(38, 25) + shape('M31 40l7 9 7-9-7 17Z','paper')),
        torso(face(24, 30, 8) + face(52, 30, 8) + face(38, 22, 10) + line('M27 48h23','paper')),
        hardware(rect(18, 23, 38, 24,'paper') + dot(28,32,5,'c') + shape('M21 42q7-11 14 0Z','b') + line('M40 30h10m-10 7h10','ink',2)),
        medallion(face(28, 34, 9) + face(48, 34, 9) + line('M31 48h14','paper')),
        hardware(line('M23 43h12V29h16m-6-5 6 5-6 5','paper',4)),
        hardware(rect(20, 22, 36, 25, 'paper') + dot(27, 31, 3, 'a') + dot(38, 37, 3, 'a') + dot(49, 31, 3, 'a') + line('M28 33l10 5 11-7','ink',2)),
        hardware(rect(23, 12, 28, 11,'b') + line('M13 34q24 13 50 0','paper') + rect(34, 36, 8, 8,'c',2)),
        note(line('M24 30h22m-22 8h22m-22 8h15','paper',2.4) + shape('M47 54l13-17 5 4-13 17-6 2Z','c')),
        torso(face(38, 27) + shape('M15 23l23-10 24 10-24 9Z','b') + line('M57 24v14','gold')),
        medallion(shape('M24 35q0-11 14-13 13 1 15 12-3 12-15 18Q27 47 24 35Z','b') + line('M31 35l5 6 9-12','paper',3)),
    ],
    'places': [
        shape('M12 34l26-22 26 22v26H12Z') + shape('M10 35L38 11l28 24-4 4-24-20-24 20Z','b') + rect(31, 40, 14, 20,'paper'),
        hardware(rect(17, 26, 42, 29,'paper') + shape('M14 23h48l-6 13H20Z','b') + line('M25 24l-2 10m13-10v10m12-10 2 10','paper') + rect(27, 41, 13, 14,'c')),
        shape('M16 18l15-5 15 6 15-6v42L46 61l-15-6-15 5Z','paper') + line('M31 18v32m15-26v31','b') + line('M22 46q6-18 14-11t17-10','ink',2.5) + dot(53,25,4,'c'),
        medallion(shape('M38 55q-17-16-17-24a17 17 0 0 1 34 0q0 8-17 24Z','b') + dot(38,31,6,'paper')),
        shape('M9 56l15-30 11 14 13-26 19 42Z') + shape('M41 27l7-13 9 15-8-4-5 4Z','paper') + line('M16 58h45','ink',2.5),
        parcel(shape('M25 17l24 11v18l6-3V25L31 14Z','paper')),
        hardware(rect(21, 20, 34, 21,'paper') + line('M23 57l4-6m25 6-4-6','ink') + dot(25,46,3,'c') + dot(51,46,3,'c')),
        shape('M12 45h53l-9 12H24Z','b') + shape('M37 15v27H15Z','paper') + shape('M41 23l17 19H41Z') + line('M19 63q7-4 13 0t13 0t13 0','ink',2.6),
        note(shape('M24 44h28l-3 9H27Z','paper') + shape('M28 28q22-9 22 14H27Z','b') + line('M23 55h29','ink',2)),
        hardware(rect(19, 23, 38, 26,'paper') + line('M22 36h30m-26-9v17m10-17v17m10-17v17','b',2)),
    ],
    'nature': [
        shape('M25 39h28l-4 21H29Z','b') + line('M39 43V23','ink') + shape('M39 33Q18 40 17 21q23-3 22 12ZM41 28q1-20 20-19-1 18-20 19Z','a'),
        medallion(bloom(38,36,9)),
        shape('M14 47Q22 16 60 14Q67 51 39 59Q22 63 14 47Z') + line('M20 53l31-30M31 41l3-14m3 9 14 1','paper',2.5),
        shape('M38 10q19 24 19 37a19 19 0 0 1-38 0q0-13 19-37Z') + line('M26 45q-1 7 6 10','paper'),
        medallion(dot(38,36,11,'c') + line('M38 17v4m0 30v4m19-19h-4m-30 0h-4m32-13-3 3m-20 20-3 3m26 0-3-3m-20-20-3-3','paper',2.4)),
        medallion(shape('M48 22q-23-6-23 14t25 12q-10 3-15-7t13-19Z','paper') + sparkle(49,30)),
        shape('M27 46h21l-3 12H30Z','paper') + shape('M13 43q4-25 25-25t25 25q-25 10-50 0Z','b') + dot(28,31,4,'paper') + dot(46,35,4,'paper'),
        shape('M41 41Q6 37 16 19q15-11 25 12Q54 11 63 22q12 17-17 21Z','b') + shape('M38 41Q11 43 23 54q11 8 18-7 8 15 18 7 8-9-15-14Z') + line('M42 30v19','ink'),
        shape('M19 47Q21 22 35 24q6-14 12-8 2 8-5 13 14 4 15 14-7 14-30 12Z') + shape('M19 43 9 35l5 15 12 1Z','b') + dot(49,36,2,'ink'),
        shape('M16 57Q20 37 38 19Q55 36 62 57Z','b') + shape('M12 48L36 29l3-17 18 17 9 19-29-12Z') + line('M37 44v16','ink',4),
    ],
    'study': [
        shape('M12 23q15-8 26 2 11-10 26-2v32q-13-6-26 2-15-8-26-2Z','paper') + line('M38 26v29m-20-24q7-4 14 0m-14 7q7-4 14 0m12-7q8-4 14 0m-14 7q8-4 14 0','b',2.3),
        rect(18,14,42,48,'ink',5) + rect(16,12,42,47,'a',5) + line('M24 14v43','paper',2) + rect(31,25,19,11,'paper',2),
        shape('M16 53L47 14l12 10-32 39-13 2Z','b') + shape('M16 53l11 10-13 2Z','paper') + shape('M47 14l5-6 12 10-5 6Z','c'),
        rect(16,32,42,24,'paper',5) + rect(20,22,42,24,'a',5) + rect(17,13,41,21,'b',4) + line('M26 19h23m-22 22h22m-24 9h23','paper',2),
        note(line('M26 35l5 6 15-15','paper',4) + line('M25 50h24','paper',2)),
        medallion(line('M22 37q0-11 11-11h10q11 0 11 11t-11 11h-10Q22 48 22 37Z','paper',5) + line('M32 37h12m-6-6v12','ink',2)),
        medallion(dot(35,33,13,'paper') + line('M35 33v-7m0 7 6 3','ink',2.5) + line('M45 47h9','c',4)),
        note(shape('M26 30h23v20H26Z','paper') + line('M30 36h15m-15 7h9','ink',2)),
        shape('M19 61V32q0-22 19-22 20 0 20 22v29Z') + shape('M25 53V34q0-15 13-15t13 15v19Z','paper') + line('M38 21v31m-12-15h25','b',2),
        medallion(dot(33,33,12,'paper') + line('M42 43l13 12','ink',6) + line('M42 42l14 11','b',3) + line('M27 32q1-5 7-6','c',2.6)),
    ],
    'tools': [
        medallion(dot(38,36,13,'paper') + dot(38,36,7,'a') + line('M38 19v5m0 24v5m-17-17h5m24 0h5m-29-12 4 4m16 16 4 4m0-24-4 4M30 44l-4 4','paper',5)),
        shape('M15 52l28-26q-2-11 10-14l-4 9 5 5 10-4q-2 13-14 13L24 62Z') + dot(21,55,3,'paper'),
        shape('M12 25h35l9-7 9 8-10 10-10-2-23 28-9-8 23-26-12 2Z','b') + shape('M21 47l8 7-7 8-9-8Z','c'),
        hardware(line('M20 31h36m-36 12h36','paper') + dot(32,31,5,'c') + dot(46,43,5,'c')),
        parcel(dot(40,26,6,'paper') + line('M21 38l11 5m-11 4 11 5','paper',2)),
        shape('M16 34l29-18 14 20-28 18Z') + line('M31 53l6 8m0 0h17','ink',4) + line('M21 36l25-15','paper',2.6),
        hardware(rect(22, 23, 32, 23,'b') + line('M26 38l9-7 9 7 7-9','paper',2.5)),
        shape('M26 52L54 16l8 8-27 34Z','b') + shape('M32 54Q28 63 14 63q4-6 5-12 5-7 13 3Z','c'),
        rect(18, 25, 40, 31, 'b', 6) + shape('M20 25l8-13h19l8 13Z') + line('M24 37h28m-28 9h21','paper',2),
        medallion(line('M21 43l13-11 10 4 11-9m-8 0h8v8','paper',3) + dot(21,43,3,'c') + dot(34,32,3,'c')),
    ],
    'wellness': [
        medallion(shape('M38 52L23 37q-8-11 3-15 6-2 12 6 6-8 12-6 11 4 3 15Z','b')),
        shape('M15 29h39q1 24-18 28-21-2-21-28Z') + line('M54 34q13-2 10 7-3 5-12 5','ink',3) + line('M28 25q-5-6 1-11m10 11q-5-6 1-11','c',2.5) + line('M13 60h46','ink',3),
        shape('M16 39q0-21 23-21t23 14q0 16-21 18l-14 9 2-9Q16 48 16 39Z') + line('M26 36q3-5 6 0m14 0q3-5 6 0m-18 6q4 4 8 0','paper',2.7),
        medallion(shape('M33 23h10v9h9v9h-9v9H33v-9h-9v-9h9Z','paper'),'b'),
        shape('M17 53q1-17 11-22 2-11 11-11t11 11q11 5 11 22-21 10-44 0Z') + shape('M27 42q12-12 25 0l-4 11H30Z','paper') + dot(39,15,5,'c'),
        shape('M14 31q12-12 25 2 12-14 26-2l-8 23H22Z','b') + line('M23 52q11-6 16-17 6 12 17 17','paper',2.4),
        rect(22, 31, 32, 26, 'a', 4) + shape('M19 32l19-16 19 16Z','b') + dot(38, 39, 6, 'paper') + line('M38 37v3l2 1','ink',1.5),
        medallion(line('M21 37h8l4-9 6 18 6-12 3 3h8','paper',3),'b'),
        rect(24,29,29,31,'a',5) + shape('M25 32q-9-5-2-12 6-4 14-3 14-2 16 10 3 7-3 6Z','b') + line('M30 40h17','paper',2),
        shape('M18 23h40v32a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8Z') + shape('M27 22v-8h22v8Z','c') + rect(23,32,30,19,'paper') + line('M30 41h16','b',3),
    ],
    'food': [
        shape('M12 33h52q-5 24-26 27Q17 57 12 33Z') + shape('M12 33q26-20 52 0-24 15-52 0Z','paper') + line('M23 33q16-11 31 0m-28-8 26-14','b',2.7),
        shape('M14 38q8-12 23-12t24 12L53 57H21Z','paper') + shape('M14 37q5-16 27-16 15 0 21 16-20 13-48 0Z','b') + line('M26 31l4-2m12 0 5 2','c',2),
        medallion(shape('M21 39q9-19 22-14l16 14-16 11q-12 4-22-11Z','c') + shape('M22 39l-8-8v16Z','b') + dot(44,36,2,'ink')),
        shape('M20 48L51 17l10 13-29 29Z') + shape('M25 44l25-24 8 10-25 24Z','paper') + line('M32 47l20-19','b',3),
        shape('M14 44q-2-13 15-16 3-8 12-10 17 5 23 25-4 13-26 14-18-1-24-13Z','paper') + shape('M28 44h20v14H28Z','b'),
        shape('M24 55l-6-22h41l-6 22Z','c') + shape('M17 34q-5-11 9-14-2-9 10-8 4-10 10 0 11 0 9 8 15 5 8 14-21 9-46 0Z','b'),
        medallion(dot(38,36,15,'c') + dot(38,36,6,'a') + line('M27 30l3 1m11-7 3 2m3 15 3 1m-17 4 3 2','paper',2.4)),
        shape('M19 32h38l-6 25H25Z') + shape('M20 34q2-17 18-17t18 17Z','c') + line('M37 18l6-8','ink',2) + dot(44,10,3,'b'),
        medallion(shape('M19 37q9-18 19-6 10-12 19 6l-7 11H26Z','c') + line('M29 39h18','b',3)),
        shape('M25 33q-10-10-2-15 7-5 15 3 9-8 16-3 8 5-2 15l-7 28H32Z','c') + line('M31 36l4 16m9-16-3 17','paper',2),
    ],
    'home': [
        shape('M16 30q20-18 44 0v22q-21 14-44 0Z','b') + line('M22 32q17-11 31 0m-15-7v9','paper',2) + dot(38,37,3,'c'),
        rect(17, 24, 43, 35, 'b', 7) + rect(23, 14, 29, 19, 'a', 5) + rect(21, 35, 36, 16, 'paper') + line('M24 56v6m28-6v6','ink',3),
        shape('M19 38l8-22h21l9 22Z','paper') + line('M38 38v18m-12 2h24','ink',4) + line('M25 35h26','b',2),
        hardware(rect(21, 22, 34, 27, 'paper') + dot(29,32,4,'c') + shape('M24 45l10-8 6 3 7-9 5 13Z','b')),
        rect(19, 18, 37, 43, 'b', 4) + rect(23, 23, 29, 10, 'a', 3) + rect(23, 36, 29, 10, 'a', 3) + rect(23, 49, 29, 8, 'a', 3) + line('M34 28h8m-8 13h8m-8 12h8','paper',2),
        shape('M19 32h39l-4 27H23Z','b') + shape('M17 26h43v10H17Z','paper') + line('M38 29V15m-9 8 9-8 8 6','ink',2.5) + bloom(38,13,4),
        medallion(line('M36 17v7m0 25v8','paper',2) + shape('M25 30q11-14 23 0l2 15-25 3Z','c') + line('M31 33v10m7-12v13m7-12v11','b',2)),
        shape('M14 30l22-16 24 13-23 18Z','c') + shape('M14 30l23 15v16L14 47Z','b') + shape('M37 45l23-18v17L37 61Z') + line('M22 34l15 9 15-11','paper',2),
        hardware(rect(21, 28, 34, 18, 'paper') + line('M24 30l26 15m-15-15 16 8m-26 1 12 6','b',2.3)),
        shape('M13 56l9-21 12-10 8 6 6-4 16 28Z') + line('M17 57q21-12 42 1','paper',3) + line('M47 25v-9m0 6 7-6m-7 8-6-6','b',2.5),
    ],
}

PALETTES = [
    ('#d2af89', '#ac735f', '#e6b776'),
    ('#b6a1c1', '#ad708e', '#f0baa9'),
    ('#9caf96', '#6a968b', '#f2ca91'),
    ('#b1bed4', '#748aaa', '#eec3ab'),
    ('#c9a598', '#aa7cc0', '#e4ca90'),
]
COMPANIONS = [
    bloom(62, 57, 5),
    note(line('M25 30h20m-20 9h17','paper',3), 'b'),
    coins(),
    shape('M43 64L55 53l13 2 3 12-12 10-13-2Z', 'b') + line('M51 63l5 4 8-8','paper',2),
    shape('M56 72q-5-17 16-21 2 18-16 21Z', 'b') + line('M55 72l11-12', 'paper', 2),
]

# Optional category accessories, shown as accents at the edge of the object.
ACCENTS = [
    COMPANIONS[0],
    f'<g transform="translate(47 47) scale(.34)">{COMPANIONS[1]}</g>',
    f'<g transform="translate(43 42) scale(.48)">{COMPANIONS[2]}</g>',
    COMPANIONS[3],
    COMPANIONS[4],
]


def icon(obj, edition, index):
    a, b, c = PALETTES[edition]
    gradients = ''.join(
        f'<linearGradient id="{key}" x2="65%" y2="100%"><stop stop-color="{color}"/>'
        f'<stop offset="1" stop-color="{shade}"/></linearGradient>'
        for key, color, shade in zip('abc', (a,b,c), (b,'#805d66','#c38067'))
    )
    tilt = (0, -7, 6, -4, 4)[edition]
    drawing = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{SIZE}" height="{SIZE}" viewBox="0 0 76 76">
      <defs>{gradients}</defs>
      <ellipse cx="38" cy="65" rx="27" ry="5" fill="#655149" opacity=".13"/>
      <ellipse cx="38" cy="65" rx="22" ry="3" fill="#655149" opacity=".12"/>
      <g transform="translate(4 4) scale(.9) rotate({tilt} 38 38)">{obj}</g>
      {ACCENTS[edition]}
    </svg>'''
    for key in 'abc':
        drawing = drawing.replace(f'id="{key}"', f'id="{key}{index}"').replace(f'url(#{key})', f'url(#{key}{index})')
    return drawing


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp:
        for category, objects in OBJECTS.items():
            assert len(objects) == 10
            icons = ''.join(
                f'<g transform="translate({column * SIZE} {row * SIZE})">{icon(obj, row, row * 10 + column)}</g>'
                for row in range(5) for column, obj in enumerate(objects)
            )
            svg = Path(tmp) / 'sheet.svg'
            png = Path(tmp) / 'sheet.png'
            svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{SIZE*10}" height="{SIZE*5}">{icons}</svg>')
            subprocess.run(['inkscape', str(svg), f'--export-filename={png}'], check=True)
            with Image.open(png) as image:
                image.save(OUTPUT / f'{category}.webp', quality=82, method=6)


if __name__ == '__main__':
    main()
