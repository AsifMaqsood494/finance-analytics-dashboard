# Data dictionary

The dashboard reads one object, `window.DASHBOARD_DATA`, defined in `data/dashboard-data.js`
(the same content is in `data/dashboard-data.json`). All values in this repository are made-up sample data.

| Key | Contents |
|---|---|
| `metadata` | Title, subtitle, currency, period start and end, generated date |
| `kpis` | Total donations, receipts, unique donors, unique collectors, average donation, cash and bank amounts and percentages |
| `monthly_trend` | One row per month: `period`, `amount`, `receipts` |
| `district_summary` | `district`, `amount`, `receipts`, `collectors` |
| `town_summary` | `town`, `amount`, `receipts` (top 10) |
| `donation_type_summary` | `type`, `amount`, `receipts` |
| `majlis_summary` | `majlis` (shown as "Department"), `amount` (top 6) |
| `top_collectors` | `rank`, `emp_id`, `name`, `amount`, `receipts` (top 10) |
| `donation_mode_split` | `mode` (Cash or Bank), `amount`, `receipts` |
| `currency_split` | `currency`, `amount`, `receipts` |
| `collection_status` | `matched` and `unmatched`, each with `amount` and `percent` |
| `top_unmatched_collectors` | `login_id`, `amount`, `receipts` |

## Using your own data

1. Copy `data/dashboard-data.json` and replace the values, keeping the same keys
2. Paste the object into `data/dashboard-data.js` after `window.DASHBOARD_DATA =`
3. Reload `index.html`

## Filters

Filters work on aggregates: when a district, month range or mode is selected, the other numbers are
scaled proportionally and an "estimated" notice is shown. For exact filtering, load row-level data and aggregate it in `assets/js/app.js`.
