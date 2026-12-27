"""Explanatory diagrams: for projects without public photos, and for structures that no figure shows.

    python scripts/make-diagrams.py            # writes SVG files to scripts/diagrams/
    python scripts/make-diagrams.py --render   # and WebP files for the pages, needs Edge or Chrome and Pillow

The diagrams show only what the text of the project page says. They are drawings, not photos or measurements,
and every one says so in the picture itself.
"""
import argparse, io, pathlib, shutil, subprocess, tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'scripts' / 'diagrams'
INK, INK2, LINE, PAPER, WHITE = '#15181b', '#4a535c', '#9aa5af', '#eef1f3', '#fbfcfd'
AMBER, COBALT = '#8f5200', '#2c4bd1'
FONT = "font-family=\"Archivo,'Segoe UI',Arial,sans-serif\""


def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;')
def text(x, y, t, size=26, color=INK, weight=500, anchor='middle'):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{esc(t)}</text>'
def box(x, y, w, h, title, lines=(), color=INK):
    n, top = len(lines), y + h / 2 + 9 - 16 * len(lines)
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{WHITE}" stroke="{color}" stroke-width="3"/>'
    s += text(x + w / 2, top, title, 27, color, 700)
    return s + ''.join(text(x + w / 2, top + 33 * (i + 1), t, 22, INK2) for i, t in enumerate(lines))
def line(*p, color=INK, w=3, dash='', arrow=False):
    d = 'M' + ' L'.join(f'{a} {b}' for a, b in p)
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}"' + (f' stroke-dasharray="{dash}"' if dash else '') + (f' marker-end="url(#{"c" if color == COBALT else "a" if color == AMBER else "k"})"' if arrow else '') + '/>'
def page(title, body):
    m = ''.join(f'<marker id="{i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>' for i, c in (('k', INK), ('c', COBALT), ('a', AMBER)))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" {FONT}><defs>{m}</defs>'
            f'<rect width="1600" height="1000" fill="{PAPER}"/>{text(70, 92, title, 42, INK, 750, "start")}'
            f'{body}{text(70, 958, "Explanatory diagram, drawn for this page. No photo, no measurement.", 22, INK2, 500, "start")}</svg>\n')


def holter():
    b = ''
    row1 = [('Electrodes', ['three limb leads,', 'relay selects one']), ('Instrumentation amp', ['three OP07, right-leg', 'drive against hum']), ('High-pass', ['cutoff below 1 Hz,', 'baseline wander']), ('Twin-T notch', ['50 Hz'])]
    row2 = [('Band-pass', ['about 0.5 to 100 Hz']), ('Offset and limiter', ['0 to 3.3 V,', 'Zener protection']), ('ESP32', ['12-bit ADC,', 'mean of 10 readings']), ('Desktop app', ['PyQt: live plot,', 'filters, CSV export'])]
    for r, (row, y) in enumerate(((row1, 200), (row2, 560))):
        for i, (t, l) in enumerate(row):
            x = 70 + i * 385
            b += box(x, y, 305, 170, t, l, AMBER if r == 0 or i < 2 else COBALT)
            if i < 3: b += line((x + 305, y + 85), (x + 380, y + 85), arrow=True)
    b += line((1378, 370), (1378, 465), (222, 465), (222, 555), arrow=True)
    b += text(795, 445, 'analog, on ±9 V from batteries, separate from the mains', 24, AMBER, 600)
    b += text(1032, 545, 'analog in', 21, INK2) + text(1185, 610, 'USB', 21, INK2)
    b += text(222, 792, 'a few millivolts at the electrodes', 23, INK2) + text(222, 824, 'become a signal the ADC can read', 23, INK2)
    b += text(1185, 792, 'Academic prototype, not a medical device', 23, INK2)
    return page('Holter monitor: from electrode to screen', b)


