# Request: coded customer ID per delivery receipt

**To:** MedShield (sales / accounts)
**From:** MedShield DSS capstone team
**Date:** 24 November 2026

## What we are asking for

One file listing every delivery receipt (DR) from January 2017 to September 2026 with **a customer code instead of
the customer name**. You keep the list of which code belongs to which customer; we never see names.

| Column | Example | Notes |
|---|---|---|
| DR Number | MS001201 | Exactly as on the sales report |
| Date Delivered | 2026-03-14 | Same date as the sales report |
| Customer Code | C0001 | Any code, as long as **the same customer always gets the same code** across all years |
| Customer Type | Government / Hospital / Private | Optional; helps us check the match |

A filled example is attached: `customer_code_template.csv`. Excel or CSV is fine.

## How to make the codes (about 15 minutes in Excel)

1. List all customer names from your DR book or receivables ledger.
2. Remove duplicates and give each a code: C0001, C0002, …
3. Keep that name-to-code list on your side only.
4. Replace the name with its code on every DR row and send us the four columns above.

If one customer appears under slightly different names (e.g., "Mun. of Lucban" and "Municipality of Lucban"), please
give them the same code.

## Why we need it

The sales data shows Government and hospital orders roughly doubled in 2026, and you have told us the main reason is new
clients. The current data has no way to tell a new customer from a returning one, because DR numbers are document serials.
With codes we can measure and forecast:

- unique customers per month and year;
- new vs returning customers, and how much revenue each brings;
- how many customers come back and when (retention, time to next order);
- revenue per customer as a relationship grows;
- a sales forecast built on customer acquisition rather than on total pesos alone.

## Confidentiality

- No names, addresses or contacts leave MedShield.
- Codes are used only in the capstone analysis and dashboard. Results show counts and coded IDs, never identities.
- The NDA contract lines stay excluded, as agreed.

## Timing

Any time before the defense works. Even a partial file (e.g., 2023–2026 only) helps; please tell us which years it covers.

Thank you.
