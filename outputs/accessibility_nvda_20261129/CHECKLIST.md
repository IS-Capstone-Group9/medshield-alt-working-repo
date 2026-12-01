> **Not used (29 November 2026):** the team decided not to run a manual NVDA pass. Screen-reader testing is listed as future work in the adviser memo. Kept for reference only.

# NVDA screen-reader pass — checklist (about 1 hour)

For: whoever runs the manual check before the defense. Automated axe checks cannot replace this. Record results in the table at the end and keep this file as evidence.

## Setup (10 min)

1. Install NVDA (free): nvaccess.org. Start it with **Ctrl+Alt+N**.
2. Open the dashboard in Chrome at 100% zoom and sign in.
3. Keys you need: **Tab / Shift+Tab** (move between controls), **H** (next heading), **D** (next landmark), **T** (next table), **Ctrl+Alt+arrows** (move inside a table), **Insert+F7** (list headings/links/landmarks), **Enter / Space** (activate), **Insert+Space** (switch browse/focus mode), **Ctrl** (stop speech).

## Every page (9 pages × ~5 min)

For each of Overview, Sales, Products, Area, Forecast, Planning, Data source, Sales data and Weather/Seasonal:

| # | Check | Pass when NVDA says |
|---|---|---|
| 1 | Open the page from the sidebar with Tab + Enter | the page name, and the sidebar item is announced as "current page" |
| 2 | Press **H** from the top | one level-1 heading with the page name, then section headings in reading order |
| 3 | **Insert+F7** → Landmarks | navigation and main are present |
| 4 | Tab through filters and buttons | each control has a spoken name and role (for example "Year, combo box, 2026"); no "button" without a name |
| 5 | Change a filter | the updated scope is read (live region), or the focus stays put without a silent reload |
| 6 | Open a Details / disclosure | "expanded" / "collapsed" is announced |
| 7 | **T** to a table, then Ctrl+Alt+arrows | column headers are read with each cell value |
| 8 | Reach a chart | a text summary or accessible name, not just "graphic"; the data is available in a table or the CSV |
| 9 | Export CSV | the button name says what is exported |
| 10 | Unavailable state (when shown) | the unavailable message is read as text, not only shown by colour |

## Once only (10 min)

- At a phone width (Ctrl+Shift+M in DevTools, 390 px): open and close the menu. NVDA announces "Open navigation" / "Hide navigation", and Escape closes it.
- Login page: the username and password fields have labels, and an error is read aloud.
- Help dialog: focus moves into the dialog and returns to the trigger on close.

## Results

| Page | Pass checks (of 10) | Issues (check #, what NVDA said) | Fixed? |
|---|---|---|---|
| Overview | | | |
| Sales | | | |
| Products | | | |
| Area | | | |
| Forecast | | | |
| Planning | | | |
| Data source | | | |
| Sales data | | | |
| Weather / Seasonal | | | |

Tester: ____________ Date: ____________ NVDA version: ______ Chrome version: ______

Send me the issues column and I'll fix what's in code.
