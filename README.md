# HeadwayLab

**[Open HeadwayLab](https://srivats242.github.io/HeadwayLab/)** · [Sample CSV](example.csv) · [Calculation code](engine.mjs) · [Test runs](https://github.com/Srivats242/HeadwayLab/actions/workflows/verify.yml)

## Why can the more frequent bus have the longer wait?

Green averages 18.33 minutes between buses and Blue averages 20. Yet a rider arriving at random waits **13.03 minutes on Green** and **10 minutes on Blue**. One 35-minute gap explains the reversal.

[![Green has gaps of 8, 12 and 35 minutes. Blue has two equal 20-minute gaps.](media/example.svg)](https://srivats242.github.io/HeadwayLab/)

## Try a change

The app opens with fictional data. Add `Green,08:37:00` on a new line and select **Analyze**. The 35-minute gap splits into 17 and 18 minutes. Green’s expected wait falls to **7.46 minutes**.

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

Assumes uniform passenger arrivals during the observed intervals. No wait before the first or after the last departure is included. Times are local service-day times up to 47:59:59.

## Use your own data

Use one stop, direction and service day. Give each route at least two departures in HH:MM:SS format. After midnight use 24:05:00 for 12:05 AM. Keep the sample header and column order.

Open a UTF-8 CSV file up to 512 KiB and 2,000 data rows, or paste the contents into **Input**. Search and sort the table, then select **Export CSV** to save the visible rows. The chart continues to show the full analysis.

Files stay in this tab. Refreshing discards edits. No account or installation is required.

## Reproduce the results

**248 tests passed** with **77.21% line coverage** in [engine.mjs](engine.mjs) on Node.js 22. The [suite](test.mjs) checks service-day intervals, gap calculations and invalid departures. The measurement covers the calculation module only.

[app.mjs](app.mjs) handles the form, chart and export. It calls the same `analyze(text)` function as the tests. [config.mjs](config.mjs) holds the sample and field definitions. GitHub Pages serves these files directly.

```sh
node --test --experimental-test-coverage test.mjs
python -m http.server 8080 --bind 127.0.0.1
```

Run these commands from the repository root, then open [localhost:8080](http://127.0.0.1:8080/). No build step is required.

<details>
<summary>Test data and contributions</summary>

The [regression corpus](tests/cases.jsonl) contains synthetic inputs and expected outputs. A script assembled the initial 250 commits in one batch, including 240 individual test cases. For a bug report, include a minimal fictional input, the expected result and the actual output. Run the suite before submitting a change.

</details>
