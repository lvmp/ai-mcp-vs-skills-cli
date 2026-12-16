---
name: order-diagnostics-cli
description: >-
  Runs deterministic local order diagnostics and health checks via scripts/order-cli.js
  for Java 21 / Spring Boot payment timeout debugging.
  Do NOT trigger for CSS/UI edits, README typos, or unrelated repositories.
license: MIT
allowed-tools:
  - Read
  - Bash
---

# Order Diagnostics Skill + CLI (`agentskills.io`)

## Workflow
1. Run the deterministic CLI (0 schema bloat):
   `node scripts/order-cli.js inspect <ORDER_ID>`
2. Check database pool health if timeout persists:
   `node scripts/order-cli.js health`
3. Return root cause (`GATEWAY_504_RETRY_PENDING`) and safe idempotent retry guidance.