def buck():
    b = line((130, 260), (330, 260)) + line((430, 260), (600, 260)) + text(130, 240, 'Input', 26, AMBER, 700)
    b += line((330, 260), (420, 215), w=5) + '<circle cx="330" cy="260" r="7" fill="#15181b"/><circle cx="430" cy="260" r="7" fill="#15181b"/>' + text(385, 185, 'switch', 24, INK2)
    b += line((520, 260), (520, 360)) + '<path d="M490 420 L550 420 L520 362 Z" fill="none" stroke="#15181b" stroke-width="3"/><path d="M490 360 L550 360" stroke="#15181b" stroke-width="4"/>' + line((520, 420), (520, 520)) + text(455, 400, 'diode', 24, INK2)
    b += '<path d="M600 260 ' + ' '.join('a22 22 0 0 1 44 0' for _ in range(5)) + '" fill="none" stroke="#15181b" stroke-width="4"/>' + text(710, 215, 'inductor, 150 µH', 24, INK2)
    b += line((820, 260), (1450, 260)) + text(1450, 240, 'Output', 26, COBALT, 700, 'end')
    b += line((930, 260), (930, 370)) + line((895, 370), (965, 370), w=5) + line((895, 390), (965, 390), w=5) + line((930, 390), (930, 520)) + text(980, 390, 'capacitor', 24, INK2, 500, 'start')
    b += line((1180, 260), (1180, 330)) + f'<rect x="1160" y="330" width="40" height="110" fill="{WHITE}" stroke="#15181b" stroke-width="3"/>' + line((1180, 440), (1180, 520)) + text(1215, 395, 'load', 24, INK2, 500, 'start')
    b += line((130, 520), (1450, 520))
    b += box(1210, 620, 270, 150, 'Divider', ['measures the output'], COBALT) + line((1380, 260), (1380, 615), color=COBALT, arrow=True)
    b += box(800, 620, 300, 150, 'Error, analog PID', ['resistors and capacitors'], COBALT) + line((1210, 695), (1105, 695), color=COBALT, arrow=True)
    b += box(400, 620, 290, 150, 'TL494', ['pulse width follows', 'the controller'], COBALT) + line((800, 695), (695, 695), color=COBALT, arrow=True)
    b += line((400, 695), (300, 695), (300, 300), (365, 250), color=COBALT, arrow=True) + text(285, 600, 'PWM', 24, COBALT, 700, 'end')
    b += line((950, 860), (950, 775), arrow=True) + text(950, 890, 'reference voltage', 24, INK2)
    return page('Buck converter with an analog control loop', b)


def risc():
    b = box(70, 210, 290, 170, 'Program memory', ['instructions only'], AMBER) + box(470, 210, 290, 170, 'Instruction decode', ['fetch, decode, execute'])
    b += box(70, 560, 290, 130, 'Program counter', ['next address, jumps']) + line((215, 560), (215, 385), arrow=True) + line((360, 295), (465, 295), arrow=True)
    b += line((615, 380), (615, 625), (365, 625), arrow=True) + text(630, 600, 'jumps', 22, INK2, 500, 'start')
    b += box(880, 210, 270, 170, 'Register file', ['operands']) + line((760, 295), (875, 295), arrow=True)
    b += '<path d="M1250 200 L1420 245 L1420 345 L1250 390 L1250 325 L1285 295 L1250 265 Z" fill="#fbfcfd" stroke="#2c4bd1" stroke-width="3"/>' + text(1355, 305, 'ALU', 30, COBALT, 700)
    b += line((1150, 235), (1245, 235), arrow=True) + line((1150, 355), (1245, 355), arrow=True)
    b += box(880, 560, 270, 130, 'Data memory', ['data only'], AMBER) + box(1250, 560, 270, 130, 'I/O ports', ['inputs and outputs'])
    b += line((1420, 295), (1550, 295), (1550, 470), (1015, 470), (1015, 385), color=COBALT, arrow=True) + text(1290, 455, '16-bit result', 23, COBALT, 600)
    b += line((1015, 470), (1015, 555), color=COBALT, arrow=True) + line((1385, 470), (1385, 555), color=COBALT, arrow=True)
    b += text(795, 800, 'Harvard architecture: instructions and data have separate memories,', 26, INK2) + text(795, 838, 'so both can be read in the same clock cycle.', 26, INK2)
    return page('16-bit RISC microcontroller: datapath', b)


