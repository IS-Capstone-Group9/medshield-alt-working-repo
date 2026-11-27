# G02 comprehension check: Seasonality (STL) and Growth Scenario

27 November 2026 · about 5 minutes per person · run with an actual intended user (planner, manager or client representative), signed in with their own account.

The technical half of G02 is complete (chart, equation, gateway rows and CSV agree; source failure clears and recovers; Growth Scenario calculates, exports and invalidates on edit). This sheet covers the remaining half: **can a real user explain what they see, without being told?**

## Rules for the facilitator

- Ask each question and wait. Do not hint, rephrase toward the answer, or point at the screen.
- If they ask for help, give it, and mark that question **assisted**.
- Write their words as close to verbatim as possible.
- The "a correct answer mentions" column is for scoring afterwards. Never read it aloud.

## Setup

Open **Sales Analysis → Seasonality**. In "Explain a month", select the latest month (September 2026), then one month with a negative "remaining difference".

## Questions

| # | Ask | A correct answer mentions (facilitator only) |
|---|---|---|
| 1 | "In your own words, what does the long-term direction line show?" | The smoothed overall level of recorded sales over time, with month-to-month swings removed |
| 2 | "What does the repeating pattern show? Is it strong?" | The part that tends to recur in the same months each year; here it is **weak**, so seasons explain little of sales |
| 3 | "What is the remaining difference for the month you selected?" | What is left after direction and pattern: an unusual month, often a large order. Not an error and not a forecast |
| 4 | "If the remaining difference is negative, what does that mean?" | Sales that month were below what direction plus pattern would suggest |
| 5 | "Can you use this chart to predict next month's sales?" | No. It describes history; forecasts are on the Forecasts page |

Then open **Inventory Planning → Growth scenario**, choose +20%, Government, cash first, acknowledge, and Calculate.

| # | Ask | A correct answer mentions (facilitator only) |
|---|---|---|
| 6 | "Where did the 20% come from?" | They entered it; it is an assumption, not a prediction |
| 7 | "What does 'cost of being wrong' compare?" | Preparing for growth that does not come versus not preparing for growth that does |
| 8 | "Does this tell you to buy anything?" | No. It is a scenario; it authorizes no purchase |

## Record (fill only from the session)

Participant role (no name needed): __________ · Date/time (Asia/Manila): __________ · Facilitator: __________

| # | Their words | Unaided / Assisted / Could not | Correct? (Y / Partly / N) |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |

Anything confusing they pointed out (exact screen and words): __________

## Reading the result

- **G02 met:** at least 7 of 8 answered correctly unaided, including questions 3 and 5 (the two most often misread).
- **Partly met:** 5–6 correct, or question 3 or 5 needed help. Note the exact wording that confused them, so that label can be revised and the check rerun.
- **Not met:** fewer than 5. Revise the explanations before the defense.

Record the outcome in `docs/CURRENT_STATE.md`, and in the objective table under SO5 if it is used as acceptance evidence. Results come only from real participants.
