---
title: 'Bard Adds Coding Help, but Developers Still Need to Check the Output'
slug: bard-learns-to-help-with-code
type: news
status: published
published_at: 2023-04-21T00:00:00.000Z
excerpt: >-
  Google added code generation, debugging, and explanation to Bard across more
  than 20 programming languages.
categories:
  - AI News
tags:
  - coding
  - bard
seo_title: Bard learns to help with code
seo_description: >-
  Google added code generation, debugging, and explanation to Bard across more
  than 20 programming languages.
sources:
  - 'https://blog.google/innovation-and-ai/products/code-with-bard/'
image: /assets/images/news/coding.jpg
---
# Bard Adds Coding Help, but Developers Still Need to Check the Output

Google expanded Bard in April 2023 to help people write, explain, and debug code. The company said it supported more than 20 programming languages, including Python, JavaScript, Java, C++, Go, and TypeScript. Bard could also export Python code to Google Colab and help write functions for Google Sheets. For someone learning to code, that turned the assistant into a readily available explainer; for experienced developers, it offered another way to begin a routine task.

Coding assistance is especially appealing because a program either runs or produces an error message. That feedback can make AI output feel easier to verify than a general essay. But a program that runs is not necessarily correct, secure, or appropriate for the data it handles. It may fail on an edge case, expose a secret, or quietly produce the wrong result.

## Where the new feature could help

A beginner can paste a short, non-sensitive example and ask what each line does. They can ask Bard to explain an error in plain language or suggest a smaller test case. Someone working in a spreadsheet might use it to draft a formula, then compare the results with a handful of rows checked by hand. Developers can ask for a starting point for a unit test or a description of an unfamiliar function.

The strongest use is often explanation, not automatic completion. When a learner asks why one approach works and another fails, they gain knowledge they can reuse. Copying a large block of unexamined code can solve a visible problem while leaving the person unable to recognize a hidden one.

## Checks before using generated code

Read the proposed code line by line. Run it in a safe environment with sample data, including missing values and unusual inputs. Check that it does not call unknown services or send data to an unexpected address. For code that touches accounts, payments, or personal records, use normal review and security procedures even if the assistant produced the first draft.

Be thoughtful about what you paste into a chat tool. Source files can contain credentials, customer information, or proprietary logic. A simplified example that reproduces the bug may be enough to get useful help without sharing the original file.

Bard's coding update made AI assistance more accessible, especially to people who had never had a patient tutor available on demand. Its value depended on pairing quick suggestions with testing and understanding. The person who uses the code remains responsible for what it does.