def pic():
    b = ''
    for r in range(4):
        for c in range(4): b += f'<rect x="{90 + 72 * c}" y="{300 + 72 * r}" width="58" height="58" rx="8" fill="{WHITE}" stroke="{AMBER}" stroke-width="3"/>' + text(119 + 72 * c, 338 + 72 * r, '123A456B789C*0#D'[4 * r + c], 26, AMBER, 600)
    b += text(227, 270, 'Keypad', 28, AMBER, 700) + line((390, 440), (520, 440), arrow=True)
    b += box(525, 330, 300, 220, 'PIC18F452', ['reads the keypad,', 'runs the selected mode'])
    b += f'<rect x="1050" y="210" width="450" height="130" rx="8" fill="{WHITE}" stroke="{COBALT}" stroke-width="3"/>' + text(1275, 268, 'character display', 28, COBALT, 700) + text(1275, 306, 'menu, results, game board', 22, INK2)
    b += line((825, 390), (930, 390), (930, 275), (1045, 275), arrow=True) + line((825, 490), (930, 490), (930, 560), (1045, 560), arrow=True)
    b += box(1050, 490, 180, 140, 'PWM', ['pulses']) + line((1230, 560), (1315, 560), arrow=True) + box(1320, 490, 180, 140, 'Filter', ['smooth wave'], COBALT)
    for i, (t, l) in enumerate((('Calculator', 'arithmetic'), ('Tic-Tac-Toe', 'two players'), ('Waveforms', 'PWM and filter'), ('PIN lock', 'four digits'))):
        b += box(90 + 365 * i, 730, 315, 120, t, [l])
    b += line((675, 550), (675, 680), dash='8 8') + line((247, 680), (1342, 680), dash='8 8') + ''.join(line((247 + 365 * i, 680), (247 + 365 * i, 725), arrow=True) for i in range(4)) + text(700, 625, 'four modes', 23, INK2, 500, 'start')
    return page('PIC18F452 multi-function system', b)


def follower():
    b = ''
    for i, (x, off, t, l) in enumerate(((90, 0, 'Line in the middle', 'both sides equal speed'), (595, 62, 'Line to the right', 'left wheels faster'), (1100, -62, 'Line to the left', 'right wheels faster'))):
        cx = x + 205
        b += f'<rect x="{x}" y="180" width="410" height="400" rx="10" fill="{WHITE}" stroke="{LINE}" stroke-width="2"/>'
        b += f'<path d="M{cx} 575 C{cx} 440 {cx + off} 400 {cx + 1.7 * off} 185" fill="none" stroke="#15181b" stroke-width="30"/>'
        b += f'<rect x="{cx - 85}" y="370" width="170" height="165" rx="14" fill="{PAPER}" stroke="#15181b" stroke-width="3" opacity="0.93"/>'
        for s, side in ((-1, 'l'), (1, 'r')):
            fast = off == 0 or (off > 0) == (side == 'l')
            for y in (385, 475): b += f'<rect x="{cx + s * 100 - 13}" y="{y}" width="26" height="48" rx="6" fill="#4a535c"/>'
            b += line((cx + s * 140, 510), (cx + s * 140, 390 if fast else 450), color=COBALT, w=6, arrow=True)
        for k in range(5):
            on = abs((k - 2) * 32 - off) < 20
            b += f'<circle cx="{cx + (k - 2) * 32}" cy="352" r="11" fill="{AMBER if on else WHITE}" stroke="{AMBER}" stroke-width="3"/>'
        b += text(cx, 630, t, 27, INK, 700) + text(cx, 664, l, 23, INK2)
    for i, (t, l, c) in enumerate((('IR sensors', 'dark or light', AMBER), ('Arduino', 'where is the line?', INK), ('Motor driver', 'speed left and right', COBALT), ('Wheels', 'steer by difference', COBALT))):
        b += box(90 + 370 * i, 740, 300, 120, t, [l], c)
        if i < 3: b += line((390 + 370 * i, 800), (455 + 370 * i, 800), arrow=True)
    return page('Line follower: steering by the difference of the wheel speeds', b)


