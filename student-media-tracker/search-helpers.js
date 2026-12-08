(function (root) {
  "use strict";

  function norm(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  }

  function parseQuery(q) {
    var inc = [], exc = [], re = /(-?)"([^"]+)"|(-?)(\S+)/g, m;
    q = norm(q);
    while ((m = re.exec(q))) {
      var neg = m[1] || m[3], text = (m[2] || m[4] || "").trim();
      if (!text || text === "-") continue;
      var escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
      var rx = new RegExp("(^|[^a-z0-9])" + escaped, "i");
      (neg ? exc : inc).push({ text: text, rx: rx, phrase: !!m[2] });
    }
    return { inc: inc, exc: exc };
  }

  function matchText(hay, q, mode) {
    if (q.exc.some(function (term) { return term.rx.test(hay); })) return false;
    if (!q.inc.length) return true;
    return mode === "any"
      ? q.inc.some(function (term) { return term.rx.test(hay); })
      : q.inc.every(function (term) { return term.rx.test(hay); });
  }

  function dateOf(iso) { return new Date(iso + "T00:00:00Z"); }
  function isoDate(date) { return date.toISOString().slice(0, 10); }
  function addDays(iso, n) {
    var date = dateOf(iso);
    date.setUTCDate(date.getUTCDate() + n);
    return isoDate(date);
  }
  function periodStart(iso, interval) {
    if (interval === "month") return iso.slice(0, 7) + "-01";
    if (interval === "week") {
      var weekday = dateOf(iso).getUTCDay();
      return addDays(iso, -((weekday + 6) % 7));
    }
    return iso;
  }
  function nextPeriod(iso, interval) {
    if (interval === "month") {
      var date = dateOf(iso);
      date.setUTCMonth(date.getUTCMonth() + 1);
      return isoDate(date);
    }
    return addDays(iso, interval === "week" ? 7 : 1);
  }

  function buildSeries(rows, from, to, interval) {
    if (!from || !to || from > to) return [];
    var counts = {};
    rows.forEach(function (row) {
      if (!row.date || row.date < from || row.date > to) return;
      var key = periodStart(row.date, interval);
      counts[key] = (counts[key] || 0) + 1;
    });
    var result = [];
    for (var start = periodStart(from, interval); start <= to;) {
      var next = nextPeriod(start, interval);
      var end = addDays(next, -1);
      result.push({
        start: start < from ? from : start,
        end: end > to ? to : end,
        count: counts[start] || 0
      });
      start = next;
    }
    return result;
  }

  var helpers = { norm: norm, parseQuery: parseQuery, matchText: matchText, buildSeries: buildSeries };
  if (typeof module !== "undefined" && module.exports) module.exports = helpers;
  else root.SearchHelpers = helpers;
})(typeof window !== "undefined" ? window : globalThis);
