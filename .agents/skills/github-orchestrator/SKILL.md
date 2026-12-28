---
name: github-orchestrator
description: Use for repository inspection, branch and commit work, PR preparation, and CI follow-through.
---

# Github Orchestrator

Manage safe GitHub workflows with isolated branches, precise commits, CI monitoring, and draft pull requests.

## Workflow
1. Inspect repository metadata, default branch, branch list, open PRs, protections, and current work before writing.
2. Never overwrite an active branch or unrelated work. Create a clearly named branch from the correct base.
3. Commit focused, reviewable changes; do not rewrite history or force-push.
4. Read back changed files and inspect the final diff. Open a draft PR only when authorized; describe tests honestly.
5. Monitor the exact workflow run for the new commit and report its final status.

## Repository guardrails
Do not claim AI generation, upscaling or hosted asset catalogue unless implemented and benchmarked. Preserve local-first processing and asset provenance/licensing.

## Approval gates
No merge, release, deployment, production configuration change, spending, or destructive operation without explicit approval.
