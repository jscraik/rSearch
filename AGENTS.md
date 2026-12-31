# rSearch Agent Guide

## Project verification

Run `KEEP_ARTIFACTS=1 bash scripts/verify-work.sh --fast --all` from the root
for preflight, governance, lint, type checking and tests. Read the printed
`docstring-ratchet-report.json` for the recorded baseline. It does not measure
coverage of your changes.

For staged Markdown, ensure the working files match the index, then run
`env -u CI_BASE_SHA -u CI_HEAD_SHA npm run check`. For committed changes, use a
clean checkout at the PR head. Replace BASE_SHA with the PR base commit and run
`CI_BASE_SHA=BASE_SHA CI_HEAD_SHA=HEAD bash scripts/docs-lint.sh`. Both modes
lint working files. Exit 0 confirms command completion.

For significant work, record task IDs and dependencies in the [plan
graph](.agent/PLANS.md) so contributors can see which steps are blocked.
