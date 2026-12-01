---
title: "Build an AI news intake that keeps sources attached"
slug: build-a-minimal-ai-news-ingestion-pipeline
type: tutorial
status: published
published_at: 2026-04-15
excerpt: Build a source-first AI news intake with RSS, deduplication, evidence labels, and human review.
categories: [Tutorial, Publishing]
tags: [pipeline, automation, content, topic-research]
seo_title: "Build an AI news intake that keeps sources attached"
seo_description: "Build a reliable AI news intake with RSS feeds, duplicate checks, evidence labels, source verification, and human review before publishing."
sources:
  - "https://www.rssboard.org/rss-specification"
  - "https://www.nist.gov/itl/ai-risk-management-framework"
---
# Build an AI news intake that keeps sources attached

A news pipeline is a repeatable way to collect leads, remove repeats, and decide what deserves human reporting. It should never turn a headline into a finished article automatically. You can build a useful first version with an RSS reader, a spreadsheet, and a short checklist. RSS is a standard format that publishes new items from a source. Begin with five primary sources, such as research labs' announcement feeds, government agencies, and original research journals. Add independent reporting later for context, while retaining the original document whenever possible.

## Set up the intake table

Create columns for source organization, original URL, headline, publication date, date collected, topic, claim, evidence type, verification status, and notes. Keep the original URL even if you later add a cleaner summary link. For evidence type, use labels such as company announcement, research paper, policy text, or independent test. The distinction matters: a company's benchmark claim is evidence of what it says, while an independent replication is evidence about whether the claim holds elsewhere.

Collect a few entries by hand before connecting a feed. Open each URL and confirm the date and the named organization. Time zones can move a late announcement into the next calendar day; record the date displayed by the source and avoid silently changing it. If a feed changes its address, flag that source for repair instead of treating missing items as no news.

## Remove duplicates and rank leads

Use the canonical URL when the source supplies one. Otherwise, compare normalized titles and organizations, then manually check close matches. Two stories about the same announcement can be one lead, but an independent test of that announcement is a separate development. Deduplication should keep both the initial claim and later evidence visible. In your sheet, group related items under a shared story ID rather than deleting the history.

Create a simple score from relevance to your readers, strength of direct evidence, practical consequence, and freshness. Do not score a dramatic headline highly just because it uses words such as "breakthrough." For example, a change to a tool's privacy setting may matter more to families than another broad model benchmark. Add a note explaining each high score so a reviewer can challenge the choice.

## Summarize only after checking

For one candidate, ask an assistant: "Using only this source text, list the verified change, the source's own claims, open questions, and two possible effects on ordinary users. Quote no more than a short phrase and label uncertainty." Compare every line with the original. Follow any cited data back to the chart or methodology, not merely the press release. A summary with no direct support goes back to research.

Before publishing, a person should confirm the date, names, links, scope, and whether a newer update changes the story. Keep a record of rejection reasons. A successful pipeline produces a small set of defensible leads, including days when there is nothing substantial to publish. That is a better result than filling a calendar with recycled claims.
