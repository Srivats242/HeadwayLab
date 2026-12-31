export const meta = {
  name: "HeadwayLab",
  area: "Transit data engineering",
  title: "Find gaps between buses",
  description:
    "Measure service frequency and estimate the wait experienced by riders arriving at random.",
  fields: ["route", "departure"],
  example:
    "route,departure\nGreen,08:00:00\nGreen,08:08:00\nGreen,08:20:00\nGreen,08:55:00\nBlue,23:45:00\nBlue,24:05:00\nBlue,24:25:00",
  guide:
    "Use one stop, direction and service day. Give each route at least two departures in HH:MM:SS format. After midnight use 24:05:00 for 12:05 AM.",
  method:
    "Sort departures within each route and subtract adjacent times. The estimated wait is the sum of squared intervals divided by twice the sum of intervals. Longer intervals carry more weight. Simultaneous departures count as one opportunity.",
  limit:
    "Assumes uniform passenger arrivals during the observed intervals. No wait before the first or after the last departure is included. Times are local service-day times up to 47:59:59.",
  ext: "csv",
};