def battery():
    y, y2 = 300, 600
    def resistor(x, n, sub):
        return f'<rect x="{x}" y="{y - 22}" width="150" height="44" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>' + text(x + 75, y - 40, n, 30, INK, 700) + text(x + 75, y + 9, sub, 20, INK2)
    b = line((190, y2), (190, 470)) + line((150, 470), (230, 470), w=5) + line((165, 445), (215, 445), w=9) + line((190, 445), (190, y), (330, y))
    b += text(250, 440, 'open-circuit voltage', 24, AMBER, 700, 'start') + text(250, 474, 'depends on charge', 22, INK2, 500, 'start')
    b += resistor(330, 'R0', 'falls with I') + line((480, y), (590, y))
    for x, n in ((590, '1'), (880, '2')):
        b += line((x, y), (x + 30, y)) + resistor(x + 30, 'R' + n, '') + line((x + 180, y), (x + 210, y))
        b += line((x + 10, y), (x + 10, y + 95), (x + 90, y + 95)) + line((x + 90, y + 68), (x + 90, y + 122), w=5) + line((x + 112, y + 68), (x + 112, y + 122), w=5) + line((x + 112, y + 95), (x + 200, y + 95), (x + 200, y))
        b += text(x + 101, y + 158, 'C' + n, 30, INK, 700)
    b += text(695, 215, 'fast: seconds', 24, INK2) + text(985, 215, 'slow: minutes', 24, INK2)
    b += line((800, y), (880, y)) + line((1090, y), (1450, y)) + line((190, y2), (1450, y2)) + line((1270, y - 26), (1200, y - 26), color=COBALT, arrow=True) + text(1235, y - 45, 'current I', 26, COBALT, 700)
    b += ''.join(f'<circle cx="1450" cy="{q}" r="9" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>' for q in (y, y2)) + text(1450, 460, 'measured', 26, COBALT, 700) + text(1450, 494, 'voltage', 26, COBALT, 700)
    b += box(70, 690, 420, 160, 'Prediction', ['charge from the current,', 'voltage from the model']) + line((490, 770), (585, 770), arrow=True)
    b += box(590, 690, 420, 160, 'Comparison', ['measured minus', 'predicted voltage'], COBALT) + line((1010, 770), (1105, 770), arrow=True)
    b += box(1110, 690, 420, 160, 'Correction', ['charge, resistance scale,', 'current sensor offset'], AMBER)
    return page('Battery cell model and state-of-charge filter', b)


def states():
    c = {'OFF': (90, 210), 'INITIALISING': (470, 210), 'READY': (850, 210), 'RUNNING': (1230, 210), 'STOPPING': (850, 450), 'HOLD': (1230, 450), 'RECOVERY': (470, 700), 'FAULT': (1040, 700)}
    b = ''
    for n, (x, y) in c.items():
        b += box(x, y, 280, 100, n, [], COBALT if n == 'RUNNING' else AMBER if n in ('FAULT', 'RECOVERY') else INK)
    b += text(1370, 196, 'the only state with outputs on', 21, COBALT, 700)
    def arrow(p, t, x, y, color=INK, anchor='middle'): return line(*p, color=color, arrow=True) + text(x, y, t, 22, INK2, 500, anchor)
    b += arrow([(370, 260), (465, 260)], 'power', 418, 245) + arrow([(750, 260), (845, 260)], '2 s fine', 798, 245) + arrow([(1130, 260), (1225, 260)], 'start', 1177, 245)
    b += arrow([(1330, 310), (1330, 445)], 'hold', 1318, 385, INK, 'end') + arrow([(1420, 450), (1420, 315)], 'start', 1434, 385, INK, 'start')
    b += arrow([(1240, 310), (1125, 445)], 'stop', 1165, 375, INK, 'end') + arrow([(1230, 500), (1135, 500)], 'stop', 1182, 485) + arrow([(960, 450), (960, 315)], 'pump', 974, 372, INK, 'start') + text(974, 400, 'stopped', 22, INK2, 500, 'start')
    b += line((1510, 260), (1560, 260), (1560, 750), (1325, 750), color=AMBER, arrow=True) + text(1545, 640, 'trip, from every state except OFF', 23, AMBER, 700, 'end')
    b += arrow([(1040, 750), (755, 750)], 'reset, if no trip is left', 897, 735, AMBER) + arrow([(610, 700), (610, 400), (880, 400), (880, 315)], '5 s fine', 625, 560, INK, 'start')
    b += text(70, 870, 'After a fault nothing starts alone: reset, wait, start. Power off is refused while running, holding or stopping.', 24, INK, 600, 'start')
    b += text(70, 905, 'The same table exists in Python and in Structured Text. CI compares both.', 24, INK2, 500, 'start')
    return page('Controller states', b)


