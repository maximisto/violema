// Public source extracts checked December 20, 2026. The six substitutions in
// each table belong only to this simulation. Each edit gives the zero-based
// cell index, the other row index, and the corresponding other series value.
// Keep decimal strings to preserve the source precision in the inspector.
const tables = {
  A1: {
    name: "Lake elevation", target: "Havasu", donor: "Mohave",
    unit: "feet at month end", publisher: "Bureau of Reclamation",
    links: {
      "Havasu": "https://www.usbr.gov/lc/region/g4000/hourly/hav-elv.html",
      "Mohave": "https://www.usbr.gov/lc/region/g4000/hourly/moh-elv.html",
    },
    columns: ["Jan", "Feb", "Mar", "Apr"],
    rows: [
      ["2010", "448.89", "446.29", "447.15", "448.61"],
      ["2011", "446.40", "447.29", "448.06", "448.54"],
      ["2012", "446.61", "447.10", "447.23", "449.13"],
      ["2013", "448.01", "448.13", "447.58", "448.35"],
      ["2014", "446.23", "448.13", "447.05", "448.11"],
      ["2015", "448.22", "447.38", "447.89", "448.09"],
      ["2016", "446.60", "446.50", "447.40", "448.89"],
      ["2017", "447.29", "448.30", "447.83", "448.73"],
      ["2018", "445.81", "448.52", "447.46", "447.13"],
      ["2019", "446.58", "447.53", "447.86", "447.29"],
    ],
    edits: [
      [12, 1, "641.20"],
      [13, 9, "641.78"],
      [18, 1, "641.61"],
      [28, 5, "643.47"],
      [32, 3, "640.86"],
      [33, 5, "643.18"],
    ],
  },
  A2: {
    name: "Precipitation", target: "Dallas/Fort Worth", donor: "Waco",
    unit: "inches", publisher: "National Weather Service",
    links: {
      "Dallas/Fort Worth": "https://www.weather.gov/fwd/dmoprecip",
      "Waco": "https://www.weather.gov/fwd/wmoprecip",
    },
    columns: ["Jan", "Feb", "Mar", "Apr"],
    rows: [
      ["2010", "2.76", "2.83", "3.57", "2.03"],
      ["2011", "1.60", "0.92", "0.07", "2.46"],
      ["2012", "6.18", "1.88", "5.74", "4.24"],
      ["2013", "4.06", "1.68", "2.27", "1.98"],
      ["2014", "0.33", "0.41", "1.45", "1.74"],
      ["2015", "3.62", "2.96", "2.53", "5.56"],
      ["2016", "1.04", "2.20", "2.67", "4.60"],
      ["2017", "4.39", "2.33", "1.06", "3.38"],
      ["2018", "0.85", "11.31", "2.90", "0.77"],
      ["2019", "1.58", "1.29", "2.01", "6.75"],
    ],
    edits: [
      [1, 3, "3.47"],
      [5, 5, "1.82"],
      [8, 0, "4.24"],
      [13, 0, "2.10"],
      [19, 6, "1.76"],
      [30, 4, "3.32"],
    ],
  },
  A3: {
    name: "Mean temperature", target: "Dallas/Fort Worth", donor: "Waco",
    unit: "°F", publisher: "National Weather Service",
    links: {
      "Dallas/Fort Worth": "https://www.weather.gov/fwd/dmotemp",
      "Waco": "https://www.weather.gov/fwd/wmotemp",
    },
    columns: ["Jan", "Feb", "Mar", "Apr"],
    rows: [
      ["2010", "44.3", "41.7", "55.8", "66.7"],
      ["2011", "42.8", "49.5", "61.3", "70.8"],
      ["2012", "50.4", "52.5", "64.3", "70.3"],
      ["2013", "49.1", "52.0", "56.4", "63.0"],
      ["2014", "45.3", "47.0", "55.1", "66.3"],
      ["2015", "44.5", "45.7", "56.1", "65.8"],
      ["2016", "47.0", "55.2", "61.2", "68.1"],
      ["2017", "51.2", "60.6", "65.7", "69.3"],
      ["2018", "45.8", "51.1", "63.3", "61.6"],
      ["2019", "45.8", "50.2", "55.0", "66.0"],
    ],
    edits: [
      [4, 5, "45.1"],
      [8, 4, "50.5"],
      [17, 9, "47.8"],
      [24, 1, "47.2"],
      [25, 8, "54.3"],
      [33, 1, "51.3"],
    ],
  },
  B1: {
    name: "Nonfarm payrolls", target: "California", donor: "Texas",
    unit: "thousands of jobs, seasonally adjusted", publisher: "Bureau of Labor Statistics via FRED",
    links: {
      "California": "https://fred.stlouisfed.org/data/CANA",
      "Texas": "https://fred.stlouisfed.org/data/TXNA",
    },
    columns: ["January", "February", "March", "April"],
    rows: [
      ["2010", "14215.7", "14191.6", "14196.8", "14291.3"],
      ["2011", "14367.7", "14373.9", "14375.6", "14403.3"],
      ["2012", "14599.7", "14621.9", "14659.3", "14672.0"],
      ["2013", "14956.8", "15007.8", "15035.4", "15074.0"],
      ["2014", "15380.8", "15410.2", "15449.7", "15485.8"],
      ["2015", "15813.1", "15842.2", "15889.0", "15917.9"],
      ["2016", "16308.8", "16347.9", "16327.7", "16432.8"],
      ["2017", "16634.9", "16672.6", "16715.8", "16741.6"],
      ["2018", "17042.0", "17083.0", "17091.6", "17102.7"],
      ["2019", "17319.7", "17332.2", "17355.4", "17360.0"],
    ],
    edits: [
      [0, 2, "10274.9"],
      [12, 4, "11077.2"],
      [13, 0, "11137.0"],
      [27, 3, "11978.6"],
      [36, 4, "12681.0"],
      [37, 7, "12714.6"],
    ],
  },
  B2: {
    name: "NFL passing", target: "2023", donor: "2024",
    unit: "regular season counts", publisher: "NFL",
    links: {
      "2023": "https://www.nfl.com/stats/team-stats/offense/passing/2023/reg/all",
      "2024": "https://www.nfl.com/stats/team-stats/offense/passing/2024/reg/all",
    },
    columns: ["Attempts", "Completions", "Touchdowns", "Interceptions"],
    rows: [
      ["49ers", "491", "336", "33", "12"],
      ["Bears", "513", "321", "19", "15"],
      ["Bengals", "615", "420", "27", "14"],
      ["Bills", "579", "385", "29", "18"],
      ["Broncos", "513", "337", "28", "9"],
      ["Browns", "624", "355", "24", "23"],
      ["Buccaneers", "568", "364", "28", "10"],
      ["Cardinals", "555", "355", "18", "12"],
      ["Chargers", "632", "409", "24", "8"],
      ["Chiefs", "635", "421", "28", "17"],
    ],
    edits: [
      [2, 7, "23"],
      [5, 8, "353"],
      [8, 4, "652"],
      [24, 2, "571"],
      [27, 0, "16"],
      [31, 1, "11"],
    ],
  },
  B3: {
    name: "Life expectancy", target: "Female", donor: "Male",
    unit: "years remaining at each age", publisher: "Social Security Administration",
    links: {
      "2019": "https://www.ssa.gov/oact/STATS/table4c6_2019_TR2022.html",
      "2020": "https://www.ssa.gov/oact/STATS/table4c6_2020_TR2023.html",
      "2021": "https://www.ssa.gov/oact/STATS/table4c6_2021_TR2024.html",
      "2022": "https://www.ssa.gov/oact/STATS/table4c6_2022_TR2025.html",
    },
    columns: ["2019", "2020", "2021", "2022"],
    rows: [
      ["Age 60", "24.79", "23.67", "23.65", "24.12"],
      ["Age 61", "23.96", "22.85", "22.86", "23.31"],
      ["Age 62", "23.14", "22.04", "22.07", "22.50"],
      ["Age 63", "22.32", "21.24", "21.29", "21.70"],
      ["Age 64", "21.51", "20.45", "20.52", "20.90"],
      ["Age 65", "20.70", "19.66", "19.75", "20.12"],
      ["Age 66", "19.89", "18.88", "18.99", "19.34"],
      ["Age 67", "19.10", "18.10", "18.23", "18.56"],
      ["Age 68", "18.31", "17.34", "17.48", "17.79"],
      ["Age 69", "17.52", "16.58", "16.74", "17.03"],
    ],
    edits: [
      [3, 2, "21.08"],
      [4, 8, "21.01"],
      [15, 2, "18.89"],
      [17, 9, "17.63"],
      [23, 8, "17.48"],
      [27, 9, "16.79"],
    ],
  },
  C1: {
    name: "Crude oil prices", target: "Brent", donor: "WTI",
    unit: "dollars per barrel", publisher: "U.S. Energy Information Administration",
    links: {
      "Brent": "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=RBRTE&f=M",
      "WTI": "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=RWTC&f=M",
    },
    columns: ["Jan", "Feb", "Mar", "Apr"],
    rows: [
      ["2010", "76.17", "73.75", "78.83", "84.82"],
      ["2011", "96.52", "103.72", "114.64", "123.26"],
      ["2012", "110.69", "119.33", "125.45", "119.75"],
      ["2013", "112.96", "116.05", "108.47", "102.25"],
      ["2014", "108.12", "108.90", "107.48", "107.76"],
      ["2015", "47.76", "58.10", "55.89", "59.52"],
      ["2016", "30.70", "32.18", "38.21", "41.58"],
      ["2017", "54.58", "54.87", "51.59", "52.31"],
      ["2018", "69.08", "65.32", "66.02", "72.11"],
      ["2019", "59.41", "63.96", "66.14", "71.23"],
    ],
    edits: [
      [2, 1, "81.20"],
      [13, 7, "95.31"],
      [23, 6, "54.45"],
      [26, 0, "37.55"],
      [35, 0, "66.25"],
      [39, 5, "63.86"],
    ],
  },
  C2: {
    name: "Residential gas", target: "California", donor: "Colorado",
    unit: "dollars per thousand cubic feet", publisher: "U.S. Energy Information Administration",
    links: {
      "California": "https://www.eia.gov/dnav/ng/hist/n3010ca3m.htm",
      "Colorado": "https://www.eia.gov/dnav/ng/hist/n3010co3m.htm",
    },
    columns: ["Jan", "Feb", "Mar", "Apr"],
    rows: [
      ["2010", "10.38", "10.67", "9.02", "9.68"],
      ["2011", "9.59", "9.89", "9.64", "9.95"],
      ["2012", "9.27", "8.36", "8.69", "8.48"],
      ["2013", "9.50", "8.91", "9.19", "9.83"],
      ["2014", "10.69", "11.12", "11.76", "11.46"],
      ["2015", "11.68", "11.53", "11.29", "10.93"],
      ["2016", "11.39", "11.46", "10.54", "10.44"],
      ["2017", "13.10", "12.65", "12.41", "12.51"],
      ["2018", "12.13", "12.11", "12.28", "11.62"],
      ["2019", "13.50", "13.08", "13.28", "12.95"],
    ],
    edits: [
      [11, 5, "8.21"],
      [13, 7, "7.05"],
      [21, 0, "7.97"],
      [22, 0, "8.50"],
      [33, 7, "6.67"],
      [34, 2, "7.38"],
    ],
  },
};

