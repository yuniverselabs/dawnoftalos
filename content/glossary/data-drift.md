---
title: Data Drift
slug: data-drift
type: glossary
status: published
published_at: 2026-04-22
excerpt: Data drift occurs when real-world input data changes over time and no longer matches training distributions.
categories: [Glossary]
tags: [monitoring, mlops, models]
seo_title: Data Drift | Dawn of Talos Glossary
seo_description: Learn what data drift is and why ongoing model monitoring is essential.
---
# Data Drift
Data drift describes shifts in input patterns after deployment, which can degrade model quality even when code and weights remain unchanged.

## Detection methods
- feature distribution tracking
- periodic evaluation on fresh labeled samples
