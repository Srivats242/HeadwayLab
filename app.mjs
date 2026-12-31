import { meta } from "./config.mjs";
import { analyze } from "./engine.mjs";
const $ = (id) => document.getElementById(id);
const el = (type, value) => {
  const n = document.createElement(type);
  if (value !== undefined) n.textContent = value;
  return n;
};
let rows = [],
  shown = [],
  keys = [],
  sortKey = "",
  dir = 1;
const head = document.querySelector("thead"),
  body = document.querySelector("tbody");
for (const key of ["guide", "method", "limit"]) $(key).textContent = meta[key];

function paint(rows) {
  const [title, mode, label, metric] = [
    "Longest gaps \u00b7 minutes",
    "bars",
    "Route",
    "Max gap (min)",
  ];
  const target = $("chart");
  target.replaceChildren();
  if (rows.length === 0) return;
  const buckets = new Map();
  const grouped = mode === "sum" || mode === "counts";
  if (grouped)
    for (const row of rows) {
      if (
        mode === "sum" &&
        (row.Status === "Unmet" ||
          row.Status === "Review" ||
          row.Status === "No demand")
      )
        continue;
      buckets.set(
        row[label],
        (buckets.get(row[label]) || 0) +
          (mode === "sum" ? Number(row[metric]) : 1),
      );
    }
  const points = grouped
    ? Array.from(buckets, ([key, value]) => ({
        key,
        value: Math.round(value * 100) / 100,
      }))
    : rows.map((row) => ({ key: row[label], value: row[metric], row }));
  if (mode === "timeline") points.sort((a, b) => a.row.Start - b.row.Start);
  else if (mode !== "compare" && mode !== "limit")
    points.sort((a, b) => b.value - a.value);
  if (!points.length) {
    target.append(el("small", "No confirmed allocations. See the rows below."));
    return;
  }
  const cut = points.slice(0, 7);
  const peak = Math.max(
    1,
    mode === "limit" ? 17 : 0,
    ...cut.map((p) => Math.max(p.value, p.row?.Baseline || 0)),
  );
  const sub =
    mode === "timeline"
      ? " · orange marks critical tasks"
      : mode === "limit"
        ? " · marker at 17"
        : mode === "compare"
          ? " · marker at baseline"
          : "";
  target.append(
    el(
      "small",
      title +
        sub +
        (points.length > 7 ? " · showing 7 of " + points.length : ""),
    ),
  );
  for (const { key, value, row } of cut) {
    const line = el("div"),
      track = el("div"),
      bar = el("div");
    line.className = "chartRow";
    track.className = "track";
    bar.className = "fill";
    const start = row?.Start && mode === "timeline" ? row.Start : 0;
    bar.style.width = ((value - start) / peak) * 100 + "%";
    bar.style.left = (start / peak) * 100 + "%";
    if (
      row?.Critical === "Yes" ||
      (mode === "limit" && value > 17) ||
      ["Low", "High"].includes(row?.Status)
    )
      bar.classList.add("highlight");
    track.append(bar);
    if (mode === "limit" || mode === "compare") {
      const mark = el("span");
      mark.style.left =
        ((mode === "limit" ? 17 : row.Baseline) / peak) * 100 + "%";
      mark.className = "mark";
      track.append(mark);
    }
    const name = el(
      "span",
      mode === "compare" ? "Day " + key : mode === "limit" ? "Cue " + key : key,
    );
    name.title = name.textContent;
    line.append(
      name,
      track,
      el(
        "b",
        mode === "timeline"
          ? start + "–" + value
          : value.toLocaleString("en-US", { maximumFractionDigits: 2 }),
      ),
    );
    target.append(line);
  }
}

function render() {
  paint(rows);
  const filter = $("search").value.toLowerCase();
  shown = rows.filter((r) =>
    Object.values(r).some((x) => String(x).toLowerCase().includes(filter)),
  );
  if (sortKey)
    shown.sort((a, b) => {
      const x = a[sortKey],
        y = b[sortKey];
      return (
        dir *
        (typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), "en", { numeric: true }))
      );
    });
  $("count").textContent = shown.length + " of " + rows.length + " rows";
  $("export").disabled = !shown.length;
  const titles = el("tr");
  for (const key of keys) {
    const th = el("th"),
      b = el(
        "button",
        key + (sortKey === key ? (dir === 1 ? " ↑" : " ↓") : " ↕"),
      );
    b.onclick = () => {
      dir = sortKey === key ? -dir : 1;
      sortKey = key;
      render();
      head.querySelectorAll("button")[keys.indexOf(key)].focus();
    };
    th.append(b);
    titles.append(th);
  }
  head.replaceChildren(titles);
  body.replaceChildren();
  for (const row of shown) {
    const tr = el("tr");
    for (const key of keys) tr.append(el("td", row[key]));
    body.append(tr);
  }
}
function clear(message) {
  rows = [];
  keys = [];
  sortKey = "";
  $("stats").replaceChildren();
  $("error").textContent = message;
  render();
}
function run() {
  clear("");
  $("search").value = "";
  try {
    const result = analyze($("data").value);
    rows = result.rows;
    keys = Object.keys(rows[0]);
    for (const [name, value] of Object.entries(result.stats)) {
      const card = el("article");
      card.append(el("small", name), el("strong", value));
      $("stats").append(card);
    }
    render();
  } catch (e) {
    clear(e.message);
  }
}
$("export").onclick = () => {
  const escape = (v) => {
    let s = String(v);
    if (typeof v === "string" && /^\s*[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const csv = [keys, ...shown.map((r) => keys.map((k) => r[k]))]
    .map((r) => r.map(escape).join(","))
    .join("\r\n");
  const a = el("a");
  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = meta.name + "-results.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$("search").oninput = render;
$("data").oninput = () =>
  clear("Input changed. Choose Analyze to update results.");
$("run").onclick = run;
$("sample").onclick = () => {
  $("data").value = meta.example;
  run();
};
$("file").accept = "." + meta.ext + ",.txt";
$("open").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  if (f.size > 524288) return clear("This file exceeds 512 KiB.");
  try {
    $("data").value = new TextDecoder("utf-8", { fatal: true }).decode(
      await f.arrayBuffer(),
    );
    run();
  } catch {
    clear("Cannot read file. Save it as UTF-8 and retry.");
  }
};
$("sample").click();