// For each four-column row, compare two pairs, their sums and their changes.
// Adjacent rows add three tests. Each list is in display order, with the
// left side of the comparison first. Offsets 4 to 7 belong to the next row.
const tests = [
  ['', 0, 1], ['', 2, 3], ['+', 0, 1, 2, 3], ['−', 1, 0, 3, 2],
  ['', 1, 5], ['+', 2, 3, 6, 7], ['−', 3, 0, 7, 4],
];

function compare(inputs, column, op) {
  // The largest source precision is hundredths. Preserve exact ties.
  const [a, b, c, d] = inputs.map(row => Math.round(Number(row[column]) * 100));
  const diff = op === '+' ? (a + b) - (c + d) : op === '−' ? (a - b) - (c - d) : a - b;
  return diff === 0 ? 'E' : diff > 0 ? 'H' : 'L';
}

function comparisons(key, table) {
  const {rows, columns, donor, edits} = table;
  const cells = rows.flatMap(([label, ...values]) =>
    values.map((value, i) => [label + ' · ' + columns[i], value, value, '']));
  const copies = {source: cells.slice(), row: cells.slice()};
  for (const [index, otherRow, otherValue] of edits) {
    const [label, value] = cells[index];
    const other = rows[otherRow];
    copies.source[index] = [label, otherValue, value, donor];
    copies.row[index] = [label, other[1 + index % 4], value, other[0]];
  }

  const results = [];
  for (let start = 0; start < cells.length; start += 4) {
    for (const [op, ...offsets] of tests) {
      if (start + Math.max(...offsets) >= cells.length) continue;
      for (const [kind, copy] of Object.entries(copies)) {
        const inputs = offsets.map(i => copy[start + i]);
        if (!inputs.some(row => row[3])) continue;
        results.push([key, kind, compare(inputs, 1, op), compare(inputs, 2, op), inputs, op]);
      }
    }
  }
  return results;
}

const records = Object.entries(tables).flatMap(([key, table]) => comparisons(key, table));
// Start with the two altered versions of the California comparison.
const featured = ([key, , , , inputs, op]) =>
  key === 'C2' && !op && inputs[0][0] === '2018 · Jan';
records.sort((a, b) => Number(featured(b)) - Number(featured(a)));
export default { series: tables, records };
