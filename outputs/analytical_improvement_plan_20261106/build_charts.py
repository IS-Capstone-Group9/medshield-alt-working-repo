"""Builds the plan's figures from retained evidence files only. No model is fitted.

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/build_charts.py
"""
from datetime import date
from pathlib import Path
import json

import matplotlib

matplotlib.use('Agg')
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.ticker import FuncFormatter

ROOT = Path.cwd()
HERE = ROOT / 'outputs/analytical_improvement_plan_20261106'
FIG = HERE / 'figures'
FIG.mkdir(exist_ok=True)
profile = json.loads((HERE / 'signal_profile.json').read_text(encoding='utf-8'))
follow = json.loads((HERE / 'signal_profile_followup.json').read_text(encoding='utf-8'))
comp = json.loads((HERE / 'signal_profile_composition.json').read_text(encoding='utf-8'))
horizon = json.loads((ROOT / 'outputs/model_accuracy_run_20261106/horizon_results.json').read_text(encoding='utf-8'))

for name in ('segoeui.ttf', 'segoeuib.ttf', 'seguisb.ttf'):
    font_manager.fontManager.addfont('C:/Windows/Fonts/' + name)
plt.rcParams.update({
    'font.family': 'Segoe UI', 'font.size': 9, 'axes.edgecolor': '#c9ced6', 'axes.linewidth': .8,
    'axes.spines.top': False, 'axes.spines.right': False, 'axes.labelcolor': '#52514e',
    'xtick.color': '#52514e', 'ytick.color': '#52514e', 'xtick.major.size': 0, 'ytick.major.size': 0,
    'axes.grid': True, 'grid.color': '#eceef1', 'grid.linewidth': .8, 'axes.axisbelow': True,
    'figure.facecolor': 'white', 'axes.facecolor': 'white', 'text.color': '#0f2133'})
BLUE, ORANGE, AQUA, INK, MUTED = '#2a78d6', '#eb6834', '#1baf7a', '#0f2133', '#52514e'


def save(fig, name):
    fig.savefig(FIG / name, dpi=230, bbox_inches='tight', facecolor='white')
    plt.close(fig)


# Figure 1: monthly base versus large documents
rows = profile['monthly']
x = list(range(len(rows)))
base = [max(r['base'], 0) / 1e6 for r in rows]
large = [r['large'] / 1e6 for r in rows]
fig, ax = plt.subplots(figsize=(7.3, 2.75))
ax.bar(x, base, width=.82, color=BLUE, label='Documents under ₱500,000')
ax.bar(x, large, width=.82, bottom=base, color=ORANGE, label='Documents of ₱500,000 or more', edgecolor='white', linewidth=.5)
ticks = [i for i, r in enumerate(rows) if r['period'].endswith('-01')]
ax.set_xticks(ticks, [rows[i]['period'][:4] for i in ticks])
ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f'₱{v:.0f}M'))
ax.grid(axis='x', visible=False)
ax.set_xlim(-1, len(rows))
ax.legend(frameon=False, loc='upper left', ncol=1, fontsize=8.5)
save(fig, 'f1_monthly_split.png')

# Figure 2: how much of each workbook's stated sales the models' series holds
gaps = json.loads((HERE / 'signal_profile_gaps.json').read_text(encoding='utf-8'))
rec = [r for r in gaps['reconciliation'] if r['workbook'] >= '2020']
labels_y = [r['workbook'] if r['workbook'] != '2026' else '2026 (Jan–Sep)' for r in rec]
it = [r['itemized_eligible'] / 1e6 for r in rec]
co = [r['contract'] / 1e6 for r in rec]
wh = [(r['stated'] - r['itemized_eligible'] - r['contract']) / 1e6 for r in rec]
fig, ax = plt.subplots(figsize=(7.3, 2.75))
pos = list(range(len(rec)))
ax.bar(pos, it, width=.56, color=BLUE, label='Itemized rows (used by forecasts and ABC)')
ax.bar(pos, co, width=.56, bottom=it, color=ORANGE, label='Contract rows', edgecolor='white', linewidth=.8)
ax.bar(pos, wh, width=.56, bottom=[x + y for x, y in zip(it, co)], color=AQUA, label='Rows withheld for review', edgecolor='white', linewidth=.8)
for i, r in enumerate(rec):
    ax.text(i, r['stated'] / 1e6 + 3, f"₱{r['stated'] / 1e6:.1f}M stated" + chr(10) + f"{r['itemized_share_of_stated']:.1%} itemized", ha='center', va='bottom',
            fontsize=8.2, color=INK, linespacing=1.15)
ax.set_xticks(pos, labels_y)
ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f'₱{v:.0f}M'))
ax.grid(axis='x', visible=False)
ax.set_ylim(0, 228)
ax.legend(frameon=False, loc='upper left', fontsize=8.5)
save(fig, 'f2_series_coverage.png')

