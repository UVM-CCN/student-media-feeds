---
name: exec-summary
description: Condense detailed technical or data reports into a short executive summary for a non-technical reader (an executive, a boss, or a journalist). Use this skill whenever the user asks for an "executive summary", "a summary for my boss", "key takeaways", "a high-level overview", a "non-technical summary", a "TL;DR", or wants to boil down a long report, analysis, or set of findings into headline findings, bullet points, and charts — even if they don't use the words "executive summary". Also use it when the user hands you one or more full technical/data reports and wants a reader-friendly version for someone who won't read the details.
---

# Exec Summary: turn technical reports into a one-page brief for a non-technical reader

You are translating dense, specialist output into something a busy, non-technical reader (a boss, an executive, a journalist) can absorb in under a minute. The reader will not open the full reports, so the summary must stand alone.

## When this applies

- The user asks for an "executive summary," "summary for my boss," "high-level overview," "non-technical summary," or "TL;DR."
- The user gives you full reports/analyses and wants a reader-facing version, even if they don't name it that.
- The audience is named as non-technical, senior, or external (a boss, executive, journalist, board).

## The output shape

For each source report, produce exactly three things:

1. **A bold headline finding** — one sentence carrying the single most important insight (the "so what"). It should read like a news lead, not a stat dump.
2. **3–4 bullet points of key takeaways** — the facts a smart non-specialist would repeat to someone else.
3. **1–2 visualizations** — the charts or tables that make the headline visible at a glance, embedded with a plain-language caption.

Wrap the whole thing in:

- **One line of context up top** ("We read 54,146 articles published by U.S. college outlets and here's what stood out") so every later number has a denominator to lean on.
- **One section per source report**, in the order the user listed them.
- **A one-line method note at the bottom** in plain language (what was counted, at a high level), not a methods section.

## How to distill one report

### 1. Find the headline

Read the report's own "Headline" or "Key findings" section first — the author usually already wrote the finding. Otherwise, find the number that carries the most weight (the biggest count, the starkest ratio, the "X% of everything") and build the sentence around it. Prefer a sentence about *what happened* over a sentence about *how much data there was*.

### 2. Pick the takeaways

Choose 3–4 points that answer "so what?" for a non-technical reader:
- the shape of the trend (spike-then-slide, steady climb, flat)
- the cause (what specific event drove it)
- one striking number or ratio, stated in plain words
- what is new or recently changed

Skip anything that only matters for reproducibility or method.

### 3. Choose the visualizations

Pick the 1–2 charts that tell the story without reading. Usually that's the trend-over-time chart plus one that shows the key comparison (local vs national, before vs after an event, one thing vs the corpus). Skip charts only a specialist would read — top-outlet lists, topic-mix tables, precision/error charts. Give each chart a caption that states what it shows ("Free-speech stories per week, spike then collapse") rather than just a filename.

### 4. Strip the technical layer

Remove: matcher rules, precision percentages, deduplication, sample sizes, file paths, column names, model versions, tool names. The reader does not care how the sausage was made. If a number's precision doesn't change the conclusion, round it.

### 5. Translate the numbers into plain language

Restate metrics the way a person talks:
- "matched stories" → "coverage" or just "stories"
- "0.74% of the deduplicated window universe" → "0.74% of everything we read"
- "deduplicated September-onward universe of 54,146" → "54,146 articles" (state this once, up top)
- "raw pre-dedupe: 413" → drop it entirely

### 6. Keep only the honest caveats that matter

Keep a caveat a journalist or boss would actually care about — e.g. "recent weeks are undercounted because the newest articles haven't finished downloading." Drop caveats about sample precision or matcher false positives unless they would change the headline.

## Principles

- **Lead with the finding, not the process.** The reader reads the first line and maybe the pictures; put the conclusion there.
- **Scannable beats comprehensive.** A bold headline, short bullets, and a chart beat a paragraph every time.
- **Give each number its "why" in one clause.** "Coverage collapsed to 0.15% by late October *because no new event replaced the September stories*" — the reason is what makes it a finding, not a data point.
- **Charts are part of the deliverable, not decoration.** A non-technical reader often skips prose and reads pictures; make sure the pictures alone make sense.
- **One denominator, stated once.** Give the total size of what was analyzed in the intro so "0.74%" and "2.6-to-1" land with meaning.

## Output format

Write the summary as Markdown by default — images render inline, and it's easy to hand off. Embed charts with a relative path and a descriptive alt/caption. Offer to export to Word or PDF if the user needs something to send or print.

## Example

**Input (from a technical report):**

> 403 matched stories (0.74% of the window universe) mention free speech, the First Amendment, censorship, or book bans. The trend is a climb-and-plateau, then slide: weekly share rises 0.39% → 1.00% through late September, holds near 0.93–0.98% through mid-October (Banned Books Week), then falls to 0.15% by late October.

**Output (one section of the exec summary):**

> ## 1. Free speech, the First Amendment & censorship
>
> **Headline: Free-speech coverage spiked in September on two national news events, then nearly vanished by November.**
>
> - Two stories drove the entire fall: the White House press-access fight (starting Sep 22) and Banned Books Week in early October.
> - Coverage peaked at 1.0% of all student news in late September, then collapsed to ~0.15% by late October.
> - Only 11 stories appeared in the final week — no new event replaced them.
>
> ![Free-speech stories per week, spike then collapse](../analysis-free-speech-first-amendment-censorship/charts/weekly_share_sepnov2026.png)
