"""Figures on the project pages that no project repository draws itself.

    python scripts/make-figures.py confusion RESULTS_JSON       triage: evaluation/results/holdout_6_first_score.json
    python scripts/make-figures.py level OLD.npz NEW.npz        tank 2 in scenario H11, see below

H11: Simulation(load()["H11"].config()).run() of industrial-process-validation, once at commit c708379 (first
version) and once at release v1.2.0. The files hold t, true_h2 (h), target2 (r) and start and end of the fault (a, b).
"""
import json, pathlib, sys
import matplotlib as mpl
import numpy as np

mpl.use('Agg')
import matplotlib.pyplot as plt

OUT = pathlib.Path(__file__).resolve().parents[1] / 'public' / 'media' / 'projects'
INK, INK2, BLUE, ORANGE = '#15181b', '#4a535c', '#2c4bd1', '#c8620a'
mpl.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11, 'axes.spines.top': False, 'axes.spines.right': False,
                     'figure.constrained_layout.use': True, 'figure.dpi': 140, 'axes.titlelocation': 'left'})


def save(fig, path, note):
    fig.get_layout_engine().set(rect=(0, .045, 1, .955))
    fig.text(.995, .008, note, ha='right', fontsize=9, color=INK2)
    fig.savefig(OUT / path, pil_kwargs={'quality': 90}); plt.close(fig)


def confusion(path):
    c = json.loads(pathlib.Path(path).read_text(encoding='utf-8'))['system']['classification']['confusion_gold_to_predicted']
    names = list(c); m = np.array([[c[a][b] for b in names] for a in names])
    fig, ax = plt.subplots(figsize=(7.4, 5.4))
    ax.imshow(m / m.sum(1, keepdims=True), cmap=mpl.colors.LinearSegmentedColormap.from_list('b', ['#f4f6fb', BLUE]), vmin=0, vmax=1)
    for i, j in np.ndindex(m.shape):
        ax.text(j, i, m[i, j], ha='center', va='center', fontsize=16, color='white' if m[i, j] / m[i].sum() > .5 else INK)
    ax.set(xticks=range(4), yticks=range(4), xticklabels=[n.capitalize() for n in names], yticklabels=[n.capitalize() for n in names],
           xlabel='Assigned by the system', ylabel='Label', title=f'{m.sum()} new tickets, {np.trace(m)} assigned correctly')
    ax.tick_params(length=0); ax.spines[:].set_visible(False)
    save(fig, 'industrial-ai-ops/confusion.webp', 'Synthetic tickets, sixth test set, scored once')


def level(old, new):
    fig, ax = plt.subplots(figsize=(9, 4.6))
    a, b = np.load(old), np.load(new)
    ax.axvspan(float(b['a']), float(b['b']), color='#eceff1', lw=0); ax.text(float(b['a']) + 4, 452, 'valve fouled: 40 % less area', color=INK2, va='top')
    ax.axhspan(370, 430, facecolor='none', edgecolor=INK2, ls='--', lw=1); ax.text(204, 431.5, 'limit, 30 mm around the setpoint', color=INK2, fontsize=10)
    for d, c, n in ((a, ORANGE, 'first version'), (b, BLUE, 'second version, measures the valve capacity')):
        ax.plot(d['t'], 1000 * d['h'], color=c, lw=2, label=f"{n}: {1000 * np.abs(d['h'] - d['r'])[d['t'] > 200].max():.1f} mm off")
    ax.set(xlim=(200, 500), ylim=(355, 455), xlabel='Time in s', ylabel='True level of tank 2 in mm'); ax.legend(frameon=False, loc='lower left')
    save(fig, 'industrial-process-validation/failed-scenario.webp', 'Simulation, scenario H11')


if __name__ == '__main__':
    {'confusion': confusion, 'level': level}[sys.argv[1]](*sys.argv[2:])
