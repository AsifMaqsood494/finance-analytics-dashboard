# Finance Analytics Dashboard

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4.0-FF6384?logo=chartdotjs&logoColor=white)

An interactive, no-install dashboard for donation performance. It turns collection data into KPIs, trends,
regional breakdowns and a reconciliation view that shows which collected amounts are still unmatched.

> **Live demo:** `https://YOUR-USERNAME.github.io/finance-analytics-dashboard/`
> All data in this repository is **made-up sample data**.

![Dashboard in light mode](docs/screenshot-light.png)

## Why this project

Finance teams spend too much time asking "what should I look at first?". This dashboard answers that
by putting the reconciliation gap (matched vs unmatched amounts) next to the headline numbers.

## Features

- **KPI cards:** total donations, receipts, unique donors, unique collectors, average donation, cash vs bank, matched vs unmatched
- **Charts:** monthly trend (amount and receipts), district bars, cash vs bank donut, donation type breakdown, top 10 towns (zoom and pan), department pie
- **Tables:** top 10 collectors (sortable) and top unmatched collectors flagged for action
- **Filters:** district, month range and donation mode, with a reset button
- **Export:** download the dashboard as PNG, or print it
- **Themes:** light and dark mode
- **Responsive:** works on desktop and mobile
- **No backend:** static files only, so it can be hosted anywhere

## Tech stack

| Area | Tools |
|---|---|
| Frontend | HTML5, CSS3 (custom properties for theming), vanilla JavaScript (ES5 module pattern) |
| Charts | Chart.js 4.4.0, chartjs-plugin-datalabels, chartjs-plugin-zoom |
| Export | html2canvas |
| Hosting | GitHub Pages (workflow included) |

## Project structure

```
finance-analytics-dashboard/
├── index.html                  Page markup
├── assets/
│   ├── css/style.css           Styles and light/dark theme
│   └── js/
│       ├── app.js              Dashboard logic: filters, KPIs, charts, tables
│       └── vendor/             Third-party libraries
├── data/
│   ├── dashboard-data.js       Sample data loaded by the page
│   └── dashboard-data.json     Same data in JSON form
├── docs/                       Screenshots and data dictionary
├── .github/workflows/pages.yml Deploy to GitHub Pages
├── CHANGELOG.md
├── CONTRIBUTING.md
├── THIRD_PARTY_NOTICES.md
└── LICENSE
```

## Getting started

```bash
git clone https://github.com/YOUR-USERNAME/finance-analytics-dashboard.git
cd finance-analytics-dashboard
```

Then either double-click `index.html`, or serve it locally:

```bash
python -m http.server 8000
# open http://localhost:8000
```

## Use your own data

See [docs/data-dictionary.md](docs/data-dictionary.md) for every field. In short: keep the same keys, replace the values in
`data/dashboard-data.js`, and reload the page. **Never commit real donor, collector or employee data to a public repository.**

## How it works

1. `data/dashboard-data.js` provides the data object
2. `app.js` applies the selected filters, calculates a scale factor and builds the KPI values
3. Each chart is created or updated from the filtered values, and the tables are re-rendered
4. The theme is stored on the `data-theme` attribute so charts and print styles follow it

## Dark mode

![Dashboard in dark mode](docs/screenshot-dark.png)

## Roadmap

- [ ] Load real row-level data (CSV upload) and filter exactly instead of proportionally
- [ ] Export tables to CSV and Excel
- [ ] Year-over-year comparison
- [ ] Urdu / RTL interface option

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE). Third-party libraries are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Author

**Asif Maqsood**, Research Assistant at FAST Lahore (National University of Computer & Emerging Sciences)
Python, image processing, computer vision and data analytics.

- LinkedIn: https://www.linkedin.com/in/YOUR-PROFILE
- GitHub: https://github.com/YOUR-USERNAME
