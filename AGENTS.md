# rSearch Agent Guide

## Project verification

Run `KEEP_ARTIFACTS=1 bash scripts/verify-work.sh --fast --all` from the root
for preflight, governance, lint, type checking and tests. Before opening a PR, run
`npm run check` while changed Markdown is staged. For committed changes, set
`CI_BASE_SHA` and `CI_HEAD_SHA` to the PR base and head commits and export both
before running `bash scripts/docs-lint.sh`. Exit 0 confirms completion.
Review the printed `docstring-ratchet-report.json` path for coverage below target.

For significant work, record task IDs and dependencies in the [plan
graph](.agent/PLANS.md) so contributors can see which steps are blocked.
