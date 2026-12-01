---
title: Gemma Gives Developers Smaller Models They Can Adapt
slug: gemma-gives-developers-smaller-open-models
type: news
status: published
published_at: 2024-02-21T00:00:00.000Z
excerpt: >-
  Google released Gemma, a family of smaller open models built from research
  related to Gemini.
categories:
  - AI News
tags:
  - models
seo_title: Gemma Gives Developers Smaller Open Models
seo_description: >-
  Google released Gemma, a family of smaller open models built from research
  related to Gemini.
sources:
  - 'https://blog.google/technology/developers/gemma-open-models/'
image: /assets/images/news/models.jpg
---
# Gemma Gives Developers Smaller Models They Can Adapt

Google released Gemma in February 2024 as a family of smaller open models built from research related to Gemini. Developers could obtain model weights and adapt the models for their own applications under Google's terms. Model weights are the numerical parameters learned during training; access to them lets a team run and tune a model in ways that are harder with a chatbot offered only through a website.

Smaller models can be useful where computing cost, response speed, or control over deployment matters. A university lab might test a specialized language task, while a small business might explore an internal assistant. Google also offered tools and guidance for responsible development. None of that meant a Gemma-based product would automatically be accurate, private, or safe; those outcomes depended on the choices of the people who built and deployed it.

## Why users should care about model access

Most people will not download a model themselves. They may still use a service built on one. The provider of that service decides what information the model can access, what additional training it receives, and how mistakes are handled. Two products using the same base model can therefore behave very differently.

Open weights can make independent testing easier. Researchers can examine weaknesses, compare improvements, and build for needs that a single hosted product overlooks. At the same time, developers who run a model must take responsibility for updates, access control, and misuse. Availability of a model is only the start of a trustworthy service.

## Questions for a team trying Gemma

Define one narrow task and a set of examples with known answers. Include difficult cases, such as ambiguous wording or missing information. Measure how often the model answers correctly and when it invents an answer. If the application touches personal data, decide where the model runs, who can see logs, and how long inputs are kept.

For families using a product built on an open model, the same consumer questions apply: Who runs this service? Does it use your conversation to improve the product? Can you delete your information? A model's open availability does not tell you the answers.

Gemma broadened the set of tools available to AI builders in 2024. Its public value would come from applications that use the added flexibility to solve real problems while being clear about their limits and careful with people's data.

## A practical way to read the announcement

For readers, the useful question was not whether Gemma Gives Developers Smaller Open Models sounded impressive. It was whether the change improved a real task without hiding important tradeoffs. A careful test would use ordinary material, compare the result with the previous workflow, and verify consequential claims against the linked source. Access, reliability, privacy, and regional availability could also shape the value of the release. That approach keeps a product announcement in perspective while still recognizing a meaningful technical step.
