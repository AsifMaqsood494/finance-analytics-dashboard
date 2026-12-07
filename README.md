# Finance Analytics Dashboard

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4.0-FF6384?logo=chartdotjs&logoColor=white)

A browser-based dashboard that turns donation collection data into KPIs, trends and a reconciliation view. It runs from plain files, with no server, database or install.

**Live demo:** https://asifmaqsood494.github.io/finance-analytics-dashboard/

All numbers, names and labels in this repository are made-up sample data.

![Dashboard in light mode](docs/screenshot-light.png)

## Why I built it

Finance teams often have the numbers but no quick way to see what needs attention. I wanted a single page where the headline figures and the problem areas sit side by side. The most useful part turned out to be the matched vs unmatched view: it shows how much of the collected amount still has to be reconciled, and which collectors it comes from, so the team knows where to start.

## What it does

- Shows KPI cards for total donations, receipts, donors, collectors, average donation, cash vs bank, and matched vs unmatched amounts
- Charts the monthly trend, district totals, cash vs bank split, donation types, top 10 towns (zoom and pan) and a department breakdown
- Lists the top 10 collectors in a sortable table, plus an "action needed" table of unmatched collectors
- Filters by district, month range and donation mode, with a reset button
- Exports the page as a PNG or prints it
- Switches between light and dark mode
- Adjusts to phone and desktop screens

## Built with

- HTML5, CSS3 and vanilla JavaScript, with no framework
- [Chart.js](https://www.chartjs.org/) 4.4.0, with the datalabels and zoom plugins
- [html2canvas](https://html2canvas.hertzen.com) for the PNG export
- GitHub Pages for hosting

## Folder layout

```
finance-analytics-dashboard/
├── index.html                   page markup
├── assets/
│   ├── css/style.css            styles and light/dark theme
│   └── js/
│       ├── app.js               filters, KPIs, charts and tables
│       └── vendor/              third-party libraries
├── data/
│   ├── dashboard-data.js        sample data the page loads
│   └── dashboard-data.json      the same data as JSON
├── docs/                        screenshots and data dictionary
├── .github/workflows/pages.yml  publishes the site to GitHub Pages
├── CHANGELOG.md
├── CONTRIBUTING.md
├── THIRD_PARTY_NOTICES.md
└── LICENSE
```

## Run it locally

```bash
git clone https://github.com/AsifMaqsood494/finance-analytics-dashboard.git
cd finance-analytics-dashboard
```

Then double-click `index.html`, or start a small local server:

```bash
python -m http.server 8000
```

and open http://localhost:8000.

## Using your own data

Every field is described in [docs/data-dictionary.md](docs/data-dictionary.md). Keep the same keys, replace the values in `data/dashboard-data.js` and reload the page.

Please do not commit real donor, collector or employee data to a public repository.

## How it works

1. `data/dashboard-data.js` provides one data object
2. `app.js` reads the selected filters and scales the totals to match
3. The KPI cards, charts and tables are redrawn from those values
4. The chosen theme is stored on the page, so the charts and the print view follow it

The filters work on summary totals, so a filtered view is a proportional estimate rather than an exact recalculation. The first item in the roadmap below would fix that.

## Dark mode

![Dashboard in dark mode](docs/screenshot-dark.png)

## Roadmap

- [ ] Load row-level data from a CSV file and filter exactly instead of proportionally
- [ ] Export tables to CSV and Excel
- [ ] Year-over-year comparison
- [ ] Urdu and right-to-left interface option

## Contributing

Ideas and fixes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Released under the MIT License. See [LICENSE](LICENSE). The libraries in `assets/js/vendor/` keep their own licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## About the author

I'm Asif Maqsood, a Research Assistant at FAST Lahore (National University of Computer & Emerging Sciences). I work with Python, image processing and computer vision, and I'm now moving towards data analyst and business intelligen.

GitHub: [AsifMaqsood494](https://github.com/AsifMaqsood494)
LinkedIn: [Muhammad Asif Maqsood](https://www.linkedin.com/in/muhammad-asif-maqsood)      
       
