# HeadwayLab

**[Open the live app](https://srivats242.github.io/HeadwayLab/)** · [Sample file](example.csv) · [Calculation code](engine.mjs)

Measure service frequency and estimate the wait experienced by riders arriving at random.

## Try it

Use one stop, direction and service day. Give each route at least two departures in HH:MM:SS format. After midnight use 24:05:00 for 12:05 AM.

Open the sample, change a value and run the analysis. Search the result table, sort its columns or export the filtered rows as CSV. The browser reads UTF-8 files up to 512 KiB. No accounts, analytics or remote data processing. Closing or refreshing the page discards changes. All examples are fictional.

## Method

Sort departures within each route and subtract adjacent times. The estimated wait is the sum of squared intervals divided by twice the sum of intervals. Longer intervals carry more weight. Simultaneous departures count as one opportunity.

**Limitations** · Assumes uniform passenger arrivals during the observed intervals. No wait before the first or after the last departure is included. Times are local service-day times up to 47:59:59.

The chart shows the full report. Search and sorting affect the table and its CSV export.

## Input example

\`\`\`csv
route,departure
Green,08:00:00
Green,08:08:00
Green,08:20:00
Green,08:55:00
Blue,23:45:00
Blue,24:05:00
Blue,24:25:00
\`\`\`

## Verification and development

Run \`node --test test.mjs\` with Node 22 or newer. To serve the site locally run \`python -m http.server 8080 --bind 127.0.0.1\` in the repository and open http://127.0.0.1:8080. No build or package installation is required.

The same pure function powers the interface and tests. [The regression corpus](tests/cases.jsonl) contains synthetic inputs and expected results. The initial 250-commit history was assembled programmatically in one batch, including 240 individual fixture commits. These counts describe test coverage by example, not separate development sessions.

## Contributing

Use synthetic examples in issues. For a reproducible bug, include the smallest failing input and the expected output. Keep calculations independent of the interface and run the tests before submitting a fix.