def approval():
    b = box(70, 190, 300, 150, 'Report', ['free words']) + line((370, 265), (445, 265), arrow=True)
    b += box(450, 190, 330, 150, 'Assessment', ['category, sources,', 'fixed safety rules'], COBALT) + line((780, 265), (855, 265), arrow=True)
    b += box(860, 190, 320, 150, 'Person 1', ['reads, writes an order', 'from the closed list'], AMBER) + line((1180, 265), (1255, 265), arrow=True)
    b += box(1260, 190, 270, 150, 'Person 2', ['approves or', 'rejects'], AMBER)
    b += line((220, 340), (220, 455), color=AMBER, arrow=True) + box(70, 460, 480, 130, 'No approval possible', ['for a report, by any role'], AMBER)
    b += line((615, 340), (615, 400), (1020, 400), (1020, 455), arrow=True) + text(800, 390, 'hazard or unclear', 22, INK2) + box(830, 460, 380, 130, 'Safety reviewer', ['must decide'], AMBER)
    b += line((1395, 340), (1395, 675), arrow=True) + text(1380, 640, 'approval, bound to order and version', 22, INK2, 500, 'end')
    b += box(1130, 680, 400, 170, 'Check again', ['still valid? same version?', 'role still active?'], COBALT) + line((1130, 765), (1055, 765), arrow=True)
    b += box(640, 680, 410, 170, 'Simulated dispatch', ['retries, dead letters,', 'at most once per approval'], COBALT) + line((640, 765), (565, 765), arrow=True)
    b += box(70, 680, 490, 170, 'Audit trail', ['every step, linked by hashes,', 'changes are noticed'])
    return page('Incident triage: two people, one closed list', b)


def ecg():
    b = box(70, 430, 250, 140, 'Samples', ['block by block,', 'gaps are noticed']) + line((320, 470), (360, 470), (360, 265), (405, 265), arrow=True) + line((320, 500), (405, 500), arrow=True) + line((320, 530), (360, 530), (360, 775), (405, 775), arrow=True)
    b += box(410, 190, 700, 150, 'Display filter', ['high pass 0.5 Hz, notch 50 or 60 Hz, low pass 40 Hz']) + line((1110, 265), (1255, 265), arrow=True) + box(1260, 190, 270, 150, 'Curve', ['on the screen'])
    b += box(410, 425, 200, 150, 'Band pass', ['8 to 20 Hz'], COBALT) + line((610, 500), (655, 500), color=COBALT, arrow=True) + box(660, 425, 200, 150, 'Slope', ['and energy:', 'a hump per beat'], COBALT) + line((860, 500), (905, 500), color=COBALT, arrow=True)
    b += box(910, 425, 290, 150, 'Decision', ['calm or noisy signal:', 'two sets of rules'], COBALT) + line((1200, 500), (1255, 500), color=COBALT, arrow=True) + box(1260, 425, 270, 150, 'Beats', ['and heart rate'], COBALT)
    b += box(410, 700, 700, 150, 'Quality rating', ['every 2 s: good, noisy or unusable']) + line((1110, 775), (1255, 775), arrow=True) + box(1260, 700, 270, 150, 'Warning', ['do not trust the', 'beats of this window'], AMBER)
    b += text(760, 635, 'Only samples that have already arrived are used, about 0.3 s delay', 24, COBALT, 700)
    return page('ECG: from samples to beats', b)


