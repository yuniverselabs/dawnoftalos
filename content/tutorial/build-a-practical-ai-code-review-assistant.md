---
title: "Build an AI code review assistant that explains its findings"
slug: build-a-practical-ai-code-review-assistant
type: tutorial
status: published
published_at: 2026-04-20
excerpt: Use AI to review pull requests with line-linked findings, reproducible tests, and human approval.
categories: [Tutorial, Development]
tags: [developers, automation, llm, topic-safety, topic-coding]
seo_title: "Build an AI code review assistant that explains its findings"
seo_description: "Create an AI code review workflow that checks pull request diffs, tests risky changes, and keeps final approval with a human reviewer."
sources:
  - "https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request"
  - "https://owasp.org/www-project-top-ten/"
---
# Build an AI code review assistant that explains its findings

A [code review assistant](/glossary/ai-agent) is most useful as a second set of eyes on a small pull request. It can summarize changed files and suggest questions, but it cannot establish that code is safe by sounding confident. Start with a repository you own or are allowed to inspect. Never paste secrets, customer records, or private source code into a tool that your organization has not approved. A pull request is a proposed set of code changes; the diff shows exactly what changed.

## Create a narrow review brief

Choose one pull request with a testable purpose, such as fixing a date parser. Write the expected behavior in one sentence and identify the files that should reasonably change. Ask the assistant to produce three sections: intended behavior, affected code paths, and questions for the reviewer. Instruct it to cite file paths and line numbers for every finding, and to say "not enough evidence" when it cannot trace a behavior through the diff.

Try this prompt: "Review this diff for correctness, security, and missing tests. Report only findings tied to a changed line. For each, describe a concrete failure case and a way to test it. Do not approve or submit the review." The last sentence preserves the human decision point. If the assistant flags a vulnerability, verify whether the input is actually reachable and whether existing validation blocks it. A generic warning is not a confirmed flaw.

## Check the high-risk paths yourself

Read the changed files in context, including callers and tests. Look for new network calls, file writes, authorization checks, dependency updates, and changes to error handling. If a proposed fix changes an access check, make a test for an unauthorized user. If it changes a parser, test an empty value, a malformed value, and a boundary date. Run the repository's relevant tests and inspect the output; a passing test suite only covers cases it contains.

Use a recognized risk list such as the OWASP Top Ten as a prompt for where to look, not as a label to attach automatically. Ask whether sensitive data appears in logs, user input reaches a dangerous operation, or a new package introduces a maintenance burden. For performance concerns, request a reproducible input and measurement before repeating a claim.

## Draft comments and decide

Convert verified issues into short comments that state the behavior, evidence, and requested change. For example: "When the input is blank, this branch calls the date formatter with an invalid value. Could we add a guard and a test for an empty string?" Keep uncertain issues as questions. A human reviewer should inspect every suggested comment, decide whether to post it, and own the final approval. Save false positives for the next review brief so the assistant becomes more useful without gaining unchecked authority.
