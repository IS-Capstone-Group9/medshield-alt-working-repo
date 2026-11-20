# Weather proxy snapshots

These are dated, append-only fetches of free provider weather for the 7 candidate territory points. They are produced by `services/analytics_service/jobs/refresh_weather_snapshots.py`.

- **Evidence class:** provider proxy, not an observation. `join_ready=false`. Each point is a candidate representative point, not an approved sales-territory mapping.
- **Vintage:** each folder name is the fetch time in Asia/Manila. A folder is never overwritten, so it shows what was knowable for a forecast issued at that time.
- **Contents:** `raw/` holds provider responses, `weather_monthly.csv` holds calendar-month aggregates with day counts and an `is_complete_month` flag, and `manifest.json` holds URLs, SHA-256 hashes, errors and status.
- **Not loaded to Databricks.** Loading into Bronze needs a separate approved pipeline change.

## Snapshots

| Folder | Status | Notes |
|---|---|---|
| `2026-11-07T000000-partial-first-run` | PARTIAL | First run, 2017-01-01 to 2026-11-06. The Open-Meteo request for Quezon failed (HTTP error, probably the free-tier rate limit). The other 13 requests succeeded. NASA valid to 2026-11-04, Open-Meteo to 2026-11-06. |
| `2026-11-07T194219` | COMPLETE | Rerun of the Open-Meteo request for Quezon only, after adding throttling. |

## First check (7 Nov 2026): the providers disagree

Monthly rainfall correlation between NASA POWER and Open-Meteo, over 118 complete months:

| Territory | Correlation | NASA mean / Open-Meteo mean (mm per month) |
|---|---|---|
| Cavite | 0.91 | 211 / 205 |
| Camarines Norte | 0.81 | 296 / 274 |
| Marinduque | 0.76 | 222 / 207 |
| Quezon | 0.71 | 265 / 203 |
| Batangas | 0.64 | 257 / 183 |
| Laguna | 0.62 | 275 / 192 |
| Camarines Sur | 0.55 | 275 / 243 |

NASA reads wetter than Open-Meteo in every territory. Before either provider is used as a forecast feature, validate both against the official PAGASA stations for 2017–2024: Ambulong, Tayabas, Daet and Sangley Point.

## Refresh monthly

```bash
python -m services.analytics_service.jobs.refresh_weather_snapshots                 # all providers and areas, 2017 to yesterday
python -m services.analytics_service.jobs.refresh_weather_snapshots --providers open_meteo_archive --areas Quezon
```
