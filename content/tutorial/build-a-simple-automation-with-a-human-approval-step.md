---
title: "Build an automation with a human approval step"
slug: build-a-simple-automation-with-a-human-approval-step
type: tutorial
status: published
published_at: 2026-11-17
excerpt: "Automation is safest when it prepares work for review before sending anything externally."
categories: [Tutorial]
tags: [intermediate, practical-ai, topic-safety, topic-automation]
seo_title: "Build an automation with a human approval step"
seo_description: "Set up a Zapier automation that drafts responses, pauses for human approval, and tests rejected or edited requests before sending."
sources:
  - "https://help.zapier.com/hc/en-us/articles/38731463206029-Request-approval-to-keep-your-workflow-running-with-Human-in-the-Loop"
---
# Build an automation with a human approval step

An automation should save repetitive work without silently sending a mistaken message or changing a record. This example takes a form response, drafts a short reply, and waits for a person to review it before email delivery. A trigger is the event that starts the workflow; an action is something the workflow does afterward. Zapier's Human in the Loop action can pause a Zap and request approval, though its availability depends on the account plan. Check the current product page before building around it.

## Map the workflow before connecting accounts

Write five boxes on paper: incoming form, data check, draft creation, approval, send. Define what each box receives and produces. Use a test form with fictional details. The data check should reject a blank email address and flag a request that needs a human specialist. The drafting step can turn the remaining fields into a polite response, but it should not promise a refund, appointment, or result that your organization has not approved.

In the Zap editor, create the form trigger and run a test so you can see the field names. Add a filter or conditional step for missing required fields. Then add a drafting step using only the fields needed for the reply. Include the original question and the draft in the approval request so the reviewer has context. Put the actual send action after approval; a draft stored elsewhere is fine before approval, but an outbound action is not.

## Make approval meaningful

Assign a reviewer who knows the policy behind the answer. In the approval request, ask them to check recipient, factual accuracy, tone, and whether sensitive information appears in the message. Test three paths: approved, declined, and edited. A declined item must stop before sending. An edited item must send the reviewed text, not an earlier draft. Check the workflow run history for each test and record what happened.

Give the reviewer a clear way to handle timeouts. A request left unanswered should remain unsent and visible to an owner. Avoid a rule that treats silence as approval. If the task is urgent, create a separate manual escalation outside the automated send path. Document who can disable the Zap and how to find its latest run.

## Launch with a small sample

Run the workflow on a few low-risk requests first. Compare each sent message with the approved version, and ask the reviewer whether the request showed enough context. Remove unnecessary personal data from the drafting step and review the connected services' access settings. The finished automation succeeds when it saves copying and formatting work while preserving an actual human decision at the moment that matters.
