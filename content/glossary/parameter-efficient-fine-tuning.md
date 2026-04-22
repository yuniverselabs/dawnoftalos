---
title: Parameter-Efficient Fine-Tuning (PEFT)
slug: parameter-efficient-fine-tuning
type: glossary
status: published
published_at: 2026-04-22
excerpt: PEFT methods adapt large models by training a small subset of additional parameters instead of full weights.
categories: [Glossary]
tags: [fine-tuning, models, optimization]
seo_title: Parameter-Efficient Fine-Tuning (PEFT) | Dawn of Talos Glossary
seo_description: Definition of PEFT and why it reduces fine-tuning cost.
---
# Parameter-Efficient Fine-Tuning (PEFT)
PEFT approaches, such as LoRA-style adapters, modify a small set of parameters while keeping the base model largely frozen.

## Benefit
- significantly lower GPU memory and training cost than full fine-tuning
