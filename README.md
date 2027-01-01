# HeadwayLab

**[Open HeadwayLab](https://srivats242.github.io/HeadwayLab/)** · [Sample CSV](example.csv) · [Calculation code](engine.mjs) · [Test runs](https://github.com/Srivats242/HeadwayLab/actions/workflows/verify.yml)

## Why can the more frequent bus have the longer wait?

A transit planner can compare the gaps between buses with how long passengers actually expect to wait. Green runs every 18.33 minutes on average and Blue every 20. Yet a rider arriving at random waits **13.03 minutes on Green** and **10 minutes on Blue**.

[![Green has gaps of 8, 12 and 35 minutes. Blue has two equal 20-minute gaps.](media/example.svg)](https://srivats242.github.io/HeadwayLab/)

## Try the sample

1. Open [HeadwayLab](https://srivats242.github.io/HeadwayLab/). The sample runs immediately without sign-in or installation.
2. In **Input**, add `Green,08:37:00` on a new line.
3. Select **Analyze**. The longest gap on Green drops from **35 to 18 minutes**. The estimated average wait on Green falls to **7.46 minutes**.

**Mean gap** measures the average time between departures. **Wait** estimates time at the stop for someone who arrives at random. A long gap affects more passengers because it occupies more of the day.

<details>
<summary>Sample results and original input</summary>

| Route | Departures | Mean gap (min) | Max gap (min) | Wait (min) |
| --- | --- | --- | --- | --- |
| Green | 4 | 18.33 | 35 | 13.03 |
| Blue | 3 | 20 | 20 | 10 |

```csv
route,departure
Green,08:00:00
Green,08:08:00
Green,08:20:00
Green,08:55:00
Blue,23:45:00
Blue,24:05:00
Blue,24:25:00
```

</details>

## Use your own data

Use one stop, direction and service day. Provide at least two distinct departures per route in `HH:MM:SS` format. For trips that continue past midnight, write 12:05 AM as `24:05:00`. Keep the header and column order in the sample CSV (a spreadsheet saved as comma-separated values).

- **Open file** reads a UTF-8 file up to 512 KiB and 2,000 data rows. You can also paste text into **Input** and choose **Analyze**.
- **Export CSV** saves the table after you search or sort it. Filtering changes the exported rows. The chart and totals still describe the full input.
- **Reset sample** replaces your edits with the fictional example. Files stay in this tab. Export the results before refreshing.

## From departures to passenger experience

A rider arriving uniformly over the service window is more likely to land in a long gap. For a gap of length *g*, the expected remaining wait is *g/2*. Weight each gap by its share of the full window.

For Green, `(8² + 12² + 35²) / (2 × 55) = 13.03` minutes. The shorter formula “half the average gap” works for evenly spaced Blue. Its 24:05 and 24:25 departures belong to the same service day as 23:45.

```mermaid
flowchart LR
  Input[Local departure times] --> Routes[Group by route]
  Routes --> Times[Sort unique times]
  Times --> Gaps[Adjacent intervals]
  Gaps --> Summary[Mean and maximum gap]
  Gaps --> Wait[Time-weighted wait]
```

Sort departures within each route and subtract adjacent times. The estimated wait is the sum of squared intervals divided by twice the sum of intervals. Longer intervals carry more weight. Simultaneous departures count as one opportunity.

**What to watch for**

The estimate assumes passengers are equally likely to arrive at any time between the first and last departures. No wait before the first or after the last departure is included. Times are local service-day times up to 47:59:59.

## Tests and local setup

**248 tests passed** with **77.21% line coverage** in [engine.mjs](engine.mjs) on Node.js 22. The [suite](test.mjs) checks service-day intervals, gap calculations and invalid departures. The measurement covers the calculation module only.

[app.mjs](app.mjs) handles the form, chart and export. It calls the same `analyze(text)` function as the tests. [config.mjs](config.mjs) holds the sample and field definitions. GitHub Pages serves these files directly.

To run locally, install Node.js 22 and Python 3, then open a terminal in the project folder. These tools are only needed for local development.

```sh
node --test --experimental-test-coverage test.mjs
python -m http.server 8080 --bind 127.0.0.1
```

The first command runs the tests. The second starts the app at [localhost:8080](http://127.0.0.1:8080/). Stop the server with Ctrl+C.

<details>
<summary>Test data and contributions</summary>

The [regression corpus](tests/cases.jsonl) contains synthetic inputs and expected outputs. A script assembled the initial 250 commits in one batch, including 240 individual test cases. For a bug report, include a minimal fictional input, the expected result and the actual output. Run the suite before submitting a change.

</details>
