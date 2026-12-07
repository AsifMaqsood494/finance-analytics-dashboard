/* Sample data (made up). Same content as dashboard-data.json, loaded as a script so the page also works when opened from disk. */
window.DASHBOARD_DATA = {
  "metadata": {
    "title": "Finance Analytics Dashboard",
    "subtitle": "Donation Performance — Jan to Apr 2025 (Sample Data)",
    "generated": "2025-05-01",
    "currency": "PKR",
    "total_receipts": 7859,
    "total_amount": 58400000,
    "period_start": "2025-01",
    "period_end": "2025-04"
  },
  "kpis": {
    "total_donations": 58400000,
    "total_receipts": 7859,
    "unique_donors": 4873,
    "unique_collectors": 308,
    "avg_donation": 7430.97,
    "cash_amount": 41464000,
    "bank_amount": 16936000,
    "cash_percent": 71.0,
    "bank_percent": 29.0
  },
  "monthly_trend": [
    {
      "period": "2025-01",
      "amount": 14434148,
      "receipts": 1967
    },
    {
      "period": "2025-02",
      "amount": 12885329,
      "receipts": 1787
    },
    {
      "period": "2025-03",
      "amount": 17699571,
      "receipts": 2337
    },
    {
      "period": "2025-04",
      "amount": 13380952,
      "receipts": 1768
    }
  ],
  "district_summary": [
    {
      "district": "District A",
      "amount": 26634213,
      "receipts": 3632,
      "collectors": 248
    },
    {
      "district": "District B",
      "amount": 16595781,
      "receipts": 2299,
      "collectors": 160
    },
    {
      "district": "District C",
      "amount": 9285440,
      "receipts": 1247,
      "collectors": 112
    },
    {
      "district": "District D",
      "amount": 5884566,
      "receipts": 913,
      "collectors": 66
    }
  ],
  "town_summary": [
    {
      "town": "Town 1",
      "amount": 5667585,
      "receipts": 850
    },
    {
      "town": "Town 2",
      "amount": 4759758,
      "receipts": 696
    },
    {
      "town": "Town 3",
      "amount": 4560073,
      "receipts": 663
    },
    {
      "town": "Town 4",
      "amount": 4529167,
      "receipts": 652
    },
    {
      "town": "Town 5",
      "amount": 3676709,
      "receipts": 531
    },
    {
      "town": "Town 6",
      "amount": 3095289,
      "receipts": 449
    },
    {
      "town": "Town 7",
      "amount": 3194353,
      "receipts": 456
    },
    {
      "town": "Town 8",
      "amount": 2069845,
      "receipts": 297
    },
    {
      "town": "Town 9",
      "amount": 2476471,
      "receipts": 354
    },
    {
      "town": "Town 10",
      "amount": 1870427,
      "receipts": 269
    }
  ],
  "donation_type_summary": [
    {
      "type": "Donation type A",
      "amount": 22593086,
      "receipts": 2751
    },
    {
      "type": "Donation type B",
      "amount": 12855370,
      "receipts": 1565
    },
    {
      "type": "Donation type C",
      "amount": 7615918,
      "receipts": 1043
    },
    {
      "type": "Donation type D",
      "amount": 6136507,
      "receipts": 841
    },
    {
      "type": "Donation type E",
      "amount": 4273153,
      "receipts": 624
    },
    {
      "type": "Donation type F",
      "amount": 4925967,
      "receipts": 825
    }
  ],
  "majlis_summary": [
    {
      "majlis": "Department 1",
      "amount": 8560177
    },
    {
      "majlis": "Department 2",
      "amount": 7070083
    },
    {
      "majlis": "Department 3",
      "amount": 6021538
    },
    {
      "majlis": "Department 4",
      "amount": 5245860
    },
    {
      "majlis": "Department 5",
      "amount": 3610428
    },
    {
      "majlis": "Department 6",
      "amount": 26286554
    }
  ],
  "top_collectors": [
    {
      "rank": 1,
      "emp_id": "C001",
      "name": "Collector 1",
      "amount": 13099481,
      "receipts": 73
    },
    {
      "rank": 2,
      "emp_id": "C002",
      "name": "Collector 2",
      "amount": 1649637,
      "receipts": 51
    },
    {
      "rank": 3,
      "emp_id": "C003",
      "name": "Collector 3",
      "amount": 811630,
      "receipts": 34
    },
    {
      "rank": 4,
      "emp_id": "C004",
      "name": "Collector 4",
      "amount": 485117,
      "receipts": 7
    },
    {
      "rank": 5,
      "emp_id": "C005",
      "name": "Collector 5",
      "amount": 341737,
      "receipts": 42
    },
    {
      "rank": 6,
      "emp_id": "C006",
      "name": "Collector 6",
      "amount": 325051,
      "receipts": 31
    },
    {
      "rank": 7,
      "emp_id": "C007",
      "name": "Collector 7",
      "amount": 317896,
      "receipts": 30
    },
    {
      "rank": 8,
      "emp_id": "C008",
      "name": "Collector 8",
      "amount": 206083,
      "receipts": 16
    },
    {
      "rank": 9,
      "emp_id": "C009",
      "name": "Collector 9",
      "amount": 191331,
      "receipts": 44
    },
    {
      "rank": 10,
      "emp_id": "C010",
      "name": "Collector 10",
      "amount": 188820,
      "receipts": 21
    }
  ],
  "donation_mode_split": [
    {
      "mode": "Cash",
      "amount": 41464000,
      "receipts": 6130
    },
    {
      "mode": "Bank",
      "amount": 16936000,
      "receipts": 1729
    }
  ],
  "currency_split": [
    {
      "currency": "PKR",
      "amount": 58400000,
      "receipts": 7859
    }
  ],
  "collection_status": {
    "matched": {
      "amount": 24236000,
      "percent": 41.5
    },
    "unmatched": {
      "amount": 34164000,
      "percent": 58.5
    }
  },
  "top_unmatched_collectors": [
    {
      "login_id": "user001",
      "amount": 2728353,
      "receipts": 36
    },
    {
      "login_id": "user002",
      "amount": 1698271,
      "receipts": 25
    },
    {
      "login_id": "user003",
      "amount": 1478345,
      "receipts": 55
    },
    {
      "login_id": "user004",
      "amount": 1179099,
      "receipts": 20
    },
    {
      "login_id": "user005",
      "amount": 726725,
      "receipts": 18
    }
  ]
};
