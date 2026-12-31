# rSearch Agent Guide

## Project verification

Run `bash scripts/verify-work.sh --fast --all` from the repository root for
preflight, governance, lint, type checking and tests. Before opening a PR, run
`npm run check` as well to include documentation lint. Exit 0 confirms completion.
Review the governance report separately for coverage below target.

For significant work, record task IDs and dependencies in the [plan
graph](.agent/PLANS.md) so contributors can see which steps are blocked.
