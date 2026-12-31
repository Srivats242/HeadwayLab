import { meta } from "./config.mjs";
function check(value, message) {
  if (!value) throw Error(message);
}
function number(v, min = 0, max = 1000000, integer = true) {
  const x = Number(v);
  check(
    /^-?\d+(\.\d+)?$/.test(v) &&
      Number.isFinite(x) &&
      x >= min &&
      x <= max &&
      (!integer || Number.isInteger(x)),
    "Expected " +
      (integer ? "a whole number" : "a number") +
      " between " +
      min +
      " and " +
      max +
      ". Received “" +
      String(v).slice(0, 35) +
      "”.",
  );
  return x;
}
function readCsv(raw, headers) {
  const rows = [];
  let row = [],
    field = "",
    quoted = false,
    ended = false;
  const endField = () => {
    row.push(field.trim());
    field = "";
    ended = false;
  };
  for (let i = 0; i <= raw.length; i++) {
    const c = raw[i] ?? "\n";
    if (quoted) {
      if (c !== '"') field += c;
      else if (raw[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        ended = true;
      }
    } else if (c === ",") endField();
    else if (c === "\n" || c === "\r") {
      endField();
      if (row.length > 1 || row[0]) rows.push(row);
      row = [];
    } else if (c === '"' && !field && !ended) quoted = true;
    else {
      check(
        c !== '"' && (!ended || /\s/.test(c)),
        "Check quotation marks on record " + (rows.length + 1),
      );
      field += c;
    }
  }
  check(!quoted, "Unclosed quoted field.");
  check(
    JSON.stringify(rows.shift()) === JSON.stringify(headers),
    "Expected headers in this order: " + headers.join(","),
  );
  check(rows.length > 0 && rows.length <= 2000, "Use 1 to 2,000 data rows.");
  rows.forEach((r, i) =>
    check(
      r.length === headers.length,
      "Wrong number of columns in record " + (i + 1),
    ),
  );
  return rows;
}
const round = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
const median = (a) => {
  const b = [...a].sort((x, y) => x - y),
    i = b.length >> 1;
  return b.length % 2 ? b[i] : (b[i] + b[i - 1]) / 2;
};
function required(...args) {
  check(
    args.every((x) => x !== ""),
    "A required value is missing. Check the field guide.",
  );
}
export function analyze(text) {
  const raw = text.replace(/^\uFEFF/, "").trim();
  check(
    raw && raw.length <= 524288 && !raw.includes("\0"),
    "Enter a valid text file up to 512 KiB.",
  );
  const input = readCsv(raw, meta.fields);
  return solve(input);
}

function solve(input) {
  const routes = new Map(),
    intervals = [];
  for (const [route, time] of input) {
    required(route);
    check(
      /^(?:[0-3]\d|4[0-7]):[0-5]\d:[0-5]\d$/.test(time),
      "Invalid departure " + time + ". Use HH:MM:SS.",
    );
    const seconds = time.split(":").reduce((s, x) => s * 60 + Number(x), 0);
    if (!routes.has(route)) routes.set(route, new Set());
    routes.get(route).add(seconds);
  }
  const rows = Array.from(routes, ([Route, times]) => {
    check(times.size > 1, "Need two distinct departures for " + Route);
    const t = [...times].sort((a, b) => a - b),
      g = t.slice(1).map((x, i) => x - t[i]);
    intervals.push(...g);
    return {
      Route,
      Departures: t.length,
      "Mean gap (min)": round((t.at(-1) - t[0]) / g.length / 60),
      "Max gap (min)": round(Math.max(...g) / 60),
      "Wait (min)": round(
        g.reduce((s, x) => s + x * x, 0) / 120 / (t.at(-1) - t[0]),
      ),
    };
  });
  const maxGap = Math.max(...intervals);
  return {
    rows,
    intervals,
    maxGap,
    stats: {
      Routes: rows.length,
      Intervals: intervals.length,
      "Max gap (min)": round(maxGap / 60),
    },
  };
}