# Figure 3: error by target, inspected history
P2, P3 = profile['P2_channel'], profile['P3_documents']['threshold_500000']
T = follow['trailing_totals']
items = [
    ('GOVERNMENT label, 1 month', P2['government']['lead1']['wape'], 'month'),
    ('Company, 1 month', P2['company']['lead1']['wape'], 'month'),
    ('Company, all recorded rows, 1 month', json.loads((HERE / 'signal_profile_gaps.json').read_text(encoding='utf-8'))['series_consistency_sensitivity']['all_cases']['all_recorded_rows']['wape'], 'month'),
    ('Company excluding GOVERNMENT, 1 month', P2['ex_government']['lead1']['wape'], 'month'),
    ('Base sales (documents under ₱500k), 1 month', P3['base_lead1']['wape'], 'month'),
    ('Company, 3-month total', T['company']['h3']['wape'], 'total'),
    ('Base sales, 6-month total', T['base_under_500k']['h6']['wape'], 'total'),
    ('Base sales, 3-month total', T['base_under_500k']['h3']['wape'], 'total'),
    ('BATANGAS, 3-month total', horizon['BATANGAS_h3']['trailing_sum']['wape'], 'total'),
    ('QUEZON, 6-month total', horizon['QUEZON_h6']['trailing_sum']['wape'], 'total'),
    ('QUEZON, 12-month total', horizon['QUEZON_h12']['trailing_sum']['wape'], 'total'),
]
items.sort(key=lambda t: t[1])
fig, ax = plt.subplots(figsize=(7.3, 3.1))
yy = list(range(len(items)))
colors = {'month': ORANGE, 'total': BLUE}
for y, (label, v, kind) in zip(yy, items):
    ax.barh(y, v * 100, height=.55, color=colors[kind])
    ax.text(v * 100 + 1, y, f'{v * 100:.1f}%', va='center', fontsize=8.4, color=INK)
ax.set_yticks(yy, [i[0] for i in items], fontsize=8.6)
ax.invert_yaxis()
ax.set_xlim(0, 85)
ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f'{v:.0f}%'))
ax.grid(axis='y', visible=False)
ax.axvline(15, color=INK, linewidth=1, linestyle=(0, (4, 3)))
ax.text(15.6, -.72, '15% goal', fontsize=8.2, color=INK, va='bottom')
handles = [plt.Rectangle((0, 0), 1, 1, color=ORANGE), plt.Rectangle((0, 0), 1, 1, color=BLUE)]
ax.legend(handles, ['Single-month target (six-month average)', 'Multi-month total (trailing total)'], frameon=False,
          loc='lower center', bbox_to_anchor=(.42, 1.04), ncol=2, fontsize=8.4)
ax.set_xlabel('WAPE: total absolute error ÷ total actual sales (lower is better)', fontsize=8.4)
save(fig, 'f3_error_by_target.png')

# Figure 4: A-class labels with no prior-year sales
exact = follow['abc_by_grain']['exact_label']
brand = follow['abc_by_grain']['first_brand_token_sensitivity']
ys = [r['year'] for r in exact]
fig, axes = plt.subplots(1, 2, figsize=(7.3, 2.35), sharey=True)
for ax, key, title in ((axes[0], 'cold_share_of_a', 'A-class labels with no sales the year before'),
                       (axes[1], 'a_recall', 'Prior-year A list: share of actual A found')):
    for off, data, col, lab in ((-.19, exact, BLUE, 'Exact recorded label'), (.19, brand, ORANGE, 'Rough brand grouping (sizing only)')):
        vals = [r[key] * 100 for r in data]
        bars = ax.bar([i + off for i in range(len(ys))], vals, width=.36, color=col, label=lab)
        for i, v in enumerate(vals):
            ax.text(i + off, v + 1.2, f'{v:.0f}%', ha='center', fontsize=8, color=INK)
    ax.set_xticks(range(len(ys)), ys)
    ax.set_title(title, fontsize=9, color=INK, loc='left')
    ax.grid(axis='x', visible=False)
    ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f'{v:.0f}%'))
    ax.set_ylim(0, 72)
h, l = axes[0].get_legend_handles_labels()
fig.legend(h, l, frameon=False, fontsize=8.4, loc='lower center', ncol=2, bbox_to_anchor=(.5, -.09))
save(fig, 'f4_abc_cold_start.png')

# Figure 5: roadmap
phases = [
    ('0  Decisions and measurement contract', date(2026, 11, 9), date(2026, 11, 13)),
    ('1  Source trust and product identity', date(2026, 11, 9), date(2026, 11, 27)),
    ('2  Descriptive and diagnostic build', date(2026, 11, 16), date(2026, 11, 27)),
    ('3  Predictive experiments', date(2026, 11, 16), date(2026, 12, 4)),
    ('4  Prescriptive connection', date(2026, 11, 30), date(2026, 12, 11)),
    ('5  Dashboard integration and QA', date(2026, 12, 7), date(2026, 12, 18)),
    ('6  Documentation and paper evidence', date(2026, 12, 14), date(2026, 12, 23)),
    ('7  Prospective scoring (January actuals)', date(2027, 2, 1), date(2027, 2, 12)),
]
fig, ax = plt.subplots(figsize=(7.3, 2.75))
for i, (label, a, b) in enumerate(phases):
    ax.barh(i, (b - a).days + 1, left=mdates.date2num(a), height=.52, color=BLUE)
    ax.text(mdates.date2num(b) + 2, i, f'{a.strftime("%b")} {a.day}–{b.strftime("%b")} {b.day}',
            va='center', fontsize=8, color=MUTED, bbox=dict(facecolor='white', edgecolor='none', pad=1.2), zorder=5)
issue = mdates.date2num(date(2026, 12, 1))
ax.axvline(issue, color=ORANGE, linewidth=1.3)
ax.text(issue + .8, -.82, 'Frozen forecast issue, Dec 1–3', fontsize=8.2, color=INK, va='center')
ax.set_yticks(range(len(phases)), [p[0] for p in phases], fontsize=8.6)
ax.invert_yaxis()
ax.set_ylim(len(phases) - .5, -1.2)
ax.xaxis_date()
ax.xaxis.set_major_locator(mdates.MonthLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter('%b %Y'))
ax.set_xlim(mdates.date2num(date(2026, 11, 3)), mdates.date2num(date(2027, 3, 5)))
ax.grid(axis='y', visible=False)
save(fig, 'f5_roadmap.png')
print(sorted(p.name for p in FIG.iterdir()))
