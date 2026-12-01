---
title: "Review AI-generated code before you run it"
slug: review-ai-generated-code-before-you-run-it
type: tutorial
status: published
published_at: 2026-11-17
excerpt: "An assistant can speed up a small fix, but the owner still needs to understand the change."
categories: [Tutorial]
tags: [intermediate, practical-ai, topic-coding]
seo_title: "Review AI-generated code before you run it"
seo_description: "Review AI-generated code safely by reading diffs, inspecting dependencies, running targeted tests, and documenting remaining risks."
sources:
  - "https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request"
  - "https://docs.npmjs.com/cli/v11/commands/npm-audit"
---
# Review AI-generated code before you run it

[AI coding assistants](/glossary/ai-agent) can produce useful changes quickly, but code is still a set of instructions that may read files, call networks, change data, or install packages. Treat a suggested patch as you would an unfamiliar pull request. Work in a separate branch or disposable copy of the project, and make sure you can restore the starting state. If the repository contains secrets or customer data, follow its access rules before sharing any file with an assistant.

## Define a small change and its expected result

Choose one bug you can reproduce, such as a form accepting an empty email address. Write the current behavior, desired behavior, and one test case before asking for code. Request a short plan first: which files will change and how the result will be tested. A vague request such as "make the app better" invites a large patch that is difficult to inspect. Keep the assistant's editing scope narrow and ask it to explain any new dependency.

After the edit, view the diff file by file. GitHub's pull-request guidance recommends examining each changed file and leaving comments on specific changes. Read around the changed lines to understand callers and side effects. Look for unexpected file deletion, commands in package scripts, new network requests, environment-variable access, and changes to authentication. If the assistant added a package, inspect its source, maintenance status, and license before installing it. A dependency scan can flag known advisories, but it cannot prove the code is safe.

## Run controlled checks

Read commands before executing them. A test command is usually appropriate, while a command that wipes a database or downloads and runs a script needs a separate reason and review. Run the narrow test that demonstrates the bug, then relevant existing tests. For the email example, check an empty string, whitespace-only input, a normal address, and a malformed address. If tests pass, inspect whether they truly cover the risky branch. If they fail, do not ask the assistant to silence them; find the cause.

Ask the assistant to describe residual risks with evidence: "Which cases are untested, and which changed lines could have side effects?" Verify those claims yourself. Review output for accidental secrets or copied proprietary snippets before opening a pull request.

## Decide whether to accept the patch

Write a short review note explaining what changed, which tests ran, and any known limitation. Have a human owner approve the final change. If you cannot explain why a line is necessary, request a simpler patch or more context. The benefit of an AI assistant is faster exploration and drafting; the release decision should remain tied to your understanding of the code and the observed test results.
