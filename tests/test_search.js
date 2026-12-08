const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const helpers = require("../student-media-tracker/search-helpers.js");

test("related phrases match independently and exclusions still apply", () => {
  const query = helpers.parseQuery('flock "license plate reader" ALPR -sports');
  for (const title of ["Flock cameras on campus", "License plate readers debated", "ALPR policy"]) {
    assert.equal(helpers.matchText(helpers.norm(title), query, "any"), true);
  }
  assert.equal(helpers.matchText(helpers.norm("Flock of birds at sports game"), query, "any"), false);
  assert.equal(helpers.matchText(helpers.norm("Flock cameras on campus"), query, "all"), false);
});

test("series fills zero periods, clips endpoints and excludes undated stories", () => {
  const stories = [
    { date: "2026-02-22" }, { date: "2026-02-23" }, { date: "2026-03-01" },
    { date: "2026-03-02" }, { date: "" }, { date: "2026-03-05" }
  ];
  assert.deepEqual(helpers.buildSeries(stories, "2026-02-22", "2026-03-04", "week"), [
    { start: "2026-02-22", end: "2026-02-22", count: 1 },
    { start: "2026-02-23", end: "2026-03-01", count: 2 },
    { start: "2026-03-02", end: "2026-03-04", count: 1 }
  ]);
  assert.deepEqual(helpers.buildSeries(stories, "2026-02-28", "2026-03-03", "month"), [
    { start: "2026-02-28", end: "2026-02-28", count: 0 },
    { start: "2026-03-01", end: "2026-03-03", count: 2 }
  ]);
  assert.deepEqual(helpers.buildSeries(stories, "2026-03-03", "2026-03-02", "day"), []);
  assert.deepEqual(helpers.buildSeries(stories, "2026-03-02", "2026-03-03", "day"), [
    { start: "2026-03-02", end: "2026-03-02", count: 1 },
    { start: "2026-03-03", end: "2026-03-03", count: 0 }
  ]);
});

function openSearch(hash, { failUndated = false } = {}) {
  const html = fs.readFileSync(path.join(__dirname, "../student-media-tracker/search.html"), "utf8");
  const inlineScript = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
  const elements = {};
  class Element {
    constructor(id) {
      this.id = id;
      this.children = [];
      this.dataset = {};
      this.style = {};
      this.listeners = {};
      this.hidden = false;
      this.value = "";
      this.innerHTML = "";
      this.textContent = "";
    }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    appendChild(child) { this.children.push(child); }
    click() {}
    remove() {}
    setAttribute() {}
    querySelector() { return this.count || (this.count = new Element()); }
    emit(name, event = {}) { this.listeners[name].call(this, event); }
  }
  const get = id => elements[id] || (elements[id] = new Element(id));
  get("mode").children = ["all", "any"].map(v => {
    const b = new Element();
    b.dataset.v = v;
    return b;
  });
  const fixtures = {
    "2026-02": { src: ["The Paper", "Another Paper"], rows: [
      [20, 0, 0, "Flock cameras arrive", "https://example.test/1"],
      [21, 0, 0, "Newspaper adviser fired", "https://example.test/6"],
      [22, 1, 1, "License plate readers discussed", "https://example.test/2"],
      [26, 0, 0, "Student Press Freedom Day", "https://example.test/3"],
      [27, 1, 1, "Records request denied", "https://example.test/7"],
      [28, 1, 1, "Other story", "https://example.test/4"]
    ] },
    undated: { src: ["The Paper"], rows: [[0, 0, 0, "Flock update", "https://example.test/5"]] }
  };
  const window = {
    addEventListener() {},
    SearchHelpers: helpers,
    SEARCH_INDEX: {
      topics: [{ id: 0, label: "News" }, { id: 1, label: "Other" }],
      months: [["2026-02", 6]], undated: 1, total: 7, generated_at: "2026-03-01T00:00:00Z"
    },
    SEARCH_SHARDS: {}
  };
  const document = {
    getElementById: get,
    createElement: () => new Element(),
    head: { appendChild(script) {
      const month = script.src.match(/search\/(.*)\.js/)[1];
      window.SEARCH_SHARDS[month] = fixtures[month];
      queueMicrotask(() => month === "undated" && failUndated ? script.onerror() : script.onload());
    } },
    body: new Element()
  };
  const location = { hash };
  let download;
  const context = {
    window, document, location, SearchHelpers: helpers, URLSearchParams, Date, Set, Promise, Blob,
    URL: { createObjectURL: blob => { download = blob; return "blob:test"; }, revokeObjectURL() {} },
    history: { replaceState: (_state, _title, url) => { location.hash = url; } },
    setTimeout: (fn, delay) => { const timer = setTimeout(fn, delay); timer.unref(); return timer; },
    clearTimeout, console
  };
  vm.runInNewContext(inlineScript, context);
  return { get, location, html, download: () => download };
}