def dsp():
    b = box(560, 200, 480, 150, 'lib/edsp', ['one set of C++ files:', 'filters, stream, spectrum'], AMBER)
    for i, (t, l) in enumerate((('Tests', ['37 cases, with checks', 'for overflow']), ('Comparison', ['with SciPy in', 'double precision']), ('Cortex-M4F', ['emulated, instructions', 'are counted']), ('Browser', ['WebAssembly,', 'the public demo']))):
        x = 70 + i * 385
        b += line((800, 350), (800, 450), (x + 152, 450), (x + 152, 535), arrow=True) + box(x, 540, 305, 170, t, l, COBALT if i != 1 else INK)
    b += text(800, 790, 'Tests, chip and browser use the same bits.', 26, COBALT, 700) + text(800, 830, 'SciPy designs its filters itself, no coefficient is shared.', 24, INK2)
    return page('Filter library: one source, four places', b)

def firmware():
    b = box(70, 420, 260, 150, 'Wait', ['for the line']) + line((330, 495), (455, 495), arrow=True) + box(460, 420, 300, 150, 'Follow', ['steer every 5 ms'], COBALT)
    b += box(960, 190, 330, 150, 'Junction', ['take the planned way'], COBALT) + line((700, 420), (700, 235), (955, 235), color=COBALT, arrow=True) + line((960, 305), (740, 305), (740, 415), color=COBALT, arrow=True)
    b += box(960, 420, 330, 150, 'Search', ['turn to where the', 'line was last seen'], COBALT) + line((760, 465), (955, 465), arrow=True) + line((960, 535), (765, 535), arrow=True) + text(857, 450, 'line lost', 22, INK2) + text(857, 570, 'found', 22, INK2)
    b += box(560, 720, 630, 150, 'Stop', ['motors off: end of the line, no sensor data,', 'too many searches, main loop too late'], AMBER) + line((610, 570), (610, 715), color=AMBER, arrow=True) + line((1125, 570), (1125, 715), color=AMBER, arrow=True)
    b += text(200, 640, 'A hardware watchdog', 23, INK2) + text(200, 672, 'restarts a hung program', 23, INK2) + text(200, 704, 'with the motors off', 23, INK2)
    return page('Line follower firmware: states of the robot', b)


DIAGRAMS = {'embedded-dsp-engine': dsp, 'line-follower-firmware': firmware, 'ecg-signal-validation': ecg, 'holter-monitor': holter, 'buck-converter': buck, 'risc-fpga': risc, 'pic18-embedded-system': pic, 'line-follower': follower,
            'battery-soc-estimation': battery, 'industrial-process-validation': states, 'industrial-ai-ops': approval}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--render', action='store_true')
    ap.add_argument('--browser', default=shutil.which('msedge') or r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    a = ap.parse_args()
    OUT.mkdir(exist_ok=True)
    for slug, f in DIAGRAMS.items():
        svg = OUT / f'{slug}.svg'
        svg.write_text(f(), encoding='utf-8', newline='\n')
        if a.render:
            from PIL import Image
            with tempfile.TemporaryDirectory() as t:
                png = pathlib.Path(t) / 'x.png'
                subprocess.run([a.browser, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t}/p', '--window-size=1600,1000', f'--screenshot={png}', svg.as_uri()], check=True, capture_output=True, timeout=60)
                folder = ROOT / 'public' / 'media' / 'projects' / slug
                folder.mkdir(parents=True, exist_ok=True)
                Image.open(io.BytesIO(png.read_bytes())).convert('RGB').save(folder / 'diagram.webp', quality=88, method=6)
        print(slug)


if __name__ == '__main__':
    main()
