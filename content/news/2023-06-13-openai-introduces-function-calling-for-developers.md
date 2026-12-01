---
title: OpenAI Function Calling Gives AI Apps a Route to Real Tools
slug: openai-introduces-function-calling-for-developers
type: news
status: published
published_at: 2023-06-13T00:00:00.000Z
excerpt: >-
  OpenAI added function calling to its developer interface, letting an
  application ask a model to return a structured request for an external
  function.
categories:
  - AI News
tags:
  - developers
  - tools
seo_title: OpenAI introduces function calling for developers
seo_description: >-
  OpenAI added function calling to its developer interface, letting an
  application ask a model to return a structured request for an external
  function.
sources:
  - 'https://openai.com/index/function-calling-and-other-api-updates/'
image: /assets/images/news/coding.jpg
---
# OpenAI Function Calling Gives AI Apps a Route to Real Tools

OpenAI added function calling to its developer interface in June 2023. Instead of only writing a paragraph, a model could return a structured request that an application could use to call a function. A function might retrieve a calendar entry, look up an order, or calculate a result. Crucially, the developer's application still controlled whether the requested function ran and what information came back.

OpenAI's announcement also covered updated GPT-4 and GPT-3.5 Turbo versions, a longer-context option, and pricing changes. Those developer details mattered because they made tool-connected assistants easier to build and potentially less expensive to operate. But function calling was the distinctive shift: it offered a bridge between language and software actions.

## Why this matters outside a developer team

Imagine asking an assistant, “What time is my appointment?” A text-only model might invent an answer or tell you where to look. A connected assistant could request the relevant calendar data and answer from an actual record. The same pattern could help with product catalogs, travel schedules, or a company's internal documents. It can reduce guesswork when the connected data is reliable and up to date.

The distinction between requesting a function and executing it is also a safety boundary. A model can propose the wrong tool or misunderstand a request. The surrounding application must decide which functions exist, what inputs they accept, what permissions apply, and whether a person must approve an action. Users should be able to tell when an assistant is merely suggesting something and when it is changing a calendar, sending a message, or spending money.

## Questions to ask before connecting an assistant

Look at what account access a service requests. A calendar assistant may need permission to read events, but it may not need to modify all of them. Prefer narrow permissions when available, and revoke access you no longer use. For important actions, a confirmation screen should show exactly what will happen before it happens.

Developers should validate structured arguments instead of assuming that model-generated data is safe. They should also handle failures gracefully: a calendar service may be offline, an order number may be wrong, or a prompt may contain malicious instructions copied from an external page. Logging and tests can reveal these problems before users encounter them.

Function calling helped move AI from conversation toward useful workflows. It did not make the model an authority over connected systems. The most trustworthy applications keep permissions, verification, and final control visible to the person using them.

## A practical way to read the announcement

For readers, the useful question was not whether OpenAI introduces function calling for developers sounded impressive. It was whether the change improved a real task without hiding important tradeoffs. A careful test would use ordinary material, compare the result with the previous workflow, and verify consequential claims against the linked source. Access, reliability, privacy, and regional availability could also shape the value of the release. That approach keeps a product announcement in perspective while still recognizing a meaningful technical step.