function starter(html, label) {
  const buttons = [...html.matchAll(/<button class="btn" data-query='([^']+)'>([^<]+)<\/button>/g)];
  const match = buttons.find(m => m[2] === label);
  assert.ok(match, `missing starter: ${label}`);
  return { closest: () => ({ dataset: { query: match[1] } }) };
}

async function settled() {
  await new Promise(resolve => setImmediate(resolve));
}

test("search starters, filters, date ranges, chart and shared URLs stay consistent", async () => {
  const page = openSearch("#from=2026-02-20&to=2026-02-28");
  await settled();
  page.get("starters").emit("click", { target: starter(page.html, "Flock / license-plate readers") });
  assert.equal(page.get("count").textContent, "2 stories");
  assert.match(page.get("trendRows").innerHTML, /2026-02-20<\/td><td>2026-02-22<\/td><td>2/);
  assert.match(page.location.hash, /mode=any/);
  assert.equal(page.get("from").value, "2026-02-20");

  page.get("pub").value = "The Paper";
  page.get("pub").emit("input");
  await new Promise(resolve => setTimeout(resolve, 210));
  assert.equal(page.get("count").textContent, "1 story");
  assert.match(page.get("trendRows").innerHTML, /2026-02-20<\/td><td>2026-02-22<\/td><td>1/);
  page.get("pub").value = "";
  page.get("pub").emit("input");
  await new Promise(resolve => setTimeout(resolve, 210));
  page.get("topics").children[1].emit("click");
  assert.equal(page.get("count").textContent, "1 story");
  assert.match(page.get("trendRows").innerHTML, /2026-02-20<\/td><td>2026-02-22<\/td><td>1/);
  page.get("allTopics").emit("click");

  page.get("interval").value = "month";
  page.get("interval").emit("change");
  assert.match(page.location.hash, /interval=month/);
  assert.match(page.get("trendRows").innerHTML, /2026-02-20<\/td><td>2026-02-28<\/td><td>2/);
  page.get("undated").checked = true;
  page.get("undated").emit("change");
  await settled();
  assert.equal(page.get("count").textContent, "3 stories");
  assert.match(page.get("trendRows").innerHTML, /2026-02-20<\/td><td>2026-02-28<\/td><td>2/);
  page.get("csv").emit("click");
  const csv = await page.download().text();
  assert.match(csv, /search_keywords,match_mode,publication_filter,date_from,date_to,include_undated,selected_topics/);
  assert.match(csv, /any,,2026-02-20,2026-02-28,yes,News; Other; Not yet classified/);

  page.get("starters").emit("click", { target: starter(page.html, "Press freedom / legal issues") });
  assert.equal(page.get("count").textContent, "3 stories");
  page.get("starters").emit("click", { target: starter(page.html, "Student Press Freedom Day") });
  assert.equal(page.get("count").textContent, "1 story");
  assert.match(page.get("trendRows").innerHTML, /2026-02-20<\/td><td>2026-02-28<\/td><td>1/);
  page.get("from").value = "2026-02-27";
  page.get("from").emit("change");
  await settled();
  assert.equal(page.get("count").textContent, "0 stories");
  assert.match(page.get("trendRows").innerHTML, /2026-02-27<\/td><td>2026-02-28<\/td><td>0/);

  const restored = openSearch(page.location.hash);
  await settled();
  assert.equal(restored.get("q").value, page.get("q").value);
  assert.equal(restored.get("interval").value, "month");
  assert.equal(restored.get("count").textContent, "0 stories");
});

test("invalid dates in a shared URL do not crash the chart", async () => {
  const page = openSearch("#from=2026-99-99&to=2026-02-28");
  await settled();
  assert.equal(page.get("from").value, "");
  assert.equal(page.get("count").textContent, "6 stories");
  assert.match(page.get("trendChart").innerHTML, /<svg/);
});

test("a shard failure clears old results and reports that the chart is unavailable", async () => {
  const page = openSearch("#from=2026-02-20&to=2026-02-28", { failUndated: true });
  await settled();
  assert.equal(page.get("count").textContent, "6 stories");
  page.get("undated").checked = true;
  page.get("undated").emit("change");
  await settled();
  assert.equal(page.get("count").textContent, "Search unavailable");
  assert.match(page.get("trendStatus").textContent, /Chart unavailable/);
  assert.equal(page.get("results").innerHTML, "");
  assert.equal(page.get("csv").disabled, true);
  page.get("undated").checked = false;
  page.get("undated").emit("change");
  await settled();
  assert.equal(page.get("count").textContent, "6 stories");
});
