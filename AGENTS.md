# rSearch Agent Guide

## Project verification

Run `bash scripts/verify-work.sh --fast --all` from the repository root for preflight, governance, lint, type checking and tests. Exit 0 means the checks passed. Fix any reported failures before requesting merge.
For significant work, record task IDs and dependencies in the [plan graph](.agent/PLANS.md) so contributors can see which steps are blocked.
